// The ships, flights and people of battle.yaml: the Battle of Midway, 03:30 on
// 4 June to 06:00 on 7 June 1942, Midway's clock (UTC−12). Prints JSON
// { units, people } for tools/research/assemble.mjs; run from the battle's root.
//
// Where it comes from:
// - Ship tracks: research/anchors.mjs (the anchor table of notes/positions.md:
//   Bates's plates, the attested fixes, the 10:22 formation), with
//   notes/positions.md 2–6 for courses, speeds, the cripples and the tow.
// - Ships, sizes, captains, groups, fates: notes/forces.md 2–3; formations and
//   frontages forces.md 6. Crews are not in the notes: the class complements
//   used here are estimates (the one attested is Hammann's 241, Morison).
// - Flights: notes/airops.md (every flight, section by section; speeds by type
//   in section G), forces.md 4–5; times as chronology.md draws them (D1–D7).
// - People: notes/people.md, with chronology.md and airops.md for the times.
//
// How it lays things out (metres east and north of the view's centre, lib.mjs):
// - The Kidō Butai: a guide on Bates's track (anchors 03:54–10:22, with a turn
//   to 300° at 10:12 from positions.md 2), the four carriers in a box 7 km
//   across round it (Akagi on the guide; at 10:22 the inferred formation of
//   FORMATION_1022), the battleships, cruisers and destroyers in a ring 8–12 km
//   out. Offsets are kept in the earth's frame (the ring turns together). Under
//   air attack a carrier S-turns about her station (45° legs, positions.md 6).
//   After 10:22 the three cripples go as positions.md 2 adopts; Hiryū takes
//   the screen north on her own anchor track; the destroyers told off to the
//   cripples stand by them, scuttle them, and run north-west out of the frame.
// - TF 16 and TF 17: guides on Bates's tracks; Enterprise's and Hornet's groups
//   (Morison's split, forces.md 3) a few miles apart, cruisers 2 km and
//   destroyers 3–3.5 km round each carrier. Yorktown leaves TF 17's guide at
//   11:50; her screen circles her at 2,000 yd while she is stopped. Her tow is
//   drawn to the 1998 wreck, where she sinks (positions.md 3).
// - Flights: one formation per squadron or strike element, taking off from a
//   carrier or Midway, forming up over it, flying the courses and times of
//   airops.md, attacking a ship where she is drawn at that minute, and landing
//   (then gone) or ditching (destroyed, then gone).
// - Corners sharper than 100° are cut by two points (a ship cannot reverse in
//   place); each point's note ends with the note it comes from.
import { ANCHORS, B, FORMATION_1022, PLACES } from './anchors.mjs';
import {
  T, xy, add, sub, mul, lerp, dir, dist, bearing, mins, tm, ship, flight, orbit, shipAt, off, here, ev, emit,
  checkFlights, SPEEDS, warn, KT, shipOf, ships, flights,
} from './lib.mjs';

// ---- Time and place helpers ------------------------------------------------
const M = (t) => (typeof t === 'number' ? t : mins(t));
/** An anchors.mjs time ("1942-06-05T01:12", or "…T24:00") as minutes from midnight of 4 June. */
const isoM = (s) => (+s.slice(8, 10) - 4) * 1440 + +s.slice(11, 13) * 60 + +s.slice(14, 16);
/** An anchor's place in metres: body and tracks time. */
const anc = (body, t) => {
  const a = ANCHORS.find((x) => x.body === body && isoM(x.t) === M(t));
  if (!a) throw new Error(`no anchor ${body} ${t}`);
  return xy(a.p);
};
const plate = (name) => { if (!B[name]) throw new Error(`no reading ${name}`); return xy(B[name]); };
const km = (x, y) => [x * 1000, y * 1000];
const ang = (a, b) => ((((b - a) % 360) + 540) % 360) - 180;
const pol = (r, deg) => mul(dir(deg), r);
const FX = 310000, FY = 240000;   // half the frame (620 × 480 km)

/** A path: points [t, place] straight between them; pos(t), course(t), speed(t) (m a minute). */
function path(pts) {
  const g = pts.map(([t, at]) => ({ m: M(t), at })).sort((a, b) => a.m - b.m);
  const seg = (m) => { let i = 0; while (i < g.length - 2 && g[i + 1].m <= m) i++; return i; };
  const pos = (t) => {
    const m = M(t);
    if (m <= g[0].m) return g[0].at;
    if (m >= g.at(-1).m) return g.at(-1).at;
    const i = seg(m), a = g[i], b = g[i + 1];
    return lerp(a.at, b.at, (m - a.m) / (b.m - a.m));
  };
  const course = (t) => { const i = seg(M(t)); return bearing(g[i].at, g[i + 1].at); };
  const speed = (t) => { const i = seg(M(t)); return dist(g[i].at, g[i + 1].at) / (g[i + 1].m - g[i].m); };
  return { g, pos, course, speed, times: g.map((p) => p.m) };
}
/** Points following path P with an offset (a vector or a function of minutes) from t0 to t1: at P's corners, and every `step` minutes if given. */
function follow(P, offset, t0, t1, step = 0) {
  const a = M(t0), b = M(t1), o = typeof offset === 'function' ? offset : () => offset, ms = new Set([a, b]);
  for (const m of P.times) if (m > a && m < b) ms.add(m);
  // Extra points every `step` minutes while the offset changes, but none within 12 minutes of a corner (the site
  // draws the bend there, and the loop of a ship coming about needs the room).
  const near = (m) => P.times.some((c) => Math.abs(c - m) < 12) || m - a < 12 || b - m < 12;
  if (step) for (let m = a + step; m < b; m += step) if (!near(m) && dist(o(m - step), o(m + step)) > 1) ms.add(m);
  return [...ms].sort((x, y) => x - y).map((m) => [m, add(P.pos(m), o(m))]);
}
/**
 * S-turns about a station (path P plus offset) from t0 to t1: legs up to `deg` off the course, as wide as the
 * ship's top speed `vmax` (m a minute) allows, and at least 2.6 km long (so the site can draw each bend).
 */
function zig(P, offset, t0, t1, vmax, deg = 40) {
  const a = M(t0), b = M(t1), o = typeof offset === 'function' ? offset : () => offset, out = [];
  const vG = Math.max(1, dist(P.pos(a), P.pos(b)) / (b - a));
  deg = Math.min(deg, (Math.acos(Math.min(1, vG / vmax)) * 180) / Math.PI - 2);
  if (deg < 10) return follow(P, offset, a, b, 4);
  const n = Math.max(2, Math.floor((b - a) / Math.max(4, (2600 * Math.cos((deg * Math.PI) / 180)) / vG)));
  for (let k = 0; k <= n; k++) {
    const m = a + ((b - a) * k) / n, c = P.course(m), A = (vG * ((b - a) / n) * Math.tan((deg * Math.PI) / 180)) / 2;
    const side = k === 0 || k === n ? 0 : k % 2 ? 1 : -1;
    out.push([Math.round(m), add(add(P.pos(m), o(m)), pol(A * side, c + 90))]);
  }
  return out;
}
/** Points on a circle round `centre` (a place, or a function of minutes) from t0 to t1, `r` metres, `per` minutes a round, every `stepDeg`. */
function ring(centre, t0, t1, r, per, phase = 0, sense = 1, stepDeg = 30) {
  const a = M(t0), b = M(t1), out = [], c = typeof centre === 'function' ? centre : () => centre;
  const dm = Math.max(1, Math.round((per * stepDeg) / 360));
  for (let m = a; m <= b; m += dm) out.push([m, add(c(m), pol(r, phase + (sense * 360 * (m - a)) / per))]);
  return out;
}
/** Where a run from `at` on `course` at v m/min leaves the frame (1.5 km past its edge): [minutes, place]. */
function exit(at, m, course, v) {
  const d = dir(course), s = [];
  if (d[0] > 1e-6) s.push((FX + 1500 - at[0]) / d[0]); if (d[0] < -1e-6) s.push((-FX - 1500 - at[0]) / d[0]);
  if (d[1] > 1e-6) s.push((FY + 1500 - at[1]) / d[1]); if (d[1] < -1e-6) s.push((-FY - 1500 - at[1]) / d[1]);
  const L = Math.min(...s.filter((x) => x > 0));
  return [Math.round(M(m) + L / v), add(at, pol(L, course))];
}
/** Raw place of a list of [t, place] at t (straight between points). */
function rawAt(pts, t) {
  const m = M(t), g = pts.map(([q, at]) => [M(q), at]).sort((a, b) => a[0] - b[0]);
  if (m <= g[0][0]) return g[0][1];
  for (let i = 0; i < g.length - 1; i++) if (m <= g[i + 1][0]) return lerp(g[i][1], g[i + 1][1], (m - g[i][0]) / (g[i + 1][0] - g[i][0]));
  return g.at(-1)[1];
}

// ---- Ships ---------------------------------------------------------------
// [id, side, name, short, type, length, beam, crew (estimate unless said), commander, named]: forces.md 2-3.
const SHIP_DATA = {
  akagi: ['jp', 'Akagi', 'Akagi', 'carrier', 260.67, 31.32, 1630, 'aoki'],
  kaga: ['jp', 'Kaga', 'Kaga', 'carrier', 247.65, 32.5, 1708, 'okada'],
  soryu: ['jp', 'Sōryū', 'Sōryū', 'carrier', 227.5, 21.3, 1100, 'yanagimoto'],
  hiryu: ['jp', 'Hiryū', 'Hiryū', 'carrier', 227.4, 22.3, 1100, 'kaku'],
  haruna: ['jp', 'Haruna', 'Haruna', 'ship', 222, 31, 1360, null],
  kirishima: ['jp', 'Kirishima', 'Kirishima', 'ship', 222.65, 31.02, 1360, null],
  tone: ['jp', 'Tone', 'Tone', 'ship', 201.6, 19.4, 874, 'abe'],
  chikuma: ['jp', 'Chikuma', 'Chikuma', 'ship', 201.6, 19.4, 874, null],
  nagara: ['jp', 'Nagara', 'Nagara', 'ship', 162.1, 14.2, 450, 'kimura'],
  arashi: ['jp', 'Arashi', 'Arashi', 'ship', 118.5, 10.8, 240, 'aruga'],
  nowaki: ['jp', 'Nowaki', 'Nowaki', 'ship', 118.5, 10.8, 240, null, false],
  hagikaze: ['jp', 'Hagikaze', 'Hagikaze', 'ship', 118.5, 10.8, 240, null, false],
  maikaze: ['jp', 'Maikaze', 'Maikaze', 'ship', 118.5, 10.8, 240, null, false],
  isokaze: ['jp', 'Isokaze', 'Isokaze', 'ship', 118.5, 10.8, 240, null, false],
  hamakaze: ['jp', 'Hamakaze', 'Hamakaze', 'ship', 118.5, 10.8, 240, null, false],
  urakaze: ['jp', 'Urakaze', 'Urakaze', 'ship', 118.5, 10.8, 240, null, false],
  tanikaze: ['jp', 'Tanikaze', 'Tanikaze', 'ship', 118.5, 10.8, 240, null, false],
  kazagumo: ['jp', 'Kazagumo', 'Kazagumo', 'ship', 119.15, 10.8, 228, null, false],
  yugumo: ['jp', 'Yūgumo', 'Yūgumo', 'ship', 119.15, 10.8, 228, null, false],
  makigumo: ['jp', 'Makigumo', 'Makigumo', 'ship', 119.15, 10.8, 228, null, false],
  kumano: ['jp', 'Kumano', 'Kumano', 'ship', 201.6, 20.6, 850, 'kurita'],
  suzuya: ['jp', 'Suzuya', 'Suzuya', 'ship', 200.6, 20.2, 850, null],
  mikuma: ['jp', 'Mikuma', 'Mikuma', 'ship', 198, 20.2, 850, 'sakiyama'],
  mogami: ['jp', 'Mogami', 'Mogami', 'ship', 198, 20.2, 850, 'soji'],
  asashio: ['jp', 'Asashio', 'Asashio', 'ship', 118.3, 10.3, 230, null, false],
  arashio: ['jp', 'Arashio', 'Arashio', 'ship', 118.3, 10.3, 230, null, false],
  'i-168': ['jp', 'I-168', 'I-168', 'submarine', 98.4, 8.2, 70, 'tanabe'],
  enterprise: ['us', 'Enterprise', 'Enterprise', 'carrier', 246.7, 25.3, 2200, 'murray'],
  hornet: ['us', 'Hornet', 'Hornet', 'carrier', 251.4, 25.4, 2200, 'mitscher'],
  yorktown: ['us', 'Yorktown', 'Yorktown', 'carrier', 251.4, 25.4, 2200, 'buckmaster'],
  northampton: ['us', 'Northampton', 'Northampton', 'ship', 183.0, 20.1, 1000, null, false],
  pensacola: ['us', 'Pensacola', 'Pensacola', 'ship', 178.5, 19.9, 1000, null, false],
  vincennes: ['us', 'Vincennes', 'Vincennes', 'ship', 179.2, 18.8, 950, null, false],
  minneapolis: ['us', 'Minneapolis', 'Minneapolis', 'ship', 179.2, 18.8, 950, null, false],
  'new-orleans': ['us', 'New Orleans', 'New Orleans', 'ship', 179.2, 18.8, 950, null, false],
  atlanta: ['us', 'Atlanta', 'Atlanta', 'ship', 165.0, 16.2, 670, null, false],
  phelps: ['us', 'Phelps', 'Phelps', 'ship', 116.0, 11.0, 200, null, false],
  worden: ['us', 'Worden', 'Worden', 'ship', 104.0, 10.4, 160, null, false],
  monaghan: ['us', 'Monaghan', 'Monaghan', 'ship', 104.0, 10.4, 160, null, false],
  aylwin: ['us', 'Aylwin', 'Aylwin', 'ship', 104.0, 10.4, 160, null, false],
  balch: ['us', 'Balch', 'Balch', 'ship', 116.2, 11.3, 200, null, false],
  conyngham: ['us', 'Conyngham', 'Conyngham', 'ship', 104, 10.7, 160, null, false],
  benham: ['us', 'Benham', 'Benham', 'ship', 103.9, 10.8, 185, null, false],
  ellet: ['us', 'Ellet', 'Ellet', 'ship', 104.0, 10.8, 185, null, false],
  maury: ['us', 'Maury', 'Maury', 'ship', 104.0, 10.9, 160, null, false],
  astoria: ['us', 'Astoria', 'Astoria', 'ship', 179.2, 18.8, 950, null],
  portland: ['us', 'Portland', 'Portland', 'ship', 186.0, 20.1, 950, null, false],
  hammann: ['us', 'Hammann', 'Hammann', 'ship', 106.2, 11.0, 241, 'arnold-true'],
  hughes: ['us', 'Hughes', 'Hughes', 'ship', 106.2, 11.0, 190, null, false],
  morris: ['us', 'Morris', 'Morris', 'ship', 106.2, 11.0, 190, null, false],
  anderson: ['us', 'Anderson', 'Anderson', 'ship', 106.2, 11.0, 190, null, false],
  russell: ['us', 'Russell', 'Russell', 'ship', 106.2, 11.0, 190, null, false],
  gwin: ['us', 'Gwin', 'Gwin', 'ship', 106.1, 11.0, 210, null, false],
  vireo: ['us', 'Vireo', 'Vireo', 'ship', 57.3, 10.8, 72, 'legg'],
  nautilus: ['us', 'Nautilus', 'Nautilus', 'submarine', 113.1, 10.1, 90, 'brockman'],
};
const PTS = new Map();     // ship id -> [[minutes, place, state?, note?, facing?]]
const add2 = (id, pts) => { if (!PTS.has(id)) PTS.set(id, []); PTS.get(id).push(...pts.map(([t, at, st, note, f]) => [M(t), at, st ?? null, note ?? null, f ?? null])); };
/** A state (and note) at time t, at the ship's raw place then. */
// States and notes are put on after the corners are rounded (build), so that they never cut a leg short.
const MARKS = new Map();
const st = (id, t, state, note = null) => { if (!MARKS.has(id)) MARKS.set(id, []); MARKS.get(id).push([M(t), state, note]); };
/** A note at time t without changing the state. */
const nt = (id, t, note) => st(id, t, null, note);
/**
 * Where a ship turns more than 100° between two legs under way she is drawn round a circle, as a ship comes
 * about, instead of turning in place: up to 135° on an arc tangent to both legs (cut into the corner), more
 * than that on a loop out from the corner; points every 45° or less. Then her facing where she lies to: the
 * course she came on, turned to the one she leaves on where she lies long enough to come round (8° a minute).
 */
function rounded(pts, len) {
  /** Points on the circle round O (radius Rb) from heading c0, turning `deg` (sense sg) between minutes t0 and t1, every 45° or less and 2 minutes or more. */
  const arcPts = (O, Rb, c0, sg, deg, t0, t1) => {
    const n = Math.max(1, Math.min(Math.ceil(deg / 45) + 1, Math.floor((t1 - t0) / 2))), out = [];
    for (let k = 0; k <= n; k++) {
      const m = Math.round(t0 + ((t1 - t0) * k) / n), phi = Math.max(0, Math.min(deg, (deg * (m - t0)) / (t1 - t0)));
      if (out.length && m <= out.at(-1)[0]) continue;
      out.push([m, add(O, pol(Rb, c0 + sg * phi - 90 * sg)), null, null, null]);
    }
    return out;
  };
  for (let i = 1; i < pts.length - 1; i++) {
    const [ma, A] = pts[i - 1], [mp, P] = pts[i], [mc, C] = pts[i + 1];
    const vin = dist(A, P) / (mp - ma), vout = dist(P, C) / (mc - mp);
    if (vin < 10 || vout < 10) continue;
    const cin = bearing(A, P), cout = bearing(P, C), turn = ang(cin, cout), deg = Math.abs(turn);
    if (deg <= 100) continue;
    const sg = Math.sign(turn) || 1, th = (deg * Math.PI) / 180;
    let arc;
    if (deg <= 135) {
      // A fillet: tangent length L each side of the corner.
      const half = Math.tan(th / 2), L = Math.min(Math.max(1500, 7 * len) * half, 0.45 * dist(A, P), 0.45 * dist(P, C)), Rb = L / half;
      const O = add(sub(P, pol(L, cin)), pol(Rb, cin + 90 * sg));
      arc = arcPts(O, Rb, cin, sg, deg, mp - L / vin, mp + L / vout);
    } else {
      // A loop of radius Rb begun from the corner, the time for it taken half from each leg.
      const v = Math.max(vin, vout);
      const Rb = Math.min(Math.max(1100, 4.4 * len), (0.45 * Math.min(dist(P, C), dist(A, P))) / th, (0.6 * v * Math.min(mc - mp, mp - ma)) / th);
      const tau = (Rb * th) / v, O = add(P, pol(Rb, cin + 90 * sg));
      arc = arcPts(O, Rb, cin, sg, deg, mp - tau / 2, mp + tau / 2);
    }
    arc = arc.filter((q) => q[0] > ma && q[0] < mc);
    if (!arc.length) continue;
    const mid = arc[Math.floor(arc.length / 2)]; mid[2] = pts[i][2]; mid[3] = pts[i][3];   // the corner's state and note
    pts.splice(i, 1, ...arc);
    i += arc.length - 1;
  }
}
/** Her facing where she lies to (legs under 10 m a minute): the course she came on, turned to the one she leaves on if she lies long enough. */
function facings(pts) {
  const v = (k) => dist(pts[k][1], pts[k + 1][1]) / (pts[k + 1][0] - pts[k][0]);
  for (let i = 0; i < pts.length - 1; i++) {
    if (v(i) >= 10) continue;
    let j = i; while (j < pts.length - 1 && v(j) < 10) j++;
    const cin = i > 0 ? bearing(pts[i - 1][1], pts[i][1]) : null, cout = j < pts.length - 1 ? bearing(pts[j][1], pts[j + 1][1]) : null;
    const f0 = cin ?? cout ?? 0, D = pts[j][0] - pts[i][0];
    const f1 = cout != null && Math.abs(ang(f0, cout)) / 7 <= D ? cout : f0;
    for (let k = i; k <= j; k++) if (pts[k][4] == null) pts[k][4] = (f0 + (ang(f0, f1) * (pts[k][0] - pts[i][0])) / Math.max(D, 1) + 360) % 360;
    i = j - 1;
  }
}
function build(id) {
  const [side, name, short, type, len, beam, crew, cmd, named = true] = SHIP_DATA[id];
  const pts = PTS.get(id).sort((a, b) => a[0] - b[0]);
  // Points at one minute: the later place wins, states and notes are kept.
  const out = [];
  for (const p of pts) {
    const q = out.at(-1);
    if (q && q[0] === p[0]) { if (p[1]) q[1] = p[1]; if (p[2]) q[2] = p[2]; if (p[3]) q[3] = q[3] ? `${q[3]} ${p[3]}` : p[3]; if (p[4] != null) q[4] = p[4]; continue; }
    out.push([...p]);
  }
  rounded(out, len);
  // Each state or note on her point within 3 minutes, or on a point of its own where she is then.
  for (const [m, state, note] of (MARKS.get(id) ?? []).sort((a, b) => a[0] - b[0])) {
    let q = out.filter((p) => Math.abs(p[0] - m) <= 3 && !(state && p[2] && p[2] !== state && p[0] !== m)).sort((a, b) => Math.abs(a[0] - m) - Math.abs(b[0] - m))[0];
    if (!q) { q = [m, rawAt(out, m), null, null, null]; out.push(q); out.sort((a, b) => a[0] - b[0]); }
    if (state) q[2] = state;
    if (note) q[3] = q[3] ? `${q[3]} ${note}` : note;
  }
  facings(out);
  // Keeping station on the tow, slower than a ship under way: she points along it, not the way she came.
  if (TOWED[id]) for (const p of out) if (p[0] >= M(TOWED[id]) && p[0] <= M('n213:36')) p[4] = TOWC;
  ship(id, side, name, short, type, len, beam, crew, cmd, out.map(([m, at, s, n, f]) => [tm(m), at, s, n, f]), { named });
}

// =============================== The Kidō Butai ===============================
// Guide: Bates's track (anchors.mjs, 'Kidō Butai'); the plate's one point for the
// dive-bombing ("1022-1028") is reached at 10:22 on 300° at 24 knots from a turn at 10:15
// (positions.md 2: "10:10-10:14 turns to port, 300°"); Akagi holds on until she is hit.
const A1022 = anc('Kidō Butai', '10:22');
// Bates's 07:00 point lies 33 knots on from his 05:30 point and 13 knots short of his 07:38 one; the text has
// 28 knots, so the guide takes 07:00 on the straight line from 05:30 to 07:38 (27 knots) instead.
const G = path([
  ...['00:00', '03:54', '04:30', '05:00', '05:30'].map((t) => [t, anc('Kidō Butai', t)]),
  ['07:00', lerp(anc('Kidō Butai', '05:30'), anc('Kidō Butai', '07:38'), 90 / 128)],
  ...['07:38', '08:00', '09:00', '09:30'].map((t) => [t, anc('Kidō Butai', t)]),
  ['10:15', sub(A1022, pol(7 * 741, 300))], ['10:22', A1022], ['10:30', add(A1022, pol(8 * 741, 300))],
]);
const rel = (n) => sub(xy(FORMATION_1022[n]), xy(FORMATION_1022.Akagi));
// The box (forces.md 6: "~5-8 km apart"; positions.md 2: 7,000 m), drawn into the 10:22 formation
// (FORMATION_1022: Sōryū 7 km NE, Hiryū 10 km N) as the carriers evaded from 09:40.
const BOX0 = { akagi: [0, 0], kaga: rel('Kaga'), soryu: [0, 7000], hiryu: [-7000, 7000] };
const BOX1 = { akagi: [0, 0], kaga: rel('Kaga'), soryu: rel('Sōryū'), hiryu: rel('Hiryū') };
const smooth = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const boxOff = (id) => (m) => lerp(BOX0[id], BOX1[id], smooth((m - M('09:40')) / (M('10:20') - M('09:40'))));
// The screen: battleships and cruisers 7-9 km, destroyers 12 km round the box's centre (positions.md 2:
// "the outer screen some 10 miles out", CV-5; "Nagara led"); bearings for the fleet on 135°. [km, bearing]
const C0 = [-3500, 3500];
const SCREEN = {
  nagara: [12, 135], tone: [9, 100], chikuma: [9, 195], haruna: [7, 290], kirishima: [7, 350],
  arashi: [12, 225], nowaki: [12, 195], hagikaze: [12, 255], maikaze: [12, 285], hamakaze: [12, 45],
  kazagumo: [12, 345], yugumo: [12, 315], makigumo: [12, 15], urakaze: [12, 75], tanikaze: [12, 105],
};
const screenOff = (id) => add(C0, pol(SCREEN[id][0] * 1000, SCREEN[id][1]));
// Isokaze: Sōryū's plane guard (forces.md 2.1), 1.5 km astern of her.
const isoOff = (m) => add(boxOff('soryu')(m), pol(1500, 315));

/** A carrier's morning: on her station, S-turning in each window [t0, t1] (under air attack). */
const VMAX = { akagi: 29 * KT, kaga: 27 * KT, soryu: 32 * KT, hiryu: 30 * KT };   // top speeds less a knot or two (forces.md 2.1)
function station(id, offset, t0, t1, windows = []) {
  const out = [];
  let m = M(t0);
  for (const [a, b] of windows) { out.push(...follow(G, offset, m, M(a), 5)); out.push(...zig(G, offset, a, b, VMAX[id])); m = M(b); }
  out.push(...follow(G, offset, m, t1, 5));
  return out;
}
// Under attack, from chronology B23-B44 and airops A4-C6: the targets and when.
add2('akagi', station('akagi', BOX0.akagi, '03:30', '10:25', [['07:04', '07:16'], ['08:04', '08:20']]));
add2('kaga', station('kaga', boxOff('kaga'), '03:30', '10:21', [['09:20', '09:36'], ['09:42', '09:58']]));
add2('soryu', station('soryu', boxOff('soryu'), '03:30', '10:25', [['08:08', '08:20'], ['09:20', '09:36']]));
add2('hiryu', station('hiryu', boxOff('hiryu'), '03:30', '10:22', [['07:06', '07:18'], ['07:56', '08:14']]));
nt('akagi', '03:54', 'The Kidō Butai slows to 20 knots to launch into the light south-easterly wind (chronology B7).');
nt('akagi', '04:30', 'Launches her 18 D3As and 9 A6Ms of the Midway strike, 240 miles from Midway (chronology B9; forces.md 2.1).');
nt('kaga', '04:30', 'Launches 18 D3As and 9 A6Ms for Midway (forces.md 2.1).');
nt('soryu', '04:30', 'Launches 18 B5Ns and 9 A6Ms for Midway (forces.md 2.1).');
nt('hiryu', '04:30', 'Launches 17 B5Ns and 9 A6Ms for Midway; Lt Tomonaga leads the 108 (forces.md 2.1; chronology B9).');
st('akagi', '07:05', 'engaged', 'Torpedo attack by Midway\'s B-26s; Mayes\'s plane nearly hits her bridge, Muri strafes her deck (chronology B23).');
st('akagi', '07:16', 'moving');
st('akagi', '08:04', 'engaged', 'Evading Henderson\'s SBDs and the B-17s; no hits (chronology B27, B28).');
st('akagi', '08:20', 'moving');
nt('akagi', '08:37', 'Begins taking aboard the Midway strike (chronology B35).');
st('hiryu', '07:08', 'engaged', 'Three of Fieberling\'s TBFs attack her (airops A5; NR Table 2: 07:14).');
st('hiryu', '07:18', 'moving');
st('hiryu', '07:56', 'engaged', 'Henderson\'s 16 SBDs glide-bomb her; no hits; one strafes her deck (chronology B27; people.md).');
st('hiryu', '08:14', 'moving');
st('hiryu', '10:06', 'engaged', 'VT-3 attacks her; five torpedoes dropped, none hit (airops C6; chronology B40).');
st('hiryu', '10:20', 'moving');
st('soryu', '08:08', 'engaged', 'Sweeney\'s B-17s bomb her from 20,000 ft; no hits (chronology B28; forces.md 2.1).');
st('soryu', '08:20', 'moving');
st('soryu', '09:20', 'engaged', 'VT-8 attacks; its torpedoes pass ahead (forces.md 2.1; chronology B36).');
st('soryu', '09:36', 'moving');
st('kaga', '09:20', 'engaged', 'VT-8\'s torpedo planes come in on Kaga and Sōryū (chronology B36).');
st('kaga', '09:36', 'moving');
st('kaga', '09:42', 'engaged', 'VT-6 attacks her in two groups of seven; she dodges every torpedo (chronology B38; forces.md 2.1).');
st('kaga', '09:58', 'moving');

// ---- After 10:22: the cripples (positions.md 2, "How they scattered").
const FK = add(G.pos('10:22'), rel('Kaga'));
add2('kaga', [
  ['10:22', FK, 'engaged', 'Dive-bombed by VS-6 and VB-6 under McClusky (chronology B42).'],
  ['10:24', add(FK, pol(1700, 330)), 'disabled', 'Hit by four bombs, one 1,000-lb and three 500-lb; the island wrecked, Captain Okada killed; burning (chronology B42, D4; forces.md 2.1).'],
  ['10:40', add(FK, pol(7000, 300))],
  ['11:10', lerp(add(FK, pol(7000, 300)), anc('Kaga', '11:45'), 0.6)],
  ['11:45', anc('Kaga', '11:45'), null, 'Seen burning by Nautilus "8 miles away", making 2-3 knots (positions.md 2).'],
  ['13:00', anc('Kaga', '13:00'), null, 'Dead in the water; her engine rooms abandoned (positions.md 2).'],
  ['14:10', anc('Kaga', '13:00'), null, 'One of Nautilus\'s torpedoes hits her: a dud (chronology B58).'],
  ['16:40', anc('Kaga', '13:00'), null, 'Abandon ship ordered; Hagikaze and Maikaze take off her survivors (chronology B65).'],
  ['19:25', anc('Kaga', '13:00'), 'destroyed', 'Scuttled by two torpedoes from Hagikaze; about 800 dead by her own report, 811 by P&T (forces.md 1, 2.1).'],
  ['19:35', anc('Kaga', '13:00'), 'gone'],
]);
const FS = add(G.pos('10:25'), BOX1.soryu), SS = add(FS, pol(2 * 1852, 315));
add2('soryu', [
  ['10:25', FS, 'engaged', 'Dive-bombed by 13 SBDs of VB-3 under Leslie, from the north (chronology B44; airops C6).'],
  ['10:29', add(FS, pol(2900, 310)), 'disabled', 'Third hit, a 1,000-lb bomb amidships: steam lines cut, engines stopped (forces.md 2.1).'],
  ['10:40', SS, null, 'Loses way, listing to port; at 10:45 Captain Yanagimoto orders abandon ship (chronology B45; people.md).'],
  ['19:13', SS, 'destroyed', 'Scuttled by Isokaze\'s torpedoes; sinks stern first; 711 dead (chronology B70; forces.md 1).'],
  ['19:23', SS, 'gone'],
]);
// Akagi: hit at 10:26, she runs north to Bates's 10:45 point, her rudder jammed, and circles; slowly from
// 12:03; stopped for good at 13:50 (positions.md 2; TROM). Bates's 10:45 point wants her at full speed.
const AH = G.pos('10:26'), C45P = plate('D-3 Com. Mobile Force shifted flag 1045');
const C45 = add(AH, pol(12000, bearing(AH, C45P)));   // 12 km on toward Bates's point, which would need 34 knots
const akCircle1 = ring(C45, '10:45', '12:03', 1100, 18.7, 300, 1, 45);
const akEnd = akCircle1.at(-1)[1];
const akCircle2 = ring(C45, '12:03', '13:50', 800, 41, bearing(C45, akEnd), 1, 45).slice(1);
const AK = akCircle2.at(-1)[1];
add2('akagi', [
  ['10:26', AH, 'engaged', 'Best\'s three SBDs dive on her: one 1,000-lb hit amidships by the after elevator, a near miss aft jams her rudder (chronology B43, D3).'],
  ['10:28', add(AH, pol(1900, 315)), 'disabled', 'Induced explosions among the armed aircraft in the hangar; burning (chronology B43, D1).'],
  ['10:36', lerp(add(AH, pol(1900, 315)), akCircle1[0][1], 0.55)],
  ...akCircle1.map(([m, at]) => [m, at]),
  ...akCircle2.map(([m, at]) => [m, at]),
  ['13:50', AK, null, 'Stops for good (chronology B57).'],
  ['19:20', AK, null, 'Abandon ship decided after the engineer\'s report (chronology B72).'],
  ['n05:20', AK, 'destroyed', 'Scuttled by torpedoes of Arashi, Hagikaze, Maikaze and Nowaki; sinks bow first; 267 dead (chronology B84; forces.md 1).'],
  ['n05:30', AK, 'gone'],
]);
nt('akagi', '10:45', 'Rudder jammed, circling; Nagumo and his staff leave her by boat (positions.md 2; chronology B46).');
nt('akagi', '12:03', 'Circling slowly to starboard (chronology B54).');

// Hiryū from 10:22: her anchor track (Bates D-3, D-4) with the turns the ONI log gives.
const H17 = anc('Hiryū', '17:03'), H0 = add(G.pos('10:22'), BOX1.hiryu);
const HIRYU = [
  ['10:22', H0], ['10:50', plate('D-3 Hiryū 1100')], ['10:58', add(plate('D-3 Hiryū 1100'), pol(8 * 741, 80))],
  ['12:00', anc('Hiryū', '12:00')], ['13:00', anc('Hiryū', '13:00')], ['13:31', anc('Hiryū', '13:31')],
  ['14:00', anc('Hiryū', '14:00')], ['14:45', anc('Hiryū', '14:45')], ['15:55', anc('Hiryū', '16:00')],
  ['16:54', add(H17, km(-0.8, 4.2))], ['16:56', add(H17, km(-2.2, 3.5))], ['16:58', add(H17, km(-2.9, 2.1))], ['17:03', H17],
  ['17:06', add(H17, pol(2200, 125))], ['17:10', add(add(H17, pol(2200, 125)), pol(2600, 175))],
  ['17:16', add(add(add(H17, pol(2200, 125)), pol(2600, 175)), pol(3000, 230))],
  ['19:00', anc('Hiryū', '19:00')], ['20:30', lerp(anc('Hiryū', '19:00'), anc('Hiryū', '21:23'), 0.8)], ['21:23', anc('Hiryū', '21:23')],
];
const PH = path(HIRYU);
add2('hiryu', HIRYU);
nt('hiryu', '10:22', 'Some 10 km north of the others, she escapes the dive bombers (positions.md 2).');
nt('hiryu', '10:50', 'Launches her first strike, 18 D3As and 6 A6Ms, 10:50-10:58 (chronology B47).');
nt('hiryu', '13:31', 'Launches her second strike, 10 B5Ns and 6 A6Ms, under Tomonaga (chronology B56).');
nt('hiryu', '14:45', 'Sighted by Lt Adams of Yorktown\'s VS-5 (positions.md 2; airops E1).');
nt('hiryu', '16:56', 'Course 120°, 24 knots, to launch into the wind (positions.md 2).');
st('hiryu', '17:01', 'engaged', 'Gallaher\'s 24 SBDs over her (chronology B66).');
st('hiryu', '17:03', null, 'Four bomb hits; the forward elevator thrown against the island (forces.md 2.1; people.md).');
st('hiryu', '17:08', 'disabled', 'Burning out of control, still steaming (positions.md 2).');
add2('hiryu', [
  ['21:23', anc('Hiryū', '21:23'), null, 'Engines stop; dead in the water (chronology B77).'],
  ['n03:15', anc('Hiryū', '21:23'), null, 'Abandon ship; Yamaguchi and Captain Kaku stay aboard (chronology B83).'],
  ['n05:10', anc('Hiryū', '21:23'), null, 'Makigumo\'s torpedo is fired to scuttle her (chronology B83).'],
  ['n06:30', anc('Hiryū', '21:23'), null, 'Still afloat, seen by a plane from Hōshō with men aboard (chronology B85).'],
  ['n09:12', anc('Hiryū', '21:23'), 'destroyed', 'Sinks by the bow; 392 dead (chronology B87; forces.md 1).'],
  ['n09:22', anc('Hiryū', '21:23'), 'gone'],
]);

// ---- The screen. Until 10:22 on its stations round the box.
for (const id of Object.keys(SCREEN)) if (id !== 'arashi') add2(id, follow(G, screenOff(id), '03:30', '10:22'));
add2('isokaze', follow(G, isoOff, '03:30', '10:25', 5));
// Arashi drops back at 08:25 to hunt Nautilus (28 depth charges until about 09:50), then races north-east
// to rejoin and is the destroyer McClusky follows (positions.md 4; forces.md 2.1; airops C4).
const N825 = anc('Nautilus', '08:25');
const arHunt = ring(N825, '08:48', '09:50', 1400, 10, 200, -1, 30);
add2('arashi', [
  ...follow(G, screenOff('arashi'), '03:30', '08:25'),
  ...arHunt,
  ['10:22', add(G.pos('10:22'), screenOff('arashi'))],
]);
st('arashi', '08:48', 'engaged', 'Depth-charging Nautilus, which fired at a battleship at 08:25 (forces.md 2.1; positions.md 4).');
nt('arashi', '09:10', 'Reports a submarine\'s torpedo fired at her, and counters with depth charges (chronology B32).');
st('arashi', '09:50', 'moving', 'Leaves the hunt and races north-east at high speed to rejoin (positions.md 4).');
nt('arashi', '09:56', 'Seen from 20,000 ft by McClusky, who turns onto her course (airops C4; chronology B41).');
st('tone', '09:27', 'engaged', 'Chikuma and Tone open fire on VT-8 (airops C2).');
st('tone', '09:36', 'moving', 'Firing ceases as the Zeros shoot down the torpedo planes (airops C2).');
st('chikuma', '09:27', 'engaged'); st('chikuma', '09:36', 'moving');
st('haruna', '08:20', 'engaged', 'Norris\'s eleven SB2U-3s glide-bomb her: near misses only (chronology B30; forces.md 2.1).');
st('haruna', '08:40', 'moving');
st('kirishima', '08:20', 'engaged', 'A very near miss off her stern from the SB2Us (chronology B30).');
st('kirishima', '08:40', 'moving');
nt('kirishima', '08:25', 'Nautilus fires one torpedo at her from 4,500 yards; it misses (positions.md 4; forces.md 2.1).');

// Hiryū's group from 10:22: Tone and Chikuma 10 km on 090° and 180° of her (ONI, positions.md 2), the
// battleships and destroyers 2.5-6 km round her (estimate). Each ship draws in from her 10:22 station.
const HG = {
  tone: [10000, 0], chikuma: [0, -10000], haruna: [-4000, -2500], kirishima: [3500, -3500], nagara: [-1500, -6000],
  kazagumo: [0, 3000], yugumo: [-3000, 1000], makigumo: [3000, 1000], urakaze: [-2500, -5000], tanikaze: [5000, -1500],
};
/** From place `at0` at t0 (moving with Hiryū) into station `o` on Hiryū by t1: points every 4 minutes. */
function joinHiryu(at0, t0, t1, o) {
  const a = M(t0), b = M(t1), ms = new Set([a, b, ...PH.times.filter((m) => m > a && m < b)]);
  for (let m = a + 10; m < b; m += 10) if (![...ms].some((c) => Math.abs(c - m) < 5)) ms.add(m);
  return [...ms].sort((x, y) => x - y).map((m) => [m, lerp(add(at0, sub(PH.pos(m), PH.pos(a))), add(PH.pos(m), o), smooth((m - a) / (b - a)))]);
}
const lastAt = (id) => PTS.get(id).filter((p) => p[1]).sort((a, b) => a[0] - b[0]).at(-1)[1];
for (const id of ['tone', 'chikuma', 'haruna', 'kirishima']) add2(id, joinHiryu(lastAt(id), '10:22', '12:00', HG[id]));
for (const id of ['kazagumo', 'yugumo', 'makigumo', 'urakaze', 'tanikaze']) add2(id, joinHiryu(lastAt(id), '10:22', '11:22', HG[id]));
// Nagara goes to Akagi to take Nagumo's flag (11:27-11:30), then to Hiryū's group (forces.md 2.1; chronology B46).
const NAG = add(C45, pol(2500, 200));
add2('nagara', [['11:12', NAG, null, 'Stands by the burning Akagi to take Nagumo and his staff (forces.md 2.1).'], ['11:35', NAG, null, 'Nagumo\'s flag raised in her (chronology B46).']]);
add2('nagara', joinHiryu(NAG, '11:40', '12:40', HG.nagara).slice(1));
for (const id of Object.keys(HG)) {
  const t0 = id === 'nagara' ? '12:40' : ['tone', 'chikuma', 'haruna', 'kirishima'].includes(id) ? '12:00' : '11:22';
  add2(id, follow(PH, HG[id], t0, '20:30'));
}
st('haruna', '17:00', 'engaged', 'Two of VB-3\'s SBDs dive on her: near misses (airops E2; forces.md 2.1).');
st('haruna', '17:08', 'moving');
st('haruna', '17:28', 'engaged', 'Hornet\'s late strike attacks a battleship and a cruiser: no hits (airops E3).');
st('haruna', '17:36', 'moving');
st('tone', '17:28', 'engaged', 'In bomb-evasion manoeuvres at maximum battle speed (positions.md 6).'); st('tone', '17:36', 'moving');
st('chikuma', '18:28', 'engaged', 'B-17s from Midway bomb her and Haruna: near misses (airops A10).'); st('chikuma', '18:42', 'moving');
st('haruna', '18:28', 'engaged'); st('haruna', '18:42', 'moving');

// Night: Kazagumo, Makigumo and Yūgumo stand by Hiryū; the rest of the force runs south, then north-west
// (Bates D-4 midnight and plate E: 00:00 and 01:12 points; ONI: course 280°, 20 knots at 03:00).
const HS = anc('Hiryū', '21:23');
const STANDBY = { kazagumo: [1500, 60], makigumo: [1500, 180], yugumo: [1800, 300] };
for (const [id, [r, b]] of Object.entries(STANDBY)) {
  const at = add(HS, pol(r, b));
  add2(id, [['21:40', at], ['n05:10', at]]);
  const [mx, ex] = exit(at, M('n05:20'), 300, 24 * KT);
  add2(id, [['n05:20', add(at, pol(4000, 300))], [mx, ex, 'gone']]);
}
st('kazagumo', '21:40', null, 'Stands by Hiryū; takes off her survivors (forces.md 2.1).');
st('makigumo', 'n05:10', null, 'Fires the torpedo that scuttles Hiryū (forces.md 2.1).');
// Bates E's 01:12 point lies 55 km south of the midnight one, against the ONI course of 280° at 20 knots: the turn
// is drawn where that course puts the force at 01:12.
const MF0 = lerp(plate('D-4 Mobile Force 2400/4'), plate('E Mobile Force 0000/5'), 0.5), MF1 = add(MF0, pol(72 * 20 * KT, 280));
const MF2 = add(MF1, pol(108 * 20 * KT, 295));
const [mfx, mfe] = exit(MF2, M('n03:00'), 280, 20 * KT);
const PMF = path([['22:40', add(HS, km(-4, 1))], ['n00:00', MF0], ['n01:12', MF1], ['n03:00', MF2], [mfx, mfe]]);
const MFO = { nagara: [0, 3000], haruna: [-2500, 0], kirishima: [2500, 0], tone: [-4500, 2000], chikuma: [4500, 2000], urakaze: [-2000, -3000], tanikaze: [2000, -3000] };
for (const [id, o] of Object.entries(MFO)) {
  add2(id, [...follow(PMF, o, '22:40', mfx), [mfx + 5, add(mfe, add(o, pol(4000, 280))), 'gone']]);
}
nt('nagara', 'n01:12', 'The force turns north-west for the morning rendezvous (positions.md 2).');

// The cripples' destroyers (forces.md 2.1: who stood by whom; positions.md 2).
const KS = anc('Kaga', '13:00');
const PK = path(PTS.get('kaga').filter((p) => p[0] >= M('10:22') && p[0] <= M('13:00')).map((p) => [p[0], p[1]]));
add2('hagikaze', [...follow(PK, km(-1, 1.6), '10:50', '13:00', 10), ['14:00', add(KS, km(-1, 1.6))], ['14:20', add(KS, km(-0.2, 0.45))], ['17:00', add(KS, km(-0.2, 0.45))], ['17:20', add(KS, pol(1500, 200))], ['19:30', add(KS, pol(1500, 200))]]);
add2('maikaze', [...follow(PK, km(1.5, -1.2), '10:50', '13:00', 10), ['14:00', add(KS, km(1.5, -1.2))], ['14:20', add(KS, km(0.45, -0.25))], ['17:00', add(KS, km(0.45, -0.25))], ['17:20', add(KS, pol(1800, 120))], ['19:30', add(KS, pol(1800, 120))]]);
nt('hagikaze', '14:20', 'Taking off Kaga\'s survivors with Maikaze (chronology B65).');
nt('hagikaze', '19:25', 'Scuttles Kaga with two torpedoes (forces.md 2.1).');
add2('isokaze', [['10:29', add(FS, pol(1500, 290))], ['10:45', add(SS, pol(1200, 250))], ['19:15', add(SS, pol(1200, 250))]]);
st('isokaze', '10:25', 'engaged', 'A near miss as Sōryū is bombed (forces.md 2.1).'); st('isokaze', '10:29', 'moving');
nt('isokaze', '19:12', 'Scuttles Sōryū with three torpedoes (forces.md 2.1).');
add2('hamakaze', [['10:50', add(SS, pol(1500, 70))], ['19:15', add(SS, pol(1500, 70))]]);
nt('hamakaze', '19:15', '"Sōryū has sunk" (chronology B70).');
add2('nowaki', [['10:50', add(C45, pol(2000, 160))], ['11:30', add(C45, pol(2000, 160))], ['20:40', add(C45, pol(2000, 160))], ['21:00', add(AK, pol(350, 100))], ['21:30', add(AK, pol(350, 100))], ['21:50', add(C45, pol(2000, 140))]]);
nt('nowaki', '10:50', 'Her boat takes Nagumo and his staff from Akagi to Nagara (forces.md 2.1).');
nt('nowaki', '21:00', 'Takes off some 200 of Akagi\'s men (forces.md 2.1).');
add2('arashi', [['11:00', add(C45, pol(2200, 250))], ['20:40', add(C45, pol(2200, 250))], ['21:00', add(AK, pol(350, 280))], ['21:30', add(AK, pol(350, 280))], ['21:50', add(C45, pol(2200, 250))]]);
nt('arashi', '21:00', 'Takes off some 500 of Akagi\'s men (forces.md 2.1).');
// After Kaga and Sōryū sink, their destroyers join Akagi's (forces.md 2.1: Hagikaze and Maikaze fire at her; Isokaze
// "then screened Akagi"; Hamakaze with her: estimate).
add2('hagikaze', [['20:30', add(C45, pol(2500, 330))]]);
add2('maikaze', [['20:30', add(C45, pol(2500, 20))]]);
add2('isokaze', [['20:10', add(C45, pol(2600, 75))]]);
add2('hamakaze', [['20:10', add(C45, pol(3000, 110))]]);
for (const id of ['arashi', 'nowaki', 'hagikaze', 'maikaze', 'isokaze', 'hamakaze']) {
  const at = lastAt(id);
  add2(id, [['n04:50', at]]);
  const go1 = add(at, pol(3000, 300)), [mx, ex] = exit(go1, M('n05:36'), 300, 24 * KT);
  add2(id, [['n05:30', at], ['n05:36', go1], [mx, ex, 'gone']]);
}
for (const id of ['arashi', 'nowaki', 'hagikaze', 'maikaze']) nt(id, 'n04:50', 'Ordered to scuttle Akagi; fires a torpedo into her (forces.md 2.1; chronology B84).');

// =============================== CruDiv 7 ===============================
// Kurita's four cruisers run in at 35 knots to bombard Midway (Bates E: 00:00 point), are recalled and
// turn away north-west; Tambor sights them at 02:15 and in the emergency turn Mogami rams Mikuma
// (positions.md 5; forces.md 2.2). The collision is put at 02:32 (forces.md 7.12: 02:30-03:45; the plate's
// 02:15 place). Column in succession, 864 m apart (a minute at 28 knots); DesDiv 8 on the flanks.
const CD0 = plate('E CruDiv 7 0000/5'), CD2 = plate('E CruDiv 7 0215 Tambor contact, Mogami rams Mikuma');
const CDQ = add(CD2, pol(15 * 864, 120));             // the turn away, about 01:57 (estimate)
const [cdIn, cdInAt] = exit(CD0, M('n00:00'), 270, 1060);   // where the column came in from the west
const enterM = 2 * M('n00:00') - cdIn;                       // the run from the edge is the mirror of a run out
const CD_LEAD = [[enterM, cdInAt], ['n00:00', CD0], ['n01:57', CDQ], ['n02:15', CD2], ['n02:30', add(CD2, pol(15 * 864, 300))]];
const PL = path(CD_LEAD);
const delayed = (k, t0, t1) => follow(PL, [0, 0], M(t0) - k, M(t1) - k).map(([m, at]) => [m + k, at]);
const X0 = PL.pos('n02:30');
// 02:30: all turn 45° to starboard (to 345°); Mikuma turns 90° (to 030°) and Mogami, astern, rams her port quarter (02:34).
add2('kumano', [...delayed(0, enterM, 'n02:30'), ['n02:34', add(X0, pol(3400, 345))], ['n02:40', add(add(X0, pol(3400, 345)), pol(5000, 300))]]);
add2('suzuya', [...delayed(1, enterM, 'n02:30'), ['n02:35', add(PL.pos('n02:29'), pol(3600, 345))], ['n02:41', add(add(PL.pos('n02:29'), pol(3600, 345)), pol(5000, 300))]]);
const MK = PL.pos('n02:28'), MG = PL.pos('n02:27');
const COL = add(MK, pol(1900, 30));
add2('mikuma', [...delayed(2, enterM, 'n02:30'), ['n02:34', COL], ['n02:56', COL]]);
add2('mogami', [...delayed(3, enterM, 'n02:30'), ['n02:34', add(COL, pol(150, 205))], ['n02:56', add(COL, pol(150, 205))]]);
st('mikuma', 'n02:15', null, 'Tambor sights the column some 90 miles west of Midway (positions.md 5).');
st('mikuma', 'n02:34', null, 'Rammed on her port quarter by Mogami in the emergency turn; leaking oil (forces.md 2.2).');
st('mogami', 'n02:34', null, 'Rams Mikuma; her bow crushed, she can make only 12 knots (forces.md 2.2).');
nt('kumano', 'n00:00', 'Kurita\'s CruDiv 7 running in at 35 knots to bombard Midway (positions.md 5; forces.md 2.2).');
nt('kumano', 'n01:57', 'The bombardment cancelled, the column turns away (forces.md 2.2; estimate of the time).');
for (const id of ['kumano', 'suzuya']) {
  const at = lastAt(id), [mx, ex] = exit(at, Math.max(...PTS.get(id).map((p) => p[0])), 300, 28 * KT);
  add2(id, [[mx, ex, 'gone']]);
}
// Mogami and Mikuma limp west at 12 knots to Bates's 08:05 point, where VMSB-241 finds them (positions.md 5).
const MM = plate('E Mogami and Mikuma 0805 dive-bombed');
const [mmx, mme] = exit(MM, M('n08:05'), 270, 12 * KT);
add2('mikuma', [['n08:05', add(MM, [0, 300])], ['n08:30', add(MM, pol(25 * 12 * KT, 270)).map((v, i) => v + [0, 300][i])], [mmx, add(mme, [0, 300]), 'gone']]);
add2('mogami', [['n08:05', add(MM, [0, -500])], ['n08:30', add(MM, pol(25 * 12 * KT, 270)).map((v, i) => v + [0, -500][i])], [mmx, add(mme, [0, -500]), 'gone']]);
st('mikuma', 'n08:05', 'engaged', 'Dive-bombed by Tyler\'s SBDs and glide-bombed by Fleming\'s SB2Us; Fleming\'s plane falls on or beside her after turret (airops F3; forces.md 2.2).');
st('mikuma', 'n08:12', 'moving');
st('mikuma', 'n08:30', 'engaged', 'Eight B-17s bomb the pair: no hits (forces.md 2.2).'); st('mikuma', 'n08:36', 'moving');
st('mogami', 'n08:05', 'engaged', 'A near miss kills two (forces.md 2.2).'); st('mogami', 'n08:12', 'moving');
st('mogami', 'n08:30', 'engaged'); st('mogami', 'n08:36', 'moving');
for (const [id, side] of [['asashio', 1], ['arashio', -1]]) {
  const o = (m) => pol(1600, PL.course(m) + 90 * side);
  add2(id, [...follow(PL, o, enterM, 'n02:30', 5).map(([m, at]) => [m + 1, at])]);
  add2(id, [['n02:56', add(COL, pol(2500, 180 + 60 * side))], ['n08:05', add(MM, pol(1800, 180 - 60 * side))], ['n08:30', add(add(MM, pol(25 * 12 * KT, 270)), pol(1800, 180 - 60 * side))], [mmx, add(mme, pol(1800, 180 - 60 * side)), 'gone']]);
}
nt('asashio', 'n02:50', 'With Arashio, escorts the two damaged cruisers west (positions.md 5).');

// =============================== I-168 ===============================
// Surfaced 4,500 yd east of Eastern Island at 21:54; shells Sand Island 01:20-01:28 from outside the reef
// south-west (Heinl: eight rounds, all in the lagoon); sights Yorktown at 04:10 on 6 June, 12 miles off;
// fires four torpedoes at 13:31 from about 1,900 yd under the screen; depth-charged; surfaces at 16:40 and
// escapes (forces.md 2.3; positions.md 3, 5; chronology B76, B80, B93).
const EI = xy([-177.333, 28.209]), SB = xy([-177.372, 28.211]);
const I168S = anc('I-168', 'n01:24');
const WRECK = xy(ANCHORS.find((a) => a.body === null && a.what.startsWith('Yorktown wreck')).p);
const YK_AT = lerp(anc('Yorktown', 'n13:08'), WRECK, 0.93);   // where she lies at 13:36 on 6 June (the tow, below)
const I_FIRE = add(YK_AT, pol(1740, 235));
add2('i-168', [
  ['21:54', add(EI, pol(4100, 90)), null, 'Surfaces 4,500 yards east of Eastern Island (forces.md 2.3).'],
  ['22:40', add(EI, pol(6500, 150))], ['n00:40', add(I168S, pol(3000, 150))], ['n01:15', I168S],
  ['n01:20', I168S, 'engaged', 'Shells Sand Island; a searchlight finds her at 01:24 and two 3-inch batteries reply (chronology B80).'],
  ['n01:28', add(I168S, pol(60, 225)), 'moving', 'Submerges after eight rounds, all in the lagoon (chronology B80).'],
  ['n02:30', add(I168S, pol(3500, 330))],
  ['n06:00', add(I168S, km(-20, 30))],
  ['n204:10', add(YK_AT, pol(12 * 1852, 235)), null, 'Sights Yorktown 12 miles off (forces.md 2.3).'],
  ['n212:40', add(YK_AT, pol(4500, 235))],
  ['n213:31', I_FIRE, 'engaged', 'Fires four torpedoes from about 1,900 yards under the screen: two hit Yorktown, one Hammann (forces.md 2.3; chronology B93).'],
  ['n213:39', add(I_FIRE, pol(250, 100)), 'moving', 'Goes deep; some 40 depth charges follow (forces.md 2.3).'],
  ['n216:40', add(I_FIRE, pol(7500, 180)), null, 'Surfaces and runs for it, chased by Gwin and Hughes; away to the north-north-west (forces.md 2.3; the course an estimate).'],
]);
{
  const at = add(I_FIRE, pol(7500, 180)), [mx, ex] = exit(at, M('n216:40'), 340, 16 * KT);   // her course away is not in the notes: the nearest edge (estimate)
  add2('i-168', [[mx, ex, 'gone']]);
}

// =============================== Nautilus ===============================
// Her own fixes (patrol report, positions.md 4); submerged at 2 knots from 04:20 on 040°.
const N710 = anc('Nautilus', '07:10');
add2('nautilus', [
  ['03:30', add(N710, pol(11500, 220))], ['04:20', add(N710, pol(9600, 220)), null, 'Submerged, on 040° (positions.md 4).'],
  ['07:10', N710, null, 'Sights the bombing bearing 331°; turns to 340° (positions.md 4).'],
  ['08:20', N825], ['08:25', N825, 'engaged', 'Fires a torpedo at a battleship (Kirishima) from 4,500 yards: a miss (positions.md 4).'],
  ['09:18', add(N825, pol(150, 340)), null, 'Depth charges from Arashi (positions.md 4).'],
  ['09:55', add(N825, pol(300, 340)), 'moving', 'The echo-ranging stops (positions.md 4).'],
  ['10:29', anc('Nautilus', '10:29'), null, '"Three masts bearing 005°, 10 miles": she heads for them (positions.md 4).'],
  ['11:45', lerp(anc('Nautilus', '10:29'), anc('Nautilus', '13:59'), 0.45), null, 'Sees the burning carrier 8 miles off (positions.md 4).'],
  ['13:55', anc('Nautilus', '13:59')],
  ['13:59', anc('Nautilus', '13:59'), 'engaged', 'Fires three torpedoes at Kaga, taking her for Sōryū; one hits, a dud (positions.md 4; forces.md 7.5).'],
  ['14:10', anc('Nautilus', '13:59'), 'moving'],
  ['19:41', add(anc('Nautilus', '13:59'), pol(4000, 330)), null, 'Surfaces (positions.md 4; the place an estimate).'],
]);
{
  const at = add(anc('Nautilus', '13:59'), pol(4000, 330)), [mx, ex] = exit(at, M('19:41'), 270, 10 * KT);
  add2('nautilus', [[mx, ex, 'gone', 'Leaves to the west (estimate: her patrol after 4 June is not in the notes).']]);
}
st('nautilus', '09:10', null, 'Fires at a cruiser, Arashi (positions.md 4).');

// =============================== TF 16 ===============================
// Guide (Enterprise): Bates's plates (anchors 'TF 16'). The two turns "about 09:20" and "about 10:30" (D-3)
// are timed by distance along the track, as the plate's own times would need 41 knots; the 06:14 point is
// left out (with it the 06:14-06:40 leg needs 45 knots); on 5 June VB-3's launch fix at 15:40
// (29°47' N 178°58' W, airops F4) is used for Bates's 15:30 point (which needs 40 knots from 15:00).
/** Points with null times get times in proportion to the distance between their timed neighbours. */
function timed(pts) {
  const out = pts.map(([t, at]) => [t == null ? null : M(t), at]);
  for (let i = 1; i < out.length - 1; i++) if (out[i][0] == null) {
    let j = i + 1; while (out[j][0] == null) j++;
    let L = 0; const seg = []; for (let k = i - 1; k < j; k++) { L += dist(out[k][1], out[k + 1][1]); seg.push(L); }
    for (let k = i; k < j; k++) out[k][0] = Math.round(out[i - 1][0] + ((out[j][0] - out[i - 1][0]) * seg[k - i]) / L);
  }
  return out;
}
const VB3LAUNCH = xy([-(178 + 58 / 60), 29 + 47 / 60]);
const TF16_RAW = timed([
  ['00:00', anc('TF 16', '00:00')], ['05:00', anc('TF 16', '05:00')], ['06:00', anc('TF 16', '06:00')], ['06:40', anc('TF 16', '06:40')],
  ['07:05', anc('TF 16', '07:05')], ['07:52', anc('TF 16', '07:52')], ['08:06', anc('TF 16', '08:06')], ['09:00', anc('TF 16', '09:00')],
  [null, plate('D-3 TF 16 turn (about 0920)')], ['10:00', anc('TF 16', '10:00')], [null, plate('D-3 TF 16 turn (about 1030)')],
  ['11:00', anc('TF 16', '11:00')], ['12:09', anc('TF 16', '12:09')], ['13:00', anc('TF 16', '13:00')], ['15:30', anc('TF 16', '15:30')],
  ['19:15', anc('TF 16', '19:15')], ['24:00', anc('TF 16', '24:00')], ['n00:44', anc('TF 16', 'n00:44')], ['n01:58', plate('E TF 16 0158')],
  ['n04:20', anc('TF 16', 'n04:20')], ['n10:00', anc('TF 16', 'n10:00')], ['n10:36', plate('E TF 16 1036')], ['n15:00', anc('TF 16', 'n15:00')],
  ['n15:40', VB3LAUNCH],
]);
const N2 = anc('TF 16', 'n200:00');
const [tf16x, tf16e] = exit(VB3LAUNCH, M('n15:40'), bearing(VB3LAUNCH, N2), dist(VB3LAUNCH, N2) / (M('n200:00') - M('n15:40')));
const P16 = path([...TF16_RAW, [tf16x, tf16e]]);
const HOFF = (m) => lerp([-2500, 1500], [-6000, 4000], smooth((m - M('06:20')) / 30));   // Hornet's group (forces.md 3: the split)
const PHN = { pos: (t) => add(P16.pos(t), HOFF(M(t))), times: P16.times };
const T16 = {
  enterprise: [0, 0], northampton: [2000, 0], vincennes: [2000, 120], pensacola: [2000, 240],
  balch: [3500, 36], benham: [3500, 108], aylwin: [3500, 180], monaghan: [3500, 252], phelps: [3500, 324],
};
const T16H = { hornet: [0, 0], minneapolis: [2000, 60], 'new-orleans': [2000, 180], atlanta: [2000, 300], ellet: [3500, 0], worden: [3500, 90], conyngham: [3500, 180], maury: [3500, 270] };
const followAll = (P, o, t0, t1) => follow(P, o, t0, t1);
const DETACH = ['pensacola', 'vincennes', 'balch', 'benham'];
for (const [id, [r, b]] of Object.entries(T16)) {
  const o = pol(r, b);
  if (DETACH.includes(id)) add2(id, followAll(P16, o, '03:30', '12:20'));
  else add2(id, [...followAll(P16, o, '03:30', tf16x), [tf16x + 5, add(tf16e, add(o, pol(3000, 291))), 'gone']]);
}
for (const [id, [r, b]] of Object.entries(T16H)) {
  const o = (m) => add(HOFF(m), pol(r, b));
  add2(id, [...follow(P16, o, '03:30', tf16x, 10), [tf16x + 5, add(add(tf16e, o(tf16x)), pol(3000, 291)), 'gone']]);
}
nt('enterprise', '05:00', 'TF 16 turns back north-east (Bates D-1).');
nt('enterprise', '06:40', 'Turns south-east into the wind to launch (Bates D-2).');
nt('enterprise', '07:05', 'Begins launching: 33 SBDs, 14 TBDs and 10 F4Fs (forces.md 3).');
nt('enterprise', '08:06', 'Launch complete; Point Option 240° at 25 knots (positions.md 3).');
nt('hornet', '07:00', 'Launches 35 SBDs, 15 TBDs and 10 F4Fs (forces.md 3).');
nt('enterprise', '15:30', 'Launches 24 SBDs under Gallaher against Hiryū (forces.md 3; positions.md 3).');
nt('hornet', '16:03', 'Launches 16 SBDs, too late to join Enterprise\'s (forces.md 3).');
nt('enterprise', '19:15', 'Strike recovered; east at 15 knots for the night (positions.md 3).');
nt('enterprise', 'n04:20', 'On Tambor\'s report, turns to close Midway (positions.md 3).');
nt('enterprise', 'n15:00', 'Launches 32 SBDs after the reported burning carrier (forces.md 3; airops F4).');
nt('enterprise', 'n15:40', 'VB-3 launched; then north-west at 25 knots (airops F4; positions.md 3).');

// =============================== TF 17 and Yorktown ===============================
// Guide: Bates's plates (anchors 'TF 17') to 11:50, then Yorktown alone: hit 12:05-12:15, stopped 12:20 at the
// 12:10 point (D-3); under way 13:40, torpedoed 14:42 (D-4); drifting until the tow at 13:08 on 5 June; drawn
// to the wreck (positions.md 3). Her screen circled her at 2,000 yards (Bates p. 160).
const P17 = path([
  ['00:00', anc('TF 17', '00:00')], ['04:31', anc('TF 17', '04:31')], ['06:00', anc('TF 17', '06:00')], ['06:30', anc('TF 17', '06:30')],
  ['08:38', anc('TF 17', '08:38')], ['09:00', anc('TF 17', '09:00')], ['11:33', anc('TF 17', '11:33')], ['11:50', anc('TF 17', '11:50')],
]);
const YA = anc('TF 17', '12:10'), YT = anc('Yorktown', '14:42'), YC = bearing(YA, YT), YL = dist(YA, YT);
const TOW0 = anc('Yorktown', 'n13:08'), TOW1 = lerp(TOW0, WRECK, 0.93), TOWC = bearing(TOW0, WRECK);
const YPTS = [
  ...follow(P17, [0, 0], '03:30', '11:50'),
  ['12:05', sub(YA, pol(6000, bearing(anc('TF 17', '11:50'), YA)))], ['12:14', sub(YA, pol(1200, bearing(anc('TF 17', '11:50'), YA)))], ['12:20', YA],
  ['13:40', YA], ['14:00', add(YA, pol(2000, YC))], ['14:21', add(YA, pol(8500, YC))], ['14:37', add(YA, pol(14500, YC))],
  ['14:40', add(YA, pol(15900, YC))], ['14:42', YT], ['14:45', add(YT, pol(500, YC - 25))],
  ['n13:08', TOW0], ['n213:36', TOW1], ['n305:01', WRECK],
];
add2('yorktown', YPTS);
const PY = path(YPTS);
// From 13:08 on 5 June to I-168's torpedoes Yorktown is towed on TOWC at the pace of the drawn tow; Vireo ahead,
// Hammann alongside and the destroyers screening her keep station on it, each from when she joins.
const TOWED = { yorktown: 'n13:08', vireo: 'n13:08', hughes: 'n13:08', gwin: 'n16:00', balch: 'n202:00', benham: 'n202:00', hammann: 'n202:00' };
nt('yorktown', '04:31', 'Launches ten SBDs of VS-5 to search north (forces.md 3).');
nt('yorktown', '08:38', 'Begins launching 17 SBDs, 12 TBDs and 6 F4Fs (forces.md 3).');
nt('yorktown', '11:33', 'Launches scouts and her CAP (positions.md 3).');
st('yorktown', '12:05', 'engaged', 'Hiryū\'s dive bombers attack: three hits, one in the uptakes (forces.md 3; chronology B51).');
st('yorktown', '12:15', null);
st('yorktown', '12:20', 'disabled', 'Stopped, her boilers out (positions.md 3).');
nt('yorktown', '13:15', 'Fletcher shifts his flag to Astoria (forces.md 3; chronology B52).');
st('yorktown', '13:40', 'moving', 'Boilers back; under way at 5 knots, 15 at 14:21, 19 at 14:37 (positions.md 3).');
st('yorktown', '14:40', 'engaged', 'Hiryū\'s torpedo planes attack (chronology B60).');
st('yorktown', '14:42', null, 'Two torpedo hits on her port side; rudder jammed (positions.md 3).');
st('yorktown', '14:45', 'disabled', 'Dead in the water, listing; abandoned at 15:00 (positions.md 3).');
nt('yorktown', 'n13:08', 'Vireo takes her in tow (chronology B88).');
nt('yorktown', 'n204:15', 'The salvage party goes aboard (chronology B92).');
st('yorktown', 'n213:36', null, 'Two of I-168\'s torpedoes hit her (chronology B93).');
st('yorktown', 'n305:01', 'destroyed', 'Rolls over to port and sinks (chronology B94; wreck found 1998, positions.md 3).');
add2('yorktown', [['n305:10', WRECK, 'gone']]);

// The screen on TF 17's guide, then round Yorktown.
/**
 * A ship circling `c` (radius r, a round in `per` minutes, clockwise) in a slot at phase ph0 at minute a: she
 * comes in from `from` ([minutes, place]) on a tangent, at the first slot time she can make at 30 knots or less,
 * and leaves on the tangent toward `to` (a place) at the last slot time by minute b. Points every 30° or so.
 */
function circle(c, r, per, ph0, a, b, from, to) {
  const ph = (t) => ph0 + (360 * (t - a)) / per, md = (x) => ((x % 360) + 360) % 360;
  const tang = (Q, s) => { const d = dist(c, Q); return bearing(c, Q) + s * (d > r * 1.05 ? (Math.acos(r / d) * 180) / Math.PI : 90); };
  const fT = tang(from[1], 1), T = add(c, pol(r, fT));   // fT: the slot's phase where she joins
  const ready = from[0] + dist(from[1], T) / (25 * KT);   // the soonest she can be there at 25 knots
  const te = ready + (md(fT - ph(ready)) / 360) * per;
  if (te > b - per / 2) return [];   // no time to circle: straight on
  const fE = tang(to, -1);
  let tx = b - (md(ph(b) - fE) / 360) * per;
  if (tx < te + per / 2) return [];
  const out = [], dm = Math.max(1, Math.round(per / 12));
  for (let t = Math.round(te); t <= tx; t += dm) out.push([t, add(c, pol(r, ph(t)))]);
  if (Math.round(tx) > out.at(-1)[0]) out.push([Math.round(tx), add(c, pol(r, ph(Math.round(tx))))]);
  return out;
}
const T17 = { astoria: [2000, 36], portland: [2000, 216], hammann: [3000, 0], hughes: [3000, 72], morris: [3000, 144], anderson: [3000, 216], russell: [3000, 288] };
const T17B = { astoria: [0, 0], portland: [2000, 180], hammann: [3000, 0], morris: [3000, 120], anderson: [3000, 240], russell: [3000, 300], balch: [3000, 60], benham: [3000, 180] };
const RING = 1830;   // 2,000 yards
const after = (id) => (T17B[id] ? add(anc('TF 17', '18:00'), pol(...T17B[id])) : id === 'hughes' ? add(PY.pos('17:00'), pol(2500, 300)) : add(P16.pos('19:15'), pol(...T16[id])));
Object.entries(T17).forEach(([id, [r, b]], k) => {
  const o = pol(r, b), ph = (360 * k) / 7;
  add2(id, follow(P17, o, '03:30', '11:50'));
  const q1 = [M('12:05'), add(PY.pos('12:05'), o)];
  add2(id, [q1, ...circle(YA, RING, 25, ph, M('12:22'), M('14:00'), q1, add(PY.pos('14:12'), o))]);
  add2(id, follow(PY, o, '14:12', '14:37', 10));
  const q2 = [M('14:37'), add(PY.pos('14:37'), o)];
  add2(id, circle(YT, RING, 25, ph, M('14:50'), M('16:40'), q2, after(id)));
});
// Pensacola, Vincennes (estimate), Balch and Benham from TF 16 (chronology B55: "TF16 ships join 13:20"; forces.md 3).
const OUTER = { pensacola: 0, vincennes: 90, balch: 180, benham: 270 };
for (const [id, b] of Object.entries(OUTER)) {
  const o = pol(3500, b), q0 = [M('12:20'), add(P16.pos('12:20'), pol(...T16[id]))];
  const c1 = circle(YA, 3500, 30, b, M('13:00'), M('14:00'), q0, add(PY.pos('14:12'), o));
  // No time to circle: she comes onto her station from abeam.
  add2(id, c1.length ? c1 : [[M('14:12') - Math.round(4000 / (25 * KT)), add(add(PY.pos('14:12'), o), pol(4000, YC + 90))]]);
  add2(id, follow(PY, o, '14:12', '14:37', 10));
  add2(id, circle(YT, 3500, 30, b, M('14:50'), M('16:40'), [M('14:37'), add(PY.pos('14:37'), o)], after(id)));
}
nt('pensacola', '12:20', 'Sent with Vincennes, Balch and Benham to reinforce Yorktown\'s screen (chronology B55; forces.md 3).');
nt('pensacola', '14:27', 'Her radar has the second strike at 340°, 33 miles (chronology B59).');
for (const id of ['pensacola', 'vincennes']) {
  const o = pol(...T16[id]);
  add2(id, [...followAll(P16, o, '19:15', tf16x), [tf16x + 5, add(tf16e, add(o, pol(3000, 291))), 'gone']]);
}
for (const id of [...Object.keys(T17), 'pensacola', 'vincennes', 'balch', 'benham']) st(id, '14:40', 'engaged'), st(id, '14:46', 'moving');
for (const id of Object.keys(T17)) st(id, '12:05', 'engaged'), st(id, '12:15', 'moving');
nt('astoria', '12:05', 'Leslie and Holmberg ditch beside her at 11:48; the screen fires on Hiryū\'s bombers (forces.md 3).');
nt('astoria', '13:15', 'Fletcher\'s flag from about 13:15 (forces.md 3).');
nt('hammann', '15:00', 'Picks up Captain Buckmaster (forces.md 3).');
nt('morris', '15:00', 'Picking up Yorktown\'s men (forces.md 3).');

// TF 17 leaves to the east (D-4: 18:00, 18:30, 24:00); Hughes stands by Yorktown (forces.md 3).
const P17b = path([['17:40', anc('TF 17', '18:00')], ['18:00', anc('TF 17', '18:00')], ['18:30', anc('TF 17', '18:30')], ['24:00', anc('TF 17', '24:00')]]);
const [tf17x] = exit(anc('TF 17', '18:30'), M('18:30'), bearing(anc('TF 17', '18:30'), anc('TF 17', '24:00')), dist(anc('TF 17', '18:30'), anc('TF 17', '24:00')) / 330);
for (const [id, [r, b]] of Object.entries(T17B)) {
  const o = add(pol(r, b), [0, 0]);
  add2(id, follow(P17b, o, '18:00', tf17x));
  if (['hammann', 'balch', 'benham'].includes(id)) continue;
  add2(id, [[tf17x + 4, add(P17b.pos(tf17x + 4), o), 'gone']]);
}
nt('astoria', '18:00', 'TF 17\'s cruisers and destroyers leave Yorktown and close TF 16 (positions.md 3).');
// Hammann, Balch and Benham lie off to the east (outside the frame) and come back with the salvage party at
// 02:00 on 6 June (chronology B92); the hours between are an estimate.
const BACK = { hammann: [[320000, 57000], pol(2500, 0)], balch: [[321500, 53000], pol(2500, 120)], benham: [[323000, 60000], pol(2500, 240)] };
for (const [id, [lie, o]] of Object.entries(BACK)) {
  const at0 = add(P17b.pos(tf17x), pol(...T17B[id]));
  const meet = add(PY.pos('n202:00'), o), dep = M('n202:00') - Math.round(dist(lie, meet) / (25 * KT));
  add2(id, [[tf17x + 15, lie], [dep, lie], ['n202:00', meet], ...follow(PY, o, 'n202:00', id === 'hammann' ? 'n205:00' : 'n213:00', 60)]);
}
nt('balch', 'n202:00', 'Back with Hammann and Benham and the salvage party (chronology B92).');
const HAM = pol(19, TOWC + 90);   // alongside, starboard side
add2('hammann', [['n205:30', add(PY.pos('n205:30'), add(HAM, pol(700, TOWC + 180)))], ['n206:00', add(PY.pos('n206:00'), HAM)], ...follow(PY, HAM, 'n206:00', 'n213:36', 60)]);
nt('hammann', 'n206:00', 'Alongside Yorktown\'s starboard side, giving power, water and pumps (chronology B92; forces.md 3).');
st('hammann', 'n213:36', 'disabled', 'Broken in two by one of I-168\'s torpedoes (positions.md 3).');
st('hammann', 'n213:39', 'destroyed', 'Sinks; her depth charges explode among the swimmers; 80-81 dead (forces.md 1, 3).');
add2('hammann', [['n213:50', PY.pos('n213:39'), 'gone']]);
// Hughes stands by Yorktown through the nights; Gwin joins about 16:00 on 5 June; both chase I-168 (forces.md 3).
add2('hughes', [['17:00', add(PY.pos('17:00'), pol(2500, 300))], ...follow(PY, pol(2500, 300), '17:00', 'n213:30', 120)]);
nt('hughes', '17:00', 'Stands by the abandoned Yorktown through the night (forces.md 3).');
const GW = pol(2500, 60), gwAt = add(PY.pos('n16:00'), GW), [gwM, gwE] = exit(gwAt, M('n16:00'), 90, 25 * KT);
add2('gwin', [[2 * M('n16:00') - gwM, gwE], ['n16:00', gwAt, null, 'Joins Yorktown with a salvage party (forces.md 3).'], ...follow(PY, GW, 'n16:00', 'n213:30', 120)]);
// After 13:36 on 6 June: the chase (Gwin, Hughes) and the rescue (Balch, Benham, Vireo), then all stand by.
const IOUT = add(I_FIRE, pol(7500, 180));
add2('hughes', [['n213:42', add(I_FIRE, pol(1500, 70)), 'engaged', 'Hunting I-168 with depth charges (forces.md 2.3, 3).'], ['n214:30', add(I_FIRE, pol(2500, 250))], ['n216:40', add(IOUT, pol(1500, 70)), 'moving', 'I-168 surfaces and escapes (forces.md 2.3).'], ['n218:00', add(PY.pos('n218:00'), pol(2500, 300))], ['n306:00', add(WRECK, pol(2500, 300))]]);
add2('gwin', [['n213:42', add(I_FIRE, pol(2000, 0)), 'engaged'], ['n214:30', add(I_FIRE, pol(2500, 280))], ['n216:40', add(IOUT, pol(1800, 20)), 'moving'], ['n218:00', add(PY.pos('n218:00'), GW)], ['n306:00', add(WRECK, GW)]]);
add2('balch', [['n213:50', add(PY.pos('n213:50'), pol(700, 200)), null, 'Picks up survivors, among them Commander True (forces.md 3).'], ['n215:00', add(PY.pos('n213:50'), pol(700, 200))], ['n216:00', add(PY.pos('n216:00'), pol(2500, 120))], ['n306:00', add(WRECK, pol(2500, 120))]]);
add2('benham', [['n213:50', add(PY.pos('n213:50'), pol(800, 330))], ['n215:00', add(PY.pos('n213:50'), pol(800, 330))], ['n216:00', add(PY.pos('n216:00'), pol(2500, 240))], ['n306:00', add(WRECK, pol(2500, 240))]]);

// Vireo: from Pearl and Hermes Reef (forces.md 3), reaching Yorktown at 11:35 on 5 June, towing from 13:08
// (chronology B88); when she sailed is not in the notes (estimate: 13 knots).
const PH0 = xy(PLACES['Pearl and Hermes Atoll (OSM)']), VMEET = add(PY.pos('n11:35'), pol(800, TOWC)), VDEP = M('n11:35') - Math.round(dist(PH0, VMEET) / (13 * KT));
const VT = pol(400, TOWC);
add2('vireo', [
  ['03:30', add(PH0, [0, 6000]), null, 'At Pearl and Hermes Reef (forces.md 3).'], [VDEP, add(PH0, [0, 6000]), null, 'Sails for Yorktown (estimate of the hour).'],
  ['n11:35', VMEET, null, 'Reaches Yorktown (forces.md 3; chronology B88).'], ['n13:08', add(TOW0, VT), null, 'Takes her in tow (chronology B88).'],
  ...follow(PY, VT, 'n13:08', 'n213:36', 120),
  ['n213:50', add(PY.pos('n213:50'), pol(250, TOWC - 90)), null, 'Comes back for the salvage party (forces.md 3).'],
  ['n214:30', add(PY.pos('n214:30'), pol(1500, TOWC - 90))], ['n306:00', add(WRECK, pol(1500, TOWC - 90))],
]);

for (const id of Object.keys(SHIP_DATA)) build(id);

// =============================== Flights ===============================
// Speeds by type, km/h: cruise and the handbook top speed (airops.md G, from PWE). The check holds each leg to
// the top speed; the legs below keep strikes near their speeds of advance (airops G) where the notes' times allow.
const KMH = (mph) => Math.round(mph * 1.609);
Object.assign(SPEEDS, {
  'F4F-4': { cruise: 260, max: KMH(331) }, 'F2A-3': { cruise: 275, max: KMH(300) },
  'SBD-3': { cruise: KMH(150), max: KMH(253) }, 'SBD-2': { cruise: KMH(150), max: KMH(253) }, 'SB2U-3': { cruise: KMH(152), max: KMH(243) },
  'TBD-1': { cruise: KMH(128), max: KMH(206) }, 'TBF-1': { cruise: KMH(145), max: KMH(271) },
  'B-17E': { cruise: KMH(210), max: KMH(317) }, 'B-26': { cruise: KMH(210), max: KMH(313) }, 'PBY-5A': { cruise: KMH(117), max: KMH(196) },
  'A6M2': { cruise: KMH(207), max: KMH(332) }, 'D3A1': { cruise: KMH(184), max: KMH(242) }, 'B5N2': { cruise: KMH(161), max: KMH(235) },
  'E13A1': { cruise: KMH(138), max: KMH(234) },
});
const S = (id, t) => shipAt(id, M(t)).at;
/** `km` kilometres on bearing `brg` from ship id at time t. */
const R = (id, t, k, brg) => add(S(id, t), pol(k * 1000, brg));
/** km kilometres on bearing brg from a place. */
const Q = (p, k, brg) => add(p, pol(k * 1000, brg));
const MID = xy(PLACES['Midway (atoll centre)']);
/** A circle of legs round a place or { ship } (lib orbit), every quarter turn. */
const orb = (c, t0, t1, r = 4000, per = 8, phase = 0, state = null) => orbit(c, tm(M(t0)), tm(M(t1)), r, per, phase, state);
/** A flight: legs [t, where, state?, note?, strength?] with times as minutes or tracks times. */
function fl(id, side, name, short, plane, strength, cmd, legs, frontage = 400) {
  const out = legs.map(([t, w, s, n, k]) => [tm(M(t)), w, s ?? null, n ?? null, k ?? null]);
  for (let i = 1; i < out.length; i++) if (M(out[i][0]) <= M(out[i - 1][0])) throw new Error(`${id}: ${out[i][0]} out of time order`);
  return flight(id, side, name, short, plane, strength, cmd, out, { frontage });
}
const land = (t, ship, note) => [[t, { ship }, null, note ?? null], [M(t) + 2, { ship }, 'gone']];
const landAt = (t, p, note) => [[t, p, null, note ?? null], [M(t) + 2, p, 'gone']];
const lost = (t, p, note, gone = 15) => [[t, p, 'destroyed', note, 0], [M(t) + gone, p, 'gone']];

// ---- From Midway (airops A1-A11).
// Ady (4V58): seen by the Japanese 25 km on 166° of the carriers at 05:42 (NR clock; drawn at 05:50); shadows
// until about 06:30, then back to the lagoon (no loss recorded; the hour an estimate).
const ADY = R('akagi', '05:50', 25, 166);
fl('pby-ady', 'us', 'PBY 4V58 (Lt Ady)', '4V58', 'PBY-5A', 1, 'ady', [
  ['04:15', SB, null, 'Off from Midway\'s lagoon on the dawn search, 200°-020° to 425 miles (airops A1).'],
  ['05:50', ADY, null, '"2 carriers and battleships bearing 320 distance 180 course 135 speed 25", 05:52: the carriers found (airops A1).'],
  ...orb(R('akagi', '06:10', 30, 160), '05:58', '06:30', 6000, 16, 270),
  ...landAt('08:30', SB, 'Back in the lagoon (estimate: no loss is recorded, airops A1).'),
], 300);
// Chase (3V58): "Many planes heading Midway bearing 320°, distant 150" at 05:45 (airops A1); on out of the frame.
fl('pby-chase', 'us', 'PBY 3V58 (Lt Chase)', '3V58', 'PBY-5A', 1, 'chase', (() => {
  const p545 = Q(MID, 278, 320), c = bearing(SB, p545), [mx, ex] = exit(p545, M('05:45'), c, 3100);
  return [['04:15', SB, null, 'Off on the dawn search (airops A1).'], ['05:45', p545, null, '"Many planes heading Midway bearing 320°, distant 150" (airops A1).'], [mx, ex, 'gone']];
})(), 300);

// Tomonaga's Midway strike (airops B1; forces.md 4.1): 36 B5N, 36 D3A, 36 A6M off at 04:30 in seven minutes; one
// B5N turns back; radar has them at 05:53, 93 miles on 310°; VMF-221 meets them 30 miles out at 06:16; bombs
// 06:30-06:45; away on 300° at 06:48; back over the fleet while it is under attack; aboard 08:37-09:18.
// Radar had the raid 93 miles out at 05:53 (airops A8), but at the 06:16 meeting 30 miles out it cannot have been past 80: drawn at the raid's pace.
const P553 = Q(MID, 150, 312), P616 = Q(MID, 56, 315);
fl('strike-b5n', 'jp', 'Midway strike: level bombers', 'B5Ns', 'B5N2', 36, 'tomonaga', [
  ['04:30', { ship: 'hiryu' }, null, 'Tomonaga leads 108 aircraft off for Midway; 36 B5Ns with 800-kg bombs from Hiryū and Sōryū (airops B1).'],
  ...orb({ ship: 'akagi' }, '04:34', '04:46', 5000, 12, 90),
  ['05:00', R('akagi', '05:00', 55, 140), null, 'One of Hiryū\'s B5Ns turns back with engine trouble (airops B1).', 35],
  ['05:53', P553, null, 'On Midway\'s radar: 93 miles, 310°, 11,000 ft (airops A8; drawn nearer, at the pace that brings it 30 miles out at 06:16).'],
  ['06:16', P616, 'engaged', 'VMF-221 attacks from above (airops A8).'],
  ['06:22', Q(MID, 30, 320), null, 'Two of Hiryū\'s B5Ns shot down by fighters (forces.md 4.1).', 33],
  ['06:31', EI, null, 'Bombing Eastern and Sand Islands from 3,400 m (forces.md 4.1).'],
  ['06:35', SB, null, 'Two more lost to the guns (forces.md 4.1).', 31],
  ['06:45', Q(MID, 25, 300), 'moving', '"We have completed our attack and are homeward bound" (people.md).', 30],
  ['08:20', R('akagi', '08:20', 25, 120)],
  ...orb({ ship: 'akagi' }, '08:28', '08:56', 9000, 16, 0),
  ...land('09:06', 'hiryu', 'Landed on Hiryū and Sōryū by 09:10 (forces.md 4.1).'),
], 600);
fl('strike-d3a', 'jp', 'Midway strike: dive bombers', 'D3As', 'D3A1', 36, null, [
  ['04:30', { ship: 'akagi' }, null, '36 D3As from Akagi and Kaga (airops B1).'],
  ...orb({ ship: 'akagi' }, '04:34', '04:46', 5000, 12, 200),
  ['05:53', Q(P553, 3, 40)],
  ['06:16', Q(P616, 3, 40), 'engaged'],
  ['06:38', Q(EI, 1.5, 30), null, 'Diving on the islands, 06:38-06:45; Kaga\'s 06:40-06:43 (forces.md 4.1).'],
  ['06:43', Q(SB, 1, 330), null, 'One of Kaga\'s lost (forces.md 4.1).', 35],
  ['06:48', Q(MID, 15, 300), 'moving', 'Away on 300° (airops A8).'],
  ['08:20', R('akagi', '08:20', 22, 100)],
  ...orb({ ship: 'akagi' }, '08:24', '08:52', 7000, 16, 120),
  ...land('09:00', 'akagi', 'Aboard Akagi and Kaga (forces.md 4.1).'),
], 600);
fl('strike-a6m', 'jp', 'Midway strike: fighters', 'A6Ms', 'A6M2', 36, null, [
  ['04:30', { ship: 'akagi' }, null, 'Nine A6Ms from each carrier under Lt Suganami (forces.md 4.1).'],
  ...orb({ ship: 'akagi' }, '04:34', '04:46', 6000, 12, 300),
  ['05:53', Q(P553, 3, 220)],
  ['06:16', Q(P616, 2, 200), 'engaged', 'Fall on VMF-221 (airops A8).'],
  ['06:30', Q(MID, 12, 330), null, 'One of Akagi\'s and two of Kaga\'s lost by the end (forces.md 4.1).', 34],
  ['06:44', Q(MID, 6, 200), null, 'Strafing until 06:48 (airops A8).', 33],
  ['06:50', Q(MID, 18, 300), 'moving'],
  ['08:15', R('akagi', '08:15', 20, 140)],
  ...orb({ ship: 'akagi' }, '08:20', '08:40', 11000, 16, 60),
  ...land('08:46', 'akagi', 'Landed 08:37-09:10 (forces.md 4.1).'),
], 600);

// VMF-221 (airops A8): 26 airborne; Parks with 8 F2A-3 and 5 F4F-3 on 320°, Armistead with 12 F2A-3 and 1 F4F-3 on
// 310°, held at 10 miles, then committed; 15 lost (13 F2A, 2 F4F). Take-off as the radar report comes in.
fl('vmf-parks', 'us', 'VMF-221 (Maj Parks)', 'VMF-221', 'F2A-3', 13, 'parks', [
  ['05:58', EI, null, '8 F2A-3s and 5 F4F-3s vectored to 320° (airops A8).'],
  ['06:16', Q(here('strike-b5n', '06:16'), 2, 0), 'engaged', 'From 14,000 ft they see the Vals 2,000 ft below and dive in (airops A8).'],
  ['06:22', Q(MID, 40, 318), null, 'Parks shot down 30 miles north-west of Midway (people.md).', 9],
  ['06:32', Q(MID, 14, 322), null, null, 6],
  ['06:50', Q(MID, 8, 300), 'moving'],
  ...landAt('07:20', EI, 'All clear at 07:15; the few left land (airops A8).'),
]);
fl('vmf-armistead', 'us', 'VMF-221 (Capt Armistead)', 'VMF-221', 'F2A-3', 13, 'armistead', [
  ['05:59', EI, null, '12 F2A-3s and 1 F4F-3 to 310°, to orbit at 10 miles (airops A8).'],
  ...orb(Q(MID, 18.5, 310), '06:07', '06:19', 4000, 12, 0),
  ['06:26', Q(here('strike-b5n', '06:26'), 2, 300), 'engaged', 'Committed from 17,000 ft: "5 divisions of from 5 to 9 planes each" (people.md).'],
  ['06:36', Q(MID, 10, 310), null, 'Of 26 fighters 15 are lost; 10 or 11 come back, 2 fit to fly (airops A8).', 5],
  ['06:50', Q(MID, 9, 280), 'moving'],
  ...landAt('07:24', EI),
]);

// Sweeney's B-17s (airops A4): 16 off after the PBYs for the transports, two turn back; at 06:00, some 200 miles
// west, diverted to the carriers; climb to 20,000 ft, come in from the north-west; fleet seen 07:32; bomb Sōryū
// and Hiryū from 08:10; no hits; all down at Midway by 09:45.
fl('b17-sweeney', 'us', 'B-17s (Lt Col Sweeney)', 'B-17s', 'B-17E', 16, 'sweeney', [
  ['04:30', EI, null, '16 B-17Es off to attack the transports (airops A4).'],
  ['04:50', Q(MID, 90, 266), null, 'Two turn back (airops A4).', 14],
  ['06:00', Q(MID, 370, 265), null, 'Some 200 miles west, diverted to the carriers (airops A4; people.md: Simard).'],
  ['07:32', R('soryu', '07:32', 45, 315), null, 'The fleet sighted (airops A4).'],
  ['08:04', R('soryu', '08:04', 12, 320)],
  ['08:10', { ship: 'soryu' }, 'engaged', 'Bombing in elements of three from 20,000 ft; no hits (airops A4).'],
  ['08:20', R('hiryu', '08:20', 6, 120)],
  ['08:24', R('hiryu', '08:24', 20, 120), 'moving'],
  ...landAt('09:40', EI, 'All down at Midway by 09:45 (airops A4).'),
], 600);

// Fieberling's six TBF-1s (airops A5): off 06:00-06:15 on 320°; seen by Nautilus 06:58; dive at 07:05 from 4,000 ft;
// three attack Hiryū at about 07:10; five lost; Earnest, chased north-west, flies south, then east past Kure, and
// lands on one wheel (the times after 07:12 are estimates).
const HIRYU710 = S('hiryu', '07:10');
fl('vt8-tbf', 'us', 'VT-8 detachment (Lt Fieberling)', 'TBFs', 'TBF-1', 6, 'fieberling', [
  ['06:00', EI, null, 'Six TBF-1s off on 320° (airops A5).'],
  ['06:58', here('nautilus', '06:58'), null, 'Nautilus sees "a formation of six planes" (airops A5).'],
  ['07:05', Q(HIRYU710, 12, 140), 'engaged', 'Zeros on them; full throttle down from 4,000 ft to 150 ft (airops A5).'],
  ['07:10', { ship: 'hiryu' }, null, 'Torpedoes at Hiryū; Earnest, his elevators shot away, drops at a destroyer or cruiser (airops A5).', 2],
  ['07:13', R('hiryu', '07:13', 6, 315), null, 'Five shot down, Fieberling among them (airops A5).', 1],
  ['07:20', R('hiryu', '07:20', 22, 315), 'moving', 'Earnest, chased north-west by Zeros (airops A5).'],
  ['07:45', Q(S('hiryu', '07:20'), 45, 225), null, 'Turns south, then east (airops A5; the course an estimate).'],
  ['08:50', xy(PLACES['Kure Atoll (Wikipedia)']), null, 'Smoke ahead, Kure Atoll below (airops A5; the hour an estimate).'],
  ...landAt('09:16', EI, 'Lands at Midway on one wheel; his turret gunner killed, his radioman wounded (airops A5; the hour an estimate).'),
]);

// Collins's four B-26s with torpedoes (airops A6): ordered 06:15, off (BAT: departed 06:25; drawn at 06:20 so the run
// fits the B-26's speed); in from the south-east at Akagi at 07:10; two shot down; Collins and Muri back, wrecked.
fl('b26-collins', 'us', 'B-26s (Capt Collins)', 'B-26s', 'B-26', 4, 'collins', [
  ['06:10', EI, null, 'Four B-26s with torpedoes off: about 06:00 (forces.md 4.3); BAT\'s departure at 06:25 would need 430 km/h to the 07:05 sighting (airops A6).'],
  ['07:02', R('akagi', '07:08', 18, 135), 'engaged', 'Sighted the fleet 07:05; in from the south-east (airops A6).'],
  ['07:08', R('akagi', '07:08', 1.2, 150), null, 'Release from 800 yards at 220 ft; Mayes\'s plane nearly hits Akagi\'s bridge, Muri strafes her deck (airops A6).'],
  ['07:10', R('akagi', '07:10', 4, 330), null, 'Two shot down (airops A6).', 2],
  ['07:16', R('akagi', '07:10', 30, 30), 'moving'],
  ...landAt('08:12', EI, 'Collins and Muri land, both planes beyond repair (airops A6).'),
], 400);

// VMSB-241 in the morning (airops A7): off 06:10-06:20; Point Affirm (20 miles on 090° magnetic) at 06:45; on course
// 06:50. Henderson's 16 SBD-2s glide on Hiryū from 07:55 (8 lost, Henderson killed; Glidden leads on); Norris's
// SB2U-3s (one back with its cowling off) on Haruna about 08:20; back by 10:00; two SB2Us ditch near Midway.
const AFFIRM = Q(MID, 37, 100);
fl('vmsb-henderson', 'us', 'VMSB-241 SBDs (Maj Henderson)', 'VMSB-241', 'SBD-2', 16, 'henderson', [
  ['06:12', EI, null, '16 SBD-2s off (two failed to start) (airops A7).'],
  ...orb(AFFIRM, '06:24', '06:48', 5000, 12, 0),
  ['06:50', Q(AFFIRM, 4, 300), null, 'On course for the carriers, 325°, 180 miles (airops A7).'],
  ['07:55', R('hiryu', '07:58', 25, 140), null, 'Sighted; a wide let-down circle from 9,000 ft (airops A7).'],
  ['08:00', R('hiryu', '08:02', 9, 130), 'engaged', 'Zeros shoot Henderson down on the run-in; Capt Glidden leads the rest through the cloud (airops A7).', 13],
  ['08:05', { ship: 'hiryu' }, null, 'Bombs released at about 500 ft on Hiryū; no hits (airops A7).', 10],
  ['08:12', R('hiryu', '08:12', 8, 100), null, 'Eight of the sixteen lost (airops A7).', 8],
  ['08:20', R('hiryu', '08:20', 30, 120), 'moving'],
  ...landAt('09:50', EI, 'Back at Eastern Island by 10:00 (airops A7).'),
]);
fl('vmsb-norris', 'us', 'VMSB-241 SB2Us (Maj Norris)', 'VMSB-241', 'SB2U-3', 11, 'norris', [
  ['06:14', EI, null, '11 SB2U-3s off (airops A7).'],
  ['06:22', Q(EI, 15, 90), null, 'One comes back, its cowling blown off (airops A7).', 10],
  ...orb(Q(AFFIRM, 3, 0), '06:26', '06:50', 6000, 12, 180),
  ['08:16', R('haruna', '08:22', 20, 135), null, 'Sighted from 13,000 ft (airops A7).'],
  ['08:22', R('haruna', '08:24', 4, 140), 'engaged', 'A glide attack on the battleship Haruna: near misses (airops A7).'],
  ['08:27', { ship: 'haruna' }],
  ['08:32', R('haruna', '08:32', 10, 110), 'moving'],
  ['09:45', Q(MID, 15, 290), null, 'Ringblom ditches near Midway, Cummings 5 miles west of Sand Island (airops A7).', 8],
  ...landAt('09:56', EI, 'Two SB2Us lost in all (airops A7).'),
]);


// ---- Hornet's group (airops C1, C2, D, A9): launched from 07:00, an hour forming up, away at about 07:55 on 265°
// (airops D: the course drawn; the 1942 report says 239°); VT-8 low at 100 knots, the rest at 18,000-20,000 ft at
// 110. Waldron breaks away to the south-west about 15 minutes out; VS-8 and Ring turn back at 09:40; VB-8 and
// VF-8 hold on a little, then make for Midway; VF-8's ten ditch out of fuel on the way.
const H755 = S('hornet', '07:55'), H265 = (min, v = 3.4) => Q(H755, v * min, 265);
const VT8_BREAK = H265(17, 3.09);
fl('vt-8', 'us', 'VT-8 (Lt Cdr Waldron)', 'VT-8', 'TBD-1', 15, 'waldron', [
  ['07:12', { ship: 'hornet' }, null, '15 TBD-1s with torpedoes (airops C2).'],
  ...orb({ ship: 'hornet' }, '07:16', '07:52', 3000, 12, 0),
  ['07:56', H265(1, 3.09), null, 'With Ring\'s group on 265°, low under the cloud at 100 knots (airops C1, D).'],
  ['08:12', VT8_BREAK, null, 'Waldron breaks away to the south-west: "I\'m leading this flight" (airops C2).'],
  ['09:12', R('soryu', '09:20', 26, 100)],
  ['09:20', R('soryu', '09:20', 14.8, 100), 'engaged', 'Sights the carriers at 09:20; Zeros meet them 8 miles out, without fighter cover (airops C2).'],
  ['09:27', R('soryu', '09:27', 6, 105), null, 'Chikuma opens fire at 09:27, Tone at 09:29 (airops C2).', 9],
  ['09:32', R('soryu', '09:32', 2.5, 110), null, null, 4],
  ['09:36', { ship: 'soryu' }, null, 'Gay drops his torpedo and pulls up over the carrier\'s deck (people.md); no hits (airops C2).', 1],
  ...lost('09:39', R('soryu', '09:39', 1.5, 290), 'All 15 shot down; 29 of 30 men killed; Gay in the water among the carriers (airops C2).', 15),
]);
fl('vs-8', 'us', 'VS-8 with Cdr Ring', 'VS-8', 'SBD-3', 18, 'ring', [
  ['07:00', { ship: 'hornet' }, null, 'Ring, the air group commander, with VS-8\'s SBDs (airops C1).'],
  ...orb({ ship: 'hornet' }, '07:04', '07:52', 5000, 16, 90),
  ['07:55', H265(0), null, 'Away at last after an hour and a half forming up; climbing to 20,000 ft on 265° (airops C1, D).'],
  ['09:40', H265(105), null, 'Nothing seen; Rodee turns VS-8 back for Hornet (airops C1, D).'],
  ['09:46', Q(H265(105), 18, 70), null, 'A section of VB-8 joins them (airops C1).', 21],
  ...land('11:35', 'hornet', 'Back aboard after about four and a half hours; the "flight to nowhere" (airops C1).'),
], 500);
const VB8_TURN = H265(107), VB8_N = Q(MID, 18.5, 0);
fl('vb-8', 'us', 'VB-8', 'VB-8', 'SBD-3', 17, null, [
  ['07:04', { ship: 'hornet' }, null, 'VB-8\'s SBDs with 500-lb bombs (airops C1).'],
  ...orb({ ship: 'hornet' }, '07:08', '07:52', 5000, 16, 270),
  ['07:55', Q(H265(0), 1.5, 175)],
  ['09:40', Q(H265(105), 1.5, 175), null, 'Three planes go back with VS-8 (airops C1).', 14],
  ['09:42', VB8_TURN, null, 'Holds on a little, then turns for Midway, fuel running low (airops C1).'],
  ['11:05', lerp(VB8_TURN, VB8_N, 0.9), null, 'Two ditch short of Midway (airops A9).', 12],
  ['11:15', VB8_N, null, 'In from due north, bombs jettisoned 10 miles out; Midway\'s guns fire on them at 11:23 (airops A9).'],
  ['11:24', MID, null, 'One lands in the lagoon (airops A9).', 11],
  ...landAt('11:30', EI, 'Eleven land on Eastern Island (airops A9).'),
], 500);
fl('vf-8', 'us', 'VF-8 (Lt Cdr Mitchell)', 'VF-8', 'F4F-4', 10, 'mitchell', [
  ['07:00', { ship: 'hornet' }, null, 'Ten F4F-4s with Ring\'s SBDs (airops C1).'],
  ...orb({ ship: 'hornet' }, '07:04', '07:52', 7000, 16, 180),
  ['07:55', Q(H265(0), 2, 355)],
  ['09:42', Q(VB8_TURN, 2, 355)],
  ['10:40', Q(here('vb-8', '10:40'), 2, 45)],
  ...lost('10:45', Q(here('vb-8', '10:45'), 2, 45), 'Out of fuel, all ten ditch "on a line running 320° from Midway"; five pilots rescued (airops C1).', 15),
]);
fl('vb-8-midway', 'us', 'VB-8 from Midway', 'VB-8', 'SBD-3', 11, null, [
  ['13:00', EI, null, 'Refuelled, the eleven fly out to attack (airops A9; the hour an estimate).'],
  ['14:10', Q(MID, 220, 320), null, 'Nothing found (airops A9).'],
  ...land('15:27', 'hornet', 'Land on Hornet at 15:27 (airops A9).'),
]);

// ---- Enterprise's group (airops C3-C5): VT-6 away alone at 08:06; VF-6 follows VT-8 by mistake.
fl('vt-6', 'us', 'VT-6 (Lt Cdr Lindsey)', 'VT-6', 'TBD-1', 14, 'lindsey', [
  ['07:46', { ship: 'enterprise' }, null, '14 TBD-1s (airops C3).'],
  ...orb({ ship: 'enterprise' }, '07:50', '08:02', 3000, 12, 0),
  ['08:06', R('enterprise', '08:06', 3, 231), null, 'Away alone, no escort; low at 100 knots (airops C3).'],
  ['09:30', R('akagi', '09:30', 55.6, 140), null, 'The enemy 30 miles off on 320°; Lindsey turns in (airops C3).'],
  ['09:40', R('kaga', '09:44', 16, 150), 'engaged', 'Splits into two divisions of seven for both bows of Kaga (airops C3).'],
  ['09:48', R('kaga', '09:48', 5, 160), null, 'About 25 Zeros on them; Lindsey shot down (airops B2, C3).', 9],
  ['09:56', { ship: 'kaga' }, null, 'About eight torpedoes dropped; Kaga dodges them all (airops C3).', 5],
  ['10:00', R('kaga', '10:00', 5, 30), 'moving', 'Ten of the fourteen lost (airops C3).', 4],
  ...land('11:25', 'enterprise', 'Four back, one beyond repair (airops C3; the hour an estimate).'),
]);
fl('vf-6', 'us', 'VF-6 (Lt Gray)', 'VF-6', 'F4F-4', 10, 'gray', [
  ['07:50', { ship: 'enterprise' }, null, 'Ten F4F-4s (airops C5).'],
  ['08:14', Q(here('vt-8', '08:14'), 2, 0), null, 'S-turning high over a torpedo squadron they take for VT-6: it is VT-8 (airops C5).'],
  ['08:40', Q(here('vt-8', '08:40'), 2, 0)], ['09:10', Q(here('vt-8', '09:10'), 2, 0), null, 'Sees the carriers from about 20,000 ft (people.md).'],
  ...orb({ ship: 'akagi' }, '09:14', '09:50', 9000, 16, 120),
  ['09:52', R('akagi', '09:52', 6, 60), null, 'Reports and turns for home, short of fuel; no attack made (airops C5; people.md).'],
  ['10:50', R('enterprise', '10:50', 12, 240), null, 'Warden (6-F-12) ditches out of fuel (airops C5).', 9],
  ...land('10:57', 'enterprise', 'Escort fighters land from 10:55 (airops C5).'),
]);
// McClusky's SBDs (airops C4): off from 07:06, circling; ordered on at 07:45, away 07:52 on 231° for 142 miles; at
// the interception point at 09:20 the sea is empty; on 35 miles, then 315° at 09:35; Arashi seen at 09:55, her
// course followed; the carriers at 10:02-10:05; in from the south-west; Kaga at 10:22, Best's three on Akagi 10:26.
const E752 = S('enterprise', '07:52'), IP = Q(E752, 263, 231), A55 = S('arashi', '09:55');
const P55 = Q(A55, 15, 200), P35 = sub(P55, pol(71000, 315)), P05 = Q(P55, 35, 40), K22 = S('kaga', '10:22');
const MCC = (o = [0, 0]) => [
  ['07:52', add(Q(E752, 2, 231), o), null], ['09:20', add(IP, o)], ['09:35', add(P35, o)], ['09:55', add(P55, o)],
  ['10:05', add(P05, o)], ['10:12', add(Q(K22, 20, 225), o)], ['10:20', add(Q(K22, 4, 225), o)],
];
const back = (o = [0, 0]) => [['10:40', add(Q(K22, 30, 150), o), 'moving', 'Out low through the screen, first toward Midway, then for Point Option (airops C4).']];
fl('vs-6', 'us', 'VS-6 with Lt Cdr McClusky', 'VS-6', 'SBD-3', 18, 'mcclusky', [
  ['07:06', { ship: 'enterprise' }, null, 'McClusky, the air group commander, with VS-6: 500-lb bombs (airops C4).'],
  ...orb({ ship: 'enterprise' }, '07:10', '07:46', 6000, 16, 0),
  ['07:48', R('enterprise', '07:48', 4, 231), null, 'Ordered on without the rest at 07:45 (airops C4).'],
  ...MCC().map((p, i) => i === 1 ? [...p.slice(0, 2), null, 'One VS-6 plane has gone back with engine trouble; at the point, empty sea; on 35 miles (airops C4).', 17] : i === 3 ? [...p.slice(0, 2), null, 'Arashi below, heading north-east at speed: McClusky takes her course (airops C4).'] : i === 4 ? [...p.slice(0, 2), null, 'Four carriers, two battleships, cruisers and destroyers ahead (airops C4).'] : p),
  ['10:22', { ship: 'kaga' }, 'engaged', 'McClusky leads VS-6 and most of VB-6 down on Kaga: four hits (airops C4; chronology B42).'],
  ['10:25', R('kaga', '10:25', 3, 300), null, 'Zeros chase McClusky, who is wounded in the shoulder (people.md).', 15],
  ...back(),
  ['11:30', R('enterprise', '11:30', 40, 230), null, 'Many ditch out of fuel short of the carrier (airops C4; where the losses fell is an estimate).', 10],
  ...land('11:50', 'enterprise', 'Aboard with little fuel (people.md; airops C4: VS-6 lost seven).'),
], 500);
fl('vb-6', 'us', 'VB-6', 'VB-6', 'SBD-3', 12, null, [
  ['07:08', { ship: 'enterprise' }, null, 'VB-6\'s SBDs with 1,000-lb bombs (airops C4).'],
  ...orb({ ship: 'enterprise' }, '07:12', '07:44', 6000, 16, 120),
  ['07:48', R('enterprise', '07:48', 4.5, 236)],
  ['08:30', lerp(E752, IP, 0.38), null, 'Down to 15,000 ft for oxygen trouble; three drop out (airops C4).', 9],
  ...MCC([1500, -800]).slice(1),
  ['10:22', { ship: 'kaga' }, 'engaged', 'Directed at the carrier on the starboard bow, most follow McClusky onto Kaga (airops C4).'],
  ['10:25', R('kaga', '10:25', 3, 280), null, null, 7],
  ...back([1500, -800]),
  ['11:30', R('enterprise', '11:30', 38, 236), null, 'Out of fuel short of the carrier (airops C4; the numbers an estimate).', 4],
  ...land('12:00', 'enterprise', 'BAT: VB-6 lost seven (airops C4).'),
], 450);
fl('vb-6-best', 'us', 'VB-6, Best\'s section', 'Best', 'SBD-3', 3, 'best', [
  ['07:08', { ship: 'enterprise' }, null, 'Best leads VB-6 (airops C4).'],
  ...orb({ ship: 'enterprise' }, '07:12', '07:44', 6000, 16, 240),
  ['07:48', R('enterprise', '07:48', 5, 226)],
  ...MCC([2500, -300]).slice(1),
  ['10:22', R('akagi', '10:22', 5, 225), 'engaged', 'Seeing all the SBDs going for Kaga, Best pulls out his section: Kroeger, Weber and himself (people.md).'],
  ['10:26', { ship: 'akagi' }, null, 'On Akagi: Best\'s 1,000-lb bomb hits amidships, Weber\'s near miss jams her rudder (people.md).'],
  ['10:29', R('akagi', '10:29', 4, 300)],
  ['10:40', Q(S('akagi', '10:26'), 30, 150), 'moving'],
  ...land('11:45', 'enterprise', 'Back aboard (the hour an estimate).'),
], 300);

// ---- Yorktown's strike (airops C6): VT-3 away 08:40; VB-3 launched 09:00, circling 12 minutes; VF-3's six from 09:05.
fl('vt-3', 'us', 'VT-3 (Lt Cdr Massey)', 'VT-3', 'TBD-1', 12, 'massey', [
  ['08:40', { ship: 'yorktown' }, null, '12 TBD-1s, sent on at once (airops C6).'],
  ['09:45', lerp(S('yorktown', '08:40'), R('hiryu', '10:00', 50, 165), 0.8), null, 'The rendezvous: VT-3 at 1,500 ft, VF-3 above, VB-3 at 16,000 ft (airops C6).'],
  ['10:00', R('hiryu', '10:00', 50, 165), null, 'The enemy 30-40 miles off on 345°: Massey turns in without a word (airops C6).'],
  ['10:05', R('hiryu', '10:05', 30, 165), 'engaged', 'Zeros 14 miles out; down to 150 ft (airops C6).'],
  ['10:12', R('hiryu', '10:12', 8, 140), null, 'Seven lost on the approach (airops C6).', 5],
  ['10:16', R('hiryu', '10:16', 1.6, 100), null, 'Massey shot down in flames a mile east of the target (people.md).'],
  ['10:20', { ship: 'hiryu' }, null, 'Five torpedoes dropped at Hiryū, none hit; three more lost (airops C6).', 2],
  ['10:24', R('hiryu', '10:24', 6, 80), 'moving'],
  ...lost('12:03', R('yorktown', '12:03', 18.5, 270), 'Esders ditches 10 miles west of Yorktown; Hammann picks him up at 13:25 (airops C6; what became of the other plane is not in the notes).'),
]);
fl('vb-3', 'us', 'VB-3 (Lt Cdr Leslie)', 'VB-3', 'SBD-3', 17, 'leslie', [
  ['08:45', { ship: 'yorktown' }, null, '17 SBD-3s with 1,000-lb bombs, launched about 08:45 (CN; VB-3\'s report says 09:00, which leaves too little time to reach the rendezvous); four, Leslie\'s among them, lose theirs to faulty arming switches (airops C6).'],
  ...orb({ ship: 'yorktown' }, '08:47', '08:57', 5000, 8, 0),
  ['09:45', Q(here('vt-3', '09:45'), 4, 20)],
  ['10:00', R('soryu', '10:00', 55, 150)],
  ['10:12', R('soryu', '10:20', 26, 60)],
  ['10:20', R('soryu', '10:25', 9, 0), null, 'From 14,500 ft out of the sun (airops C6).'],
  ['10:25', { ship: 'soryu' }, 'engaged', 'Down from the north on Sōryū: three hits (airops C6; chronology B44).'],
  ['10:30', R('soryu', '10:30', 8, 60), 'moving', 'Away to the north-east without loss (airops C6).'],
  ...orb({ ship: 'yorktown' }, '11:16', '11:44', 10000, 16, 270),
  ['11:48', { ship: 'astoria' }, null, 'Unable to land, Leslie and Holmberg ditch beside Astoria (airops C6).', 15],
  ...orb({ ship: 'yorktown' }, '11:52', '12:04', 12000, 16, 90),
  ['12:07', R('yorktown', '12:07', 15, 70), null, 'Clear of the attack on Yorktown, they go to Enterprise (airops C6).'],
  ...land('12:40', 'enterprise', 'Land on Enterprise from 12:37 (airops C6).'),
], 500);
fl('vf-3', 'us', 'VF-3 (Lt Cdr Thach)', 'VF-3', 'F4F-4', 6, 'thach', [
  ['09:05', { ship: 'yorktown' }, null, 'Thach and five others to cover VT-3 (airops C6).'],
  ['10:00', Q(here('vt-3', '10:00'), 2, 45), null, 'Over VT-3 at 2,500-6,000 ft (airops C6; where they caught up an estimate).'],
  ['10:05', Q(here('vt-3', '10:05'), 2, 0), 'engaged', '15-20 Zeros; Thach\'s pairs weave for the first time in combat (airops C6).'],
  ['10:14', Q(here('vt-3', '10:14'), 2, 0), null, 'Ens. Bassett shot down (people.md).', 5],
  ['10:22', R('hiryu', '10:22', 10, 90), 'moving'],
  ['11:00', R('yorktown', '11:00', 40, 250), null, 'One, its pilot wounded, goes to Hornet and crash-lands (airops C6).', 4],
  ...land('11:14', 'yorktown', 'Four land on Yorktown: about 11:00 by her report, written from memory (airops C6; people.md).'),
]);

// ---- Tone No. 4 (airops B3): off at 05:00, half an hour late, on line #4 (100°) with a dogleg; reports TF 16 at
// 07:28; seen from Astoria at 08:20 bearing 185°, 30 miles; shadows to about 09:30; back to Tone 11:00-11:30.
fl('tone-4', 'jp', 'Tone No. 4', 'Tone 4', 'E13A1', 1, null, [
  ['05:00', { ship: 'tone' }, null, 'Catapulted half an hour late for search line #4, 100° (airops B3).'],
  ['06:52', Q(S('tone', '05:00'), 380, 100)],
  ['07:28', R('enterprise', '07:28', 28, 200), null, '"10 enemy surface ships … course 150 degrees, speed over 20 knots": the report that reaches Nagumo about 08:00 (airops B3; people.md).'],
  ...orb({ ship: 'enterprise' }, '07:36', '08:04', 30000, 40, 200),
  ['08:20', R('astoria', '08:20', 55.6, 185), null, '"Accompanied by what appears to be a carrier"; Astoria sees her at 30 miles (airops B3).'],
  ...orb({ ship: 'enterprise' }, '08:28', '09:24', 32000, 40, 230),
  ['09:30', R('enterprise', '09:30', 34, 260), null, 'Homeward bound, fuel nearly gone (airops B3).'],
  ...land('11:15', 'tone', 'Recovered by Tone with 50 litres of fuel left (airops B3).'),
], 300);

// ---- The Kidō Butai's combat air patrol (airops B2; forces.md 4.1): up from 05:43 as the PBY is seen, relays
// added through the morning (Kaga 07:00, 08:15, 08:30, 09:20, 10:00; Sōryū 06:00, 07:05, 09:45, 10:00, 10:15), low
// over the carriers against each torpedo attack, and drawn down low to the south-east by VT-3 as the dive bombers
// come. Drawn as two formations (CarDiv 1 and CarDiv 2); their numbers at each moment are estimates.
const hit = (id, t0, t1, strength, note) => [[t0, here(id, t0), 'engaged', note, strength], [t1, here(id, t1)]];
fl('cap-1', 'jp', 'CAP over Akagi and Kaga', 'CAP', 'A6M2', 6, null, [
  ['05:43', { ship: 'akagi' }, null, 'Fighters up from all four carriers as the PBY is seen (airops B2).'],
  ...orb({ ship: 'akagi' }, '05:47', '07:03', 7000, 16, 0),
  ...hit('b26-collins', '07:06', '07:10', 9, 'Kaga\'s six more are up; against the B-26s (forces.md 4.1; airops A6).'),
  ['07:14', R('akagi', '07:14', 6, 200), 'moving'],
  ...orb({ ship: 'akagi' }, '07:18', '07:54', 7000, 16, 90),
  ...hit('vmsb-henderson', '07:58', '08:08', 12, 'Against Henderson\'s SBDs (airops A7).'),
  ['08:12', R('kaga', '08:12', 6, 200), 'moving', 'More from Kaga at 08:15 and 08:30 (forces.md 4.1).', 15],
  ...orb({ ship: 'kaga' }, '08:16', '09:16', 7000, 16, 180),
  ...hit('vt-8', '09:20', '09:34', 18, 'Kaga and Akagi send more up against VT-8 (airops B2).'),
  ...hit('vt-6', '09:40', '09:56', 20, 'About 25 Zeros on VT-6 (airops B2).'),
  ...hit('vt-3', '10:06', '10:18', 21, 'Over to VT-3 (airops B2).'),
  ['10:21', R('kaga', '10:21', 15, 140), null, 'Low and south-east of the carriers as the dive bombers come down (airops B2).'],
  ['10:28', R('kaga', '10:28', 10, 160), 'moving', 'Akagi and Kaga hit; nowhere to land (forces.md 4.1).', 18],
  ...orb({ ship: 'hiryu' }, '10:34', '11:22', 9000, 16, 0),
  ...land('11:30', 'hiryu', 'Some land on Hiryū, which carries on with the orphaned fighters (forces.md 4.1).'),
], 500);
fl('cap-2', 'jp', 'CAP over Sōryū and Hiryū', 'CAP', 'A6M2', 6, null, [
  ['05:43', { ship: 'hiryu' }, null, 'Fighters up from all four carriers as the PBY is seen (airops B2).'],
  ...orb({ ship: 'soryu' }, '05:48', '07:04', 7000, 16, 0).map((p, i) => (i === 4 ? [p[0], p[1], p[2], 'Three more from Sōryū at 06:00 (forces.md 4.1).', 9] : p)),
  ...hit('vt8-tbf', '07:08', '07:12', 12, 'Against Fieberling\'s TBFs; Sōryū has put up three more (airops A5; forces.md 4.1).'),
  ['07:16', R('hiryu', '07:16', 6, 200), 'moving'],
  ...orb({ ship: 'soryu' }, '07:20', '07:52', 7000, 16, 90),
  ...hit('vmsb-henderson', '07:56', '08:10', 12, 'Against Henderson\'s SBDs over Hiryū (airops A7).'),
  ...hit('vmsb-norris', '08:22', '08:30', 12, 'Against Norris\'s SB2Us (airops A7).'),
  ['08:34', R('hiryu', '08:34', 6, 200), 'moving'],
  ...orb({ ship: 'hiryu' }, '08:38', '09:18', 7000, 16, 180),
  ...hit('vt-8', '09:22', '09:36', 12, 'On VT-8 (airops C2).'),
  ['09:40', R('soryu', '09:40', 6, 160), 'moving', 'Sōryū launches three more at 09:45 (forces.md 4.1).', 15],
  ...orb({ ship: 'soryu' }, '09:44', '09:56', 7000, 16, 270),
  ...hit('vt-3', '10:04', '10:18', 18, 'Against VT-3: more from Sōryū at 10:00 and 10:15 (forces.md 4.1).'),
  ['10:21', R('hiryu', '10:21', 14, 150), null, 'Low and south-east as the dive bombers come down (airops B2).'],
  ['10:28', R('hiryu', '10:28', 9, 150), 'moving'],
  ...orb({ ship: 'hiryu' }, '10:32', '16:56', 8000, 16, 0),
  ['17:00', R('hiryu', '17:00', 4, 225), 'engaged', 'Over Hiryū as Gallaher\'s SBDs dive (airops E2).', 14],
  ['17:08', R('hiryu', '17:08', 6, 90)],
  ['17:12', R('hiryu', '17:12', 8, 60), 'moving', 'Hiryū\'s deck is wrecked: nowhere to land.'],
  ...orb({ ship: 'hiryu' }, '17:16', '18:36', 8000, 16, 90),
  ...lost('18:45', R('hiryu', '18:45', 3, 0), 'Down in the sea by the destroyers as the light goes (estimate; the Nagumo report has the CAP up until sundown, forces.md 4.1).'),
], 500);

// ---- Hiryū's strikes (airops B6, B7; forces.md 4.1).
const Y = (t, k, brg) => R('yorktown', t, k, brg);
fl('hiryu-1-d3a', 'jp', 'Hiryū\'s first strike: dive bombers', 'D3As', 'D3A1', 18, 'kobayashi', [
  ['10:54', { ship: 'hiryu' }, null, 'Kobayashi\'s 18 D3As off 10:54-10:58 (airops B6).'],
  ...orb({ ship: 'hiryu' }, '10:56', '11:04', 5000, 8, 0),
  ['11:52', Y('11:52', 59, 250), null, 'On Yorktown\'s radar at 32 miles (forces.md 3).'],
  ['11:58', Y('11:58', 32, 250), 'engaged', 'Yorktown\'s fighters meet them 15-20 miles out (airops B6).'],
  ['12:03', Y('12:03', 5, 250), null, 'Seven or eight get through (forces.md 4.1).', 8],
  ['12:05', { ship: 'yorktown' }, null, 'Three bomb hits on Yorktown, one in her uptakes (airops B6; forces.md 3).'],
  ['12:14', Y('12:14', 4, 70), null, 'Kobayashi killed (airops B6).', 6],
  ['12:20', Y('12:20', 22, 290), 'moving', '13 D3As lost in all (forces.md 4.1).', 5],
  ...land('13:15', 'hiryu', 'Five back aboard (forces.md 4.1; the hour an estimate).'),
], 500);
fl('hiryu-1-a6m', 'jp', 'Hiryū\'s first strike: fighters', 'A6Ms', 'A6M2', 6, null, [
  ['10:55', { ship: 'hiryu' }, null, 'Six A6Ms under Lt Shigematsu (forces.md 4.1).'],
  ...orb({ ship: 'hiryu' }, '10:57', '11:05', 6000, 8, 180),
  ['11:20', Q(lerp(S('hiryu', '11:05'), Y('11:52', 59, 250), 0.3), 3, 0), null, 'Two go after American planes on the way and do not join the attack (airops B6).', 4],
  ['11:52', Y('11:52', 58, 255)],
  ['11:58', Y('11:58', 31, 255), 'engaged', 'Fighting VF-3 (forces.md 4.1).'],
  ['12:10', Y('12:10', 8, 250), null, 'Three lost (forces.md 4.1).', 1],
  ['12:16', Y('12:16', 22, 280), 'moving'],
  ...land('13:15', 'hiryu', 'One back (forces.md 4.1; the hour an estimate).'),
], 400);
fl('hiryu-2-b5n', 'jp', 'Hiryū\'s second strike: torpedo planes', 'B5Ns', 'B5N2', 10, 'tomonaga', [
  ['13:31', { ship: 'hiryu' }, null, 'Tomonaga\'s ten B5Ns with torpedoes, one of them Akagi\'s (airops B7; forces.md 4.1).'],
  ['13:36', R('hiryu', '13:36', 6, 80)],
  ['14:27', R('pensacola', '14:27', 61, 340), null, 'On Pensacola\'s radar at 340°, 33 miles (airops B7).'],
  ['14:35', Y('14:35', 26, 330), 'engaged', 'Intercepted 10-14 miles out; the B5Ns split to come in on both bows (airops B7).'],
  ['14:41', Y('14:41', 1.5, 300), null, 'Fire opened at 14:41 (airops B7).', 7],
  ['14:44', { ship: 'yorktown' }, null, 'Two torpedo hits on Yorktown\'s port side; Tomonaga killed over the screen (airops B7).', 6],
  ['14:47', Y('14:47', 5, 120), 'moving', 'Five B5Ns lost (forces.md 4.1).', 5],
  ...land('15:35', 'hiryu', 'Back aboard, taking Yorktown for a second, undamaged carrier (airops B7; the hour an estimate).'),
], 500);
fl('hiryu-2-a6m', 'jp', 'Hiryū\'s second strike: fighters', 'A6Ms', 'A6M2', 6, null, [
  ['13:32', { ship: 'hiryu' }, null, 'Six A6Ms, two of them Kaga\'s, under Lt Mori (forces.md 4.1).'],
  ['13:37', R('hiryu', '13:37', 6, 70)],
  ['14:27', R('pensacola', '14:27', 63, 345)],
  ['14:35', Y('14:35', 28, 335), 'engaged', 'Fighting VF-3, 14:41-14:46 (forces.md 4.1).'],
  ['14:46', Y('14:46', 6, 320), null, 'Three lost (forces.md 4.1).', 3],
  ['14:50', Y('14:50', 15, 300), 'moving'],
  ...land('15:35', 'hiryu'),
], 400);

// ---- American CAPs over TF 17 (airops C7): Yorktown's 12 F4F-4s against Kobayashi; Hornet's VF-8 over Yorktown
// (three Zeros and two dive bombers claimed, one lost); fighters from TF 16 and Yorktown against Tomonaga.
fl('cap-vf3', 'us', 'Yorktown\'s CAP (VF-3)', 'CAP', 'F4F-4', 12, null, [
  ['11:33', { ship: 'yorktown' }, null, 'Twelve F4F-4s of Yorktown\'s CAP (positions.md 3; airops C7).'],
  ...orb({ ship: 'yorktown' }, '11:37', '11:49', 8000, 12, 0),
  ['11:58', Q(here('hiryu-1-d3a', '11:58'), 2, 70), 'engaged', 'They meet Kobayashi\'s strike 15-20 miles out at 8,000-10,000 ft (airops C7).'],
  ['12:08', Y('12:08', 6, 250)],
  ['12:16', Y('12:16', 12, 280)],
  ['12:20', Y('12:20', 8, 100), 'moving', 'Yorktown stopped: they go to the other carriers (estimate).'],
  ...land('12:46', 'enterprise'),
]);
fl('cap-vf8', 'us', 'Hornet\'s CAP (VF-8)', 'CAP', 'F4F-4', 8, null, [
  ['11:40', { ship: 'hornet' }, null, 'Hornet\'s CAP sent over Yorktown (airops C7; strength and hour estimates).'],
  ['12:00', Y('12:00', 15, 255), 'engaged', 'Three Zeros and two dive bombers claimed (airops C7).'],
  ['12:12', Y('12:12', 4, 240), null, 'One VF-8 fighter lost (airops C7).', 7],
  ['12:18', Y('12:18', 10, 120), 'moving'],
  ...land('12:44', 'hornet'),
]);
fl('cap-2nd', 'us', 'Fighters over Yorktown (second attack)', 'CAP', 'F4F-4', 12, null, [
  ['13:58', { ship: 'enterprise' }, null, 'TF 16\'s CAP and Yorktown\'s fighters (airops C7; the numbers and the hour estimates).'],
  ...orb({ ship: 'yorktown' }, '14:20', '14:32', 9000, 12, 0),
  ['14:36', Q(here('hiryu-2-b5n', '14:36'), 2, 120), 'engaged', 'Meet Tomonaga\'s planes 10-14 miles out (airops C7).'],
  ['14:46', Y('14:46', 5, 300), null, 'Enterprise takes over all fighter direction at 14:44 (airops C7).', 10],
  ['14:50', Y('14:50', 10, 100), 'moving'],
  ...land('15:15', 'enterprise'),
]);

// ---- Adams's section of VS-5 (airops E1): ten SBDs in pairs search 280°-020° to 200 miles; Adams and Dickson take
// the left-hand sector, find Hiryū on the way back at 14:30 and report at 14:45; land on Enterprise.
const Y1133 = S('yorktown', '11:33');
fl('vs-5-adams', 'us', 'VS-5 search (Lt Adams)', 'VS-5', 'SBD-3', 2, 'adams', [
  ['11:33', { ship: 'yorktown' }, null, 'Adams and Dickson out on the 280°-300° sector (airops E1).'],
  ['13:10', Q(Y1133, 370, 290)],
  ['13:30', Q(Y1133, 370, 280), null, 'Back along the 280° line (airops E1).'],
  ['14:30', R('hiryu', '14:30', 16, 200), null, '"1 CV, 2 BB, 3 CA, 4 DD … course north, 20 knots": the report reaches TF 16 at 14:45 (airops E1).'],
  ['14:45', R('hiryu', '14:45', 30, 140)],
  ...land('15:55', 'enterprise', 'Land on Enterprise (airops E1; the hour an estimate).'),
], 300);

// ---- The afternoon strikes on Hiryū (airops E2, E3).
const GSW = (k) => R('hiryu', '17:00', k, 225);
fl('strike-gallaher', 'us', 'Enterprise\'s strike (Lt Gallaher)', 'VS-6', 'SBD-3', 10, 'gallaher', [
  ['15:30', { ship: 'enterprise' }, null, 'Six VS-6 and four VB-6 SBDs; Best flies with them (airops E2; people.md).'],
  ...orb({ ship: 'enterprise' }, '15:32', '15:48', 6000, 16, 0),
  ['15:50', R('enterprise', '15:50', 5, 290), null, 'Away, climbing (airops E2).'],
  ['16:45', R('hiryu', '16:45', 55, 135), null, 'Hiryū seen 30 miles to the north-west from 13,000 ft (airops E2).'],
  ['16:58', GSW(14), null, 'Swung wide to the south-west to come out of the sun, at 19,000 ft (airops E2).'],
  ['17:01', R('hiryu', '17:01', 3, 225), 'engaged', 'Chikuma sees them over Hiryū at 17:01 (airops E2).'],
  ['17:03', { ship: 'hiryu' }, null, 'Four hits on Hiryū (airops E2).'],
  ['17:07', R('hiryu', '17:07', 6, 90), 'moving', null, 9],
  ...land('18:12', 'enterprise', 'Land on Enterprise 18:08-18:34 (airops E2).'),
], 450);
fl('strike-shumway', 'us', 'VB-3 with Enterprise\'s strike (Lt Shumway)', 'VB-3', 'SBD-3', 14, 'shumway', [
  ['15:34', { ship: 'enterprise' }, null, 'Fourteen of VB-3\'s SBDs, flying from Enterprise (airops E2).'],
  ...orb({ ship: 'enterprise' }, '15:36', '15:48', 6000, 12, 180),
  ['15:51', R('enterprise', '15:51', 6, 280)],
  ['16:45', R('hiryu', '16:45', 57, 140)],
  ['16:58', Q(GSW(14), 2, 180)],
  ['17:02', R('hiryu', '17:02', 4, 220), 'engaged', 'Told off for a battleship, they switch to Hiryū; two go on to the battleship (airops E2).'],
  ['17:05', { ship: 'hiryu' }],
  ['17:08', R('hiryu', '17:08', 6, 120), 'moving', 'Butler and Wiseman lost (airops E2).', 12],
  ...land('18:30', 'enterprise'),
], 500);
fl('strike-stebbins', 'us', 'Hornet\'s strike (Lt Stebbins)', 'VS-8', 'SBD-3', 16, 'stebbins', [
  ['16:03', { ship: 'hornet' }, null, '16 SBDs; launching stopped with Ring still below, so Stebbins leads (airops E3).'],
  ...orb({ ship: 'hornet' }, '16:05', '16:13', 5000, 8, 0),
  ['17:20', R('haruna', '17:20', 16, 135), null, 'Fourteen arrive to find Hiryū burning (airops E3).', 14],
  ['17:28', { ship: 'haruna' }, 'engaged', 'They attack a battleship and a cruiser instead (airops E3).'],
  ['17:34', R('haruna', '17:34', 6, 110), 'moving'],
  ...land('18:59', 'hornet', 'All back; the last lands at 18:59 (airops E3).'),
], 450);

// ---- The dusk B-17s (airops A10): four off at 15:00 for the transports, redirected to the burning ships; six on
// their way from Oahu ordered at 16:10 to attack before landing (Blakey; in from the south-east edge); two more
// off at 16:20. Attacks 18:30-18:40 (BAT's times); no hits; all land at Midway.
fl('b17-dusk-1', 'us', 'B-17s, dusk (Lt Col Sweeney)', 'B-17s', 'B-17E', 4, 'sweeney', [
  ['15:00', EI, null, 'Four B-17s off against the transports (airops A10; people.md has Sweeney leading a second sortie).'],
  ['16:10', Q(MID, 345, 266), null, 'Redirected after a PBY\'s report of three burning ships 320°, 170 miles (airops A10).'],
  ...orb(R('hiryu', '18:14', 6, 150), '18:10', '18:26', 8000, 16, 180),
  ['18:30', { ship: 'chikuma' }, 'engaged', 'From 25,000 ft on a cruiser: near misses (airops A10).'],
  ['18:36', R('chikuma', '18:36', 8, 120), 'moving'],
  ...landAt('19:55', EI, 'All land at Midway (airops A10).'),
], 500);
{
  const e0 = add(MID, pol(162000, 107));   // where the Oahu-Midway line crosses the frame's southern edge
  fl('b17-dusk-2', 'us', 'B-17s from Oahu (Maj Blakey)', 'B-17s', 'B-17E', 6, 'blakey', [
    ['16:50', e0, null, 'Six B-17s on their way from Oahu with half loads, ordered at 16:10 to attack before landing (airops A10; people.md).'],
    ['18:24', R('hiryu', '18:30', 20, 270), null, 'Out of the sun in two elements of three (airops A10).'],
    ['18:35', { ship: 'hiryu' }, 'engaged', 'From 3,300-3,600 ft at the damaged carrier, 18:35 and 18:40; no hits (airops A10).'],
    ['18:41', R('hiryu', '18:41', 4, 90)],
    ['18:46', R('hiryu', '18:46', 20, 120), 'moving'],
    ...landAt('20:10', EI, 'Land at Midway (airops A10).'),
  ], 500);
}
fl('b17-dusk-3', 'us', 'B-17s, two late', 'B-17s', 'B-17E', 2, null, [
  ['16:20', EI, null, 'Two B-17s held back by engine trouble (airops A10).'],
  ['18:34', R('haruna', '18:34', 3, 180), 'engaged', 'From 10,000 ft "at about the same time" (airops A10; the target an estimate).'],
  ['18:40', R('haruna', '18:40', 15, 120), 'moving'],
  ...landAt('19:58', EI),
], 300);

// ---- VMSB-241 at night (airops A11): six SBDs under Tyler and five SB2Us under Norris after a carrier reported
// burning at 338°, 200 miles; nothing found; Norris lost on the way back in the dark.
fl('vmsb-night-sbd', 'us', 'VMSB-241 SBDs, night (Capt Tyler)', 'VMSB-241', 'SBD-2', 6, 'tyler', [
  ['19:00', EI, null, 'Off after the burning carrier, 338°, 200 miles (airops A11).'],
  ['20:15', Q(EI, 370, 338), null, '200 miles out; nothing (airops A11).'],
  ['20:20', Q(EI, 362, 340), null, 'Turned for base (airops A11).'],
  ...landAt('21:40', EI, 'Landed at 21:40 (airops A11).'),
]);
{
  const N1 = Q(EI, 353, 338), N2 = Q(N1, 60, 90), N3 = Q(N2, 301, 162);
  fl('vmsb-night-sb2u', 'us', 'VMSB-241 SB2Us, night (Maj Norris)', 'VMSB-241', 'SB2U-3', 5, 'norris', [
    ['19:05', EI, null, 'Five SB2U-3s on 338° in the dark (airops A11).'],
    ['20:33', N1, null, 'After 88 minutes, nothing seen; they circle (airops A11).'],
    ...orb(Q(N1, 4, 0), '20:36', '20:44', 4000, 8, 180),
    ['21:00', N2, null, 'East for 15 minutes, then 162° (airops A11).'],
    ['22:05', lerp(N2, N3, 0.87), null, 'Norris lets down into the overcast, spirals to the right and is lost (airops A11; the time an estimate).', 4],
    ['22:15', N3],
    ...landAt('22:27', EI, 'The other four return (airops A11).'),
  ], 300);
}

// ---- 5 June (airops F3): VMSB-241 against "two battleships" 268°, 170 miles: Mikuma and Mogami.
const MK805 = S('mikuma', 'n08:05');
fl('vmsb-tyler-5', 'us', 'VMSB-241 SBDs (Capt Tyler)', 'VMSB-241', 'SBD-2', 6, 'tyler', [
  ['n07:00', EI, null, 'Six SBD-2s off against two battleships 268°, 170 miles (airops F3).'],
  ['n07:45', Q(EI, 170, 268), null, 'Following an oil slick (airops F3).'],
  ['n08:05', Q(MK805, 3, 90), 'engaged', 'Sighted at 08:05; dive from 10,000 ft at 08:06 (airops F3).'],
  ['n08:07', { ship: 'mikuma' }],
  ['n08:12', R('mikuma', 'n08:12', 8, 80), 'moving'],
  ...landAt('n09:15', EI, 'Back at Midway (the hour an estimate).'),
]);
fl('vmsb-fleming-5', 'us', 'VMSB-241 SB2Us (Capt Fleming)', 'VMSB-241', 'SB2U-3', 6, 'fleming', [
  ['n07:01', EI, null, 'Six SB2U-3s (airops F3).'],
  ['n07:45', Q(EI, 168, 270)],
  ['n08:06', Q(MK805, 4, 100), 'engaged', 'A glide attack from 4,500 ft (airops F3).'],
  ['n08:08', { ship: 'mikuma' }, null, 'Fleming\'s plane, hit, goes down in flames astern of Mikuma (airops F3; forces.md 2.2).', 5],
  ['n08:13', R('mikuma', 'n08:13', 8, 100), 'moving'],
  ...landAt('n09:20', EI, 'Back at Midway (the hour an estimate).'),
]);

// ---- 5 June afternoon: the PBY that picks up Gay (airops C2: "over 30 hours"; the times are estimates).
const GAY = R('soryu', '09:39', 1.5, 290);
fl('pby-gay', 'us', 'PBY for Ens. Gay', 'PBY', 'PBY-5A', 1, null, [
  ['n14:10', SB, null, 'A PBY out from Midway (estimate of the hour).'],
  ['n15:40', GAY, null, 'Picks up Ens. Gay, over 30 hours in the water (airops C2).'],
  ['n15:48', GAY, null, 'On the water while Gay is taken aboard, then up for Midway (the minutes are an estimate).'],
  ...landAt('n17:20', SB),
], 300);

// =============================== People ===============================
// notes/people.md, with the times of chronology.md and airops.md. A person rides a ship or a flight ([t, id]);
// one killed stays where it happened; one whose ship or flight leaves the frame leaves with it.
const tt = (t) => tm(M(t));
/** When unit id is first drawn `gone` (minutes), or null. */
const goneAt = (id) => {
  const s = ships().find((x) => x.id === id);
  if (s) { const p = s.pts.find((q) => q.state === 'gone'); return p ? p.m : null; }
  const f = flights().find((x) => x.id === id), g = f && f.legs.find((l) => l[2] === 'gone');
  return g ? M(g[0]) : null;
};
const E = (t, kind, text, at) => ev(tt(t), kind, text, at);
/** Leaves with unit id, two minutes before it is gone. */
const goes = (id, text = 'Leaves the map with her.') => { const m = goneAt(id) - 2; return { m, e: E(m, 'leaves', text, id) }; };
/** Killed at unit id's place at t: the event and the track point that keeps the person there. */
const dies = (t, id, text) => ({ pt: [t, here(id, M(t))], e: E(t, 'killed', text, id) });
function person(id, name, role, side, track, events) {
  const tr = track.map(([t, w]) => [M(t), w]).sort((a, b) => a[0] - b[0]), out = [];
  // Off a unit to a place of their own: still with the unit until the minute before, so they do not drift between.
  for (const [m, w] of tr) {
    const q = out.at(-1);
    if (q && typeof q[1] === 'string' && typeof w !== 'string' && m - 1 > q[0]) out.push([m - 1, q[1]]);
    out.push([m, w]);
  }
  T.P(id, name, role, side, out.map(([m, w]) => [tm(m), w]), events.sort((a, b) => M(a[0]) - M(b[0])));
}
const at = (id, t) => here(id, M(t));
const EIp = EI, SBp = SB;

// ---- Japanese
{
  const out = goes('nagara', 'Leaves the map with the Mobile Force.');
  person('nagumo', 'Nagumo Chūichi', 'Vice-admiral, commanding the Kidō Butai', 'jp', [['03:30', 'akagi'], ['10:47', 'nowaki'], ['11:27', 'nagara']], [
    E('07:15', 'action', 'Orders the reserve re-armed with bombs for Midway.', 'akagi'),
    E('07:45', 'action', 'Orders torpedoes kept for the American ships.', 'akagi'),
    E('08:30', 'action', 'Decides to recover the Midway strike before striking.', 'akagi'),
    E('09:17', 'action', 'Turns north-east to close the American carriers.', 'akagi'),
    E('10:46', 'action', 'Leaves the burning bridge by Nowaki\'s boat.', 'akagi'),
    E('11:27', 'command', 'Raises his flag in Nagara.', 'nagara'),
    out.e,
  ]);
  person('kusaka', 'Kusaka Ryūnosuke', 'Rear-admiral, Nagumo\'s chief of staff', 'jp', [['03:30', 'akagi'], ['10:47', 'nowaki'], ['11:27', 'nagara']], [
    E('10:46', 'wounded', 'Burns his hands and feet and sprains both ankles getting out.', 'akagi'), out.e]);
  person('genda', 'Genda Minoru', 'Commander, Nagumo\'s air operations officer', 'jp', [['03:30', 'akagi'], ['10:47', 'nowaki'], ['11:27', 'nagara']], [
    E('10:46', 'action', 'Leaves Akagi with Nagumo\'s staff.', 'akagi'), out.e]);
  person('fuchida', 'Fuchida Mitsuo', 'Commander, Akagi\'s air group leader (not flying)', 'jp', [['03:30', 'akagi'], ['10:47', 'nowaki'], ['11:27', 'nagara']], [
    E('10:26', 'action', 'On Akagi\'s bridge as the dive bombers come.', 'akagi'),
    E('10:45', 'wounded', 'Both ankles broken by an explosion.', 'akagi'), out.e]);
  person('kimura', 'Kimura Susumu', 'Rear-admiral, DesRon 10 in Nagara', 'jp', [['03:30', 'nagara']], [out.e]);
  const ab = goes('tone');
  person('abe', 'Abe Hiroaki', 'Rear-admiral, CruDiv 8 and the support group', 'jp', [['03:30', 'tone']], [
    E('10:30', 'command', 'Senior officer able to act after Akagi is hit.', 'tone'),
    E('10:50', 'action', 'Orders Yamaguchi to attack the American carrier.', 'tone'), ab.e]);
  const tk = dies('14:44', 'hiryu-2-b5n', 'Killed in the attack on Yorktown.');
  person('tomonaga', 'Tomonaga Jōichi', 'Lieutenant, Hiryū\'s air officer', 'jp', [['03:30', 'hiryu'], ['04:30', 'strike-b5n'], ['09:06', 'hiryu'], ['13:31', 'hiryu-2-b5n'], tk.pt], [
    E('04:30', 'command', 'Leads 108 aircraft off for Midway.', 'strike-b5n'),
    E('06:58', 'action', 'His plane hit; orders each squadron to act on its own.', 'strike-b5n'),
    E('07:00', 'action', 'Signals: "There is need for a second attack wave."', 'strike-b5n'),
    E('13:31', 'command', 'Leads Hiryū\'s second strike.', 'hiryu-2-b5n'), tk.e]);
  const kb = dies('12:14', 'hiryu-1-d3a', 'Killed in the attack on Yorktown.');
  person('kobayashi', 'Kobayashi Michio', 'Lieutenant, Hiryū\'s dive-bomber leader', 'jp', [['03:30', 'hiryu'], ['10:54', 'hiryu-1-d3a'], kb.pt], [
    E('10:54', 'command', 'Leads Hiryū\'s first strike.', 'hiryu-1-d3a'), kb.e]);
  const ar = goes('arashi');
  person('aoki', 'Aoki Taijirō', 'Captain, commanding Akagi', 'jp', [['03:30', 'akagi'], ['21:26', 'arashi']], [
    E('10:42', 'action', 'Akagi\'s rudder jams.', 'akagi'),
    E('19:20', 'action', 'Orders Akagi abandoned.', 'akagi'),
    E('21:25', 'action', 'Tied to an anchor, he is persuaded off his ship.', 'akagi'), ar.e]);
  const ok = dies('10:22', 'kaga', 'Killed when a bomb wrecks Kaga\'s bridge.');
  person('okada', 'Okada Jisaku', 'Captain, commanding Kaga', 'jp', [['03:30', 'kaga'], ok.pt], [
    E('09:50', 'action', 'Kaga dodges every torpedo of VT-6.', 'kaga'), ok.e]);
  const ya = dies('19:13', 'soryu', 'Goes down with Sōryū.');
  person('yanagimoto', 'Yanagimoto Ryūsaku', 'Captain, commanding Sōryū', 'jp', [['03:30', 'soryu'], ya.pt], [
    E('10:45', 'action', 'Orders the aviators and others off Sōryū; stays on the bridge.', 'soryu'), ya.e]);
  const yk = dies('n09:12', 'hiryu', 'Goes down with Hiryū.');
  person('yamaguchi', 'Yamaguchi Tamon', 'Rear-admiral, CarDiv 2', 'jp', [['03:30', 'hiryu'], yk.pt], [
    E('10:50', 'action', '"All our planes are taking off now."', 'hiryu'),
    E('11:30', 'action', 'Orders destroyers to stand by the burning carriers.', 'hiryu'),
    E('n03:15', 'action', 'Hiryū abandoned; he stays aboard with Captain Kaku.', 'hiryu'), yk.e]);
  const kk = dies('n09:12', 'hiryu', 'Goes down with Hiryū.');
  person('kaku', 'Kaku Tomeo', 'Captain, commanding Hiryū', 'jp', [['03:30', 'hiryu'], kk.pt], [
    E('17:03', 'action', 'Four bomb hits; the forward elevator thrown against the island.', 'hiryu'), kk.e]);
  person('aruga', 'Aruga Kōsaku', 'Captain, DesDiv 4 in Arashi', 'jp', [['03:30', 'arashi']], [
    E('08:50', 'action', 'Hunts Nautilus with 28 depth charges.', 'arashi'),
    E('n04:50', 'action', 'Scuttles Akagi.', 'arashi'), ar.e]);
  const ku = goes('kumano');
  person('kurita', 'Kurita Takeo', 'Rear-admiral, CruDiv 7 in Kumano', 'jp', [[shipOf('kumano').pts[0].m, 'kumano']], [
    E('n01:57', 'action', 'Recalled from the bombardment, turns away.', 'kumano'), ku.e]);
  person('sakiyama', 'Sakiyama Shakao', 'Captain, commanding Mikuma', 'jp', [[shipOf('mikuma').pts[0].m, 'mikuma']], [
    E('n02:34', 'action', 'Mikuma rammed by Mogami.', 'mikuma'), goes('mikuma').e]);
  person('soji', 'Soji Akira', 'Captain, commanding Mogami', 'jp', [[shipOf('mogami').pts[0].m, 'mogami']], [
    E('n08:08', 'action', 'Sees an American plane dive into Mikuma\'s after turret: "He was very brave."', 'mogami'), goes('mogami').e]);
  person('tanabe', 'Tanabe Yahachi', 'Lieutenant-commander, commanding I-168', 'jp', [['21:54', 'i-168']], [
    E('n01:20', 'action', 'Shells Sand Island.', 'i-168'),
    E('n204:10', 'action', 'Finds Yorktown, 12 miles off.', 'i-168'),
    E('n213:31', 'action', 'Fires four torpedoes: Hammann sunk, Yorktown doomed.', 'i-168'),
    E('n216:40', 'action', 'Surfaces after some 40 depth charges and escapes.', 'i-168'), goes('i-168').e]);
}

// ---- American, at sea
{
  const t16 = goes('enterprise', 'Leaves the map with TF 16.'), h16 = goes('hornet', 'Leaves the map with TF 16.'), as = goes('astoria', 'Leaves the map with TF 17.');
  person('spruance', 'Raymond A. Spruance', 'Rear-admiral, commanding TF 16', 'us', [['03:30', 'enterprise']], [
    E('06:07', 'action', 'Ordered by Fletcher to attack; launches everything he has.', 'enterprise'),
    E('07:45', 'action', 'Sends McClusky\'s SBDs on without the rest.', 'enterprise'),
    E('15:30', 'action', 'Launches Gallaher\'s strike on Adams\'s report.', 'enterprise'), t16.e]);
  person('browning', 'Miles Browning', 'Captain, Spruance\'s chief of staff', 'us', [['03:30', 'enterprise']], [
    E('06:30', 'action', 'Argues for the early launch.', 'enterprise'), t16.e]);
  person('murray', 'George D. Murray', 'Captain, commanding Enterprise', 'us', [['03:30', 'enterprise']], [t16.e]);
  person('mitscher', 'Marc A. Mitscher', 'Captain, commanding Hornet', 'us', [['03:30', 'hornet']], [
    E('07:00', 'action', 'Launches Hornet\'s group.', 'hornet'), h16.e]);
  person('fletcher', 'Frank Jack Fletcher', 'Rear-admiral, commanding TF 17 and in tactical command', 'us', [['03:30', 'yorktown'], ['13:15', 'astoria']], [
    E('06:07', 'action', 'Orders TF 16 to attack.', 'yorktown'),
    E('08:38', 'action', 'Launches Yorktown\'s strike, keeping 17 SBDs back.', 'yorktown'),
    E('13:15', 'command', 'Shifts his flag to Astoria.', 'astoria'), as.e]);
  person('buckmaster', 'Elliott Buckmaster', 'Captain, commanding Yorktown', 'us',
    [['03:30', 'yorktown'], ['15:10', 'hammann'], ['15:40', 'astoria'], [goneAt('astoria') - 30, 'hammann'], ['n204:15', 'yorktown'], ['n213:50', 'vireo']], [
      E('14:55', 'action', 'Orders Yorktown abandoned and leaves her last.', 'yorktown'),
      E('n204:15', 'arrives', 'Back aboard Yorktown with the salvage party.', 'yorktown'),
      E('n213:50', 'action', 'Takes the salvage party off to Vireo.', 'vireo'),
      E('n305:01', 'action', 'Yorktown sinks.', 'vireo')]);
  person('arnold-true', 'Arnold E. True', 'Commander, commanding Hammann', 'us', [['03:30', 'hammann'], ['n213:39', at('hammann', 'n213:39')], ['n213:50', 'balch']], [
    E('n206:00', 'action', 'Hammann alongside Yorktown.', 'hammann'),
    E('n213:39', 'action', 'Hammann sinks under him.', 'hammann'),
    E('n213:50', 'action', 'Picked up by Balch.', 'balch')]);
  person('legg', 'James C. Legg', 'Lieutenant, commanding Vireo', 'us', [['03:30', 'vireo']], [E('n13:08', 'action', 'Takes Yorktown in tow.', 'vireo')]);
  person('brockman', 'William H. Brockman Jr.', 'Lieutenant-commander, commanding Nautilus', 'us', [['03:30', 'nautilus']], [
    E('08:25', 'action', 'Fires at a battleship; depth-charged.', 'nautilus'),
    E('13:59', 'action', 'Fires three torpedoes at Kaga: one dud hit.', 'nautilus'), goes('nautilus').e]);

  // Aircrew
  person('mcclusky', 'C. Wade McClusky', 'Lieutenant-commander, Enterprise\'s air group commander', 'us', [['03:30', 'enterprise'], ['07:06', 'vs-6'], ['11:50', 'enterprise']], [
    E('09:55', 'action', 'Sees Arashi and follows her course.', 'vs-6'),
    E('10:22', 'action', 'Leads the dive on Kaga.', 'vs-6'),
    E('10:25', 'wounded', 'Wounded in the shoulder by a Zero.', 'vs-6'), t16.e]);
  person('best', 'Richard H. Best', 'Lieutenant, commanding VB-6', 'us', [['03:30', 'enterprise'], ['07:08', 'vb-6-best'], ['11:45', 'enterprise'], ['15:30', 'strike-gallaher'], ['18:12', 'enterprise']], [
    E('10:22', 'action', 'Pulls his section out to attack Akagi.', 'vb-6-best'),
    E('10:26', 'action', 'His 1,000-lb bomb hits Akagi amidships.', 'vb-6-best'),
    E('17:03', 'action', 'Dives on Hiryū.', 'strike-gallaher'), t16.e]);
  person('gallaher', 'Wilmer E. Gallaher', 'Lieutenant, commanding VS-6', 'us', [['03:30', 'enterprise'], ['07:06', 'vs-6'], ['11:50', 'enterprise'], ['15:30', 'strike-gallaher'], ['18:12', 'enterprise']], [
    E('10:22', 'action', 'Leads VS-6 down on Kaga.', 'vs-6'),
    E('17:03', 'action', 'His strike hits Hiryū four times.', 'strike-gallaher'), t16.e]);
  person('kleiss', 'Norman J. Kleiss', 'Lieutenant (jg), VS-6', 'us', [['03:30', 'enterprise'], ['07:06', 'vs-6'], ['11:50', 'enterprise'], ['15:30', 'strike-gallaher'], ['18:12', 'enterprise']], [
    E('10:22', 'action', 'Hits Kaga forward.', 'vs-6'),
    E('17:03', 'action', 'Dives on Hiryū.', 'strike-gallaher'), t16.e]);
  const wd = dies('09:36', 'vt-8', 'Killed attacking without fighter cover.');
  person('waldron', 'John C. Waldron', 'Lieutenant-commander, commanding VT-8', 'us', [['03:30', 'hornet'], ['07:12', 'vt-8'], wd.pt], [
    E('08:12', 'action', 'Breaks away from Ring toward the enemy.', 'vt-8'), wd.e]);
  person('gay', 'George H. Gay', 'Ensign, VT-8', 'us', [['03:30', 'hornet'], ['07:12', 'vt-8'], ['09:39', GAY], ['n15:39', GAY], ['n15:40', 'pby-gay'], ['n17:20', SBp]], [
    E('09:36', 'action', 'Drops his torpedo and pulls up over the carrier\'s deck.', 'vt-8'),
    E('09:39', 'wounded', 'Shot down among the carriers; hides under his seat cushion.', GAY),
    E('n15:40', 'action', 'Picked up by a PBY after more than 30 hours.', 'pby-gay')]);
  const ld = dies('09:50', 'vt-6', 'Shot down attacking Kaga.');
  person('lindsey', 'Eugene E. Lindsey', 'Lieutenant-commander, commanding VT-6', 'us', [['03:30', 'enterprise'], ['07:46', 'vt-6'], ld.pt], [ld.e]);
  const ms = dies('10:16', 'vt-3', 'Shot down in flames a mile from the target.');
  person('massey', 'Lance E. Massey', 'Lieutenant-commander, commanding VT-3', 'us', [['03:30', 'yorktown'], ['08:40', 'vt-3'], ms.pt], [ms.e]);
  person('thach', 'John S. Thach', 'Lieutenant-commander, commanding VF-3', 'us', [['03:30', 'yorktown'], ['09:05', 'vf-3'], ['11:16', 'yorktown']], [
    E('10:05', 'action', 'Weaves his pairs against the Zeros.', 'vf-3'),
    E('15:00', 'leaves', 'Leaves Yorktown as she is abandoned.', 'yorktown')]);
  person('leslie', 'Maxwell F. Leslie', 'Lieutenant-commander, commanding VB-3', 'us', [['03:30', 'yorktown'], ['09:00', 'vb-3'], ['11:48', 'astoria']], [
    E('10:25', 'action', 'Leads VB-3 down on Sōryū, without his bomb.', 'vb-3'),
    E('11:48', 'action', 'Ditches beside Astoria.', 'astoria'), as.e]);
  person('shumway', 'Dewitt W. Shumway', 'Lieutenant, VB-3', 'us', [['03:30', 'yorktown'], ['09:00', 'vb-3'], ['12:40', 'enterprise'], ['15:34', 'strike-shumway'], ['18:30', 'enterprise']], [
    E('17:02', 'command', 'Leads VB-3 onto Hiryū.', 'strike-shumway'), t16.e]);
  person('ring', 'Stanhope C. Ring', 'Commander, Hornet\'s air group commander', 'us', [['03:30', 'hornet'], ['07:00', 'vs-8'], ['11:35', 'hornet']], [
    E('09:40', 'action', 'Turns back, having found nothing.', 'vs-8'), h16.e]);
  person('mitchell', 'Samuel G. Mitchell', 'Lieutenant-commander, commanding VF-8', 'us', [['03:30', 'hornet'], ['07:00', 'vf-8'], ['10:45', at('vf-8', '10:45')]], [
    E('10:45', 'action', 'Ditches with all of VF-8, out of fuel.', at('vf-8', '10:45')),
    E('10:50', 'leaves', 'In the water; his fate is not followed here.', at('vf-8', '10:45'))]);
  person('gray', 'James S. Gray', 'Lieutenant, commanding VF-6', 'us', [['03:30', 'enterprise'], ['07:50', 'vf-6'], ['10:57', 'enterprise']], [
    E('09:10', 'action', 'Over the carriers, waiting for a call that never comes.', 'vf-6'), t16.e]);
  person('adams', 'Samuel Adams', 'Lieutenant, VS-5 search', 'us', [['03:30', 'yorktown'], ['11:33', 'vs-5-adams'], ['15:55', 'enterprise']], [
    E('14:30', 'action', 'Finds Hiryū and reports her.', 'vs-5-adams'), t16.e]);
  person('stebbins', 'Edgar Stebbins', 'Lieutenant, VS-8', 'us', [['03:30', 'hornet'], ['16:03', 'strike-stebbins'], ['18:59', 'hornet']], [
    E('17:28', 'action', 'Attacks a battleship and a cruiser.', 'strike-stebbins'), h16.e]);
}

// ---- Midway: Marines, Army, the PBYs
{
  person('simard', 'Cyril T. Simard', 'Captain, commanding Midway', 'us', [['03:30', EIp]], [E('06:00', 'action', 'Diverts Sweeney\'s B-17s to the carriers.', EIp)]);
  person('ady', 'Howard Ady', 'Lieutenant, PBY 4V58', 'us', [['04:15', 'pby-ady'], ['08:32', SBp]], [E('05:52', 'action', 'Reports two carriers and the main body.', 'pby-ady')]);
  person('chase', 'William Chase', 'Lieutenant, PBY 3V58', 'us', [['04:15', 'pby-chase']], [E('05:45', 'action', 'Reports many planes heading for Midway.', 'pby-chase'), goes('pby-chase', 'Flies on out of the map.').e]);
  const pk = dies('06:24', 'vmf-parks', 'Shot down north-west of Midway; killed.');
  person('parks', 'Floyd B. Parks', 'Major, commanding VMF-221', 'us', [['05:58', 'vmf-parks'], pk.pt], [E('06:16', 'action', 'Dives on the Japanese formation.', 'vmf-parks'), pk.e]);
  person('armistead', 'Kirk Armistead', 'Captain, VMF-221', 'us', [['05:59', 'vmf-armistead'], ['07:26', EIp]], [E('06:26', 'action', 'Attacks from 17,000 ft.', 'vmf-armistead')]);
  const hd = dies('08:00', 'vmsb-henderson', 'Shot down leading the glide attack.');
  person('henderson', 'Lofton R. Henderson', 'Major, commanding VMSB-241', 'us', [['06:12', 'vmsb-henderson'], hd.pt], [hd.e]);
  const nr = dies('22:05', 'vmsb-night-sb2u', 'Lost in the dark over the sea.');
  person('norris', 'Benjamin W. Norris', 'Major, VMSB-241 (SB2U-3s)', 'us', [['06:14', 'vmsb-norris'], ['09:58', EIp], ['19:05', 'vmsb-night-sb2u'], nr.pt], [
    E('08:22', 'action', 'Glide-bombs Haruna.', 'vmsb-norris'), nr.e]);
  const fm = dies('n08:08', 'vmsb-fleming-5', 'Shot down attacking Mikuma.');
  person('fleming', 'Richard E. Fleming', 'Captain, VMSB-241', 'us', [['06:12', 'vmsb-henderson'], ['09:52', EIp], ['19:05', 'vmsb-night-sb2u'], ['22:29', EIp], ['n07:01', 'vmsb-fleming-5'], fm.pt], [
    E('22:27', 'action', 'Brings his plane home in the dark.', 'vmsb-night-sb2u'), fm.e]);
  person('tyler', 'Marshall A. Tyler', 'Captain, VMSB-241', 'us', [['19:00', 'vmsb-night-sbd'], ['21:42', EIp], ['n07:00', 'vmsb-tyler-5'], ['n09:17', EIp]], [
    E('n08:06', 'action', 'Dives on Mikuma from 10,000 ft.', 'vmsb-tyler-5')]);
  const fb = dies('07:12', 'vt8-tbf', 'Shot down attacking Hiryū.');
  person('fieberling', 'Langdon K. Fieberling', 'Lieutenant, VT-8 detachment', 'us', [['06:00', 'vt8-tbf'], fb.pt], [fb.e]);
  person('earnest', 'Albert K. Earnest', 'Ensign, VT-8 detachment', 'us', [['06:00', 'vt8-tbf'], ['09:18', EIp]], [E('09:16', 'action', 'Lands at Midway on one wheel.', 'vt8-tbf')]);
  person('collins', 'James F. Collins Jr.', 'Captain, USAAF, B-26s', 'us', [['06:10', 'b26-collins'], ['08:14', EIp]], [E('07:08', 'action', 'Torpedo run on Akagi.', 'b26-collins')]);
  person('sweeney', 'Walter C. Sweeney Jr.', 'Lieutenant-colonel, USAAF, B-17 task group', 'us', [['04:30', 'b17-sweeney'], ['09:42', EIp], ['15:00', 'b17-dusk-1'], ['19:57', EIp]], [
    E('08:10', 'action', 'Bombs the carriers from 20,000 ft.', 'b17-sweeney')]);
  person('blakey', 'George A. Blakey', 'Major, USAAF, B-17s', 'us', [['16:50', 'b17-dusk-2'], ['20:12', EIp]], [E('18:35', 'action', 'Attacks out of the sun from 3,600 ft.', 'b17-dusk-2')]);
}

emit();
const bad = checkFlights();
for (const b of bad) warn(b);
const nPts = ships().reduce((a, s) => a + s.pts.length, 0) + flights().reduce((a, f) => a + f.legs.length, 0);
T.print({ extra: `: ${ships().length} ships, ${flights().length} flights, ${nPts} track points` });
