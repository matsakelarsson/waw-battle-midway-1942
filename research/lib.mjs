// What research/units.mjs lays the ships and aircraft out with: the flat frame
// round the view's centre (the site's own projection, so a place here is where
// the site draws it), ships sailing as the site draws them (shipTrack), and
// flights that take off from, attack and land on a ship where that ship is at
// the time.
//
// Places are metres east (x) and north (y) of ORIGIN, or [lon, lat] given with
// LL(); longitudes west of 180° run on below -180 (179° 30′ E = -180.5).
// Times are tracks.mjs times: "HH:MM" on 4 June 1942, "nHH:MM" on 5 June,
// "n2HH:MM" on 6 June, "n3HH:MM" on 7 June, by Midway's clock (UTC−12).
import { shipTrack, trackAt } from '../site/battle-time.js';
import { UNIT_TYPES } from '../site/lists.js';
import { tracks } from '../tools/research/tracks.mjs';

/** The view's centre: the frame's origin (notes/positions.md 1). */
export const ORIGIN = [-177.9, 29.95];
export const kx = 111320 * Math.cos((ORIGIN[1] * Math.PI) / 180), ky = 110540;
export const T = tracks({ origin: ORIGIN, kx, ky, day: '1942-06-04' });
export const NM = 1852, KT = NM / 60;   // a nautical mile; a knot in metres a minute
const warn = (m) => process.stderr.write(m + '\n');

/** [lon, lat] to metres. */
export const xy = (ll) => T.M(ll);
/** Degrees and minutes ("30 20.3", "-179 17.2") to a [lon, lat]: N and E positive; west of 180° as below -180 when `cross`. */
export const dm = (lat, lon) => {
  const d = (s) => { const [a, b = 0] = String(s).trim().split(/\s+/).map(Number); return Math.sign(a || 1) * (Math.abs(a) + b / 60); };
  return [d(lon), d(lat)];
};
export const rad = (d) => (d * Math.PI) / 180;
/** A unit vector toward a true bearing. */
export const dir = (deg) => [Math.sin(rad(deg)), Math.cos(rad(deg))];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const mul = (a, k) => [a[0] * k, a[1] * k];
export const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** The point `km` from `p` toward bearing `deg`. */
export const toward = (p, deg, km) => add(p, mul(dir(deg), km * 1000));
export const { minutes: mins, time: tm, dist, bearing } = T;

// ---- Ships ---------------------------------------------------------------

const SHIPS = new Map();
/**
 * A ship: id, side, name, short (label far out; null for none), type (ship,
 * carrier, submarine), length and beam in metres, crew, commander (person id or
 * null), and her points [t, place, state?, note?, facing?] (place in metres).
 * `named: false` draws her without a name.
 */
export function ship(id, side, name, short, type, len, beam, crew, commander, pts, { named = true } = {}) {
  if (SHIPS.has(id)) throw new Error(`two ships ${id}`);
  const s = { id, side, name, short, type, len, beam, crew, commander, named, pts: [] };
  SHIPS.set(id, s);
  go(id, pts);
  return s;
}
/** More points for ship id; a point at a time she has already is merged into it. */
export function go(id, pts) {
  const s = SHIPS.get(id);
  for (const [t, at, state, note, facing] of pts) {
    const m = mins(t), same = s.pts.find((q) => q.m === m);
    if (same) { if (at) same.at = at; if (state) same.state = state; if (note) same.note = note; if (facing != null) same.facing = facing; continue; }
    s.pts.push({ t, m, at, state: state ?? null, note: note ?? null, facing: facing ?? null });
  }
  s.pts.sort((a, b) => a.m - b.m);
  s.drawn = null;
}
export const ships = () => [...SHIPS.values()];
export const shipOf = (id) => { const s = SHIPS.get(id); if (!s) throw new Error(`no ship ${id}`); return s; };

/** The ship's track as the site draws it (shipTrack over her points, the states carried on). */
function drawn(s) {
  if (s.drawn) return s.drawn;
  let state = 'moving';
  const pts = s.pts.map((p) => { if (p.state) state = p.state; return { m: p.m, at: p.at, facing: p.facing ?? undefined, state }; });
  s.drawn = shipTrack(pts, s.len);
  return s.drawn;
}
/** Where ship id is drawn at time t (a tracks time or minutes): { at, facing, state }. */
export function shipAt(id, t) {
  const s = shipOf(id), m = typeof t === 'number' ? t : mins(t);
  const d = drawn(s);
  if (m < d[0].m) throw new Error(`${id} is not on the map at ${tm(m)}`);
  return trackAt(d, m);
}
/** A point `ahead` metres ahead of and `right` metres to starboard of ship id at time t. */
export function off(id, t, ahead = 0, right = 0) {
  const s = shipAt(id, t), f = rad(s.facing);
  return [s.at[0] + Math.sin(f) * ahead + Math.cos(f) * right, s.at[1] + Math.cos(f) * ahead - Math.sin(f) * right];
}

/**
 * A formation: a guide track [[t, place]] (straight between its points) and
 * ships kept at fixed offsets from it (east, north metres, as a ring formation
 * keeps its stations when all turn together). Returns the guide's place at t.
 */
export function guide(pts) {
  const g = pts.map(([t, at]) => ({ m: mins(t), at })).sort((a, b) => a.m - b.m);
  const at = (t) => {
    const m = typeof t === 'number' ? t : mins(t);
    let i = 0; while (i < g.length - 1 && g[i + 1].m <= m) i++;
    const a = g[i], b = g[i + 1];
    if (!b || m <= a.m) return a.at;
    return lerp(a.at, b.at, (m - a.m) / (b.m - a.m));
  };
  at.times = g.map((p) => p.m);
  return at;
}
/** Points for a ship keeping station `offset` from guide `g` at each of its corners between t0 and t1 (and at both). */
export function station(g, offset, t0, t1, state = null) {
  const a = mins(t0), b = mins(t1);
  const ms = [a, ...g.times.filter((m) => m > a && m < b), b];
  return ms.map((m, i) => [tm(m), add(g(m), offset), i === 0 ? state : null]);
}

// ---- Aircraft ------------------------------------------------------------

/** Cruise and dash speeds (km/h) the check holds each type to: notes/forces.md, notes/airops.md. */
export const SPEEDS = {};
const FLIGHTS = [];
/**
 * A flight (a squadron or strike drawn as one formation): id, side, name,
 * short, plane (a key of SPEEDS), strength (aircraft), commander, and legs:
 * each [t, where, state?, note?, strength?] where `where` is metres, or
 * { ship: id } (on or over that ship at that time), or { ship, ahead, right }.
 * Its first point is its take-off; a flight that lands or is lost ends `gone`.
 * `frontage` (m): how wide the formation is drawn.
 */
export function flight(id, side, name, short, plane, strength, commander, legs, { frontage = 400, named = true } = {}) {
  const f = { id, side, name, short, plane, strength, commander, legs, frontage, named };
  FLIGHTS.push(f);
  return f;
}
export const flights = () => FLIGHTS;
const placeOf = (w, t) => (Array.isArray(w) ? w : off(w.ship, t, w.ahead ?? 0, w.right ?? 0));

/** A circle of points round `centre` (a place or { ship }) from t0 to t1, `r` metres across, a turn every `per` minutes. */
export function orbit(centre, t0, t1, r = 4000, per = 8, phase = 0, state = null) {
  const a = mins(t0), b = mins(t1), out = [];
  for (let m = a; m <= b + 1e-6; m += Math.min(per / 4, b - a || 1)) {
    const k = phase + ((m - a) / per) * 2 * Math.PI, c = Array.isArray(centre) ? centre : shipAt(centre.ship, m).at;
    out.push([tm(m), add(c, [Math.sin(k) * r, Math.cos(k) * r]), state]);
    if (b === a) break;
  }
  return out;
}

/** Resolve every flight to unit points [t, [x, y], facing, frontage, depth, state, note, strength]. */
function flightPoints(f) {
  const out = [];
  let state = 'moving';
  for (const [t, w, st, note, strength] of f.legs) {
    const at = placeOf(w, t);
    if (st) state = st;
    out.push([t, at, null, f.frontage, f.frontage, state, note ?? null, strength ?? null]);
  }
  return out;
}

/** Check each leg's speed against the plane's cruise and dash (warnings on stderr); returns the findings. */
export function checkFlights() {
  const found = [];
  for (const f of FLIGHTS) {
    const sp = SPEEDS[f.plane];
    if (!sp) throw new Error(`${f.id}: no speeds for ${f.plane}`);
    const pts = flightPoints(f);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dt = mins(b[0]) - mins(a[0]);
      if (dt <= 0) { found.push(`${f.id} ${b[0]}: out of time order`); continue; }
      if (a[5] === 'gone' || a[5] === 'destroyed') continue;
      const kmh = (dist(a[1], b[1]) / 1000) / (dt / 60);
      if (kmh > sp.max) found.push(`${f.id} ${a[0]}→${b[0]}: ${Math.round(kmh)} km/h, faster than a ${f.plane} flies (${sp.max})`);
      // A leg of a quarter of an hour or more is flown at about cruising speed, not flat out: at most a third over it.
      else if (sp.cruise && dt >= 15 && kmh > sp.cruise * 1.3) found.push(`${f.id} ${a[0]}→${b[0]}: ${Math.round(kmh)} km/h for ${dt} min, well over a ${f.plane}'s cruise (${Math.round(sp.cruise)})`);
    }
  }
  return found;
}

/** Where unit id (a ship or a flight) is drawn at time t, in metres: a ship as she sails (shipAt), a flight straight between its points. */
export function here(id, t) {
  if (SHIPS.has(id)) return shipAt(id, t).at;
  const f = FLIGHTS.find((x) => x.id === id);
  if (!f) throw new Error(`no unit ${id}`);
  const m = typeof t === 'number' ? t : mins(t), pts = flightPoints(f).map((p) => [mins(p[0]), p[1]]);
  if (m < pts[0][0]) throw new Error(`${id} is not up at ${tm(m)}`);
  let i = 0; while (i < pts.length - 1 && pts[i + 1][0] <= m) i++;
  const a = pts[i], b = pts[i + 1];
  return !b ? a[1] : lerp(a[1], b[1], (m - a[0]) / (b[0] - a[0]));
}
/** A person's event at unit id's place at its time (or at a place in metres). */
export const ev = (t, kind, text, at) => [t, kind, text, typeof at === 'string' ? here(at, t) : at];

/** Hand every ship and flight to the tracks printer. */
export function emit() {
  for (const s of SHIPS.values()) {
    let state = 'moving';
    const pts = s.pts.map((p) => { const st = p.state ?? state; state = st; return [p.t, p.at, p.facing, s.beam, s.len, st, p.note]; });
    const u = T.U(s.id, s.side, s.name, s.short ?? '', s.type, null, s.crew, s.commander, pts);
    u.named = s.named;
  }
  for (const f of FLIGHTS) {
    const u = T.U(f.id, f.side, f.name, f.short ?? '', 'aircraft', 'squadron', f.strength, f.commander, flightPoints(f));
    u.named = f.named;
  }
}
export const type = (t) => UNIT_TYPES[t];
export { warn };
