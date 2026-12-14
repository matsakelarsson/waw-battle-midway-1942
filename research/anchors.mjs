// The anchor points of notes/positions.md: where the forces were off Midway,
// 3-7 June 1942, with the readings and calibrations they come from, so every
// number can be checked and changed here rather than in the note.
//
//   node research/anchors.mjs            the anchor table and the distances
//   node research/anchors.mjs plates     the readings of Bates's plates only
//
// Coordinates are WGS 84 [lon, lat]. The area spans the 180° meridian:
// longitudes east of it run on below -180 (179° 30′ E = -180.5), as the site
// and research/lib.mjs take them. x and y are metres east and north of ORIGIN
// on the site's own flat frame (equirectangular about the view's centre:
// kx = 111320 cos(lat0) m and ky = 110540 m a degree, as tools/terrain.mjs
// and research/lib.mjs). Distances and bearings between forces are great
// circle (sphere of 6371.0 km); on this frame they differ by under 2 % at the
// corners.
//
// Times are Midway's clock, zone +12 (UTC-12), as Bates and CinCPac keep it.
// The carriers' own reports keep zone +10 (two hours ahead); Japanese papers
// keep Tokyo time, 21 h ahead (Tokyo 01:30 on the 5th = 04:30 on the 4th).
//
// kind: 'attested' a source of 1942-1948 gives the place (as lat/lon or as a
// bearing and distance); 'modern' a later analysis plots or states it (Bates's
// plates, a combinedfleet.com record, a wreck survey); 'inferred' worked out
// here (notes/positions.md says how).

const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
const R_KM = 6371.0, NM_KM = 1.852;

// ---- The frame (battle.yaml view; notes/positions.md 1) -------------------
export const FRAME = { center: [-177.9, 29.95], size_km: [620, 480] };
export const ORIGIN = FRAME.center;
const kx = 111320 * Math.cos(rad(ORIGIN[1])), ky = 110540;
/** [lon, lat] to metres east and north of ORIGIN. */
export const xy = ([lon, lat]) => [(lon - ORIGIN[0]) * kx, (lat - ORIGIN[1]) * ky];
/** Metres to [lon, lat]. */
export const ll = ([x, y]) => [ORIGIN[0] + x / kx, ORIGIN[1] + y / ky];
export const inFrame = (p) => { const [x, y] = xy(p); return Math.abs(x) <= FRAME.size_km[0] * 500 && Math.abs(y) <= FRAME.size_km[1] * 500; };

// ---- Degrees and minutes, bearings ------------------------------------------
/** dm('30 23.3', 'N', '179 17.2', 'W') -> [lon, lat], east longitudes below -180. */
export const dm = (lat, ns, lon, ew) => {
  const d = (s) => { const [a, b = 0] = String(s).trim().split(/\s+/).map(Number); return a + b / 60; };
  const la = d(lat) * (ns === 'S' ? -1 : 1);
  const lo = ew === 'W' ? -d(lon) : d(lon) - 360;
  return [lo, la];
};
/** Great-circle distance in nautical miles and initial true bearing from a to b. */
export const dist = (a, b) => {
  const [l1, p1, l2, p2] = [a[0], a[1], b[0], b[1]].map(rad);
  const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2;
  return (2 * R_KM * Math.asin(Math.sqrt(h))) / NM_KM;
};
export const bearing = (a, b) => {
  const [l1, p1, l2, p2] = [a[0], a[1], b[0], b[1]].map(rad);
  const y = Math.sin(l2 - l1) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(l2 - l1);
  return (deg(Math.atan2(y, x)) + 360) % 360;
};
/** The point `nm` nautical miles from `p` on true bearing `brg` (great circle). */
export const toward = (p, brg, nm) => {
  const d = (nm * NM_KM) / R_KM, t = rad(brg), p1 = rad(p[1]), l1 = rad(p[0]);
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(t));
  const l2 = l1 + Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return [deg(l2), deg(p2)];
};

// ---- Places that do not move ------------------------------------------------
export const PLACES = {
  // Wikipedia "Midway Atoll" infobox: the atoll's centre; Bates's and the
  // reports' "from Midway" bearings are taken from here.
  'Midway (atoll centre)': dm('28 12.45', 'N', '177 21.0', 'W'),
  // OSM island outlines (downloads/osm-midway-atolls-coastline.json): centres of the bounding boxes.
  'Sand Island': [-177.3788, 28.2070],
  'Eastern Island': [-177.3354, 28.2118],
  'Henderson Field (the post-war field on Sand Island; Wikipedia)': dm('28 12.08', 'N', '177 22.88', 'W'),
  'Kure Atoll (Wikipedia)': dm('28 25', 'N', '178 20', 'W'),
  'Pearl and Hermes Atoll (OSM)': [-175.85, 27.85],
  // Bates p. 120: the Striking Force's planned 04:30 position, "013° (T), distant 202 miles from Midway".
  'Striking Force planned 04:30 position (Bates)': dm('31 30', 'N', '176 30', 'W'),
};
const MIDWAY = PLACES['Midway (atoll centre)'];

// ---- Bates's plates ---------------------------------------------------------
// Bates, The Battle of Midway (NWC 1948), plates at the end of the scan
// (downloads/positions/bates-1948.pdf), rendered at 110 dpi with pdftoppm.
// Ticks: pixel -> degrees east running on past 180 (181 = 179° W); pixel -> °N,
// read from the degree ticks on the top and right borders. Between ticks the
// scale is linear (the paper is not quite square; the ticks absorb it).
// Checked on Midway itself: within 4 km on every plate.
export const PLATES = {
  'D-1': { page: 287, title: '0000-0600 4 June', lon: [[147, 177], [317, 178], [489.5, 179], [657.5, 180], [830.5, 181], [996.5, 182], [1165.5, 183], [1330, 184], [1497.5, 185]], lat: [[218, 33], [411, 32], [613.3, 31], [808, 30], [1000, 29], [1193, 28], [1387, 27]] },
  'D-2': { page: 289, title: '0600-0900 4 June', lon: [[154, 177], [324.5, 178], [497, 179], [664.5, 180], [835.5, 181], [1002.5, 182], [1170.5, 183], [1336.5, 184], [1504.5, 185]], lat: [[229, 33], [422, 32], [625, 31], [821, 30], [1015.5, 29], [1210, 28], [1397, 27]] },
  'D-3': { page: 291, title: '0900-1300 4 June', lon: [[145.5, 180], [489.5, 181], [829, 182], [1166.5, 183], [1500, 184]], lat: [[390, 31], [782, 30], [1171, 29], [1560, 28]] },
  'D-4': { page: 293, title: '1300-2400 4 June', lon: [[88, 181], [431.5, 182], [771.5, 183], [1108, 184], [1440.5, 185]], lat: [[71.5, 32], [467, 31], [855, 30], [1240, 29]] },
  E: { page: 297, title: '0000-2400 5 June', lon: [[837.5, 177], [943, 178], [1038.5, 179], [1142.5, 180], [1246.5, 181], [1350.5, 182], [1453, 183], [1555.5, 184], [1658, 185], [1760, 186]], lat: [[138.5, 35], [264, 34], [387.5, 33], [510.5, 32], [631.5, 31], [750.5, 30], [871, 29], [989.5, 28]] },
};
const interp = (ticks, v) => {
  let i = 0;
  while (i < ticks.length - 2 && v > ticks[i + 1][0]) i++;
  const [[a, A], [b, B]] = [ticks[i], ticks[i + 1]];
  return A + ((B - A) * (v - a)) / (b - a);
};
/** A pixel on a plate to [lon, lat]. */
export const plate = (name, x, y) => { const p = PLATES[name]; return [interp(p.lon, x) - 360, interp(p.lat, y)]; };
/** The mean of several [lon, lat] (readings of the same point on two plates). */
const mean = (...ps) => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];

// Readings (pixel x, y on the 110-dpi page), named as the plates label them.
export const READINGS = [
  ['D-1', 'Midway (check)', 1106.5, 1159.5],
  ['D-1', 'Kidō Butai 0000/4', 281, 373], ['D-1', 'Kidō Butai 0354 slowed to 20 kn', 513, 571],
  ['D-1', 'Kidō Butai 0430 attack units take departure', 553, 605], ['D-1', 'Kidō Butai 0500', 582, 632],
  ['D-1', 'Kidō Butai 0530 (CV sighted by PBY 4V58)', 613, 657],
  ['D-1', 'TF 17 0000/4', 1362.7, 285], ['D-1', 'TF 16 0000/4', 1340, 346],
  ['D-1', 'TF 17 0431 Yorktown launches search', 1269.3, 466], ['D-1', 'TF 16 turn (about 0500)', 1242.7, 505],
  ['D-1', 'TF 16 0600', 1285.3, 485.7], ['D-1', 'TF 17 0600', 1329.3, 441],
  ['D-2', 'Mobile Force 0530 actual position', 610, 667.7], ['D-2', 'Mobile Force 0530 reported here', 733.7, 722],
  ['D-2', 'Mobile Force 0700', 715, 797.3], ['D-2', 'Mobile Force 0738', 735.7, 814.3],
  ['D-2', 'Mobile Force 0800', 757.3, 830], ['D-2', 'Mobile Force 0900', 767.7, 850], ['D-2', 'Nautilus 0705-0910', 746.7, 840.7],
  ['D-2', 'TF 17 0600', 1338.7, 450.7], ['D-2', 'TF 17 turn (about 0630)', 1379.3, 445],
  ['D-2', 'TF 16 0600', 1293.7, 495], ['D-2', 'TF 16 turn (about 0640)', 1235, 521.7], ['D-2', 'TF 16 0705 commenced launching', 1235.7, 536.3],
  ['D-2', 'TF 16 0752 Enterprise VSB depart', 1256, 602.7], ['D-2', 'TF 16 0806 launch complete', 1260.7, 620.7],
  ['D-2', 'TF 16 0900', 1202, 652.7], ['D-2', 'TF 17 0820', 1294.3, 533.7], ['D-2', 'TF 17 0838 Yorktown commences launching', 1274.3, 554.7],
  ['D-2', 'TF 17 0900', 1258.7, 573.3],
  ['D-3', 'Midway (check)', 1047, 1473],
  ['D-3', 'Mobile Force 0900', 374, 834.8], ['D-3', 'Mobile Force about 0930 (Hornet VT)', 422, 820],
  ['D-3', 'Mobile Force 1022-1028 (dive-bombing)', 486, 716], ['D-3', 'Com. Mobile Force shifted flag 1045', 462.8, 648.8],
  ['D-3', 'Hiryū 1100', 448.8, 607.2], ['D-3', 'Hiryū 1200', 502, 634.8], ['D-3', 'Hiryū 1300', 557.2, 538.8],
  ['D-3', 'TF 17 0902', 1329.5, 287.3], ['D-3', 'TF 17 1133', 1139.5, 368.2], ['D-3', 'TF 17 1150', 1181.5, 406.4],
  ['D-3', 'Yorktown 1205-15 dive-bombed, 1300', 1227.3, 450],
  ['D-3', 'TF 16 0900', 1267.3, 409], ['D-3', 'TF 16 turn (about 0920)', 1206.8, 446.4], ['D-3', 'TF 16 1000', 1305.9, 514.5],
  ['D-3', 'TF 16 turn (about 1030)', 1175, 489.5], ['D-3', 'TF 16 1100', 1211.4, 529], ['D-3', 'TF 16 1209', 1338.6, 595], ['D-3', 'TF 16 1300', 1428.2, 593.2],
  ['D-4', 'Midway (check)', 641, 1536],
  ['D-4', 'Mobile Force 1300', 160, 619], ['D-4', 'Hiryū 1331 launches 10 VT 6 VF', 171, 538], ['D-4', 'Mobile Force 1400', 233.5, 473],
  ['D-4', 'Mobile Force 1445 (Yorktown scout sights)', 317.5, 385], ['D-4', 'Mobile Force turn (about 1600)', 412.5, 350],
  ['D-4', 'Hiryū 1705 dive-bombed', 276.5, 244], ['D-4', 'Mobile Force loop (about 1900)', 192.5, 242.5], ['D-4', 'Mobile Force 2400/4', 90, 211],
  ['D-4', 'TF 17 1300', 828.2, 525.9], ['D-4', 'Yorktown 1441 torpedoed', 865.9, 577], ['D-4', 'TF 17 1800', 953.2, 580.5],
  ['D-4', 'TF 17 1830 closes TF 16', 993.2, 580.5], ['D-4', 'TF 17 2400/4', 1568.75, 683.75],
  ['D-4', 'TF 16 1300', 1030.5, 674.1], ['D-4', 'TF 16 1530 (Enterprise launches 2nd attack)', 1123, 617], ['D-4', 'TF 16 1915', 1135, 743.75], ['D-4', 'TF 16 2400/4', 1538.1, 733.1],
  ['E', 'Midway (check)', 1414, 961.5], ['E', 'Kure (check)', 1316, 950],
  ['E', 'TF 16 0000/5', 1710, 724.7], ['E', 'TF 16 0044 radar contact, turns east', 1703.3, 696.7], ['E', 'TF 16 0158', 1698.7, 716.7],
  ['E', 'TF 16 0420 alters course to close Midway', 1638.7, 724.7], ['E', 'TF 16 1000', 1428.7, 866.7], ['E', 'TF 16 1036', 1403.3, 866.7],
  ['E', 'TF 16 1500 commenced launching', 1221.3, 781.3], ['E', 'TF 16 1530', 1261.3, 783.3],
  ['E', 'Mobile Force 0000/5', 1261.1, 561.1], ['E', 'Mobile Force 0112 turns north-west', 1255.6, 613.3],
  ['E', '(11) 0510 Japanese claim Hiryū scuttled here', 1092.2, 582.2],
  ['E', 'Yorktown 1308 tow begins', 1486.7, 666.7], ['E', 'Yorktown 2400/5', 1513.3, 666.7],
  ['E', 'CruDiv 7 0000/5', 1165, 961.5], ['E', 'CruDiv 7 0215 Tambor contact, Mogami rams Mikuma', 1265, 949],
  ['E', 'Mogami and Mikuma 0805 dive-bombed', 1143.5, 978.5], ['E', 'Tambor 0000/5', 1280, 863.5],
];
export const B = Object.fromEntries(READINGS.map(([pl, n, x, y]) => [`${pl} ${n}`, plate(pl, x, y)]));

// ---- The formation of 10:22 (inferred; notes/positions.md 2) ----------------
const KB_1022 = B['D-3 Mobile Force 1022-1028 (dive-bombing)'];
const KM = 1 / NM_KM;
export const FORMATION_1022 = {
  Akagi: KB_1022,
  Kaga: toward(KB_1022, 270, 7 * KM),   // "KAGA ... 30 degrees to port" of Akagi heading about 300°
  'Sōryū': toward(KB_1022, 45, 7 * KM), // Yorktown's VB-3: the CV "to the North Eastward in the formation"
  'Hiryū': toward(KB_1022, 0, 10 * KM), // drawn off to the north
};

// ---- The anchors --------------------------------------------------------------
// t: local time on June 1942 days; body: the track it belongs to (null: a
// report, not on a track); course and speed where known (° true, knots).
const T = (d, hm) => `1942-06-0${d}T${hm}`;
const A = (t, body, what, p, course, speed, kind, src) => ({ t, body, what, p, course, speed, kind, src });
export const ANCHORS = [
  // Kidō Butai (Akagi as guide) to 10:22
  A(T(4, '00:00'), 'Kidō Butai', 'midnight position', B['D-1 Kidō Butai 0000/4'], 130, 24, 'modern', 'Bates D-1; course ONI 0030 (Tokyo); speed inferred'),
  A(T(4, '03:54'), 'Kidō Butai', 'slows to 20 kn to launch into the SE wind', B['D-1 Kidō Butai 0354 slowed to 20 kn'], 130, 20, 'modern', 'Bates D-1; ONI 0054 (Tokyo) "Speed, 20 knots"'),
  A(T(4, '04:30'), 'Kidō Butai', 'launches the Midway strike (108 aircraft)', B['D-1 Kidō Butai 0430 attack units take departure'], 130, 20, 'modern', 'Bates D-1; text p. 82: 314°, 240 nm from Midway'),
  A(T(4, '05:00'), 'Kidō Butai', 'on 135° at 24 kn (from 04:42 and 04:50)', B['D-1 Kidō Butai 0500'], 135, 24, 'modern', 'Bates D-1; ONI 0142, 0150 (Tokyo)'),
  A(T(4, '05:30'), 'Kidō Butai', 'sighted by PBY 4V58', mean(B['D-1 Kidō Butai 0530 (CV sighted by PBY 4V58)'], B['D-2 Mobile Force 0530 actual position']), 135, 26, 'modern', 'Bates D-1, D-2 (two readings); ONI 0232: 26 kn'),
  A(T(4, '07:00'), 'Kidō Butai', 'first Midway attacks (B-26s, TBFs) at 07:05', B['D-2 Mobile Force 0700'], 135, 28, 'modern', 'Bates D-2; text p. 88: 315°, 170 nm from Midway, course 135, 28 kn'),
  A(T(4, '07:38'), 'Kidō Butai', 'evading; recovery of the Midway strike from 08:37', B['D-2 Mobile Force 0738'], 135, 28, 'modern', 'Bates D-2'),
  A(T(4, '08:00'), 'Kidō Butai', 'under B-17 and SBD attack', B['D-2 Mobile Force 0800'], 135, 28, 'modern', 'Bates D-2'),
  A(T(4, '09:00'), 'Kidō Butai', 'recovery nearly complete', mean(B['D-2 Mobile Force 0900'], B['D-3 Mobile Force 0900']), 90, 9, 'modern', 'Bates D-2, D-3; ONI 0555, 0602 (Tokyo): course 90, 9 kn'),
  A(T(4, '09:30'), 'Kidō Butai', 'VT-8 attack; turned to 070° at 09:17, 30 kn', B['D-3 Mobile Force about 0930 (Hornet VT)'], 70, 30, 'modern', 'Bates D-3; ONI 0617, 0618 (Tokyo)'),
  A(T(4, '10:22'), 'Kidō Butai', 'dive-bombed: Kaga 10:22, Akagi 10:26, Sōryū 10:25', KB_1022, 300, 28, 'modern', 'Bates D-3; Akagi TROM 10:10 fleet course 300'),
  // Hiryū and her escorts (the "Mobile Force") after 10:22
  A(T(4, '10:22'), 'Hiryū', 'some 10 km north of Akagi, unhit', FORMATION_1022['Hiryū'], 0, 28, 'inferred', 'notes 2: Hiryū drawn off to the north'),
  A(T(4, '11:00'), 'Hiryū', 'launches 18 D3A, 6 A6M (10:50-10:58)', B['D-3 Hiryū 1100'], 0, 24, 'modern', 'Bates D-3'),
  A(T(4, '12:00'), 'Hiryū', '', B['D-3 Hiryū 1200'], 80, 24, 'modern', 'Bates D-3; ONI 0757 (Tokyo) course 80'),
  A(T(4, '13:00'), 'Hiryū', 'speed 24 kn, then 26 kn north', mean(B['D-3 Hiryū 1300'], B['D-4 Mobile Force 1300']), 0, 24, 'modern', 'Bates D-3, D-4; ONI 1000, 1015, 1018 (Tokyo)'),
  A(T(4, '13:31'), 'Hiryū', 'launches 10 B5N, 6 A6M', B['D-4 Hiryū 1331 launches 10 VT 6 VF'], 0, 26, 'modern', 'Bates D-4'),
  A(T(4, '14:00'), 'Hiryū', 'course 060°', B['D-4 Mobile Force 1400'], 60, 24, 'modern', 'Bates D-4; ONI 1100 (Tokyo)'),
  A(T(4, '14:45'), 'Hiryū', 'sighted by Yorktown scout (Adams)', B['D-4 Mobile Force 1445 (Yorktown scout sights)'], 0, 20, 'modern', 'Bates D-4, text p. 98'),
  A(T(4, '16:00'), 'Hiryū', 'turns north-west (315° from 16:00)', B['D-4 Mobile Force turn (about 1600)'], 315, 28, 'modern', 'Bates D-4, text p. 99'),
  A(T(4, '17:03'), 'Hiryū', 'dive-bombed while turning into the wind (120°, 24 kn from 16:56)', B['D-4 Hiryū 1705 dive-bombed'], 120, 24, 'modern', 'Bates D-4, text p. 99'),
  A(T(4, '19:00'), 'Hiryū', 'burning, running west', B['D-4 Mobile Force loop (about 1900)'], 270, 20, 'modern', 'Bates D-4 (loop of the Mobile Force track)'),
  A(T(4, '21:23'), 'Hiryū', 'engines stop; dead in the water', dm('31 38', 'N', '178 51', 'W'), null, 0, 'modern', 'combinedfleet Hiryū TROM (scuttling position); time TROM'),
  A(T(5, '05:10'), 'Hiryū', 'scuttled by Makigumo (one torpedo)', dm('31 38', 'N', '178 51', 'W'), null, 0, 'modern', 'combinedfleet Hiryū TROM'),
  A(T(5, '09:12'), 'Hiryū', 'sinks by the bow', dm('31 38', 'N', '178 51', 'W'), null, 0, 'inferred', 'TROM time; drift of 4 h not known, taken as nil'),
  // BatDiv 3, CruDiv 8, DesRon 10 after Hiryū stops
  A(T(4, '24:00'), 'Mobile Force', 'remnant of the Mobile Force', B['D-4 Mobile Force 2400/4'], 280, 20, 'modern', 'Bates D-4; ONI 0000/6 (Tokyo) course 280, 20 kn'),
  A(T(5, '01:12'), 'Mobile Force', 'turns about 295° for the 09:00 rendezvous', B['E Mobile Force 0112 turns north-west'], 295, 20, 'modern', 'Bates E, text p. 150'),
  // The three cripples
  A(T(4, '10:24'), 'Kaga', 'hit by four bombs', FORMATION_1022.Kaga, 300, 28, 'inferred', 'P&T spacing about 7,000 m (Wikipedia, Kaga); Akagi TROM bearing'),
  A(T(4, '11:45'), 'Kaga', 'seen by Nautilus "8 miles away", making 2-3 kn', dm('30 13', 'N', '179 17', 'W'), 285, 3, 'attested', 'Nautilus patrol report 1145 (Weir 1992)'),
  A(T(4, '13:00'), 'Kaga', 'dead in the water', dm('30 15', 'N', '179 17.5', 'W'), null, 0, 'inferred', 'between the Nautilus fix and the Japanese sinking position'),
  A(T(4, '19:25'), 'Kaga', 'scuttled by Hagikaze, sinks', dm('30 15', 'N', '179 17.5', 'W'), null, 0, 'inferred', 'reported 30-23.3N (Bates, TROM) or 30-20.3N (ONI), 179-17.2W'),
  A(T(4, '10:25'), 'Sōryū', 'hit by three bombs; stops 10:40', FORMATION_1022['Sōryū'], 300, 28, 'inferred', 'Yorktown report (VB-3): CV to the north-east of the formation'),
  A(T(4, '19:13'), 'Sōryū', 'scuttled by Isokaze, sinks', toward(FORMATION_1022['Sōryū'], 315, 2), null, 0, 'inferred', 'dead in the water from 10:40; 2 nm drift NW assumed; reported 30-38N 179-13W (TROM) or 30-42.5N 178-37.5W (ONI)'),
  A(T(4, '10:26'), 'Akagi', 'hit by one bomb (and a near miss aft)', KB_1022, 300, 28, 'modern', 'Bates D-3'),
  A(T(4, '10:45'), 'Akagi', 'rudder jammed, circling; Nagumo leaves', B['D-3 Com. Mobile Force shifted flag 1045'], null, 0, 'modern', 'Bates D-3'),
  A(T(5, '05:20'), 'Akagi', 'scuttled by four destroyers, sinks', B['D-3 Com. Mobile Force shifted flag 1045'], null, 0, 'inferred', 'stopped from 13:50; reported 30-30N 178-40W (ONI, TROM)'),
  // TF 16 (Enterprise, Hornet)
  A(T(4, '00:00'), 'TF 16', 'base course 210°, 13.5 kn', B['D-1 TF 16 0000/4'], 210, 13.5, 'modern', 'Bates D-1, text p. 120'),
  A(T(4, '05:00'), 'TF 16', 'turns back to the north-east', B['D-1 TF 16 turn (about 0500)'], 60, 15, 'modern', 'Bates D-1'),
  A(T(4, '06:00'), 'TF 16', '', mean(B['D-1 TF 16 0600'], B['D-2 TF 16 0600']), 60, 15, 'modern', 'Bates D-1, D-2'),
  A(T(4, '06:14'), 'TF 16', 'course 240°, 25 kn toward the contact', toward(mean(B['D-1 TF 16 0600'], B['D-2 TF 16 0600']), 330, 2), 240, 25, 'modern', 'Bates p. 122; place inferred along D-2 track'),
  A(T(4, '06:40'), 'TF 16', 'turns south into the wind', B['D-2 TF 16 turn (about 0640)'], 160, 25, 'modern', 'Bates D-2'),
  A(T(4, '07:05'), 'TF 16', 'commences launching (Hornet 07:00, Enterprise 07:06)', B['D-2 TF 16 0705 commenced launching'], 160, 25, 'modern', 'Bates D-2; text p. 88: 065°, 175 nm from the Mobile Force'),
  A(T(4, '07:52'), 'TF 16', 'Enterprise dive bombers depart', B['D-2 TF 16 0752 Enterprise VSB depart'], 160, 25, 'modern', 'Bates D-2'),
  A(T(4, '08:06'), 'TF 16', 'launch complete; Point Option 240° at 25 kn', B['D-2 TF 16 0806 launch complete'], 240, 25, 'modern', 'Bates D-2, text p. 122'),
  A(T(4, '09:00'), 'TF 16', '', mean(B['D-2 TF 16 0900'], B['D-3 TF 16 0900']), 240, 25, 'modern', 'Bates D-2, D-3 (readings 14 km apart); text: 183°, 15 nm from Yorktown'),
  A(T(4, '10:00'), 'TF 16', 'flight operations into the wind', B['D-3 TF 16 1000'], 135, 25, 'modern', 'Bates D-3'),
  A(T(4, '11:00'), 'TF 16', '', B['D-3 TF 16 1100'], 240, 25, 'modern', 'Bates D-3'),
  A(T(4, '12:09'), 'TF 16', '', B['D-3 TF 16 1209'], 90, 25, 'modern', 'Bates D-3'),
  A(T(4, '13:00'), 'TF 16', 'recovering the strike', mean(B['D-3 TF 16 1300'], B['D-4 TF 16 1300']), 90, 25, 'modern', 'Bates D-3, D-4'),
  A(T(4, '15:30'), 'TF 16', 'Enterprise launches 24 SBD at Hiryū (15:30-15:50), Hornet 16 at 16:03', B['D-4 TF 16 1530 (Enterprise launches 2nd attack)'], 135, 25, 'modern', 'Bates D-4'),
  A(T(4, '19:15'), 'TF 16', 'recovered; course 090°, 15 kn', B['D-4 TF 16 1915'], 90, 15, 'modern', 'Bates D-4, text p. 143'),
  A(T(4, '24:00'), 'TF 16', 'east of Midway for the night', B['D-4 TF 16 2400/4'], 90, 15, 'modern', 'Bates D-4; text p. 144: Striking Force 050°, 190 nm from Midway'),
  A(T(5, '00:44'), 'TF 16', 'radar contact; turns', B['E TF 16 0044 radar contact, turns east'], 0, 15, 'modern', 'Bates E (4)'),
  A(T(5, '04:20'), 'TF 16', 'turns to close Midway (Tambor\'s report)', B['E TF 16 0420 alters course to close Midway'], 240, 25, 'modern', 'Bates E (10)'),
  A(T(5, '10:00'), 'TF 16', 'north of Midway, turning north-west', B['E TF 16 1000'], 290, 25, 'modern', 'Bates E'),
  A(T(5, '15:00'), 'TF 16', 'launches search-and-attack after Hiryū', B['E TF 16 1500 commenced launching'], 90, 25, 'modern', 'Bates E (23)'),
  A(T(5, '15:30'), 'TF 16', 'stands north-west at 25 kn', B['E TF 16 1530'], 300, 25, 'modern', 'Bates E (25); Spruance para. 5(d)'),
  A(T(6, '00:00'), 'TF 16', 'course 280°, 15 kn through the night', toward(MIDWAY, 305, 255), 280, 15, 'attested', 'Bates p. 161: 305°, 255 nm from Midway'),
  // TF 17 (Yorktown), then Yorktown alone
  A(T(4, '00:00'), 'TF 17', '', B['D-1 TF 17 0000/4'], 210, 13.5, 'modern', 'Bates D-1'),
  A(T(4, '04:31'), 'TF 17', 'Yorktown launches 10 SBD search', B['D-1 TF 17 0431 Yorktown launches search'], 135, 15, 'modern', 'Bates D-1'),
  A(T(4, '06:00'), 'TF 17', 'closing Point Option to recover the search', mean(B['D-1 TF 17 0600'], B['D-2 TF 17 0600']), 90, 15, 'modern', 'Bates D-1, D-2'),
  A(T(4, '06:30'), 'TF 17', 'turns south-west', B['D-2 TF 17 turn (about 0630)'], 225, 20, 'modern', 'Bates D-2'),
  A(T(4, '08:38'), 'TF 17', 'Yorktown commences launching 17 VB, 12 VT, 6 VF', B['D-2 TF 17 0838 Yorktown commences launching'], 135, 20, 'modern', 'Bates D-2'),
  A(T(4, '09:00'), 'TF 17', '225°, 25 kn after launching', mean(B['D-2 TF 17 0900'], B['D-3 TF 17 0902']), 225, 25, 'modern', 'Bates D-2, D-3, text p. 137'),
  A(T(4, '11:33'), 'TF 17', 'course 070°; launches scouts and CAP', B['D-3 TF 17 1133'], 70, 25, 'modern', 'Bates D-3, text p. 137'),
  A(T(4, '11:50'), 'TF 17', '', B['D-3 TF 17 1150'], 135, 25, 'modern', 'Bates D-3'),
  A(T(4, '12:10'), 'TF 17', 'Yorktown hit by three bombs (12:05-12:15), stops 12:20', B['D-3 Yorktown 1205-15 dive-bombed, 1300'], null, 0, 'modern', 'Bates D-3'),
  A(T(4, '13:40'), 'TF 17', 'Yorktown under way, 5 kn; 15 kn 14:21, 19 kn 14:37', B['D-4 TF 17 1300'], 90, 5, 'modern', 'Bates D-4, text p. 138'),
  A(T(4, '14:42'), 'TF 17', 'Yorktown torpedoed twice; dead in the water', B['D-4 Yorktown 1441 torpedoed'], null, 0, 'modern', 'Bates D-4'),
  A(T(4, '18:00'), 'TF 17', 'cruisers and destroyers, Yorktown left astern', B['D-4 TF 17 1800'], 90, 15, 'modern', 'Bates D-4'),
  A(T(4, '18:30'), 'TF 17', 'closes TF 16 (Hornet 149°, 18 nm at 18:29)', B['D-4 TF 17 1830 closes TF 16'], 120, 15, 'modern', 'Bates D-4, text p. 142'),
  A(T(4, '24:00'), 'TF 17', '', B['D-4 TF 17 2400/4'], 90, 15, 'modern', 'Bates D-4'),
  A(T(4, '14:42'), 'Yorktown', 'abandoned 15:00', B['D-4 Yorktown 1441 torpedoed'], null, 0, 'modern', 'Bates D-4'),
  A(T(5, '13:08'), 'Yorktown', 'Vireo takes her in tow, 100°', B['E Yorktown 1308 tow begins'], 100, 2, 'modern', 'Bates E (22)'),
  A(T(5, '24:00'), 'Yorktown', 'under tow', B['E Yorktown 2400/5'], 100, 1, 'modern', 'Bates E'),
  A(T(6, '13:36'), 'Yorktown', 'I-168 torpedoes Yorktown and Hammann', dm('30 46.5', 'N', '176 24', 'W'), null, 0, 'inferred', 'between Bates E 2400/5 and the sinking position'),
  A(T(7, '05:01'), 'Yorktown', 'rolls over to port and sinks', dm('30 47', 'N', '176 24', 'W'), null, 0, 'attested', 'Bates p. 186; Yorktown report "30-46N, 167(sic)-24W"; wreck found 1998 at 30-36N 176-34W'),
  // Nautilus
  A(T(4, '07:10'), 'Nautilus', 'sees the bombing bearing 331°', dm('30 00', 'N', '179 25', 'W'), 340, 2, 'attested', 'Nautilus patrol report 0710'),
  A(T(4, '08:25'), 'Nautilus', 'fires at a battleship (Kirishima), 4,500 yd', toward(dm('30 00', 'N', '179 25', 'W'), 340, 2.5), null, 0, 'inferred', 'patrol report; 2 kn submerged'),
  A(T(4, '10:29'), 'Nautilus', 'masts 005°, 10 miles: heads for them', toward(dm('30 00', 'N', '179 25', 'W'), 0, 4), 5, 2, 'inferred', 'patrol report'),
  A(T(4, '13:59'), 'Nautilus', 'fires three torpedoes at Kaga, 2,700 yd', toward(dm('30 15', 'N', '179 17.5', 'W'), 190, 1.35), null, 0, 'inferred', 'patrol report; Kaga as adopted'),
  // CruDiv 7, I-168
  A(T(5, '00:00'), 'CruDiv 7', 'Kumano, Suzuya, Mikuma, Mogami running in to bombard', B['E CruDiv 7 0000/5'], 90, 28, 'modern', 'Bates E'),
  A(T(5, '02:15'), 'CruDiv 7', 'Tambor sighted; Mogami rams Mikuma', B['E CruDiv 7 0215 Tambor contact, Mogami rams Mikuma'], 300, 28, 'modern', 'Bates E (8)'),
  A(T(5, '08:05'), 'Mogami and Mikuma', 'dive-bombed by VMSB-241', B['E Mogami and Mikuma 0805 dive-bombed'], 270, 12, 'modern', 'Bates E (16)'),
  A(T(5, '01:24'), 'I-168', 'shells Sand Island from south-west of it, outside the reef (her rounds fell in the lagoon)', toward(PLACES['Sand Island'], 225, 2.2), null, 0, 'inferred', 'I-168 TROM 0124; Bates E (7) 0130'),
  // Reports: what each side's navigators put down (not on a track)
  A(T(4, '05:52'), null, 'PBY 4V58: "2 carriers and battleships bearing 320°, distant 180" from Midway', toward(MIDWAY, 320, 180), 135, 25, 'attested', 'Enterprise report (0803 zone +10); Bates p. 87: 40 nm 115° from the actual'),
  A(T(4, '07:28'), null, 'Tone No. 4: "10 ships bearing 10°, 240 miles from Midway"', toward(MIDWAY, 10, 240), 150, 20, 'attested', 'ONI 0428 (Tokyo)'),
  A(T(4, '10:00'), null, 'Nagumo\'s own 10:00 position', dm('30 00', 'N', '179 00', 'W'), 30, 24, 'attested', 'ONI; Bates p. 93'),
  A(T(4, '10:22'), null, 'Enterprise: "position of enemy force"', dm('30 05', 'N', '178 50', 'W'), null, null, 'attested', 'Enterprise report 1222 (zone +10)'),
  A(T(4, '10:50'), null, 'ComCruDiv 8\'s own position', dm('30 10', 'N', '178 50', 'W'), 0, 24, 'attested', 'ONI; Bates p. 94'),
  A(T(4, '14:45'), null, 'Adams (Yorktown scout): "1 CV, 2 BB, 3 CA, 4 DD"', dm('31 15', 'N', '179 05', 'W'), 0, 15, 'attested', 'Yorktown, Enterprise reports; Bates p. 98: 42 nm 276° from the actual'),
  A(T(4, '17:05'), null, 'Enterprise: Hiryū attacked', dm('31 40', 'N', '179 10', 'W'), 270, 20, 'attested', 'Enterprise report 1905 (zone +10)'),
  A(T(4, '17:13'), null, 'Chikuma No. 2: carrier "listing and stopped"', dm('30 15', 'N', '176 50', 'W'), null, 0, 'attested', 'ONI 1413 (Tokyo)'),
  A(T(4, '18:10'), null, 'Chikuma No. 2: two carriers', dm('30 23', 'N', '176 05', 'W'), 270, 12, 'attested', 'ONI 1510 (Tokyo)'),
  A(T(4, '19:25'), null, 'Kaga sank (Japanese report)', dm('30 23.3', 'N', '179 17.2', 'W'), null, 0, 'attested', 'TROM 30-23.3N; Bates p. 101 30-23N 179-17W; ONI p. 9 30-20.3N'),
  A(T(4, '19:13'), null, 'Sōryū sank (Japanese report, ONI)', dm('30 42.5', 'N', '178 37.5', 'W'), null, 0, 'attested', 'ONI pp. 9-10 (Soryu)'),
  A(T(4, '19:13'), null, 'Sōryū sank (TROM)', dm('30 38', 'N', '179 13', 'W'), null, 0, 'modern', 'combinedfleet Sōryū TROM (Tully); Wikipedia'),
  A(T(5, '05:20'), null, 'Akagi sank (Japanese report)', dm('30 30', 'N', '178 40', 'W'), null, 0, 'attested', 'ONI; TROM; Bates p. 150 "reported position"'),
  A(T(5, '05:10'), null, 'Hiryū scuttled (Japanese report, ONI)', dm('31 27.5', 'N', '179 23.5', 'W'), null, 0, 'attested', 'ONI p. 9 (Hiryu)'),
  A(T(5, '05:10'), null, 'Hiryū scuttled (as Bates gives the Japanese report)', dm('31 22', 'N', '179 28', 'E'), null, 0, 'attested', 'Bates p. 150 and plate E (11); about 58 nm W of the ONI place'),
  A(T(5, '07:19'), null, 'PBY 6V55: burning carrier with cruisers, destroyers', dm('31 15', 'N', '180 00', 'W'), null, null, 'attested', 'Bates p. 150'),
  A(T(7, '05:01'), null, 'Yorktown wreck (Ballard, 19 May 1998)', dm('30 35.98', 'N', '176 34.07', 'W'), null, 0, 'modern', 'Wikipedia, USS Yorktown (CV-5) infobox'),
];

// ---- Tracks and distances -----------------------------------------------------
const mins = (t) => { const [d, hm] = t.split('T'); const [h, m] = hm.split(':').map(Number); return (Number(d.slice(-2)) - 4) * 1440 + h * 60 + m; };
export const track = (body) => ANCHORS.filter((a) => a.body === body).sort((a, b) => mins(a.t) - mins(b.t));
/** Where a body is at time t (linear between its anchors; null outside them). */
export const at = (body, t) => {
  const tr = track(body), m = typeof t === 'number' ? t : mins(t);
  if (!tr.length || m < mins(tr[0].t) || m > mins(tr.at(-1).t)) return null;
  for (let i = 0; i < tr.length - 1; i++) {
    const a = tr[i], b = tr[i + 1], ma = mins(a.t), mb = mins(b.t);
    if (m >= ma && m <= mb) { const k = mb === ma ? 0 : (m - ma) / (mb - ma); return [a.p[0] + (b.p[0] - a.p[0]) * k, a.p[1] + (b.p[1] - a.p[1]) * k]; }
  }
  return tr.at(-1).p;
};
/** The Japanese carriers' guide: the Kidō Butai to 10:22, Hiryū after. */
const japan = (t) => (mins(t) <= mins(T(4, '10:22')) ? at('Kidō Butai', t) : at('Hiryū', t));
/** TF 17's carrier: Yorktown throughout (the cruisers part from her after 14:42). */
const yorktown = (t) => (mins(t) <= mins(T(4, '14:42')) ? at('TF 17', t) : at('Yorktown', t));

export const KEY_TIMES = ['04:30', '05:30', '07:00', '07:05', '08:00', '09:00', '10:22', '12:00', '13:00', '14:42', '15:30', '17:03', '19:15', '24:00'].map((hm) => T(4, hm));

// ---- Print ------------------------------------------------------------------
const f = (v, n = 3) => (v == null ? '' : v.toFixed(n));
const dms = ([lon, lat]) => {
  const m = (v) => { const a = Math.abs(v), d = Math.floor(a), mm = (a - d) * 60; return `${d}°${mm.toFixed(1).padStart(4, '0')}′`; };
  const e = lon < -180; const w = e ? lon + 360 : -lon;
  return `${m(lat)}N ${m(w)}${e ? 'E' : 'W'}`;
};
if (import.meta.url === `file://${process.argv[1]}`) {
  const mode = process.argv[2];
  if (mode === 'plates') {
    console.log('| plate | reading | lon | lat | as degrees and minutes |\n|---|---|---|---|---|');
    for (const [pl, n] of READINGS) { const p = B[`${pl} ${n}`]; console.log(`| ${pl} | ${n} | ${f(p[0])} | ${f(p[1])} | ${dms(p)} |`); }
    process.exit(0);
  }
  console.log(`Frame: centre [${ORIGIN}] (${dms(ORIGIN)}), ${FRAME.size_km.join(' × ')} km; lon ${f(ll([-FRAME.size_km[0] * 500, 0])[0])} to ${f(ll([FRAME.size_km[0] * 500, 0])[0])}, lat ${f(ll([0, -FRAME.size_km[1] * 500])[1])} to ${f(ll([0, FRAME.size_km[1] * 500])[1])}\n`);
  console.log('| time | body | what | lon | lat | as degrees and minutes | x km | y km | in frame | course | kn | kind | source |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const a of [...ANCHORS].sort((a, b) => mins(a.t) - mins(b.t))) {
    const [x, y] = xy(a.p);
    console.log(`| ${a.t.slice(5).replace('T', ' ')} | ${a.body ?? '(report)'} | ${a.what} | ${f(a.p[0])} | ${f(a.p[1])} | ${dms(a.p)} | ${f(x / 1000, 1)} | ${f(y / 1000, 1)} | ${inFrame(a.p) ? 'yes' : 'NO'} | ${a.course ?? ''} | ${a.speed ?? ''} | ${a.kind} | ${a.src} |`);
  }
  console.log('\nPlaces:');
  for (const [n, p] of Object.entries(PLACES)) { const [x, y] = xy(p); console.log(`  ${n}: ${f(p[0], 4)}, ${f(p[1], 4)} (${dms(p)}); x ${f(x / 1000, 1)} km, y ${f(y / 1000, 1)} km; ${f(dist(MIDWAY, p), 1)} nm ${f(bearing(MIDWAY, p), 0)}° from Midway`); }
  console.log('\nChecks against bearings and distances in the text:');
  const chk = (label, given, got) => console.log(`  ${label}: plate ${dms(got)}; text ${dms(given)}; ${f(dist(given, got), 1)} nm apart`);
  chk('Kidō Butai 04:30 (314°, 240 nm from Midway)', toward(MIDWAY, 314, 240), B['D-1 Kidō Butai 0430 attack units take departure']);
  chk('Kidō Butai 07:00 (315°, 170 nm from Midway)', toward(MIDWAY, 315, 170), B['D-2 Mobile Force 0700']);
  chk('TF 16 07:05 (065°, 175 nm from the Mobile Force at 07:00)', toward(B['D-2 Mobile Force 0700'], 65, 175), B['D-2 TF 16 0705 commenced launching']);
  chk('PBY report corrected (40 nm on 295° from the reported)', toward(toward(MIDWAY, 320, 180), 295, 40), mean(B['D-1 Kidō Butai 0530 (CV sighted by PBY 4V58)'], B['D-2 Mobile Force 0530 actual position']));
  chk('Striking Force planned 04:30 (013°, 202 nm)', toward(MIDWAY, 13, 202), PLACES['Striking Force planned 04:30 position (Bates)']);
  chk('Striking Force 24:00 (050°, 190 nm)', toward(MIDWAY, 50, 190), B['D-4 TF 16 2400/4']);
  chk('TF 16 09:00 (183°, 15 nm from Yorktown)', toward(mean(B['D-2 TF 17 0900'], B['D-3 TF 17 0902']), 183, 15), mean(B['D-2 TF 16 0900'], B['D-3 TF 16 0900']));
  chk('Adams 14:45 corrected (42 nm on 096° from the reported)', toward(dm('31 15', 'N', '179 05', 'W'), 96, 42), B['D-4 Mobile Force 1445 (Yorktown scout sights)']);
  chk('Yorktown sinking (Bates) against the 1998 wreck', dm('30 35.98', 'N', '176 34.07', 'W'), dm('30 47', 'N', '176 24', 'W'));
  console.log('\nDistances between the forces (great circle; nm, km, bearing from the first):');
  console.log('| time | Japanese carriers to TF 16 | to Yorktown | to Midway | TF 16 to Yorktown |\n|---|---|---|---|---|');
  const d = (a, b) => (a && b ? `${f(dist(a, b), 0)} nm (${f(dist(a, b) * NM_KM, 0)} km) ${f(bearing(a, b), 0)}°` : '');
  for (const t of KEY_TIMES) { const j = japan(t), s = at('TF 16', t), y = yorktown(t); console.log(`| ${t.slice(11)} | ${d(j, s)} | ${d(j, y)} | ${d(j, MIDWAY)} | ${d(s, y)} |`); }
  console.log('\nThe four carriers at 10:22 (inferred) and where each sank (adopted, then reported):');
  for (const [n, p] of Object.entries(FORMATION_1022)) console.log(`  ${n}: ${dms(p)}; ${f(dist(KB_1022, p) * NM_KM, 1)} km ${f(bearing(KB_1022, p), 0)}° from Akagi`);
  console.log('\nLeaving and entering the frame (minute steps along each track):');
  for (const body of [...new Set(ANCHORS.map((a) => a.body).filter(Boolean))]) {
    const tr = track(body); let prev = null;
    for (let m = mins(tr[0].t); m <= mins(tr.at(-1).t); m++) {
      const p = at(body, m), inside = inFrame(p);
      if (prev !== null && inside !== prev) { const day = 4 + Math.floor(m / 1440), hm = `${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; console.log(`  ${body}: ${inside ? 'enters' : 'leaves'} the frame ${day} June ${hm} at ${dms(p)}`); }
      prev = inside;
    }
    if (!inFrame(tr[0].p)) console.log(`  ${body}: starts outside the frame (${tr[0].t.slice(5).replace('T', ' ')})`);
  }
}
