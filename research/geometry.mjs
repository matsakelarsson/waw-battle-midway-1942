// The sea, the atolls and the sea floor of the battle, as notes/topography.md
// decides:
// - the open sea, the Pacific, as one water area reaching far past the frame,
//   with the islands left out of it as holes;
// - Midway Atoll as it stood on 4 June 1942: Sand Island's outline and the
//   islet by Brooks Channel from Heinl's Map 1 laid on today's ground
//   (downloads/map1942.json, research/map1942.mjs), Eastern Island from
//   today's OpenStreetMap outline (it has changed little), the 1942 runways,
//   guns, posts, tanks and buildings from Map 1 (topography.md 1.4-1.6, 5);
// - the reefs of Midway, Kure and Pearl and Hermes from OpenStreetMap
//   (downloads/atolls.json, research/atolls.mjs) as shoals: the line of
//   breakers round a pale lagoon; Green Island (Kure) bare, as in 1942;
// - lines of equal depth at 200, 1,000, 2,000 and 4,000 m from ETOPO 2022
//   (downloads/bathy/bathy.{json,bin}, research/bathy.mjs), smoothed to about
//   2 km so the abyssal hills do not wiggle them (topography.md 3.3); and the
//   names of the two guyots that come near the surface, Ladd and Nero.
//   node research/geometry.mjs   (assemble.mjs runs it, into downloads/geometry.json)
import { readFileSync, writeFileSync } from 'node:fs';
import { contours } from 'd3-contour';
import { item, raw } from '../tools/research/features.mjs';

const here = (f) => new URL(f, import.meta.url).pathname;
const map42 = JSON.parse(readFileSync(here('downloads/map1942.json'), 'utf8'));
const atolls = JSON.parse(readFileSync(here('downloads/atolls.json'), 'utf8'));
const f5 = (n) => Number(n.toFixed(5));
const ring = (r) => `[${r.map(([x, y]) => `[${f5(x)}, ${f5(y)}]`).join(', ')}]`;
const poly = (rings) => raw(`[${rings.map(ring).join(', ')}]`);
const pt = ([x, y]) => raw(`[${f5(x)}, ${f5(y)}]`);
const features = [], areas = [];
const F = (o) => features.push(`    - ${item(o)}`);
const osm = (atoll, pred) => atolls[atoll].filter(pred);
const closeRing = (r) => (r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1] ? r : [...r, r[0]]);

// ---- The land: the islands as they stood in 1942.
const sand = map42.outlines['1'].ring;
const islet = map42.outlines['3'].ring;
const eastern = osm('Midway', (r) => r.osm === 'way/42062497')[0].ring;
const green = osm('Kure', (r) => r.osm === 'relation/17494085')[0].ring;
const kureSand = osm('Kure', (r) => r.osm === 'relation/17494112')[0].ring;
// Pearl and Hermes: the named islets of today (they shift; topography.md 2.2), and the larger nameless ones.
const ph = osm('Pearl and Hermes', (r) => r.kind === 'coastline' && r.role === 'outer' && r.area_km2 != null && r.area_km2 >= 0.001).map((r) => r.ring);
const land = [sand, islet, eastern, green, kureSand, ...ph].map(closeRing);

// ---- The sea: a box far past the frame (the view is 620 × 480 km round [-177.9, 29.95]; the map may zoom out
// to show some 900 km), with the islands as holes, so nothing but sea shows however far out the map is drawn.
const box = [[-189, 20], [-167, 20], [-167, 40], [-189, 40], [-189, 20]];
F({ kind: 'water', name: 'Pacific Ocean', aliases: ['the Pacific', 'the open sea'], named: false, polygons: poly([box, ...land]), source: 'The open ocean; the islands left out of it are those of notes/topography.md 1.4, 2 and 5' });

// ---- The reefs and lagoons: shoals over the sea, with the islands as holes.
const reef = (atoll, id) => closeRing(osm(atoll, (r) => r.osm === id && r.role === 'outer')[0].ring);
F({ kind: 'shoal', name: 'Midway reef and lagoon', aliases: ['the lagoon', 'the reef'], named: false, polygons: poly([reef('Midway', 'relation/7526657'), closeRing(sand), closeRing(eastern), closeRing(islet)]), text: 'A ring of coral reef about 9 km across round a shallow lagoon, open to the sea on the west and cut by the dredged Brooks Channel (300 ft wide in 1942) to the seaplane base on Sand Island.', source: 'OpenStreetMap reef (relation 7526657) as the line of breakers, the lagoon inside it (notes/topography.md 1.1, 4)' });
F({ kind: 'shoal', name: 'Kure reef and lagoon', named: false, polygons: poly([reef('Kure', 'relation/9422006'), closeRing(green), closeRing(kureSand)]), text: 'A nearly round barrier reef about 10 km across round a shallow lagoon; nothing was built on it in 1942.', source: 'OpenStreetMap (relation 9422006; notes/topography.md 2.1)' });
F({ kind: 'shoal', name: 'Pearl and Hermes reef', named: false, polygons: poly([reef('Pearl and Hermes', 'relation/20678066'), ...ph.map(closeRing)]), text: 'A wide reef with a few low sand islets that the sea washes over; uninhabited in 1942.', source: 'OpenStreetMap (relation 20678066; notes/topography.md 2.2)' });

// ---- Names of the atolls and islands.
const mid = (r) => { const s = r.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]); return [s[0] / r.length, s[1] / r.length]; };
F({ kind: 'island', name: 'Midway Atoll', at: pt([-177.36, 28.19]), source: 'notes/topography.md 1.1' });
F({ kind: 'island', name: 'Kure Atoll', aliases: ['Kure'], at: pt([-178.33, 28.43]), source: 'notes/topography.md 2.1' });
F({ kind: 'island', name: 'Pearl and Hermes Atoll', aliases: ['Pearl and Hermes'], at: pt([-175.85, 27.86]), source: 'notes/topography.md 2.2' });
// The islands: ground areas with a label, named close in only (they would crowd the atoll's name far out).
const A = (o) => areas.push(`      - ${item({ ...o, label: o.name })}`);
A({ kind: 'sand', name: 'Sand Island', polygons: poly([closeRing(sand)]), text: 'The larger island, 3.6 km² in 1942: the seaplane base and its hangars, the fuel tanks, the 6th Defense Battalion\'s command posts and most of its guns, the radar, the old cable station (the hospital) and the Pan American hotel.', source: "Heinl 1948, Map 1, laid on today's ground (notes/topography.md 1.2, 1.4, 5)", estimate: true });
A({ kind: 'sand', name: 'Eastern Island', polygons: poly([closeRing(eastern)]), text: 'The airfield: three runways of coral, 300 ft wide, MAG-22\'s command post and its fighters and bombers; the power plant and the Marine mess hall on the north shore.', source: "Today's OpenStreetMap outline (way 42062497), which Map 1 matches (notes/topography.md 1.3, 5)" });
A({ kind: 'sand', name: 'Green Island', polygons: poly([closeRing(green)]), text: 'Kure\'s only island of any size, bare in 1942.', source: 'OpenStreetMap (notes/topography.md 2.1)' });

// ---- Eastern Island's runways (Map 1; Bases 1947: 300 ft wide).
for (const r of map42.runways) F({ kind: 'runway', name: r.name.replace(/^Runway /, 'Runway ').replace(/, the longest$/, ''), named: false, line: raw(ring(r.line)), width_m: 91, source: 'Heinl 1948, Map 1; width Bases 1947 p. 155 (notes/topography.md 1.5)', estimate: true });

// ---- What stood on the islands (Map 1): guns, posts, the radar, tanks and buildings.
const square = ([lon, lat], w, h = w) => { const dx = w / 2 / (111320 * Math.cos((lat * Math.PI) / 180)), dy = h / 2 / 110540; return [[lon - dx, lat - dy], [lon + dx, lat - dy], [lon + dx, lat + dy], [lon - dx, lat + dy], [lon - dx, lat - dy]]; };
const text = {
  'Fuel tanks, north (the diesel/fuel-oil tanks burnt on 4 June)': ['Fuel-oil tanks (north)', 'Set on fire by the level bombers (\"Tanks on fire\" at 06:44); still burning that night, when the returning Marine bombers homed on them (Heinl 1948, pp. 30-31, 39).'],
  'Fuel tanks, south': ['Fuel tanks (south)', null],
  'Seaplane hangar (large steel hangar)': ['Seaplane hangar', 'The big steel hangar of the seaplane base, bombed and set on fire by the level bombers (Heinl 1948, p. 31).'],
  'Second hangar / shops west of it': ['Shops', null],
  'Cable station (Commercial Pacific Cable Co., 1903)': ['Cable station', 'The cable company\'s buildings of 1903; three of the four housed the naval hospital, which the raid destroyed (Bases 1947, p. 156).'],
  'Pan American hotel (PAA)': ['Pan American hotel', null],
  'Radio station': ['Radio station', null],
  'Power plant': ['Power plant', 'Eastern Island\'s powerhouse: two 805-kg bombs destroyed nearly all of it (Heinl 1948, p. 32).'],
  'Mess hall': ['Mess hall', 'The Marine mess hall, galley and post exchange, destroyed by the Akagi\'s dive bombers, who took them for hangars (Heinl 1948, p. 31).'],
};
for (const k of map42.marks) {
  const src = 'Heinl 1948, Map 1, laid on today\'s ground; good to about 100-150 m (notes/topography.md 1.4, 1.5)';
  if (k.kind === 'battery') F({ kind: 'battery', name: k.name.replace(/, 6th Def Bn$/, ' (6th Defense Battalion)').replace(/, 3d Def Bn$/, ' (3d Defense Battalion)').replace(/^Battery (\w) \(([^)]+)\) \((.+)\)$/, 'Battery $1, $2, $3'), at: pt(k.at), source: src, estimate: true });
  else if (k.kind === 'command post') F({ kind: 'strongpoint', name: k.name.startsWith('MAG-22') ? 'MAG-22 command post' : k.name.startsWith('Eastern') ? 'Eastern Island command post' : '6th Defense Battalion command posts', at: pt(k.at), text: k.name.startsWith('Eastern') ? 'A direct hit at the end of the raid killed the sector commander, Major William W. Benson (Heinl 1948, p. 32).' : undefined, source: src, estimate: true });
  else if (k.kind === 'radar') F({ kind: 'strongpoint', name: 'Midway radar station (SCR-270)', at: pt(k.at), text: 'The 6th Defense Battalion\'s early-warning radar, which found the raid 93 miles out at 05:53 (notes/chronology.md B12).', source: src, estimate: true });
  else {
    const [name, t] = text[k.name] || [k.name, null];
    const size = k.kind === 'tanks' ? [120, 70] : name === 'Seaplane hangar' ? [90, 60] : name === 'Cable station' ? [70, 50] : [50, 35];
    F({ kind: 'building', name, polygons: poly([square(k.at, ...size)]), text: t ?? undefined, source: src, estimate: true });
  }
}

// ---- Depths: ETOPO 2022 15″ averaged over 8 × 8 cells (2 arc-minutes, about 3.5 km), then contoured.
const B = JSON.parse(readFileSync(here('downloads/bathy/bathy.json'), 'utf8'));
const buf = readFileSync(here('downloads/bathy/bathy.bin')), Z = new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4);
const K = 8, NX = Math.floor(B.nx / K), NY = Math.floor(B.ny / K), D = new Float64Array(NX * NY);
for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
  let s = 0; for (let b = 0; b < K; b++) for (let a = 0; a < K; a++) s += Z[(j * K + b) * B.nx + i * K + a];
  D[j * NX + i] = s / (K * K);
}
const back = ([x, y]) => [B.w + (x / NX) * (B.e - B.w), B.n - (y / NY) * (B.n - B.s)];
const kx = 111320 * Math.cos((30 * Math.PI) / 180), ky = 110540;
const simplify = (pts, tol) => {
  if (pts.length < 3) return pts;
  const m = pts.map(([x, y]) => [x * kx, y * ky]), keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let best = 0, bi = -1;
    const [ax, ay] = m[a], [bx, by] = m[b], L = Math.hypot(bx - ax, by - ay);
    for (let k = a + 1; k < b; k++) { const [px, py] = m[k]; const d = L ? Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / L : Math.hypot(px - ax, py - ay); if (d > best) { best = d; bi = k; } }
    if (best > tol) { keep[bi] = 1; stack.push([a, bi], [bi, b]); }
  }
  return pts.filter((_, k) => keep[k]);
};
for (const depth of [200, 1000, 2000, 4000]) {
  const [mp] = contours().size([NX, NY]).thresholds([-depth])(D);
  const lines = [];
  for (const p of mp.coordinates) for (const r of p) {
    // Along the sea only: the grid's edge is no line of depth.
    let cur = [];
    for (const q of r) {
      const edge = q[0] < 1 || q[1] < 1 || q[0] > NX - 1 || q[1] > NY - 1;
      if (edge) { if (cur.length > 2) lines.push(cur); cur = []; } else cur.push(back(q));
    }
    if (cur.length > 2) lines.push(cur);
  }
  const kept = lines.map((l) => simplify(l, 400)).filter((l) => l.length > 2);
  const len = (l) => l.slice(1).reduce((s, p, i) => s + Math.hypot((p[0] - l[i][0]) * kx, (p[1] - l[i][1]) * ky), 0);
  // Far out the small rings round each abyssal hill are noise: keep the long lines, and round the atolls the 200 m.
  const big = kept.filter((l) => len(l) > ({ 200: 8000, 1000: 30000, 2000: 40000, 4000: 60000 })[depth]);
  process.stderr.write(`${depth} m: ${big.length} lines, ${Math.round(big.reduce((a, l) => a + len(l), 0) / 1000)} km\n`);
  F({ kind: 'depth', name: `${depth.toLocaleString('en-GB')} m`, lines: raw(`[${big.map(ring).join(', ')}]`), source: `ETOPO 2022 15″ (NOAA NCEI, CC0), averaged over 2′; the sea floor has not changed since 1942 (notes/topography.md 3)` });
}
F({ kind: 'hill', name: 'Ladd Seamount', at: pt([-176.669, 28.502]), text: 'A guyot whose flat top lies 64 m down.', source: 'notes/topography.md 3.2' });
F({ kind: 'hill', name: 'Nero Seamount', at: pt([-177.965, 27.965]), text: 'A guyot whose flat top lies 67 m down.', source: 'notes/topography.md 3.2' });

writeFileSync(here('downloads/geometry.json'), JSON.stringify({ excludes: [], areas, features }));
process.stderr.write(`${features.length} features, ${areas.length} areas\n`);
