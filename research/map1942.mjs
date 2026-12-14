// Midway as it was in June 1942, from Heinl's map "Midway Islands, June, 1942"
// (Marines at Midway, 1948, face p. 18), laid onto today's ground.
//   python3 -I research/map1942_mask.py   (first: the land mask from the scan)
//   node research/map1942.mjs             prints the fit, the outlines and the marks;
//                                         writes downloads/map1942.json
// Positions on the map are "overview" pixels: the scan (downloads/topo-heinl-map1-ia.jpg,
// 7576 px wide) scaled to 1263 px wide, x right and y down. They are read by eye
// (notes/topography.md, section 1.4). The map is fitted to today's ground by a
// similarity (scale, rotation, shift) through features that stand today
// (OpenStreetMap positions, downloads/osm-midway-features.json). Eastern Island,
// drawn some 170 m out of place against Sand Island, is fitted again on its own.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contours } from 'd3-contour';

const D = join(dirname(fileURLToPath(import.meta.url)), 'downloads');
const LON0 = -177.37, LAT0 = 28.21;
const kx = 111320 * Math.cos((LAT0 * Math.PI) / 180), ky = 110540;
const toM = ([lon, lat]) => [(lon - LON0) * kx, (lat - LAT0) * ky];
const toLL = ([x, y]) => [LON0 + x / kx, LAT0 + y / ky];
const r5 = (v) => Math.round(v * 1e5) / 1e5;

// Control points: [name, overview px, today's lon/lat (OpenStreetMap)].
const CONTROL = [
  ['Battery A (5-inch), Sand Island', [176.5, 704], [-177.38917, 28.20410]],     // OSM node "Battery A"
  ['Battery C (5-inch), Sand Island', [249.5, 548.5], [-177.38485, 28.21326]],   // OSM 'American Coastal Battery "Charlie"'
  ['Seaplane hangar, Sand Island', [443, 587], [-177.37123, 28.21140]],          // OSM "Seaplane Hangar" (ruins), centre of the footprint
  // The southern building of the cable station group (the 1903 buildings stand today; OSM maps one as "Cable House").
  ['Cable station, southern building', [342, 494], [-177.37864, 28.21567]],
];
// Checks (not in the fit).
const CHECK = [
  ['Battery D (3-inch), 3d Def Bn vs OSM \'American Coastal Battery "Dog"\'', [232, 623], [-177.38671, 28.20746]],
  ['Sand Island radar vs OSM bunker "Radar Hill"', [320, 531], [-177.37980, 28.21270]],
];

// Least-squares similarity: X = a u - b v + c, Y = b u + a v + d, with u = px, v = -py.
function fit(pts) {
  const n = pts.length; let su = 0, sv = 0, sx = 0, sy = 0;
  for (const [, [u, py], ll] of pts) { const [x, y] = toM(ll); su += u; sv += -py; sx += x; sy += y; }
  const mu = su / n, mv = sv / n, mx = sx / n, my = sy / n;
  let num1 = 0, num2 = 0, den = 0;
  for (const [, [u0, py], ll] of pts) {
    const u = u0 - mu, v = -py - mv, [x0, y0] = toM(ll), x = x0 - mx, y = y0 - my;
    num1 += u * x + v * y; num2 += u * y - v * x; den += u * u + v * v;
  }
  const a = num1 / den, b = num2 / den;
  return { a, b, c: mx - a * mu + b * mv, d: my - b * mu - a * mv };
}
const F = fit(CONTROL);
const px2m = ([u, py]) => [F.a * u - F.b * -py + F.c, F.b * u + F.a * -py + F.d];
const scale = Math.hypot(F.a, F.b), rot = (Math.atan2(F.b, F.a) * 180) / Math.PI;
console.log(`fit: ${scale.toFixed(3)} m per overview px (1000 yd = ${(914.4 / scale).toFixed(1)} px), rotation ${rot.toFixed(2)}°`);
for (const [name, p, ll] of [...CONTROL, ...CHECK]) {
  const [x, y] = px2m(p), [X, Y] = toM(ll);
  console.log(`  ${CONTROL.some((c) => c[0] === name) ? 'fit  ' : 'check'} ${name}: off by ${Math.hypot(x - X, y - Y).toFixed(0)} m (${(x - X).toFixed(0)} E, ${(y - Y).toFixed(0)} N)`);
}

// Outlines from the mask.
const pgm = readFileSync(join(D, 'map1942-mask.pgm'));
const head = pgm.toString('latin1', 0, 64).match(/^P5\s+(\d+)\s+(\d+)\s+255\s/);
const W = +head[1], H = +head[2], data = pgm.subarray(head[0].length);
const CELL = 7576 / 1263 / 3;   // mask cells per overview px
const area = (ring) => { let s = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) s += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]; return s / 2; };
function simplify(ring, tol) {   // Douglas-Peucker on a closed ring of metre points, split at the point farthest from the first
  const open = ring.slice(0, -1); let far = 0;
  open.forEach((p, i) => { if (Math.hypot(p[0] - open[0][0], p[1] - open[0][1]) > Math.hypot(open[far][0] - open[0][0], open[far][1] - open[0][1])) far = i; });
  const a = dp(open.slice(0, far + 1), tol), b = dp([...open.slice(far), open[0]], tol);
  return [...a, ...b.slice(1)];
}
function dp(pts, tol) {
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop(); let best = 0, k = -1;
    const [ax, ay] = pts[i], [bx, by] = pts[j], L = Math.hypot(bx - ax, by - ay) || 1;
    for (let m = i + 1; m < j; m++) { const d = Math.abs((bx - ax) * (ay - pts[m][1]) - (ax - pts[m][0]) * (by - ay)) / L; if (d > best) { best = d; k = m; } }
    if (best > tol) { keep[k] = 1; stack.push([i, k], [k, j]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const NAMES = { 1: 'Sand Island', 2: 'Eastern Island', 3: 'Islet north-west of Brooks Channel', 4: 'Spit Island (islet west of Eastern Island)' };
const raw = {};   // the outlines in metres by the Sand Island fit
for (const k of [1, 2, 3, 4]) {
  const grid = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) grid[i] = data[i] === k ? 1 : 0;
  const [mp] = contours().size([W, H]).thresholds([0.5])(grid);
  const ring = mp.coordinates.map((poly) => poly[0]).sort((p, q) => Math.abs(area(q)) - Math.abs(area(p)))[0];
  raw[k] = ring.map(([cx, cy]) => px2m([cx / CELL, cy / CELL]));
}

// Today's outlines from OpenStreetMap, for comparison.
const osm = JSON.parse(readFileSync(join(D, 'osm-midway-atolls-coastline.json'), 'utf8')).elements;
const osmRing = (pred) => {
  const e = osm.find(pred); if (!e) return null;
  const g = e.type === 'way' ? e.geometry : e.members.filter((m) => m.role === 'outer').flatMap((m) => m.geometry || []);
  return g.map((p) => toM([p.lon, p.lat]));
};
const centroid = (ring) => { let A = 0, cx = 0, cy = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]; A += f; cx += (ring[j][0] + ring[i][0]) * f; cy += (ring[j][1] + ring[i][1]) * f; } return [cx / (3 * A), cy / (3 * A)]; };
const inside = ([x, y], ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const bboxOf = (rings) => { const xs = rings.flat().map((p) => p[0]), ys = rings.flat().map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
// Shares of two outlines on a grid of `step` m: [both / either, both / a].
function overlap(a, b, step = 10) {
  const [x0, y0, x1, y1] = bboxOf([a, b]); let both = 0, either = 0, inA = 0;
  for (let x = x0; x <= x1; x += step) for (let y = y0; y <= y1; y += step) { const p = inside([x, y], a), q = inside([x, y], b); if (p && q) both++; if (p || q) either++; if (p) inA++; }
  return [both / either, both / inA];
}
const today = {
  1: osmRing((e) => e.type === 'relation' && e.tags?.name === 'Sand Island' && e.tags?.place === 'island' && e.tags?.source?.startsWith('NOAA')),
  2: osmRing((e) => e.type === 'way' && e.tags?.name === 'Eastern Island'),
  4: osmRing((e) => e.type === 'way' && e.tags?.name === 'Spit Island'),
};
{
  const [, share] = overlap(raw[1], today[1]);
  console.log(`Sand Island: 1942 map ${(Math.abs(area(raw[1])) / 1e6).toFixed(3)} km², today (OSM) ${(Math.abs(area(today[1])) / 1e6).toFixed(3)} km²; ${(share * 100).toFixed(0)} % of the 1942 island lies inside today's`);
}
// Eastern Island is drawn some 300 m too far north-east of Sand Island on the map
// (its own outline matches today's): fit the eastern part again, shape to shape,
// against today's Eastern Island (rotation and scale about its centre, then its
// centre onto today's).
const cE = centroid(raw[2]), cT = centroid(today[2]);
let bestE = null;
for (let rotD = -8; rotD <= 8; rotD += 1) for (let sc = 0.9; sc <= 1.101; sc += 0.02) {
  const t = rotD * Math.PI / 180, ca = Math.cos(t) * sc, sa = Math.sin(t) * sc;
  const f = ([x, y]) => [cT[0] + ca * (x - cE[0]) - sa * (y - cE[1]), cT[1] + sa * (x - cE[0]) + ca * (y - cE[1])];
  const [iou] = overlap(raw[2].map(f), today[2], 15);
  if (!bestE || iou > bestE.iou) bestE = { iou, rotD, sc, f };
}
const eastAdj = bestE.f;
console.log(`Eastern Island: 1942 map ${(Math.abs(area(raw[2])) / 1e6).toFixed(3)} km², today (OSM) ${(Math.abs(area(today[2])) / 1e6).toFixed(3)} km²; drawn ${(cE[0] - cT[0]).toFixed(0)} m E, ${(cE[1] - cT[1]).toFixed(0)} m N of today's; refitted: turned ${bestE.rotD}°, scaled ${bestE.sc.toFixed(2)}, overlap with today's ${(bestE.iou * 100).toFixed(0)} %`);
const EAST_X = 600;   // overview px: marks east of this are on Eastern Island's side
const pxToM = (p) => (p[0] > EAST_X ? eastAdj(px2m(p)) : px2m(p));
const pxToLL = (p) => toLL(pxToM(p));
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const fixed = { 1: raw[1], 2: raw[2].map(eastAdj), 4: raw[4].map(eastAdj), 3: raw[3].map((p) => mid(p, eastAdj(p))) };
{
  const [iou] = overlap(fixed[4], today[4], 5);
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  console.log(`Spit Island: 1942 map ${Math.round(Math.abs(area(fixed[4])))} m², today ${Math.round(Math.abs(area(today[4])))} m²; centres ${d(centroid(fixed[4]), centroid(today[4])).toFixed(0)} m apart; overlap ${(iou * 100).toFixed(0)} %`);
}
const outlines = {};
for (const k of [1, 2, 3, 4]) {
  const simple = simplify(fixed[k], k <= 2 ? 8 : 3);
  outlines[k] = { name: NAMES[k], area_m2: Math.round(Math.abs(area(fixed[k]))), ring: simple.map((p) => toLL(p).map(r5)) };
}

// Marks read off the map (overview px). Kinds: gun battery, command post, radar, building, tanks, runway.
const MARKS = [
  // Sand Island
  ['3-inch Navy battery (by the cable station)', 'battery', [300, 482]],
  ['Battery F (3-inch AA), 6th Def Bn', 'battery', [495, 490]],
  ['Battery C (5-inch), 6th Def Bn', 'battery', [249.5, 548.5]],
  ['Battery D (3-inch AA), 3d Def Bn', 'battery', [232, 623]],
  ['Battery A (5-inch), 6th Def Bn', 'battery', [176.5, 704]],
  ['7-inch battery (Sand Island)', 'battery', [209, 757]],
  ['Battery D (3-inch AA), 6th Def Bn', 'battery', [331, 708]],
  ['Cable station (Commercial Pacific Cable Co., 1903)', 'building', [343, 480]],
  ['Fuel tanks, north (the diesel/fuel-oil tanks burnt on 4 June)', 'tanks', [410, 477]],
  ['Pan American hotel (PAA)', 'building', [392, 523]],
  ['Radar (Sand Island)', 'radar', [320, 531]],
  ['Seaplane hangar (large steel hangar)', 'building', [443, 587]],
  ['Second hangar / shops west of it', 'building', [418, 591]],
  ['Fuel tanks, south', 'tanks', [390, 662]],
  ['Radio station', 'building', [225, 697]],
  ['6th Def Bn command posts (CP, AA group, seacoast group): end of the leader line', 'command post', [281, 630]],
  // Eastern Island
  ['Eastern Island command post, 6th Def Bn (end of the leader line)', 'command post', [1068, 555]],
  ['MAG-22 command post', 'command post', [1142, 545]],
  ['Battery B (5-inch), 6th Def Bn', 'battery', [1128, 493]],
  ['Battery F (3-inch AA), 3d Def Bn', 'battery', [1105, 503]],
  ['Battery E (3-inch AA), 6th Def Bn', 'battery', [1172, 583]],
  ['Battery E (3-inch AA), 3d Def Bn', 'battery', [1122, 640]],
  ['7-inch battery (Eastern Island)', 'battery', [953, 656]],
  ['3-inch Navy battery (Eastern Island)', 'battery', [908, 653]],
  ['Power plant', 'building', [1007, 607]],
  ['Mess hall', 'building', [986, 610]],
];
// Runway centre lines (overview px), read on the zoomed scan.
const RUNWAYS = [
  ['Runway along the island (WSW-ENE), the longest', [[937, 642], [1138, 586]]],
  ['Runway NE-SW', [[1138, 511], [994, 650]]],
  ['Runway NW-SE', [[1081, 525], [1188, 625]]],
];
console.log('\nMarks (lon, lat):');
const marks = MARKS.map(([name, kind, p]) => { const ll = pxToLL(p).map(r5); console.log(`  [${ll[0].toFixed(5)}, ${ll[1].toFixed(5)}]  ${kind}: ${name}`); return { name, kind, at: ll }; });
console.log('\nRunways:');
const runways = RUNWAYS.map(([name, line]) => {
  const ll = line.map((p) => pxToLL(p).map(r5)), [a, b] = line.map(pxToM);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), brg = ((Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI + 360) % 180;
  console.log(`  ${name}: ${JSON.stringify(ll)}  ${Math.round(len)} m (${Math.round(len / 0.3048)} ft), bearing ${brg.toFixed(0)}°`);
  return { name, line: ll, length_m: Math.round(len) };
});
console.log('\nOutlines:');
for (const k of [1, 2, 3, 4]) console.log(`  ${outlines[k].name}: ${outlines[k].ring.length} points, ${(outlines[k].area_m2 / 1e6).toFixed(3)} km²\n    ${JSON.stringify(outlines[k].ring)}`);
writeFileSync(join(D, 'map1942.json'), JSON.stringify({ fit: { m_per_px: scale, rotation_deg: rot, eastern: { turned_deg: bestE.rotD, scaled: bestE.sc, overlap: bestE.iou } }, outlines, marks, runways }, null, 1) + '\n');
console.log('\ndownloads/map1942.json');
