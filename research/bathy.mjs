// Joins the four ETOPO 2022 15″ tiles cut by fetch.d/topography.sh (OPeNDAP
// .dods answers in downloads/bathy/) into one lon/lat grid in the layout of
// terrain.relief.elevation.grid (README.md, "Terrain"):
//   downloads/bathy/bathy.json  { w, s, e, n, nx, ny }  (edges of the cells)
//   downloads/bathy/bathy.bin   nx × ny little-endian float32, metres above
//                               sea level (negative below), north row first.
// Longitudes are continuous across 180°: 177.5° E is written -182.5.
//   node research/bathy.mjs            build the grid
//   node research/bathy.mjs at lon,lat [lon,lat …]   depth at points (bilinear)
// The downloads are data only: this reads numbers out of them, nothing more.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = join(dirname(fileURLToPath(import.meta.url)), 'downloads', 'bathy');
const STEP = 1 / 240; // 15 arc-seconds

// One .dods answer for a Grid subset z[lat][lon]: DDS text, "\nData:\n", then
// the array (int32 count twice, big-endian float32 values), then the two map
// vectors lat and lon (int32 count twice, big-endian float64 values).
function readDods(file) {
  const buf = readFileSync(file), mark = buf.indexOf('\nData:\n');
  if (mark < 0) throw new Error(`${file}: not an OPeNDAP .dods answer (no "Data:")`);
  const dds = buf.subarray(0, mark).toString('latin1');
  const m = dds.match(/Float32 z\[lat = (\d+)\]\[lon = (\d+)\]/);
  if (!m) throw new Error(`${file}: no Float32 z[lat][lon] in the DDS`);
  const ny = +m[1], nx = +m[2];
  let o = mark + 7;
  const count = () => { const a = buf.readInt32BE(o), b = buf.readInt32BE(o + 4); o += 8; if (a !== b) throw new Error(`${file}: bad XDR count`); return a; };
  if (count() !== nx * ny) throw new Error(`${file}: z has the wrong size`);
  const z = new Float32Array(nx * ny);
  for (let i = 0; i < nx * ny; i++, o += 4) z[i] = buf.readFloatBE(o);
  const vec = (n) => { if (count() !== n) throw new Error(`${file}: map has the wrong size`); const v = new Float64Array(n); for (let i = 0; i < n; i++, o += 8) v[i] = buf.readDoubleBE(o); return v; };
  const lat = vec(ny), lon = vec(nx);
  return { nx, ny, z, lat, lon };
}

function build() {
  // Tiles: [file, lon shift] — the E165 tiles' longitudes (177.5..180) become -182.5..-180.
  const parts = [
    ['etopo2022-N45E165.dods', -360], ['etopo2022-N45W180.dods', 0],
    ['etopo2022-N30E165.dods', -360], ['etopo2022-N30W180.dods', 0],
  ].map(([f, shift]) => {
    const t = readDods(join(DIR, f));
    for (let i = 0; i < t.nx; i++) t.lon[i] += shift;
    return t;
  });
  // Every cell centre on the global 15″ lattice: index from the west edge -182.5 and the north edge.
  const lons = parts.flatMap((t) => [t.lon[0] - STEP / 2, t.lon[t.nx - 1] + STEP / 2]);
  const lats = parts.flatMap((t) => [Math.min(t.lat[0], t.lat[t.ny - 1]) - STEP / 2, Math.max(t.lat[0], t.lat[t.ny - 1]) + STEP / 2]);
  const r = (v) => Math.round(v * 240) / 240;
  const w = r(Math.min(...lons)), e = r(Math.max(...lons)), s = r(Math.min(...lats)), n = r(Math.max(...lats));
  const nx = Math.round((e - w) / STEP), ny = Math.round((n - s) / STEP);
  const out = new Float32Array(nx * ny).fill(NaN);
  for (const t of parts) {
    for (let j = 0; j < t.ny; j++) {
      const row = Math.round((n - t.lat[j]) / STEP - 0.5);
      for (let i = 0; i < t.nx; i++) {
        const col = Math.round((t.lon[i] - w) / STEP - 0.5), v = t.z[j * t.nx + i];
        if (row >= 0 && row < ny && col >= 0 && col < nx) out[row * nx + col] = v === -99999 ? NaN : v;
      }
    }
  }
  let missing = 0, min = Infinity, max = -Infinity;
  for (const v of out) { if (!Number.isFinite(v)) missing++; else { if (v < min) min = v; if (v > max) max = v; } }
  if (missing) throw new Error(`${missing} cells not filled: the tiles do not tile the frame`);
  const meta = { w, s, e, n, nx, ny };
  writeFileSync(join(DIR, 'bathy.json'), JSON.stringify(meta) + '\n');
  writeFileSync(join(DIR, 'bathy.bin'), Buffer.from(out.buffer));
  console.log(`downloads/bathy/bathy.{json,bin}: ${nx} × ${ny} cells, ${JSON.stringify(meta)}, ${Math.round(min)} to ${Math.round(max)} m`);
}

// Bilinear depth at a point, as tools/terrain.mjs samples a grid.
function at(lon, lat) {
  const g = JSON.parse(readFileSync(join(DIR, 'bathy.json'), 'utf8'));
  const buf = readFileSync(join(DIR, 'bathy.bin')), d = new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4);
  if (lon > 0) lon -= 360;
  const x = ((lon - g.w) / (g.e - g.w)) * g.nx - 0.5, y = ((g.n - lat) / (g.n - g.s)) * g.ny - 0.5;
  if (x < 0 || y < 0 || x > g.nx - 1 || y > g.ny - 1) return NaN;
  const i = Math.min(g.nx - 2, Math.floor(x)), j = Math.min(g.ny - 2, Math.floor(y)), u = x - i, v = y - j, c = (a, b) => d[b * g.nx + a];
  return c(i, j) * (1 - u) * (1 - v) + c(i + 1, j) * u * (1 - v) + c(i, j + 1) * (1 - u) * v + c(i + 1, j + 1) * u * v;
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'at') {
  if (!existsSync(join(DIR, 'bathy.bin'))) build();
  for (const a of args) { const [lon, lat] = a.split(',').map(Number); console.log(`${a}\t${Math.round(at(lon, lat))} m`); }
} else build();
