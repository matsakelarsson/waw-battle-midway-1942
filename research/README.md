# Research for the Battle of Midway (1942)

`downloads/` is git-ignored. Rebuild it with:

```sh
sh tools/research/fetch.sh            # fetch what is missing
REFETCH=1 sh tools/research/fetch.sh  # fetch everything again
```

`tools/research/fetch.sh` runs each block in `fetch.d/*.sh` in turn
(`chronology.sh`, `airops.sh`, `positions.sh`, `forces.sh`, `topography.sh`):
the reports on HyperWar (CinCPac, Spruance, Fletcher, the carriers, Hammann,
the Combat Narrative, Nagumo's report and tables, Heinl), Bates and Morison as
Internet Archive text, Tully's records on combinedfleet.com, Isom, the
Wikipedia articles, the ETOPO 2022 tiles by OPeNDAP, the GLO-30 tiles,
Heinl's map of June 1942, and the OpenStreetMap answers to
`queries/*.overpassql`. The header of each block lists what it fetches.

## Notes

| File | What it holds |
|---|---|
| `notes/chronology.md` | The sources and how they are cited; 3–7 June step by step (B1–B94), each with the source's own clock and the time on the map's; the disputes (D1–D7: the decks at 10:20, the Hornet's course, hits on the Akagi and the Kaga, the Tone's report, timings) and what is drawn; open doubts (O1–O10). Every claim marked attested, modern or inferred. |
| `notes/time-of-day.md` | The clock each source keeps and its offset from Midway's (Tokyo −21 h, zone +10 −2 h); sun and twilight at Midway, the Kidō Butai and Task Force 16; the moon. |
| `notes/forces.md` | Totals and losses; every ship (type, size, speed, captain, what she did, fate); the air groups and every strike, Japanese and American, with numbers and losses; aircraft performance; formations and heights; disputes. |
| `notes/airops.md` | Each flight: aircraft, launch, course, sighting, attack, return, losses and whether it lies in the frame; the Hornet route (section D); speeds by type (G); what could not be verified (H). |
| `notes/positions.md` | The frame and origin; the forces' tracks from Bates's plates and the reports, fix by fix; the formation at 10:22; the sinking places, the Yorktown's wreck against Bates's position; Point Luck. |
| `notes/people.md` | Each person to follow, Japanese and American: role, ship or squadron, a timed list of what happened to them, fate. None has a World at War commander page. |
| `notes/topography.md` | Midway in June 1942 (Heinl's Map 1 fitted to today's ground: outlines, batteries, posts, tanks, buildings, runways; what the raid hit), Kure and Pearl and Hermes, the sea floor and its seamounts, what has changed since. |
| `notes/weather.md` | Wind, cloud, visibility and sea on 4–6 June, the fires and smoke, and the `weather` block drawn from them. |

## Scripts

| File | What it does |
|---|---|
| `anchors.mjs` | The positions model: the frame, lon/lat to metres, Bates's plate readings and the reports' fixes as anchors for each force (`ANCHORS`), the formation at 10:22, `track(body)` and `at(body, t)`. `node research/anchors.mjs` prints the table, its checks and when each track crosses the frame. |
| `lib.mjs` | Helpers for `units.mjs`: ships sailed with the site's own ship kinematics (`ship`, `go`, `shipAt`), formations kept on a guide (`guide`, `station`), flights from leg to leg with targets that move (`flight`, `orbit`, `here`), the speed check by aircraft type (`checkFlights`: no leg faster than the type can fly, and no leg of 15 minutes or more much over its cruising speed), and the hand-off to `tools/research/tracks.mjs`. |
| `units.mjs` | The ships, flights and people, built from the anchors and the notes; every point's note names the notes it comes from, and those that are estimates say so. Prints JSON for `assemble.mjs`; `node research/units.mjs > /dev/null` prints the counts and any speed finding. |
| `bathy.mjs` | Joins the four ETOPO 2022 15″ tiles into one grid (`downloads/bathy/`), longitudes continuous across 180°. |
| `map1942_mask.py`, `map1942.mjs` | The land of Midway from Heinl's Map 1 (June 1942), fitted to today's ground through features that stand today; the outlines, marks and runways in `downloads/map1942.json`. Run the Python with `-I`. |
| `atolls.mjs` | The reefs, islands and beaches of the three atolls from OpenStreetMap (`downloads/atolls.json`). |
| `geometry.mjs` | The open sea (one water ring far past the frame, the islands as holes), the reefs and lagoons as shoals, the islands as ground areas, the runways, batteries, posts, tanks and buildings of 1942, the lines of 200, 1,000, 2,000 and 4,000 m from ETOPO, and the names; `assemble.mjs` runs it into `downloads/geometry.json`. |
| `battle.in.yaml` | `battle.yaml` is made, not written by hand: `battle.in.yaml` holds everything but the generated parts, and `node tools/research/assemble.mjs` fills them in. Each moment's `t:` names the notes it is written from. |
| `check-allow.txt` | The findings of `npm run tracks` this battle means: only the Hammann lying alongside the Yorktown on 6 June. |

After a change: `node tools/research/assemble.mjs && npm run build && npm run tracks`.
