// The three atolls today from OpenStreetMap (downloads/osm-midway-atolls-coastline.json,
// the answer to queries/osm-midway-atolls-coastline.overpassql; ODbL, © OpenStreetMap
// contributors): reef, islands, beaches as closed rings (a multipolygon's outer and
// inner rings: the reef's inner ring is the lagoon's edge), simplified to `TOL` m.
//   node research/atolls.mjs   prints each ring's size and writes downloads/atolls.json
// Longitudes stay as OSM gives them (all three atolls lie east of 180°, so no wrap).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const D = join(dirname(fileURLToPath(import.meta.url)), 'downloads');
const TOL = 5;
const els = JSON.parse(readFileSync(join(D, 'osm-midway-atolls-coastline.json'), 'utf8')).elements;
const r5 = (v) => Math.round(v * 1e5) / 1e5;
const key = (p) => `${p.lon},${p.lat}`;

// Join ways (arrays of {lat, lon}) end to end into closed rings.
function rings(ways) {
  const open = ways.map((w) => w.slice()), out = [];
  while (open.length) {
    let ring = open.shift();
    for (let grew = true; grew && key(ring[0]) !== key(ring[ring.length - 1]);) {
      grew = false;
      for (let i = 0; i < open.length; i++) {
        const w = open[i], end = key(ring[ring.length - 1]);
        if (key(w[0]) === end) ring = ring.concat(w.slice(1));
        else if (key(w[w.length - 1]) === end) ring = ring.concat(w.slice().reverse().slice(1));
        else continue;
        open.splice(i, 1); grew = true; break;
      }
    }
    out.push({ ring, closed: key(ring[0]) === key(ring[ring.length - 1]) });
  }
  return out;
}
function simplify(ll, lat0) {
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110540;
  const pts = ll.map((p) => [p.lon * kx, p.lat * ky]);
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  // Split a closed ring at its farthest point from the first.
  let far = 0; pts.forEach((p, i) => { if (Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]) > Math.hypot(pts[far][0] - pts[0][0], pts[far][1] - pts[0][1])) far = i; });
  keep[far] = 1;
  const stack = [[0, far], [far, pts.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop(); if (j <= i + 1) continue; let best = 0, k = -1;
    const [ax, ay] = pts[i], [bx, by] = pts[j], L = Math.hypot(bx - ax, by - ay) || 1;
    for (let m = i + 1; m < j; m++) { const d = Math.abs((bx - ax) * (ay - pts[m][1]) - (ax - pts[m][0]) * (by - ay)) / L; if (d > best) { best = d; k = m; } }
    if (best > TOL) { keep[k] = 1; stack.push([i, k], [k, j]); }
  }
  return ll.filter((_, i) => keep[i]).map((p) => [r5(p.lon), r5(p.lat)]);
}
const areaKm2 = (ring, lat0) => { const kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110540; let s = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) s += ring[j][0] * kx * ring[i][1] * ky - ring[i][0] * kx * ring[j][1] * ky; return Math.abs(s / 2) / 1e6; };

const ATOLLS = { Midway: [-177.46, 28.17, -177.29, 28.30], Kure: [-178.42, 28.36, -178.26, 28.47], 'Pearl and Hermes': [-176.08, 27.72, -175.68, 27.98] };
const atollOf = (g) => { const lon = g[0].lon, lat = g[0].lat; return Object.entries(ATOLLS).find(([, b]) => lon >= b[0] && lon <= b[2] && lat >= b[1] && lat <= b[3])?.[0]; };
const out = {};
for (const e of els) {
  const t = e.tags || {};
  if (t.place === 'archipelago') continue;   // the whole Hawaiian chain: not needed
  const kind = t.natural === 'coastline' ? 'coastline' : t.natural || (t.place ? 'island' : null);
  if (!kind || e.type === 'node' || ['bay', 'water', 'wetland'].includes(kind) && !t.name) continue;
  const parts = e.type === 'way' ? [{ ring: e.geometry, closed: key(e.geometry[0]) === key(e.geometry[e.geometry.length - 1]), role: 'outer' }]
    : ['outer', 'inner'].flatMap((role) => rings(e.members.filter((m) => m.role === role && m.geometry).map((m) => m.geometry)).map((r) => ({ ...r, role })));
  for (const { ring, closed, role } of parts) {
    const atoll = atollOf(ring); if (!atoll) continue;
    const simple = simplify(ring, ring[0].lat);
    const item = { osm: `${e.type}/${e.id}`, kind, role, name: t.name || null, closed, area_km2: closed ? +areaKm2(simple, ring[0].lat).toFixed(4) : null, ring: simple };
    (out[atoll] ||= []).push(item);
  }
}
for (const [atoll, items] of Object.entries(out)) {
  console.log(atoll);
  for (const i of items.sort((a, b) => (b.area_km2 || 0) - (a.area_km2 || 0))) console.log(`  ${i.osm.padEnd(18)} ${i.kind.padEnd(9)} ${i.role.padEnd(5)} ${(i.name || '').padEnd(22)} ${i.closed ? `${i.area_km2} km²` : 'open line'}, ${i.ring.length} points`);
}
writeFileSync(join(D, 'atolls.json'), JSON.stringify(out) + '\n');
console.log('downloads/atolls.json');
