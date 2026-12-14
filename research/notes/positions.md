# Where the ships were, 3–7 June 1942

Where to put the forces off Midway, in lon/lat and in metres: the frame, the
tracks of the Kidō Butai, Hiryū, TF 16 and TF 17, the cripples and where they
sank, Nautilus, CruDiv 7, I-168, the courses and speeds, and a table of anchor
points to lay the ships out from.

Sources are marked **[attested: source, place]** (a paper of 1942–1949),
**[modern: who, work, place]** (a later analysis, including Bates's plotted
plates of 1948, which are a reconstruction) or **[inferred]** (worked out
here; the text says how). Short forms, all in `research/downloads/positions/`
(fetched by `research/fetch.d/positions.sh`):

- *Bates* = R. W. Bates, *The Battle of Midway including the Aleutian Phase,
  June 3 to June 14, 1942: Strategical and Tactical Analysis* (Naval War
  College, 1948), cited by printed page (PDF page = printed page + 32), and
  its plates **D-1** (00:00–06:00 4 June, PDF p. 287), **D-2** (06:00–09:00,
  p. 289), **D-3** (09:00–13:00, p. 291), **D-4** (13:00–24:00, p. 293) and
  **E** (5 June, p. 297), each with a numbered "record of events". Bates
  worked from both sides' reports, the Japanese ones as ONI had them in 1947.
- *ONI* = "The Japanese Story of the Battle of Midway", ONI Review, May 1947
  (the Nagumo report in translation, with the Mobile Force's log), Tokyo time,
  cited by its printed page.
- *CinCPac* = Nimitz's report of 28 June 1942; *Spruance* = CTF 16's report
  (16 June); *CV-6*, *CV-8*, *CV-5*, *DD-412* = the Enterprise, Hornet,
  Yorktown and Hammann action reports (HyperWar transcriptions).
- *Nautilus* = her patrol report for 4 June as printed by G. Weir, "On patrol
  fifty years ago", *Submarine Review*, April 1992.
- *TROM* = combinedfleet.com tabular records of movement (J. Parshall,
  A. Tully, R. Hackett, S. Kingsepp), local times on 4 June.
- *P&T* = J. Parshall and A. Tully, *Shattered Sword* (2005). Not consulted
  directly: the only online copy is a lending-only Internet Archive item. Its
  figures reach this note only through the TROMs and Wikipedia's citations of
  it.

The numbers are reproducible: `node research/anchors.mjs` prints the anchor
table, the checks against the text, the distances between the forces and the
times each track crosses the frame; `node research/anchors.mjs plates` prints
every reading of Bates's plates. Change the model there, not the tables here.

## 0. Geodesy and clocks

- **Datum**: WGS 84, `[lon, lat]` in degrees. 1942 positions are celestial or
  dead-reckoning fixes; their errors (several miles) dwarf any datum shift
  **[inferred]**.
- **The 180° meridian.** The Kidō Butai launched west of it, at about
  179° 23′ E. Longitudes east of 180° are written here, in `anchors.mjs` and
  in `research/lib.mjs` as continuous negatives below −180: 179° 30′ E =
  −180.5, 179° 23′ E = −180.62. A west longitude w is −w; an east one e is
  e − 360. `dm()` in `anchors.mjs` does this. (Bates's plates are drawn the
  same way, in degrees east running on past 180: his "181" is 179° W.)
- **Projection**: the site's own (`tools/terrain.mjs`, `research/lib.mjs`):
  equirectangular about the view's centre, x = (lon − lon0) · 111,320 ·
  cos(lat0) m, y = (lat − lat0) · 110,540 m. At lat0 = 30° one degree of
  longitude is 96.4 km, of latitude 110.5 km. Distances and bearings
  *between* forces are worked on the sphere (R = 6,371 km); on the flat frame
  they differ by under 2 % at its corners **[inferred]**.
- **Nautical mile** 1,852 m. The 1942 papers' "miles" at sea are nautical.
- **Clocks.** Map time is Midway's, zone +12 (UTC−12), as in Bates, CinCPac
  and Nautilus **[attested: Bates; CinCPac]**. The carriers'
  reports (Spruance, CV-5, CV-6, CV-8, DD-412) keep zone +10: map = report −
  2 h. Japanese papers keep Tokyo time: map = Tokyo − 21 h, so Tokyo 01:30 on
  the 5th is 04:30 on the 4th **[attested: ONI preface; chronology.md]**.
  The TROMs give local times for 4 June with Tokyo times in brackets.

## 1. The frame

### Fixed places

| place | lon | lat | source |
|---|---|---|---|
| Midway Atoll (centre; all "from Midway" bearings) | −177.350 | 28.2075 (28° 12′ 27″ N 177° 21′ W) | [modern: Wikipedia, "Midway Atoll", infobox] |
| Sand Island (centre of its outline) | −177.379 | 28.207 | [modern: OpenStreetMap relation 9362069, bounding box 28.195–28.219 N, 177.360–177.398 W] |
| Eastern Island (the 1942 airfield) | −177.335 | 28.212 | [modern: OpenStreetMap way 42062497, 28.205–28.219 N, 177.324–177.347 W] |
| Kure Atoll | −178.333 | 28.417 (28° 25′ N 178° 20′ W) | [modern: Wikipedia, "Kure Atoll"]: 53 nm, 284° from Midway |
| Pearl and Hermes Atoll | −175.85 | 27.85 | [modern: OpenStreetMap relation 20697680]: 82 nm, 105° from Midway |

Henderson Field's Wikipedia coordinates (28° 12′ 05″ N 177° 22′ 53″ W) are the
post-war field on Sand Island; in June 1942 the runways were on Eastern Island
**[modern: Wikipedia, "Henderson Field (Midway Atoll)"]**.

**Point Luck.** No coordinates were found in any fetched paper. CV-6 calls it
"approximately 350 miles northeast of Midway" **[attested: CV-6]**; Bates
gives instead the Striking Force's *planned* 04:30 position on 4 June:
31° 30′ N 176° 30′ W, "013° (T), distant 202 miles from Midway" **[attested:
Bates p. 120]** (the coordinates give 202.6 nm, 012°: consistent). TF 16 and
TF 17 met at Point Luck on 2 June, far north-east of the frame
**[modern: Wikipedia, "Battle of Midway"]**; the map needs only their tracks from midnight 3–4 June.

### Proposed origin and frame

**Adopted: the view already in `battle.yaml`**: centre **[−177.9, 30.0]**
(30° 00′ N 177° 54′ W), **620 × 460 km**, and the same point as `ORIGIN` in
`research/lib.mjs` and `anchors.mjs` **[inferred]**. The frame spans lon
−181.116 to −174.684 (178° 53′ E to 174° 41′ W) and lat 27.92 to 32.08 N.
It crosses the 180° meridian 108 km east of its west edge: about a sixth of
the frame lies in east longitudes.

What it holds (`node research/anchors.mjs`, last section):

- **Kidō Butai**: enters across the north-west corner at about 03:10 on
  4 June, before the map starts (04:00); its 04:30 launch point is at x
  −262 km, y +115 km. Inside from then to the end of 4 June **[inferred]**.
- **Midway** at x +53 km, y −198 km; Kure at −42, −175 **[inferred]**.
- **TF 16 and TF 17** inside from about 02:00 on 4 June. TF 17 leaves across
  the east edge at **23:47 on 4 June** (Bates D-4 has it at 174° 37′ W at
  24:00); TF 16 brushes the east edge between 00:07 and 01:28 on 5 June,
  turns back, and leaves across the **west** edge (at 178° 53′ E) at about
  **23:05 on 5 June**, after its afternoon strike on the Hiryū group
  **[inferred from Bates D-4, E and p. 161]**.
- **Hiryū** at 17:03 (x −53, y +173) and at her scuttling (x −92, y +181),
  within 50 km of the north edge **[inferred]**.
- **The sinking places** of Kaga, Akagi, Sōryū, Hiryū and Yorktown, by every
  reported position (the north-most, Hiryū by ONI, at y +161 km)
  **[inferred]**.
- **CruDiv 7** at 00:00 and its collision at 02:15 on 5 June (y −195 and
  −183 km), and the 08:05 attack on Mogami and Mikuma at the frame's
  south-west corner (x −201, y −211) **[inferred from Bates E]**. Mikuma sank
  on 6 June at 29° 28′ N 173° 11′ E **[modern: TROM Mikuma]** (Wikipedia
  29° 20′ N 173° 30′ E), some 650 km west of the frame.
- **Yorktown** stays inside to her sinking on 7 June (x +145, y +87).

A 600 × 450 km frame about [−177.65, 30.15] would hold the same 4 June
events with more sea east of the US forces, but lose CruDiv 7's attack at the
south-west corner and TF 16's afternoon on 5 June; the `battle.yaml` frame is
kept **[inferred]**.

### Distances and bearings between the forces

From `anchors.mjs` (great circle; "Japanese carriers" is the Kidō Butai's
guide to 10:22, Hiryū after; bearings from the first named) **[inferred]**:

| time | Japanese carriers → TF 16 | → Yorktown | → Midway | TF 16 → Yorktown |
|---|---|---|---|---|
| 04:30 | 216 nm (399 km) 080° | 222 nm 078° | 241 nm 134° | 9 nm 038° |
| 05:30 | 206 nm 075° | 223 nm 073° | 218 nm 134° | 20 nm 046° |
| 07:00 | 179 nm (331 km) 063° | 220 nm 062° | 169 nm 132° | 41 nm 063° |
| 08:00 | 168 nm 066° | 193 nm 060° | 152 nm 133° | 30 nm 028° |
| 09:00 | 149 nm 064° | 171 nm 060° | 145 nm 133° | 25 nm 033° |
| 10:22 | 124 nm (230 km) 075° | 128 nm 062° | 146 nm 143° | 30 nm 348° |
| 12:00 | 126 nm 086° | 112 nm 073° | 155 nm 147° | 30 nm 323° |
| 13:00 | 133 nm 093° | 103 nm 082° | 163 nm 152° | 38 nm 306° |
| 14:42 | 125 nm 107° | 89 nm (164 km) 108° | 187 nm 164° | 36 nm 284° |
| 17:03 | 145 nm 116° | 103 nm 119° | 210 nm 164° | 42 nm 290° |
| 19:15 | 163 nm 118° | 115 nm 116° | 214 nm 160° | 48 nm 302° |
| 24:00 | 228 nm 109° | 124 nm 116° | 220 nm 159° | 106 nm 284° |

The sources' own figures agree: at 04:30 "the U.S. carriers bore 083°,
distant 215 miles" from the Mobile Force **[attested: Bates p. 86]**; at about
05:45, 204 miles, 074° **[attested: Bates p. 88]**; at 07:05 TF 16 bore 065°,
175 miles **[attested: Bates p. 88]** (plate: 63°, 178 nm); at 07:28, 067°,
173 miles **[attested: Bates p. 92]**; at 13:00 the Mobile Force and TF 17
"bore 083° and 263° from each other, distant 101 miles" **[attested: Bates
p. 96]** (plate: 082°, 103 nm).

## 2. The Kidō Butai

### Track on 3–4 June to 10:22

The Kidō Butai (1st Mobile Force: CarDivs 1 and 2, BatDiv 3 section 2,
CruDiv 8, DesRon 10) closed Midway from the north-west on 3 June. The ONI log
gives its cruising disposition No. 1, course 130°, from 03:30 on 4 June
**[attested: ONI, Tokyo 0030 5 June]**. Track, from Bates's plates (readings
in `anchors.mjs`):

| time | lat N | lon | course, speed | source |
|---|---|---|---|---|
| 00:00 | 32° 11.8′ | 177° 47.3′ E | 130° | [modern: Bates D-1] |
| 03:54 | 31° 12.5′ | 179° 08.4′ E | slows to 20 kn to launch into the light south-easterly | [modern: Bates D-1; attested: ONI 0054 Tokyo; Bates p. 82] |
| **04:30** | **31° 02.5′** | **179° 22.7′ E** (−180.622) | launch of the Midway strike, 108 aircraft | [modern: Bates D-1] |
| 04:42–04:50 | | | course 135°, then 24 kn | [attested: ONI 0142, 0150 Tokyo] |
| 05:30 | 30° 46.7′ | 179° 42.3′ E | 26 kn from 05:32 | [modern: Bates D-1, D-2; attested: ONI 0232] |
| 06:09–06:31 | | | 28 kn; course 140° | [attested: ONI 0309, 0331] |
| **07:00** | **30° 07.3′** | **179° 42.3′ W** | 135°, 28 kn | [modern: Bates D-2] |
| 07:38 | 30° 02.1′ | 179° 35.0′ W | evasive: 100°, 120°, 150°, 140°, 270° in turn between 07:39 and 08:20 | [modern: Bates D-2; attested: ONI 0439–0520] |
| 08:00 | 29° 57.2′ | 179° 27.4′ W | | [modern: Bates D-2] |
| 09:00 | 29° 51.5′ | 179° 22.0′ W | 090° at 9 kn, recovering the Midway strike (08:37–09:18) | [modern: Bates D-2, D-3; attested: ONI 0555, 0602] |
| 09:17 | | | **course 070°**, battle speed No. 3; 30 kn from 09:18 | [attested: ONI 0617, 0618; TROM Kaga] |
| 09:30 | 29° 54.1′ | 179° 11.8′ W | turns away from the torpedo attacks: 115° (09:28), 300° (09:38), 320°, 340° | [modern: Bates D-3; attested: ONI 0628–0659] |
| 10:00 | | | fleet course 030° to close the US carriers; 090° (10:10, ONI) | [modern: TROM Kaga; attested: ONI 0710] |
| 10:10–10:14 | | | turns to port, **300°**, to put the sterns to VT-3 | [modern: TROM Kaga; attested: ONI 0714 "Akagi settles on course 300 degrees"] |
| **10:22** | **30° 10.1′** | **179° 00.6′ W** | dive-bombed; 28–30 kn | [modern: Bates D-3] |

Bates's text checks the plates: the launch point "bore 314° (T), distant 240
miles from Midway" **[attested: Bates p. 82]** (plate 7 nm from that); at
07:00, 315°, 170 miles, "course 135°, speed 28 knots" **[attested: Bates
p. 88]** (plate 4.6 nm away). The Japanese placed themselves at 10:00 in
"Lat. 30° N., Long. 179° W., course 30 degrees, speed 24 knots" **[attested:
ONI, in Bates p. 93]**, and ComCruDiv 8 at 10:50 in 30° 10′ N 178° 50′ W
**[attested: Bates p. 94]**: 8–10 nm from the plate. Enterprise put the
"position of enemy force" at 10:22 at 30° 05′ N 178° 50′ W **[attested: CV-6,
1222 zone +10]**. The 05:52 PBY report ("bearing 320°, distant 180" from
Midway) was "40 miles 115° from its actual position" **[attested: Bates
p. 87]**: the plate's 05:30 point is 0.9 nm from the report so corrected.

### Formation and spacing

- The four carriers steamed in a box: CarDiv 1 (Akagi, Kaga) and CarDiv 2
  (Hiryū, Sōryū) in loose rectangular formations, "approximately 7000 m
  separating the carriers", inside a ring of battleships, cruisers and
  destroyers **[modern: P&T pp. 82, 86, 137–138, as cited in Wikipedia,
  "Japanese aircraft carrier Kaga"]**.
- The screen was wide: VT-8 met fighters "about 8 miles from the carriers"
  **[attested: CinCPac]**; the outer screen was some 10 miles out
  **[attested: CV-5]**. Nagara led; Tone and Chikuma were ordered at about
  12:20 to keep 10 km on 090° and 180° from Hiryū **[attested: ONI, Tokyo
  0920–0922 5 June]**.
- At 10:22 Kaga was "30 degrees to port" of Akagi **[modern: TROM Akagi]**;
  with the fleet on 300°, she bore about 270° from Akagi. Yorktown's VB-3
  attacked "the enemy CV located to the North Eastward in the formation",
  Sōryū **[attested: CV-5]**. Hiryū had been drawn off to the north by her
  own evasions and was 10 km or more clear **[modern: TROM Hiryū]**.
- **Adopted for 10:22 [inferred]**: Akagi at the plate's point; Kaga 7 km on
  270°; Sōryū 7 km on 045°; Hiryū 10 km on 000° (`FORMATION_1022`).

### How they scattered

- **Kaga** (hit 10:22–10:24, four bombs) kept steam until about 13:00, when
  her engine rooms were abandoned and she went dead in the water **[modern:
  TROM Kaga]**. Nautilus saw her at 11:45 "about 8 miles away", "in latitude
  30° 13′ N., longitude 179° 17′ W.", at 2–3 kn **[attested: Nautilus]**.
  Adopted: she ran west-north-west from the hit point to near Nautilus's fix,
  stopped at 30° 15′ N 179° 17.5′ W **[inferred]**. Scuttled by Hagikaze at
  19:25 **[modern: TROM Kaga]**.
- **Sōryū** (hit 10:25, three bombs) "loses way" at 10:40 **[modern: TROM
  Sōryū]**; she lay near the attack point all afternoon; Isokaze torpedoed
  her at 19:12 and she sank at 19:13–19:15 **[modern: TROM Sōryū]**. Adopted:
  2 nm north-west of her 10:25 point **[inferred]**.
- **Akagi** (hit 10:26) ran north at speed, her rudder jammed at about 10:42,
  and she circled; Nagumo shifted his flag at 10:45 (Bates D-3 plots that 10
  nm north of 10:22, at 30° 20.4′ N 179° 04.7′ W) **[modern: Bates D-3; TROM
  Akagi]**; she circled slowly to starboard from about 12:03 and stopped for
  good at 13:50 **[modern: TROM Akagi]**. Scuttled by Arashi, Hagikaze,
  Maikaze and Nowaki at about 04:50 on 5 June, sank by 05:20 **[attested:
  Bates p. 150; modern: TROM Akagi]**. Adopted: at the 10:45 point
  **[inferred]**.
- **Hiryū** and the rest of the force went north (below).

### Hiryū and the Mobile Force from 10:30

| time | lat N | lon W | course, speed | source |
|---|---|---|---|---|
| 10:22 | 30° 15.5′ | 179° 00.6′ | north, 10 km clear | [inferred] |
| 10:30 | | | "make port turn" (the Mobile Force); 350°, then 000° | [attested: ONI 0723, 0734 Tokyo] |
| 10:57 | | | 080°, basic speed | [attested: ONI 0757] |
| 11:00 | 30° 26.8′ | 179° 07.1′ | first strike launched at 10:50 | [modern: Bates D-3; TROM Hiryū] |
| 12:00 | 30° 22.5′ | 178° 57.8′ | | [modern: Bates D-3] |
| 13:00 | 30° 36.9′ | 178° 47.7′ | 24 kn, 26 kn (13:15), 000° (13:18) | [modern: Bates D-3, D-4; attested: ONI 1000–1018] |
| 13:31 | 30° 49.0′ | 178° 45.5′ | second strike (10 B5N, 6 A6M by the plate's label; the TROM says 12:45) | [modern: Bates D-4; TROM Hiryū] |
| 14:00 | 30° 59.1′ | 178° 34.6′ | 060°, battle speed No. 3 | [modern: Bates D-4; attested: ONI 1100] |
| 14:45 | 31° 12.4′ | 178° 19.9′ | sighted by Adams (Yorktown) | [modern: Bates D-4] |
| about 16:00 | 31° 17.7′ | 178° 03.3′ | 315°, 28 kn | [modern: Bates D-4, p. 99] |
| 16:30 | | | "port turn to course 270 degrees" | [attested: ONI 1330 Tokyo] |
| 16:56 | | | "course 120 degrees, speed 24 knots", to launch into the wind | [attested: ONI 1356; Bates p. 99] |
| **17:03** | **31° 33.8′** | **178° 27.1′** | dive-bombed by 13 SBDs, four hits | [modern: Bates D-4; TROM Hiryū] |
| about 19:00 | 31° 34.1′ | 178° 41.7′ | burning, running west | [modern: Bates D-4] |
| 21:23 | 31° 38′ | 178° 51′ | engines stop | [modern: TROM Hiryū] |

Adams's 14:45 report put her at 31° 15′ N 179° 05′ W, "about 42 miles bearing
276 degrees from its actual position" **[attested: Bates p. 98]** (plate 3.7
nm from the corrected point). Enterprise logged her attack at 17:05 at 31° 40′
N 179° 10′ W **[attested: CV-6, 1905 zone +10]**, 38 nm west of the plate.
The Japanese gave their 21:30 position as 31° 30′ N 179° 50′ E and the Mobile
Force retired north-west at 18 kn **[attested: Bates p. 101]**. BatDiv 3,
CruDiv 8 and DesRon 10 were at 31° 38.8′ N 178° 59.7′ W at midnight, on 280°
at 20 kn, and at 01:12 on 5 June turned to about 295° for the morning
rendezvous **[modern: Bates D-4, E; p. 150]**. CruDiv 8's own bearing and
distance from its 14:00 position are 5°, 27.5 nm at 18:00 and 351°, 36 nm at
19:00 **[attested: ONI, Tokyo 1500, 1600]**.

### Where each carrier sank

| carrier | time | reported positions | adopted | note |
|---|---|---|---|---|
| Kaga | 19:25, 4 June | 30° 20.3′ N 179° 17.2′ W **[attested: ONI p. 9]**; 30° 23′ N 179° 17′ W **[attested: Bates p. 101]**; 30° 23.3′ N 179° 17.2′ W **[modern: TROM Kaga]** | 30° 15′ N 179° 17.5′ W | between Nautilus's 11:45 fix and the Japanese positions **[inferred]** |
| Sōryū | 19:13, 4 June | 30° 42.5′ N 178° 37.5′ W **[attested: ONI p. 10]**; 30° 38′ N 179° 13′ W **[modern: TROM Sōryū; Wikipedia]** | 30° 14.2′ N 178° 59.2′ W | she lost way at 10:40; both reports lie 25–30 nm north of Bates's attack point **[inferred]** |
| Akagi | about 05:20, 5 June | 30° 30′ N 178° 40′ W **[attested: ONI, Tokyo 0220 6 June; Bates p. 150; TROM]** | 30° 20.4′ N 179° 04.7′ W | Bates D-3's 10:45 point; she circled and stopped near it **[inferred]** |
| Hiryū | scuttled 05:10, sank about 09:12, 5 June | 31° 27.5′ N 179° 23.5′ W **[attested: ONI p. 9]**; 31° 22′ N 179° 28′ E **[attested: Bates p. 150; plate E event 11]**; 31° 38′ N 178° 51′ W **[modern: TROM Hiryū]** | 31° 38′ N 178° 51′ W | the TROM's point lies on the line of Bates D-4's track; ONI's is 28 nm west; Bates's "E" is 58 nm west of ONI's and probably a slip for W **[inferred]** |
| Yorktown | 05:01, 7 June | 30° 47′ N 176° 24′ W **[attested: Bates p. 186]**; "30°-46′N 167°-24′W" (sic) **[attested: CV-5]** | 30° 47′ N 176° 24′ W | wreck found 19 May 1998 at 30° 35′ 59″ N 176° 34′ 04″ W **[modern: Wikipedia, "USS Yorktown (CV-5)"]**, 14 nm south-west |

**The 2019 finds.** RV Petrel (Vulcan Inc.) found Kaga on 16 October 2019
(announced 18 October) and Akagi on 20 October, both at about 5,400 m (Akagi
at 5,490 m), in the Papahānaumokuākea Marine National Monument **[modern:
Papahānaumokuākea press release, 21 October 2019; Wikipedia, "Japanese
aircraft carrier Akagi"]**. Akagi lies upright, bow to the south-west
**[modern: Wikipedia, Akagi]**. No coordinates were published; a figure of
"5,249 ft apart" seen in secondary reports could not be traced to Vulcan
and is not used. The finds confirm only that both lie in deep water inside
the monument, which covers the whole frame.

## 3. TF 16 and TF 17

### Tracks on 4 June

TF 16 (Spruance: Enterprise, Hornet, 6 cruisers, 9 destroyers) and TF 17
(Fletcher: Yorktown, 2 cruisers, 6 destroyers) steamed through the night on
a base course of 210° at 13.5 kn, TF 17 some 10 nm north and east of TF 16
**[attested: Bates p. 120; modern: Bates D-1]**.

| time | TF 16 (lat N, lon W) | TF 17 (lat N, lon W) | source |
|---|---|---|---|
| 00:00 | 32° 20.2′, 175° 56.4′ | 32° 39.2′, 175° 48.3′ | [modern: Bates D-1] |
| 04:31 | | 31° 43.7′, 176° 22.1′: Yorktown launches 10 SBD to search north | [modern: Bates D-1] |
| about 05:00 | 31° 32.1′, 176° 31.8′: turns back north-east | | [modern: Bates D-1] |
| 06:00 | 31° 38.1′, 176° 15.9′ | 31° 51.3′, 175° 59.7′ | [modern: Bates D-1, D-2] |
| 06:14 | course 240°, 25 kn | | [attested: Bates p. 122] |
| about 06:40 | 31° 30.5′, 176° 36.7′: turns south-east into the wind | | [modern: Bates D-2] |
| **07:05** | **31° 26.2′, 176° 36.4′**: commences launching (Hornet 07:00, Enterprise 07:06) | | [modern: Bates D-2] |
| 07:52 | 31° 06.6′, 176° 29.1′: Enterprise SBDs depart | | [modern: Bates D-2] |
| 08:06 | 31° 01.3′, 176° 27.4′: launch complete; Point Option 240° at 25 kn | | [modern: Bates D-2; attested: Bates p. 122] |
| 08:38 | | 31° 20.8′, 176° 22.5′: Yorktown commences launching | [modern: Bates D-2] |
| 09:00 | 30° 54.3′, 176° 45.2′ | 31° 15.5′, 176° 29.4′, then 225° at 25 kn | [modern: Bates D-2, D-3; p. 137] |
| 10:00 | 30° 40.9′, 176° 34.9′ | | [modern: Bates D-3] |
| 11:00 | 30° 38.7′, 176° 51.9′ | | [modern: Bates D-3] |
| 11:33 | | 31° 03.3′, 177° 04.8′: course 070°, scouts and CAP launched | [modern: Bates D-3; attested: Bates p. 137] |
| **12:10** | 30° 28.6′, 176° 29.0′ (12:09) | **30° 50.8′, 176° 49.1′**: Yorktown dive-bombed 12:05–12:15 | [modern: Bates D-3] |
| 13:00 | 30° 28.4′, 176° 13.4′ | 30° 50.9′, 176° 49.9′ | [modern: Bates D-3, D-4] |
| **14:42** | | **30° 43.0′, 176° 43.2′**: Yorktown torpedoed | [modern: Bates D-4] |
| 15:30 | 30° 36.8′, 175° 57.3′: Enterprise launches against Hiryū | | [modern: Bates D-4] |
| 18:00 | | 30° 42.4′, 176° 27.6′ (cruisers and destroyers) | [modern: Bates D-4] |
| 18:30 | | 30° 42.4′, 176° 20.5′; Hornet bore 149°, 18 nm at 18:29 | [modern: Bates D-4; attested: Bates p. 142] |
| 19:15 | 30° 17.2′, 175° 55.1′: course 090°, 15 kn | | [modern: Bates D-4; attested: Bates p. 143] |
| 22:00 | | TF 17 bore 025°, 10 miles from Enterprise | [attested: Bates p. 144] |
| 24:00 | 30° 18.9′, 174° 42.4′ | 30° 26.5′, 174° 36.9′ | [modern: Bates D-4] |

Bates's text gives the Striking Force at 24:00 "bearing 050°, distant 190
miles from Midway" **[attested: Bates p. 144]**: 10 nm from the plate.

### Into the wind; the separation

- The wind was light from the south-east **[attested: Bates p. 82; see
  weather.md]**, so launching meant turning
  away from the enemy onto south-east courses and recovering meant the
  same: Bates D-2 and D-3 show TF 16 zigzagging between 240° (toward the
  enemy, Point Option) and 135°–160° (into the wind) all morning **[modern:
  Bates D-2, D-3]**.
- Separation TF 16 → TF 17 (`anchors.mjs`): 9 nm at 04:30, 41 nm at 07:00,
  25–30 nm from 09:00 to 12:00, 36 nm when Yorktown was torpedoed. At 09:00
  Bates's text has TF 16 "183°, 15 miles" from Yorktown **[attested: Bates
  p. 137]**; D-2 and D-3 put TF 16 25 nm south-west and differ from each
  other by 14 km. The plates are kept (their mean), as the text figure would
  leave TF 16 nearly stationary after its 08:06 turn to 240° at 25 kn
  **[inferred]**.

### Yorktown after the attacks

- **About 12:00.** Hit by three bombs between 12:05 and 12:15 at
  30° 50.8′ N 176° 49.1′ W; she stopped at 12:20 **[modern: Bates D-3]**. Her
  screen circled her at 2,000 yards **[attested: Bates p. 160]**. Under way at
  5 kn by 13:40, 15 kn at 14:21, 19 kn at 14:37 **[attested: Bates p. 138]**.
- **About 14:40.** Two torpedoes at 14:42 at 30° 43.0′ N 176° 43.2′ W; rudder
  jammed 15° left **[modern: Bates D-4; attested: CV-5]**. She was
  dead in the water and abandoned at 15:00. A Chikuma floatplane reported her
  at 17:13 "listing and stopped" at 30° 15′ N 176° 50′ W **[attested: ONI,
  Tokyo 1413 5 June]** (28 nm south of the plate).
- **The tow.** The tug Vireo took her in tow at 13:08 on 5 June on 100° at
  about 2 kn **[modern: Bates E, event 22]**; Bates E has her at 30° 42.3′ N
  176° 24.7′ W at midnight 5–6 June. Hammann secured alongside about 04:15 on
  6 June **[attested: DD-412]**.
- **I-168.** She sighted Yorktown at 04:10 on 6 June, 12 nm off, and fired
  four torpedoes at about 13:31–13:36: two hit Yorktown, one broke Hammann's
  back ("sunk within three to four minutes" **[attested: DD-412]**) **[attested: Bates p. 178; DD-412 "about
  1536 zone+10"; modern: TROM I-168]**. Adopted place: 30° 46.5′ N
  176° 24′ W, between the midnight point and the sinking place
  **[inferred]**.
- **The sinking.** She began to capsize to port at 04:44 and "at 0501 sunk
  quietly in Lat. 30°-47′ N., Long. 176°-24′ W." **[attested: Bates p. 186]**.
  Ballard found her on 19 May 1998 at 30° 35′ 59″ N 176° 34′ 04″ W
  **[modern: Wikipedia, "USS Yorktown (CV-5)"]**: 14 nm south-west of
  Bates's position. The wreck is the better fix of where she lay; the drift
  between 13:36 on 6 June and 05:01 on 7 June was small, so the 1942
  dead-reckoning was some 14 nm out **[inferred]**. For the map, the wreck
  position is the safer place for the sinking; Bates's is kept in the anchor
  table for the tow.

### TF 16 by night and on 5 June

- After 19:15 east at 15 kn; at 00:44 on 5 June a radar contact; north, then
  west at 01:58; at 04:20, on Tambor's report, course to close Midway
  **[modern: Bates E, events 4, 10]**.
- 10:00: 29° 02.1′ N 177° 14.2′ W, north of Midway, then north-west after the
  reported burning carrier; launched a strike at 15:00 at 29° 44.7′ N
  179° 14.5′ W; stood north-west at 25 kn **[modern: Bates E, events 23, 25;
  attested: Spruance]**.
- At 24:00 on 5 June "bearing 305° (T), distant 255 miles" from Midway, then
  280° at 15 kn **[attested: Bates p. 161]**: 30° 35′ N 178° 36.5′ E,
  outside the west edge **[inferred]**. TF 16 leaves the 620 km frame at
  about 23:05 on 5 June (and was briefly outside the east edge 00:07–01:28)
  **[inferred]**.

## 4. Nautilus and Arashi

- 04:20 submerged on 040°. At 07:10 "sighted bombing on bearing 331° T.
  NAUTILUS position Lat. 30-00 N, Long. 179-25 W." Changed course to 340°
  **[attested: Nautilus]**. Bates D-2 plots her 07:05–09:10 position at
  29° 53.9′ N 179° 31.1′ W, 6 nm south-west of her own **[modern: Bates D-2]**.
  Her own fix is kept: it is the fix the battle's other relative bearings
  were taken from **[inferred]**.
- 07:55 masts; 08:00 four ships; 08:25 fired at a battleship (Kirishima) at
  4,500 yd (target 25 kn); 09:00 a carrier at 16,000 yd; 09:10 fired at a
  cruiser; 09:18 depth charges; 09:55 echo-ranging ceased; 10:29 "three
  masts bearing 005°T, 10 miles"; 11:45 the burning carrier, 8 miles, at
  30° 13′ N 179° 17′ W; 13:59–14:05 three torpedoes at 2,700 yd mean run;
  19:41 surfaced **[attested: Nautilus]**. Her target was Kaga (she took it
  for Sōryū) **[modern: TROM Kaga; Wikipedia, Nautilus]**.
- **Arashi** sighted a periscope at 09:10 and attacked **[attested: ONI, in
  Bates p. 92]**; she "had dropped behind to deliver a depth charge attack
  against the NAUTILUS" and, rejoining at speed, was the destroyer McClusky
  followed to the carriers **[modern: Bates p. 132; TROM Nagara]**. No position for Arashi's
  run was found; the map can lay it from Nautilus's 09:18–09:55 depth-charge
  area to the 10:22 point (about 22 nm on 045°, 30 min at 35 kn)
  **[inferred]**.

## 5. CruDiv 7, Mikuma and Mogami, I-168 at Midway

- CruDiv 7 (Kumano, Suzuya, Mikuma, Mogami) and DesDiv 8 ran in at high
  speed (35 kn) to bombard Midway **[modern: TROM Mikuma]**; Bates E plots
  them at 28° 14.2′ N 179° 47.0′ W at 00:00 on 5 June **[modern: Bates E]**.
  The bombardment was cancelled and they turned away **[modern: TROM
  Mikuma]**.
- At 02:15 Tambor (her midnight point 29° 03.7′ N 178° 40.7′ W) sighted them
  some 90 nm west of Midway; in the emergency turn Mogami rammed Mikuma
  **[modern: Bates E, event 8, at 28° 20.5′ N 178° 49.3′ W; Wikipedia,
  "Japanese cruiser Mikuma"]**. Bates's record has an "emergency turn to the
  left" **[modern: Bates, record of events for plate E, event 8]**; the TROM
  a 45° simultaneous turn to starboard in which Mikuma turned 90° and
  Mogami rammed her port side **[modern: TROM Mikuma]**. The TROM's clock
  times for this (21:20 cancelled, 21:38 Tambor sighted) are in a zone it
  does not name and do not fit local time **[inferred]**. Mogami (bow crushed)
  and Mikuma (leaking oil) went west with Arashio and Asashio **[modern:
  TROM Mikuma; Bates p. 168]**.
- 08:05: VMSB-241 attacked them at 28° 05.6′ N 179° 59.4′ W **[modern:
  Bates E, event 16]**, at the frame's south-west corner. Mikuma was sunk on
  6 June at 29° 28′ N 173° 11′ E **[modern: TROM Mikuma]**: outside.
- **I-168** shelled Sand Island at 01:24–01:30 on 5 June from about
  1,100 yd to the south-west **[modern: TROM I-168; Bates E, event 7]**. The
  anchor puts her 0.8 nm on 225° from the island's centre **[inferred]**.

## 6. Headings, speeds, turning and manoeuvre

- **Kidō Butai**: 20 kn to launch (03:54), 24–28 kn while closing (04:50–
  06:09), 28–30 kn under attack, 24 kn cruising after 13:00 **[attested:
  ONI]**. The ONI log's "battle speed" No. 1–5 and "maximum battle speed"
  are not given in knots in the fetched papers.
- **TF 16**: 13.5 kn by night, 25 kn to close and launch, 15 kn in the
  evening **[attested: Bates pp. 120, 122, 143]**. **TF 17**: 25 kn
  (09:00), then Yorktown alone 5–19 kn (13:40–14:37).
- **Under air attack** each Japanese ship manoeuvred on her own (doctrine),
  with full turns and radical S-turns: Akagi turned hard against the B-17s
  and torpedo planes; Kaga evaded to starboard at 10:22 **[attested: Bates;
  modern: TROM Akagi, Kaga]**. The formation opened from 7 km spacing to 10
  km and more during the morning **[modern: P&T via Wikipedia, Kaga;
  inferred]**. Tone went into "bomb evasion maneuvers employing maximum
  battle speed" at 17:10 and Chikuma at 17:32 **[attested: ONI, Tokyo 1410,
  1432]**. Yorktown used "an irregular zigzag at high
  speed" against the torpedo planes **[attested: CV-5]**; Yorktown's screen
  kept a circle of 2,000 yd **[attested: Bates p. 160]**.
- **Turning circles.** None attested in the fetched papers. For animation:
  a fleet carrier at 28 kn turns through 180° in about 2 minutes on a
  diameter of 700–900 m **[inferred: typical figures for ships of the
  class; unverified]**.

## 7. The anchor table

`research/anchors.mjs` exports `ANCHORS` (`{ t, body, what, p: [lon, lat],
course, speed, kind, src }`, time local, kind `attested`, `modern` or
`inferred`), `PLACES`, `FORMATION_1022`, the plate calibrations `PLATES`, the
readings `READINGS`, and the helpers `xy` (lon/lat to metres east and north
of `ORIGIN` on the site's equirectangular frame), `ll`, `inFrame`, `dm`,
`dist` (great circle, nm), `bearing`, `toward`, `track` and `at` (linear
between anchors). Run it to print the table: 101 rows, of which 84 are on
tracks (Kidō Butai, Hiryū, Mobile Force, Kaga, Sōryū, Akagi, TF 16, TF 17,
Yorktown, Nautilus, CruDiv 7, Mogami and Mikuma, I-168) and the rest are
reported positions (`body: null`) for comparison.

**How the plates were read.** Each plate was rendered at 110 dpi
(`pdftoppm -r 110`), its degree ticks located on the borders, and pixels
converted piecewise-linearly between ticks (`PLATES` in `anchors.mjs`). Midway
plots within 2–4 km of its true place on every plate; a reading is good to
about ±1′ of latitude and ±1.5′ of longitude, plus whatever Bates's own
plotting error was **[inferred]**.

## 8. Open doubts

1. **Whose reconstruction.** P&T is the default by the brief, but its maps
   could not be read. Adopted: **Bates's 1948 plates** for the tracks, with
   P&T's times and spacings as the TROMs and Wikipedia carry them. Bates
   combined both sides' reports with hindsight; where his text and plates
   disagree, the plates are kept and the difference noted (TF 16 at 09:00).
   When P&T's maps are available, check the KB at 10:22 and Hiryū's
   17:03 point against them.
2. **The sinking places disagree by 10–60 km.** The Japanese fixes are
   dead reckoning made after a day of manoeuvring and are mostly 10–30 nm
   north of Bates's attack area; Bates's text and the ONI disagree with each
   other (Kaga 30° 20.3′ or 30° 23′; Hiryū's three points). The adopted
   points keep the cripples near where they stopped; the reported points
   stay in the table as `(report)` rows.
3. **The 2019 wreck positions** of Kaga and Akagi were not published; they
   would settle doubt 2 for two carriers.
4. **Yorktown**: the 1998 wreck lies 14 nm from Bates's sinking position;
   which one the map shows is a choice (see 3).
5. **Point Luck**'s coordinates: not found in any fetched source.
6. **Arashi's track**, the destroyers' positions and the battleships' place
   in the ring: not found; inferred only.
7. **Turning circles**: not attested.
8. The NHHC copies of the reports (history.navy.mil) refused scripted
   requests; the HyperWar transcriptions were used. CinCPac's "14:02 Lat
   33-51N Long 176W" is a slip (it would put TF 17 180 nm north).
