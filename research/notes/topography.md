# Midway, Kure, Pearl and Hermes and the sea floor round them, June 1942

What the land and the sea floor were like in the battle's frame, for drawing
`terrain` in `battle.yaml`: Midway Atoll as it stood on 4 June 1942 (its reef,
lagoon, channels, Sand and Eastern Islands, the guns, posts, tanks, hangars and
runways and what the raid hit), Kure Atoll and Pearl and Hermes Atoll, the
depths of the open ocean, what has changed since 1942, and which data to draw
the coasts and the depths from.

Every coordinate is `[lon, lat]` (WGS 84). **Longitudes run on past 180°**:
a place east of 180° is written as a continuous value below −180 (179° 30′ E =
−180.5), as `research/lib.mjs` and the template's `tools/terrain.mjs` do. All
three atolls lie west of 180° (−175.7 to −178.4) and need no wrap; the depth
grid and the seamounts west of 180° do.

Sources are marked **[attested: author, work, place]** (a participant, a
contemporary, or an official account of the 1940s), **[modern: who, work,
place]**, or **[inferred]** (my reasoning, with the reason). The main period
sources are:

- **Heinl 1948**: Lt. Col. R. D. Heinl, Jr., *Marines at Midway* (USMC
  Historical Section, 1948), with **Map 1, "Midway Islands, June, 1942"**
  (face p. 18). Text from HyperWar (`downloads/topo-heinl-*.html`), the
  map as a 7576 px scan from the Internet Archive item `MarinesAtMidway`
  (public domain mark; `downloads/topo-heinl-map1-ia.jpg`).
- **Bases 1947**: Bureau of Yards and Docks, *Building the Navy's Bases in
  World War II*, vol. 2, ch. 22, the Midway section, pp. 155–157
  (`downloads/topo-bases-22.html`).

Ships, aircraft, people, times and positions are in the other notes; this note
places the ground and the sea floor.

## Files

| File | What |
|---|---|
| `research/bathy.mjs` | Joins the four ETOPO 2022 tiles into `downloads/bathy/bathy.{bin,json}`; `node research/bathy.mjs at lon,lat …` gives the depth at points |
| `downloads/bathy/bathy.bin`, `bathy.json` | Depth grid of the frame plus 25 % margin: `{"w":-182.5,"s":26.9,"e":-173,"n":33.1,"nx":2280,"ny":1488}`, 15″ cells, float32, north row first, metres (negative below the sea). Same layout as `terrain.relief.elevation.grid` |
| `downloads/bathy/etopo2022-*.dods` | The OPeNDAP answers it is built from (four tiles' cuts) |
| `downloads/bathy/etopo2022-collection-iso.xml`, `etopo2022-N30W180.das` | ETOPO 2022 metadata: licence, citation, vertical datum |
| `downloads/bathy/hurl-nwhi-60m-midway.csv` | NWHI multibeam synthesis, 60 m (HURL v7, PacIOOS ERDDAP), every second cell round Midway: a check on ETOPO |
| `research/map1942_mask.py` → `downloads/map1942-mask.pgm` | The land of Heinl's Map 1 (blue tint) as a mask |
| `research/map1942.mjs` → `downloads/map1942.json` | Lays Map 1 onto today's ground; the 1942 outlines of Sand Island, Eastern Island and two islets, the marks (guns, posts, tanks, buildings) and the three runways, in lon/lat |
| `research/atolls.mjs` → `downloads/atolls.json` | Today's reefs, islands and beaches of the three atolls from OpenStreetMap, as closed rings simplified to 5 m |
| `queries/osm-midway-atolls-coastline.overpassql` → `downloads/osm-midway-atolls-coastline.json` | OSM coastline, reef, beach, island features in three boxes round the atolls |
| `queries/osm-midway-features.overpassql` → `downloads/osm-midway-features.json` | OSM runways, buildings, bunkers, memorials, piers and named places on Midway; named places at Kure and Pearl and Hermes |
| `../.terrain-cache/Copernicus_DSM_COG_10_{N28_00_W178_00,N28_00_W179_00,N27_00_W176_00}_DEM.tif` | GLO-30 tiles holding Midway, Kure and Pearl and Hermes (the cache `tools/terrain.mjs` reads) |
| `downloads/topo-wp-en-*.wikitext`, `downloads/topo-wikidata.json` | Wikipedia articles (atolls, airfields, seamounts, 6th Defense Battalion, WWII facilities) and Wikidata coordinates |
| `downloads/topo-heinl-*.html`, `topo-heinl-map-*.gif`, `topo-ia-MarinesAtMidway.txt`, `topo-heinl-map1-ia.jpg` | Heinl 1948: chapters 1–4, appendices I–II, the three HyperWar map images, the IA OCR and the IA scan of Map 1 |
| `downloads/topo-bases-22.html`, `topo-oni-cn-index.html` | Bases 1947 ch. 22; the ONI Combat Narrative's contents page |

`fetch.d/topography.sh` fetches all of it again and runs `bathy.mjs`; then
run `python3 -I research/map1942_mask.py`, `node research/map1942.mjs` (about
a minute) and `node research/atolls.mjs`.

## 1. Midway Atoll in June 1942

### 1.1 The atoll

- "a circular atoll, about 6 miles in diameter, enclosing two islands, Sand
  and Eastern ... Both islands lie in the south half of the lagoon, close
  aboard the reef" [attested: Heinl 1948, pp. 2–3]. "Hemmed in by jutting coral
  reefs enclosing about 28 square miles of shallow lagoon" [attested: Bases
  1947, p. 155]. The reef's outer edge today (OSM `relation/7526657`, the reef
  with the lagoon inside it) spans `[-177.4241, 28.1917]` to `[-177.3142,
  28.2792]`, about 10.8 × 9.7 km, 63 km² inside its outer ring [modern: OSM,
  `atolls.mjs`]. The reef has not changed at the scale of the map since 1942
  except at Brooks Channel [inferred: a living reef; the dredging is the only
  recorded work on it].
- **Welles Harbor**: "the prewar roads, and entrance to the lagoon is just west
  of Sand Island" [attested: Heinl 1948, p. 3]. OSM/GNIS place it at
  `[-177.40472, 28.21806]`; **Seward Roads**, the anchorage outside the
  north-west reef, at `[-177.41667, 28.22694]` [modern: OSM, GNIS 1393264 and
  1393174]. Heinl's inset map names both and "Foul Ground" in the north of the
  lagoon [attested: Heinl 1948, Map 1 inset].
- **Brooks Channel**, through the south reef between Sand and Eastern Islands:
  "a new entrance to the lagoon, Brooks Channel, between Sand and Eastern
  Island, was dredged in 1938, and is now the only one in use" [attested:
  Heinl 1948, p. 3]. The Army was "to dredge a channel through the southern
  reef between Sand and Eastern Islands, scoop out a seaplane basin, and dredge
  a channel 30 feet deep and 300 feet wide to a proposed submarine basin ... A
  turning basin was to be provided adjacent to the submarine basin, northeast of
  Sand Island, and a breakwater was to be built. The Army completed this work in
  1940" [attested: Bases 1947, p. 155]. Under the 1940 contract "A small-boat
  channel, 12,000 feet long, 50 feet wide, and 10 feet deep, was dredged
  between Sand and Eastern islands" [attested: same]. In 1943 the ship channel
  "was widened from 300 feet to 400 feet and deepened to 35 feet" [attested:
  Bases 1947, p. 157], so today's channel is wider than in June 1942. Today's
  dredged channel and turning basin (OSM `way/93674410`, water=canal) enters
  the reef at about `[-177.355, 28.1975]` and runs north to the lagoon at
  `[-177.356, 28.209]`, then west to the harbour off Sand Island [modern: OSM].
  Draw it 90 m wide (300 ft) for 1942 [inferred from Bases].
- Two small islets lie in the lagoon by Brooks Channel on Map 1 (section 1.4):
  one elongated, about 300 × 40 m, about 250 m north of today's Spit Island,
  and one about 150 × 60 m at `[-177.358, 28.209]`, by the channel's turning
  [attested: Heinl 1948, Map 1; placed by `map1942.mjs`]. Today only Spit Island
  (5.4 ha, `[-177.3504..-177.3475, 28.2048..28.2082]`) is there [modern: OSM].
  They may be dredge spoil of 1938–41 that has since moved or gone [inferred].

### 1.2 Sand Island

- "Sand Island ... attains a height of 39 feet and is almost two miles in
  length" [attested: Heinl 1948, p. 3]; "Sand Island, the larger, measures about
  a mile and a half long by a mile wide, and was originally capped by a hill
  rising 42 feet above sea level" [attested: Bases 1947, p. 155]. The 5-inch
  guns stood "on top of the 20-foot sand dune fringing Sand Island" [attested:
  Heinl 1948, p. 6, Charlesworth's letter].
- Cover: "by 1934 Sand Island supported a grove of 40-foot ironwoods,
  subsidiary growth including grass, and truck gardens about the cable
  station"; scaevola bush "virtually cover[s] the surface of Sand and Eastern
  Islands" [attested: Heinl 1948, pp. 2–3]. Map 1 draws two "overgrown areas":
  the grove round the cable station and a larger wood in the middle of the
  island (where Raider Company C bivouacked "in the woods on Sand Island")
  [attested: Heinl 1948, Map 1 and p. 23].
- Works before June 1942: "Approximately 2800 feet of sheet-piling bulkhead was
  installed on Sand Island. Dredged material was pumped behind this bulkhead,
  and upon this fill, a large seaplane parking-mat was constructed. Four,
  concrete, seaplane ramps ... a large, steel, seaplane hangar was erected on
  the edge of the mat. Construction was started on underground gasoline storage
  in twenty-two 2500-gallon steel tanks. A naval hospital was built by the
  contractors, who utilized three of the four existing buildings owned by the
  commercial cable company ... The power plant for Sand Island was housed in a
  bombproof structure of reinforced-concrete and steel" [attested: Bases 1947,
  p. 156]. The Pan American Airways seaplane base and hotel (1935) stood on
  Sand Island [attested: Heinl 1948, pp. 2, 9]. **No runway on Sand Island in
  June 1942**: its airfield was begun by the Seabees after 17 July 1942
  [attested: Bases 1947, p. 156].
- In June 1942 Map 1 gives the island 3.64 km² [inferred: `map1942.mjs`;
  today 4.50 km², 1,117 acres, modern: en.wikipedia "Midway Atoll"]. 97 % of
  the 1942 island lies inside today's; the land added since is mostly on the
  east and south-east (harbour, piers, the runway strip along the south shore).
  Wikipedia says the post-battle fill "more than doubled" the island [modern:
  en.wikipedia "Naval Air Facility Midway Island"; same in "Midway Atoll"]; the
  1942 map does not bear that out (3.64 → 4.50 km²) unless "doubled" counts
  from before the 1940–41 fill [inferred].

### 1.3 Eastern Island

- "Of the two islands, Eastern is the smaller and lower, being
  one-and-one-quarter miles long and but 12 feet above sea level at its highest
  point" [attested: Heinl 1948, p. 3]; "triangular in shape and flat, measured a
  mile and a quarter long by three quarters of a mile wide" [attested: Bases
  1947, p. 155]. Today 1.34 km² (336 acres) [modern: OSM; en.wikipedia
  "Midway Atoll"]; Map 1's Eastern Island is 1.33 km² after its refit.
- **The airfield**: "Three asphalt-paved runways were constructed on Eastern
  Island; each was 300 feet wide and 3250 feet, 4500 feet, and 5300 feet long,
  respectively. Two hangars were constructed, with parking areas and warm-up
  mats" [attested: Bases 1947, p. 155]. Map 1 draws three runways in a
  triangle-and-cross pattern (section 1.5). Heinl calls it "the airfield on
  Eastern island" [attested: Heinl 1948, p. 9]; it served as a ferry point for
  B-17s from late 1941 [attested: same].
- **Its name in June 1942**: not yet Henderson Field. Major Lofton Henderson was
  killed on 4 June; "During the military period, the name Henderson Field
  referred to the airfield on Eastern Island. Following the closure of the naval
  air facility, the name was transferred" to Sand Island's [modern:
  en.wikipedia "Henderson Field (Midway Atoll)"]. The other article says, in
  contradiction, that after the battle "the airfield on Sand Island was named in
  honor" of Henderson [modern: en.wikipedia "Henderson Field (East Midway)",
  "After the battle"]; the date of naming I have not found. Call it the
  "Eastern Island airfield" (part of Naval Air Station Midway, commissioned 1
  August 1941 [attested: Heinl 1948, p. 8]) on the map [inferred].
- Cover: scaevola; "At the northeast end of Eastern Island, stood three or four
  scrub trees" (1934) [attested: Heinl 1948, p. 2]. Map 1 draws an overgrown
  area at the north tip and a larger one south of the runways.

### 1.4 Map 1 laid on today's ground

Heinl's Map 1 shows the land tinted blue and the sea left white, with guns,
command posts, radar, buildings, roads and runways, at a printed scale of
1,000 yards. `map1942_mask.py` takes the blue land from the scan;
`map1942.mjs` reads the marks by eye in "overview pixels" (the scan scaled to
1263 px wide) and fits a similarity (scale, rotation, shift) through four
features that stand today, from OpenStreetMap:

| Control point | Today (OSM) | Residual |
|---|---|---|
| Battery A (5-inch) | memorial node "Battery A" `[-177.38917, 28.20410]` | 22 m |
| Battery C (5-inch) | memorial 'American Coastal Battery "Charlie"' `[-177.38485, 28.21326]` | 38 m |
| Seaplane hangar | "Seaplane Hangar" (ruins), footprint centre `[-177.37123, 28.21140]` | 62 m |
| Cable station, southern building | "Cable House" `[-177.37864, 28.21567]` | 79 m |

The fit gives 6.46 m per overview pixel (the printed bar gives 6.33: 2 %
apart) and a rotation of 1.2°, so the map's north is true north. Checks not in
the fit: Battery D (3-inch, 3d Def Bn) lies 177 m from the memorial
'American Coastal Battery "Dog"'; the radar symbol 165 m from the bunker named
"Radar Hill" (`[-177.3798, 28.2127]`) — which may be a later radar site
[inferred]. **Eastern Island is drawn about 170 m too far north-east of Sand
Island on the map** (its outline matches today's: 1.28 vs 1.34 km²), so it is
fitted again on its own, shape to shape, against today's OSM Eastern Island
(turned −1°, scaled 1.02; 87 % overlap). **The marks are good to about
±100 m on Sand Island and ±150 m on Eastern Island** [inferred: residuals and
checks above]; mark them `estimate: true` where the yaml allows it.

### 1.5 What stood where on 4 June 1942

From Map 1 through `map1942.mjs` [attested: Heinl 1948, Map 1, for what and
roughly where; the coordinates are inferred by the fit above]. Battery
designations as printed on the map ("6DB" = 6th Defense Battalion, "3d Def Bn"
= the 3d Defense Battalion's 3-inch group that arrived on 26 May [attested:
Heinl 1948, p. 24]).

**Sand Island**

| Mark | `[lon, lat]` | Notes |
|---|---|---|
| Cable station (Commercial Pacific Cable Co., 1903) | `[-177.3785, 28.2172]` | Group of buildings on the north shore, in the ironwood grove [attested: Heinl 1948, p. 2 and Map 1]; three of its four buildings housed the naval hospital [attested: Bases 1947, p. 156] |
| 3-inch Navy battery | `[-177.3813, 28.2170]` | "set up hard by the Cable Station, along the north shore of Sand Island" [attested: Heinl 1948, p. 17 n. 3] |
| Fuel tanks, north end | `[-177.3741, 28.2175]` | The tanks fired on 4 June: "starting a large oil fire in the fuel-oil tanks 500 yards to the north" of the seaplane hangars; photo caption "Burning diesel-oil tanks on the north end of Sand Island" [attested: Heinl 1948, pp. 30–31] |
| Battery F (3-inch AA), 6DB | `[-177.3685, 28.2168]` | North-east corner, by the breakwater |
| Pan American hotel (PAA) | `[-177.3752, 28.2147]` | "the Pan Air Hotel" [attested: Heinl 1948, p. 9] |
| Radar | `[-177.3799, 28.2142]` | The 6th Defense Battalion's radar: "SCR-270 early warning radar picked up a large force ... approximately ninety miles out" at 05:55 [modern: en.wikipedia "6th Defense Battalion", citing Morison 1963, p. 153 and Heinl p. 27]; Map 1 shows one radar symbol on Sand Island and none on Eastern Island; the type and the site's own name are not on the map |
| Seaplane hangar (large steel hangar) | `[-177.3717, 28.2111]` | On the east shore, at the edge of the seaplane mat; target of the Kaga's level bombers [attested: Heinl 1948, p. 31]; its ruin stands today (OSM "Seaplane Hangar") |
| Second hangar / shops | `[-177.3734, 28.2108]` | West of it; the shops were "built around the seaplane hangar" [attested: Bases 1947, p. 155] |
| Fuel tanks, south | `[-177.3751, 28.2066]` | Map 1 "Fuel tanks", south of the seaplane base |
| 6th Def Bn command posts (battalion CP, AA group CP, seacoast group CP) | `[-177.3823, 28.2084]` | All three on one leader line on Map 1, ending in the centre-west of the island by a large building; the point is the line's end [inferred] |
| Battery C (5-inch), 6DB | `[-177.3845, 28.2131]` | West shore |
| Battery D (3-inch AA), 3d Def Bn | `[-177.3856, 28.2087]` | West shore; its emplacements and magazines S-7124, S-7125 are in the National Historic Landmark [modern: en.wikipedia "World War II Facilities at Midway"] |
| Radio station | `[-177.3859, 28.2044]` | Its towers were a Japanese submarine's target in early 1942 [attested: Heinl 1948, p. 18] |
| Battery A (5-inch), 6DB | `[-177.3891, 28.2039]` | South-west shore |
| 7-inch battery | `[-177.3869, 28.2009]` | "located south of the radio station on Sand Island" [attested: Heinl 1948, p. 17] |
| Battery D (3-inch AA), 6DB | `[-177.3789, 28.2039]` | "located midway along the southeast coast of Sand Island", attacked by the Soryu's dive bombers; "sustained a damaged heightfinder" [attested: Heinl 1948, pp. 31–32] |

**Eastern Island**

| Mark | `[lon, lat]` | Notes |
|---|---|---|
| Eastern Island command post, 6DB | `[-177.3316, 28.2125]` | End of Map 1's leader line, between the runways; "the 6th Defense Battalion's Eastern Island command post received a direct hit which killed the Marine sector-commander, Major William W. Benson" [attested: Heinl 1948, p. 32] |
| MAG-22 command post | `[-177.3267, 28.2131]` | East side; Kimes's "camouflaged underground command post on Eastern Island" [attested: Heinl 1948, p. 19, photo caption] |
| Power plant | `[-177.3357, 28.2094]` | North shore; "the Eastern Island powerhouse, which suffered direct hits from two 805-kg bombs, destroying virtually the entire plant" [attested: Heinl 1948, p. 32] |
| Mess hall | `[-177.3371, 28.2092]` | North shore, beside the power plant; the Akagi group "plastered the north shore of Eastern Island, destroying the Marine mess hall, galley, and post exchange, which the returning enemy pilots described as hangars" [attested: Heinl 1948, p. 31]. Which of the two squares on the map is which is my reading [inferred] |
| Battery B (5-inch), 6DB | `[-177.3276, 28.2162]` | North tip |
| Battery F (3-inch AA), 3d Def Bn | `[-177.3292, 28.2156]` | North tip, in the overgrown area |
| Battery E (3-inch AA), 6DB | `[-177.3247, 28.2109]` | East shore |
| Battery E (3-inch AA), 3d Def Bn | `[-177.3280, 28.2075]` | South shore, south-east; OSM "Gun Emplacement Midway" `[-177.3277, 28.2067]` is 80 m from it |
| 7-inch battery | `[-177.3393, 28.2065]` | "The two Eastern Island batteries assigned to Captain Burton were located side by side on the south shore of the island, near the western tip" [attested: Heinl 1948, p. 17 n. 3] |
| 3-inch Navy battery | `[-177.3424, 28.2067]` | The other of Burton's two |

**Runways (Eastern Island)**, centre lines read on Map 1, 300 ft (91 m) wide
[attested: Bases 1947, p. 155]:

| Runway | Ends | Length on the map | Bases 1947 |
|---|---|---|---|
| Along the island, WSW–ENE (bearing 74°) | `[-177.3404, 28.2073]` – `[-177.3269, 28.2107]` | 1,374 m (4,508 ft) | probably the 5,300 ft one [inferred] |
| NE–SW (bearing 46°) | `[-177.3270, 28.2152]` – `[-177.3366, 28.2069]` | 1,318 m (4,324 ft) | probably the 4,500 ft one [inferred] |
| NW–SE (bearing 133°) | `[-177.3308, 28.2143]` – `[-177.3236, 28.2084]` | 964 m (3,164 ft) | 3,250 ft |

The map's longest runway reads 800 ft short of 5,300 ft; it may have run
farther west-south-west than drawn [inferred]. Their remains are on the island
today ("the original runways, bunkers and other wartime remnants still stand"
[modern: en.wikipedia "Henderson Field (East Midway)"]) but are not in OSM; a
check against aerial imagery would fix them better.

### 1.6 What the raid of 4 June hit

- Sand Island: the seaplane hangars, "setting them afire"; the fuel-oil tanks
  north of them; Battery D (3-inch) on the south-east coast; "the already
  burning fuel storage at the north end of Sand Island, the Sand Island
  dispensary" [attested: Heinl 1948, pp. 31–32]. "The hospital, a group of
  fuel-oil tanks, a partly completed torpedo shop at the submarine basin, and
  other buildings were completely destroyed, and serious damage was done to the
  administration building, the laundry, and the seaplane hangar" [attested:
  Bases 1947, p. 156]. A photo caption has the hangar burning a second time
  ("Sand Island hangar burning again" [attested: Heinl 1948, p. 37]).
- Eastern Island: mess hall, galley and post exchange on the north shore; the
  powerhouse; the 6DB command post; "Due to bomb damage, which had ruptured fuel
  lines, over two-thirds of the available avgas supply was, for the time being,
  inaccessible"; a 242-kg bomb in VMF-221's rearming pit; "gutted storehouses"
  [attested: Heinl 1948, pp. 31–39]. The runways were spared: "the Japanese
  were so sure of their victory that they deliberately spared the runways"
  [modern: en.wikipedia "Henderson Field (East Midway)"].
- The burning oil was a beacon that night: VMSB-241's pilots "were able to home
  in by the light of the oil fires and AA searchlights turned on as beacons"
  [attested: Heinl 1948, p. 39].
- The torpedo shop "at the submarine basin" stood north-east of Sand Island by
  the turning basin [inferred from Bases 1947, p. 155, on the basin's place];
  not on Map 1.

## 2. Kure Atoll and Pearl and Hermes Atoll

### 2.1 Kure Atoll

- "a 6 mi wide nearly circular barrier reef surrounding a shallow lagoon", 48
  nmi WNW of Midway; Green Island "in the southeast quadrant of the ring, with
  an area of 235 acres", "roughly triangular", 1.5 mi long, highest point 25 ft;
  Sand Island "about one acre ... to the west of Green Island" [modern:
  en.wikipedia "Kure Atoll"].
- Today (OSM): reef outer ring `[-178.3741, 28.3848]` to `[-178.2833, 28.4554]`
  (the coral reef as `relation/9422007`, the sandy lagoon floor as
  `relation/9422006`); Green Island `[-178.3059..-178.2881, 28.3863..28.4016]`,
  0.90 km²; its Sand Island `[-178.3340..-178.3267, 28.3913..28.3922]` [modern:
  OSM, `atolls.mjs`]. GLO-30 gives Green Island 0.83 km², highest 6.0 m at
  `[-178.2951, 28.3935]` [modern: GLO-30].
- **In 1942 there was nothing built on Kure** [inferred: the LORAN station and
  its 4,000 ft strip date from 1960–61 [modern: en.wikipedia "Kure Atoll"]]:
  draw Green Island bare, without the strip. "during World War II Kure was
  routinely visited by U.S. Navy patrols from nearby Midway to ensure that the
  Japanese were not using it to refuel submarines or flying boats"; on 4 June a
  Hiryū B5N (Lt. Kikuchi Rokurō) "crash-landed near Kure", its crew getting
  ashore [modern: en.wikipedia "Kure Atoll"] — for the air-operations note to
  check.

### 2.2 Pearl and Hermes Atoll

- 140 km ESE of Midway; "several small islands which are periodically washed
  over"; islets in 2012: Southeast Island 18.4 ha, Seal-Kittery 13.7 ha, North
  Island 8.4 ha, Grass 3.2 ha, Little North 3.2 ha [modern: en.wikipedia "Pearl
  and Hermes Atoll"]. These sand islets shift; their 1942 shapes are not known
  [inferred].
- Today (OSM): reef outer ring `[-175.9949, 27.7552]` to `[-175.7243, 27.9627]`
  (`relation/20678066`, 386 km² inside the outer ring); Southeast Island
  `[-175.8217..-175.8143, 27.7873..27.7911]`, North Island
  `[-175.7402..-175.7363, 27.9222..27.9272]`, Seal Kittery
  `[-175.9476..-175.9389, 27.7598..27.7661]` [modern: OSM].
- Nothing built in 1942: the pearl-oyster harvest of 1927–30 and the Bureau of
  Fisheries survey of 1930 are the last works recorded before the war [modern:
  en.wikipedia "Pearl and Hermes Atoll"]. Whether it served as a seaplane fuel
  point in 1942 I have not found; none of the sources here says so.
- **It lies at the frame's south edge**: with the frame centred on 30.0° N
  (south edge 27.96° N), only the atoll's northern tip (North Island at 27.92° N
  is already outside) is in view; Nero Seamount (27.97° N) sits on the edge too.
  Moving the centre to about 29.85° N, or making the frame 480 km tall, takes
  Pearl and Hermes in [inferred].

## 3. The sea floor

### 3.1 Data, licence, attribution

- **ETOPO 2022 15 arc-second Global Relief Model** (surface elevation version),
  NOAA National Centers for Environmental Information, cut by OPeNDAP from four
  15° tiles (`ETOPO_2022_v1_15s_N30E165/N30W180/N45E165/N45W180_surface.nc` on
  the NCEI THREDDS server, no login). Grid: 2280 × 1488 cells over 26.9–33.1° N
  and −182.5 to −173.0 (177.5° E to 173° W), 15″ (about 400 × 460 m), heights in
  metres on EGM2008 [attested: the tile's attributes, `etopo2022-N30W180.das`].
- **Licence**: "These data were produced by NOAA and are not subject to
  copyright protection in the United States. NOAA waives any potential copyright
  and related rights in these data worldwide through the Creative Commons Zero
  1.0 Universal Public Domain Dedication (CC0-1.0)" [attested: NCEI ISO record,
  `etopo2022-collection-iso.xml`]. The record adds "Not to be used for
  navigation."
- **Citation** asked for: "NOAA National Centers for Environmental Information.
  2022: ETOPO 2022 15 Arc-Second Global Relief Model. NOAA National Centers for
  Environmental Information. https://doi.org/10.25921/fd45-gt74". **Attribution
  string for the site**: "Depths: ETOPO 2022 15″ Global Relief Model, NOAA
  National Centers for Environmental Information (CC0), doi:10.25921/fd45-gt74"
  [inferred: CC0 needs none; the citation is NCEI's request].
- Why ETOPO: GEBCO 2024 has no open box-subset service (its download app is
  interactive) and the NOAA CoastWatch ERDDAP did not answer. Checked against
  the 60 m NWHI multibeam synthesis round Midway (59,648 points), ETOPO is
  within a median 1–16 m in every depth band (0–20 m: 3 m; 200–1000 m: 16 m;
  2000 m and deeper: 10 m) [modern: HURL/PacIOOS `hurl_bathy_60m_nwhi`, licence
  "may be used and redistributed for free"]: ETOPO already holds the multibeam
  here [inferred].
- **Artefact**: the grid's highest value, +54 m at `[-176.477, 26.998]`, is on
  Salmon Bank (summit 54 m *below* the sea [modern: en.wikipedia "List of
  volcanoes in the Hawaiian–Emperor seamount chain"]), in the south margin
  outside the frame. Clamp the sea to ≤ 0 m away from the atolls.

### 3.2 What the sea floor is like in the frame

Inside the frame (−180.81 to −174.59, 27.96–32.04° N) [modern: ETOPO 2022,
`bathy.mjs`]:

- **Abyssal floor**: median depth 5,255 m; 75 % of the frame is deeper than
  5,000 m, 93 % shallower than 5,500 m; the deepest cell is 6,516 m at
  `[-179.623, 31.260]`. North of 29.5° N it is a plain of low abyssal hills at
  4,900–5,500 m.
- **The Hawaiian Ridge** runs WNW along the frame's south edge: Pearl and
  Hermes → Midway → Kure, on a common pedestal at 4,000–4,500 m. Only 8 % of
  the frame is shallower than 4,000 m, 1.5 % shallower than 2,000 m, 0.3 %
  shallower than 200 m.
- **The moat**: a trough of 5,400–5,560 m parallel to the ridge on its north
  side at 29.0–29.75° N (profile through Midway's longitude: 5,015 m at
  28.75°, 5,499 at 29.0°, 5,558 at 29.25°, 5,521 at 29.5°, 5,416 at 29.75°)
  [inferred from the profile: the flexural moat of the Hawaiian Ridge].
- **The atolls' flanks are steep**: from Midway's reef, the 200 m line lies
  5–20 km out, 1,000 m 8–22 km, 2,000 m 12–27 km, 4,000 m 30–41 km (eight
  bearings; nearest to the south, farthest to the north-west). Kure: 200 m at
  7–16 km, 4,000 m at 34–94 km (the ridge continues WNW). Pearl and Hermes:
  200 m at 9–22 km.
- **Seamounts** (summits from the grid; names, summit depths and positions from
  [modern: en.wikipedia "List of volcanoes in the Hawaiian–Emperor seamount
  chain"]):

| Name | Summit in ETOPO | Depth there | List gives | In frame? |
|---|---|---|---|---|
| Ladd Seamount (guyot) | `[-176.669, 28.502]` | 70 m | 64 m, 28° 31′ 45″ N 176° 40′ W | yes, 75 km ENE of Midway |
| Nero Seamount (guyot) | `[-177.965, 27.965]` | 71 m | 67 m, 27° 57′ 55″ N 177° 57′ 50″ W | on the south edge, 65 km WSW of Midway |
| Unnamed guyot | `[-176.894, 28.090]` | 1,634 m | 1,640 m, 28° 05′ N 176° 54′ W | yes, between Midway and Pearl and Hermes |
| East Windward | `[-178.585, 28.898]` | 162 m | 124 m | yes, NW of Kure |
| Academician Berg | `[-178.869, 28.856]` | 174 m | 182 m | yes |
| West Windward | `[-179.131, 28.831]` | 272 m | 254 m | yes |
| Helsley (Zapadnaya) | `[-179.560, 28.906]` | 172 m | 159 m | yes |
| East Townsend Cromwell | `[-180.681, 29.681]` | 651 m | 506 m | yes, at the west edge (179° 19′ E) |
| Townsend Cromwell | `[-180.935, 29.806]` | 265 m | 209 m | just outside the west edge (179° 04′ E) |
| Hancock | `[-181.294, 30.269]` | 277 m | 298 m | in the margin (178° 42′ E) |
| Salmon Bank | `[-176.477, 26.998]` | (artefact +54) | 54 m | south margin |

  Unnamed summits in the frame shallower than 2,000 m: 852 m at
  `[-179.677, 31.177]`, 1,003 m at `[-174.565, 30.731]` (east edge), 1,351 m
  at `[-175.227, 27.885]`, 1,365 m at `[-178.460, 27.602]` (outside, south),
  1,591 m at `[-178.998, 29.706]`, 1,593 m at `[-178.106, 29.098]`, 1,751 m
  at `[-177.856, 28.906]`. The Hawaiian–Emperor bend (near Kimmei Seamount,
  about 50 Ma) is far to the north-west, outside the frame [modern:
  en.wikipedia "Hawaiian–Emperor seamount chain"].

### 3.3 Which contours read well

Counted on the grid averaged to 1′ over the frame (rings / km of line)
[modern: ETOPO 2022, d3-contour]:

| Depth | Rings | Line | Reads as |
|---|---|---|---|
| 200 m | 3 (+ small) | 130–270 km | The atoll banks and Ladd and Nero: the "shoal water" round each atoll |
| 1,000 m | 11 | 330–510 km | The atolls' shoulders and the shallow seamounts |
| 2,000 m | 12 | 730–960 km | The ridge broken into its volcanoes |
| 3,000 m | 18 | 1,340–1,580 km | |
| 4,000 m | 15 | 2,000–2,400 km | The ridge's common pedestal: one long shape along the south edge |
| 5,000 m | 52–96 | 3,800–5,000 km | Abyssal hills: busy, many small rings |
| 5,500 m | 33–95 | 4,000–5,300 km | The moat and deeps: busy |

Draw **200, 1,000, 2,000 and 4,000 m** (and 3,000 m if a fifth is wanted); leave
out 5,000 and 5,500 m, which wiggle over the whole plain, or draw them only
from a grid smoothed over 10–20 km [inferred]. A depth tint from 0 to 5,500 m
with most of its range spent below 4,000 m would show the moat and the hills.

## 4. OpenStreetMap

Overpass answered from the mail.ru mirror (`maps.mail.ru/osm/tools/overpass`);
overpass-api.de did not answer while this was written. Licence ODbL 1.0,
"© OpenStreetMap contributors".

- `osm-midway-atolls-coastline.json` (69 elements; most of its 4.8 MB is the
  whole-chain "archipelago" relations, which `atolls.mjs` skips):
  - Midway: Sand Island (relation, NOAA shoreline, 4.50 km²), Eastern Island
    (way, Bing, 1.34 km²), Spit Island (5.5 ha), beaches (North Beach, Turtle
    Beach), the dredged channel and turning basin (water=canal), a shoal off the
    harbour, a small reef bank by Seward Roads, and the reef as one multipolygon
    whose outer ring is the atoll's edge and whose inner rings are the islands —
    **the lagoon is not mapped apart from the reef**, so the reef crest has no
    inner edge in OSM. Draw the outer ring as the line of breakers and the
    lagoon as a pale fill inside it [inferred].
  - Kure: the coral reef and the sandy lagoon as separate multipolygons, Green
    Island (NOAA shoreline), its Sand Island, a shoal.
  - Pearl and Hermes: the reef multipolygon with its islets as inner rings, the
    islets (NOAA shoreline: North, Little North, Southeast, Seal Kittery, Grass
    = "Green Island" in OSM, Bird), sand and wetland areas.
- `osm-midway-features.json` (220 elements): today's Sand Island runway 06/24
  (2,377 m, asphalt), taxiways, aprons, hangars (NAF hangar of 1975), about 70
  buildings, piers (cargo, fuel, finger and tug piers of the inner harbour),
  breakwaters, memorials and bunkers. **From 1942 or before**: the seaplane
  hangar ruin, the bomb-proof power plant `[-177.3730, 28.2097]` (Bases 1947
  calls Sand Island's power plant bombproof), the cable station's "Cable House",
  the battery memorials "Battery A", "Charlie", "Dog", ammunition bunkers
  (`[-177.3832, 28.2124]`, `[-177.3858, 28.2082]`, `[-177.3864, 28.2061]`),
  and on Eastern Island "Gun Emplacement Midway" `[-177.3277, 28.2067]`,
  "Naval gun Midway" `[-177.3349, 28.2102]`, pillboxes and the memorials to
  MAG-22 and the 6th Defense Battalion. Everything else (runway, harbour, piers,
  barracks, "Midway House") is later and must not be drawn [inferred from Bases
  1947, pp. 156–157 and the start dates in OSM].

## 5. What has changed since 1942, and how to draw it as it was

- **Sand Island**: draw the 1942 outline from `downloads/map1942.json`
  (`outlines["1"]`, 177 points, 3.64 km²) [attested: Heinl 1948, Map 1; placed:
  inferred, ±50–100 m]. Its west shore agrees with today's; its north shore lies
  up to about 60 m outside today's coast, where either the map or erosion is to
  blame (Bases 1947, p.
  157: "portions of the shoreline were washed away, necessitating the
  installation of 1,200 feet of sheet-piling bulkhead on Sand Island") — today's
  coast is an acceptable alternative there [inferred]. On the south and east it
  lies well inside today's: leave out today's runway strip along the south
  shore, the inner harbour fill, the piers and the long east jetty. The
  breakwater arm off the north-east corner was there (the Army's of 1940
  [attested: Bases 1947, p. 155]). A coarse version (25 m) for a first draft
  [inferred: from `map1942.json`]:
  `[[-177.3933,28.1955],[-177.3915,28.1968],[-177.3883,28.1969],[-177.3826,28.1991],[-177.377,28.2028],[-177.3746,28.2037],[-177.3737,28.2047],[-177.3715,28.2086],[-177.3685,28.2124],[-177.3666,28.2158],[-177.3629,28.2161],[-177.3629,28.2164],[-177.366,28.2167],[-177.3693,28.2183],[-177.3736,28.2188],[-177.3761,28.2183],[-177.3799,28.2179],[-177.383,28.2167],[-177.3849,28.2163],[-177.3872,28.2165],[-177.3874,28.2158],[-177.3863,28.213],[-177.3881,28.2067],[-177.3888,28.2056],[-177.3909,28.2043],[-177.3922,28.202],[-177.3937,28.2008],[-177.3944,28.1997],[-177.3946,28.1972],[-177.394,28.1957],[-177.3933,28.1955]]`
  (the notches on the north shore at −177.375 in the full ring are map symbols,
  dropped here).
- **Eastern Island**: its outline has changed little (Map 1 1.33 km² after the
  refit, today 1.34 km², 87 % overlap); the seawalls of the war years have been
  taken down and it erodes [modern: en.wikipedia "Henderson Field (East
  Midway)"]. **Draw today's OSM outline** (`atolls.json`, Midway,
  `way/42062497`) and lay the 1942 runways and marks on it [inferred].
- **Spit Island and the islets by Brooks Channel**: Map 1's two islets do not
  match today's Spit Island (centres 244 m apart, 9 % overlap). Draw the two
  1942 islets (`outlines["3"]`, `["4"]`), small, and mark them estimates; or
  leave them out at the frame's scale [inferred].
- **Brooks Channel**: 300 ft wide in 1942, 400 ft since 1943; the anchorage
  areas dredged in 1943–44 ("Three areas were dredged, and 5,000,000 cubic yards
  of material removed" [attested: Bases 1947, p. 157]) are later.
- **Buildings**: the 1903 cable station, the seaplane hangar (as a ruin) and
  the bomb-proof power plant are of 1942 or earlier; nearly all else on Sand
  Island is later (submarine base from September 1942, the Sand Island airfield
  from July 1942, the 1950s–60s housing) [attested: Bases 1947, pp. 156–157].
  On Eastern Island nothing stands today except ruins [modern: en.wikipedia
  "Henderson Field (East Midway)"].
- **Kure**: draw Green Island without the 1960 LORAN strip and buildings.
- **Pearl and Hermes**: the sand islets move from decade to decade; today's
  are the best available [inferred].
- **The reef and the deep sea**: unchanged at the frame's scale [inferred].

## 6. Elevation: GLO-30 and the islands' heights

- **GLO-30 tiles exist for all three atolls** (HEAD 200 on 2026-12-14):
  `Copernicus_DSM_COG_10_N28_00_W178_00_DEM` (Midway, 129 kB),
  `..._N28_00_W179_00_DEM` (Kure, 99 kB), `..._N27_00_W176_00_DEM` (Pearl and
  Hermes, 95 kB). Every other 1° tile over the frame (27–32° N, 179° E to
  174° W) answers 404: open sea, which `tools/terrain.mjs` records as `.sea`.
  `terrain.mjs` names tiles from the wrapped longitude, so −181 asks for
  `E179` [modern: `tools/terrain.mjs`, `wrap`].
- What GLO-30 holds [modern: GLO-30, read with geotiff]:
  - Midway: Sand Island 4.49 km² above 0.5 m, highest cell 30.1 m at
    `[-177.3854, 28.2088]` (a surface model: trees, buildings or a tank, not
    ground); Eastern Island 1.32 km², highest 5.8 m; Spit Island 0.05 km², 3.9 m.
  - Kure: Green Island 0.83 km², highest 6.0 m.
  - Pearl and Hermes: seven specks, the largest 0.11 km² (Southeast Island,
    2.3 m); North Island 4.3 m.
- The period figures: Sand Island 39 ft (12 m) [attested: Heinl 1948, p. 3] or
  42 ft [attested: Bases 1947, p. 155], with a 20 ft fringing dune; Eastern
  Island 12 ft (3.7 m) [attested: Heinl 1948, p. 3]; Green Island 25 ft
  [modern: en.wikipedia "Kure Atoll"]; Southeast Island about 3 ft [modern:
  en.wikipedia "Pearl and Hermes Atoll"].
- At a 600 × 450 km frame the islands are a few pixels across: relief on land
  does not matter; the depths do. For the relief grid, `bathy.bin` already
  holds the islands at ETOPO's 15″ (Sand Island +14 m at its highest cell);
  GLO-30 matters only for close-ups of the atoll [inferred].

## 7. Open questions

- **The runway lengths** on Map 1 (4,508 / 4,324 / 3,164 ft) against Bases's
  5,300 / 4,500 / 3,250 ft: the longest runway's west end should be checked on
  an aerial photograph of 1941–42 (e.g. NHHC 80-G-451086, "Aerial view of
  Midway Atoll on 24 November 1941" [modern: en.wikipedia "Midway Atoll",
  image caption]) or today's imagery of the remains. Not done here.
- **The radar**: Map 1 has one radar on Sand Island; whether a second set
  (SCR-268 or a 3d Def Bn set) stood on Eastern Island, and whether OSM's
  "Radar Hill" was the 1942 site, is not settled.
- **Henderson Field's naming date** (section 1.3).
- **The hospital**: Bases 1947 says it was "completely destroyed" and that it
  used three of the four cable company buildings, yet the 1903 cable buildings
  stand today [modern: en.wikipedia "Midway Atoll", image caption]. Either the
  hospital was elsewhere by June 1942 or another building is meant.
- **Not consulted**: the NPS National Historic Landmark nomination (NRHP
  87001302) with its maps, NARA and NHHC aerial photographs of 1941–42, USFWS
  historic maps, HABS/HAER records. Any of these would tighten section 1.5.
- **Kure and Pearl and Hermes as fuel points**: no source here says either was
  used by anyone in June 1942.
