# Forces: the battle of Midway, 3–7 June 1942

Notes for `battle.yaml`: ships, classes, sizes, speeds, captains, groups, what happened to each and
when, air units and every strike, aircraft speeds and heights, losses. Each claim is marked:

- **[attested: source, place]**: written in 1942 by a participant or his staff: the CinCPac report
  of 28 June 1942 (Nimitz), the action reports of *Yorktown*, *Enterprise*, *Hornet*, *Hammann*,
  Spruance's TF16 report, the cruiser and DesRon 6 reports (all as HyperWar transcribes them), and
  the Japanese First Air Fleet (Nagumo) detailed battle report as ONI translated it (ONI Review,
  1947; HyperWar "The Japanese Story of the Battle of Midway").
- **[modern: who, work, place]**: a later study: ONI *Combat Narrative* "The Battle of Midway"
  (1943, "CN"); Heinl, *Marines at Midway* (1948); Craven & Cate, *AAF in WWII* I ch. 12 (1948);
  Morison, *History of US Naval Operations* IV (1949); the combinedfleet.com Tabular Records of
  Movement ("TROM": Tully for the carriers, Nevitt for the destroyers, Hackett & Kingsepp for the
  cruisers and I-168); Wikipedia ("Battle of Midway", "Battle of Midway order of battle", ship,
  aircraft and person articles). Parshall & Tully, *Shattered Sword* (2005, "P&T") and Lundstrom,
  *The First Team* (1984) are **not online**: every figure from them here is taken from the page
  cited for it in the Wikipedia article, and is marked "via Wikipedia".
- **[inferred]**: my own reckoning from the figures beside it.

**Files.** In `research/downloads/forces/` (fetched by `research/fetch.d/forces.sh`):

- `hw-USN_rep_Midway_Midway-CinCPac.html` (CinCPac report), `hw-USN_rep_Midway_Midway-Carriers.html`
  (Spruance, TF16), `-Cruisers.html`, `-DesRon6.html`, `-Interrogations.html` (Hiryū survivors);
  `hw-USN_ships_logs_CV_cv5-`, `cv6-`, `cv8-Midway.html` (*Yorktown*, *Enterprise*, *Hornet* reports),
  `hw-USN_ships_logs_DD_dd412-Midway.html` (*Hammann*).
- `hw-Japan_IJN_rep_Midway_Nagumo_index.html`: the Nagumo report. Its organisation tables, its
  supplementary tables 3–4 (enemy attacks, aircraft destroyed) and the aircraft-loss table were
  images in the original and are blank in the transcription.
- `hw-USN_USN-CN-Midway_*.html` (CN, 14 chapters), `hw-USMC_Midway_*.html` (Heinl),
  `hw-USMC_I_USMC-I-V-1.html` (USMC official history I), `hw-AAF_I_AAF-I-12.html` (Craven & Cate),
  `hw-AAF_USSBS_PTO-Campaigns_USSBS-PTO-5.html` (USSBS).
- `morison-4.txt`: Morison IV, OCR from archive.org (task organisation pp. 88–93; the battle chs.
  VI–VIII).
- `cf-*.htm`: TROMs of *Akagi*, *Kaga*, *Sōryū*, *Hiryū*, *Haruna*, *Kirishima*, *Tone*, *Chikuma*,
  *Nagara*, the eleven DesRon 10 destroyers with the carriers and *Akigumo*, *Mikuma*, *Mogami*,
  *Kumano*, *Suzuya*, *Asashio*, *I-168*; Tully's essays `atully01/04/07.htm` and `MidwayFind.htm`.
  The *Arashio* TROM was not found under the names tried.
- `wpen-*.json`, `wpen-Battle_of_Midway.wikitext`, `wpen-Midway_order_of_battle.wikitext`: Wikipedia
  wikitext (ships, submarines, aircraft, people); `wpja-aircraft.json`: Japanese Wikipedia articles
  on the A6M, D3A, B5N, D4Y, E13A, E8N (their tables give the 1942 models, which the English
  articles do not); `wpen-aircraft-variants.json` (B-17 variants).

**Clocks.** Everything below is **Midway local time, zone +12 (UTC−12), date of 4 June for the
carrier battle**, unless a line says otherwise. The sources use three clocks:

- CinCPac: "All times in this rept are Zone plus 12" and the TF16 and TF17 reports "are Zone plus
  10" **[attested: CinCPac report, para. 13]**. So **subtract 2 h** from every time in the
  *Enterprise*, *Hornet*, *Yorktown* and Spruance reports. Check: *Enterprise* "0906 Commenced
  launching attack group" = 0706 local; Best's article gives 7:06 a.m. **[modern: Wikipedia
  "Richard Halsey Best"]**. Wikipedia's "Yorktown sank 07:01" is the zone +10 time; local 0501.
- Japanese reports are in Tokyo time (zone −9) and dated a day later: **local = JST + 3 h, date −1**
  (i.e. JST − 21 h). Check: the Nagumo report has Tomonaga's strike "at 0130 on the 5th"; Morison
  and the *Sōryū* TROM have 0430 on the 4th. Its torpedo hits on *Yorktown* "between 1144 and 1146"
  are 1444–1446 local, as CinCPac (1445) has it.
- Tully's carrier TROMs convert to local time ("For convenience ... local times ... are used
  herein"; *Sōryū* TROM). The destroyer and cruiser TROMs mix clocks: *Isokaze* "1612" for the
  scuttling of *Sōryū* is JST (= 1912 local, as the *Sōryū* TROM gives it); *Makigumo* "0210 6 June"
  = 0510 local 5 June. The CruDiv 7 TROMs' night times (cancellation "2120", collision "2138") fit
  neither clock against Morison and are not used.

## 1. Totals and losses

| | United States | Japan (Kidō Butai, Kurita's CruDiv 7, I-168) |
|---|---|---|
| Carriers | 3: *Yorktown*, *Enterprise*, *Hornet* | 4: *Akagi*, *Kaga*, *Sōryū*, *Hiryū* |
| Battleships | 0 | 2: *Haruna*, *Kirishima* |
| Heavy cruisers | 7 (TF16: 5 + *Atlanta* AA cruiser; TF17: 2) | 6: *Tone*, *Chikuma*; *Kumano*, *Suzuya*, *Mikuma*, *Mogami* |
| Light cruisers | 1 (*Atlanta*) | 1: *Nagara* |
| Destroyers | 15 in TF16/17 (+ *Gwin* from 5 June; *Dewey*, *Monssen* with the oilers) | 12 with the carriers on 4 June (11 + *Akigumo* rejoining), 2 with CruDiv 7 |
| Submarines | 12 of TG 7.1 on the arcs W and NW of Midway; *Nautilus* reached the carriers | 1 near Midway (*I-168*) |
| Others | minesweeper *Vireo*; 8–11 PT boats; oilers *Cimarron*, *Platte* | — |
| Carrier aircraft | 233 [modern: Wikipedia infobox] (Morison's squadron list: 79 F4F, 112 SBD, 42 TBD = 233 [inferred]) | 248 incl. 21 6th Air Group Zeros carried for Midway [modern: P&T pp. 90–91 via Wikipedia] |
| Land-based aircraft (Midway) | 127 [modern: Wikipedia infobox]; on 3 June 30–32 PBY, 4 B-26, 17 B-17 (19 counting Blakey's 6 arriving 4 June evening), 6 TBF, 28 fighters, 27 scout bombers of MAG-22 | — |
| Ships lost | *Yorktown* (sank 0501 7 June), *Hammann* (1339 6 June) | 4 carriers; *Mikuma* (6 June); *Mogami* badly damaged |
| Aircraft lost | ~150 [attested: CinCPac para. 74 "about 150 planes"]; Navy release 113 Navy planes (61 combat, 41 operational, 11 went down with *Yorktown*) [modern: Morison IV p. 90 note]; Wikipedia "~150" | 248 carrier aircraft [modern: P&T p. 524 via Wikipedia] + floatplanes *Chikuma* 3, *Tone* 2 [modern: Sawaichi via P&T via Wikipedia] |
| Men killed | 307: "92 officers and 215 enlisted men" [attested: CinCPac]; Wikipedia ~307 (incl. ~3 died later); *Hammann* 80 (Wikipedia) / 81 (Morison: 9 of 13 officers, 72 of 228 men) | 3,057 [modern: P&T p. 476 via Wikipedia]; ONI-era figure: carriers alone 221 + ~800 + 416 + 718 = ~2,155 [attested: Nagumo report part V, as below] |
| Prisoners | 3 US airmen taken and killed (O'Flaherty, Gaido by *Makigumo*; Osmus by *Arashi*) | 37 (35 *Hiryū* engineers + 2 *Mikuma*) [modern: Wikipedia] |

**Japanese dead by ship** [modern: P&T via Wikipedia, p. 476 for the carriers, pp. 378, 380 for the
cruisers]: *Akagi* 267, *Kaga* 811, *Hiryū* 392, *Sōryū* 711, *Mikuma* 700, *Mogami* 92, *Arashio*
35, *Asashio* 21, *Tanikaze* 11, *Arashi* 1, *Kazagumo* 1, *Akebono Maru* (oiler, PBY torpedo night
3–4 June) 10. Nagumo's own report (part V, "Personnel (killed in action)"): *Akagi* 221 (8 officers,
213 men), *Kaga* about 800 (the transcription prints "1800": footnote mark 1 run into the figure, the footnote reading "About"), *Hiryū* 416 (29 + 387),
*Sōryū* 718 (35 + 683) **[attested: Nagumo report pp. 66–67]**. TROMs: *Akagi* 263, *Kaga* 814,
*Sōryū* 713 (242 of them engineers), *Hiryū* 418 listed (≈383 without the men later found to be
prisoners) **[modern: Tully, TROMs]**. Aircrew killed: 110, about 25 % of those embarked **[modern:
P&T p. 432 via Wikipedia]**.

**Ranges to use**: Japanese dead 2,500–3,057 (3,057 is the modern figure; prefer it); US dead
307–~362 (the higher figures add *Yorktown* men who died later and air losses counted twice;
prefer 307); US aircraft 145–150; Japanese aircraft 248 carrier + 5 floatplanes.

## 2. Japanese ships

Speeds: top / cruising, knots. Sizes: length overall × beam, metres **[modern: Wikipedia ship and
class articles]**. Hits and times local.

### 2.1 Kidō Butai (First Mobile Force, VAdm Nagumo Chūichi; chief of staff RAdm Kusaka Ryūnosuke)

Organisation **[modern: Morison IV pp. 88–89; Wikipedia OOB]**: CarDiv 1 *Akagi* (flag), *Kaga*;
CarDiv 2 RAdm Yamaguchi Tamon, *Hiryū* (flag), *Sōryū*; Support Group RAdm Abe Hiroaki: CruDiv 8
*Tone* (flag), *Chikuma*, BatDiv 3 2nd section *Haruna*, *Kirishima*; Screen RAdm Kimura Susumu
(DesRon 10) in *Nagara*. Supply Unit: oilers *Kyokuto*, *Shinkoku*, *Toho*, *Nippon Maru*, *Kokuyo
Maru*, with *Akigumo* from before dawn 3 June ("Before dawn 3 June Akigumo was detached to escort
of Supply Unit") **[modern: Morison IV p. 89 note 33]**.

| Ship | Type / class | L × B (m) | Top / cruise (kn) | Captain | Group | What happened (local) | Fate |
|---|---|---|---|---|---|---|---|
| *Akagi* | carrier, converted battlecruiser | 260.67 × 31.32 | 31.5 / 16 | Capt Aoki Taijirō | CarDiv 1, Nagumo's flag | 0430 launched 18 D3A + 9 A6M for Midway. 0710 attacked by TBF/B-26 (Muri's B-26 strafed her, 2 killed; Mayes's B-26 nearly hit the bridge [modern: P&T pp. 151–152 via Wikipedia]). 0754 SBDs, 0814 B-17s, no hits. 1026 three SBDs of VB-6 (Best, Kroeger, Weber): one 1,000-lb hit amidships by the after elevator (Best) and a near miss under the port quarter that jammed the rudder [modern: P&T pp. 253–259 via Wikipedia; Wikipedia "Richard Halsey Best"; Tully, TROM]. 1036 down to 12 kn; 1042 rudder jammed; 1045 staff into *Nowaki*'s boat; 1127 flag raised on *Nagara*; 1920 abandon decided; ~2100 survivors into *Arashi* (~500) and *Nowaki* (~200); Aoki tied himself at the anchor deck, talked off [modern: Tully, TROM] | Scuttled 5 June by torpedoes of *Arashi*, *Hagikaze*, *Maikaze*, *Nowaki*; order 0450, sank ~0520 at 30°30′N 178°40′W [modern: Tully, TROM]; *Isokaze* TROM "0155" JST = 0455 local |
| *Kaga* | carrier, converted battleship | 247.65 × 32.5 | 28 / 15 | Capt Okada Jisaku (killed) | CarDiv 1 | 0430 18 D3A + 9 A6M for Midway (1 D3A, 2 A6M lost). CAP launches 0700 (6), 0815 (5), 0830 (3), 0920 (6), 1000 (6). 0938–0958 VT-6 attack, all torpedoes missed. 1022 hit by VS-6/VB-6: ≥4 bombs (one 1,000-lb, three 500-lb); island wrecked; Okada, XO Cdr Kawaguchi Masao, navigator and gunnery officer killed (Kleiss hit forward; Gallaher first). 1300 dead in water; 1410 *Nautilus* torpedo hit, a dud; 1640 abandon ordered; *Hagikaze*, *Maikaze* rescued [modern: Tully, TROM; Wikipedia "Norman Kleiss"; P&T pp. 302–303, 337–338 via Wikipedia] | Scuttled 1925 by two torpedoes of *Hagikaze*, at 30°23.3′N 179°17.2′W (Morison: 30°23′18″N 179°17′12″W) |
| *Sōryū* | carrier, *Sōryū* class | 227.5 × 21.3 | 34 / 18 | Capt Yanagimoto Ryūsaku (killed) | CarDiv 2 | 0430 18 B5N + 9 A6M for Midway (Nagumo report; the TROM line "eighteen D3A1" is wrong). Plane guard *Isokaze*. 0755 B-17 bombs (9–10), 0810–0819 bombs, no hits. 0830 D4Y1 launched to shadow the US carriers. 0850–0910 recovered Midway strike (2 B5N ditched). 0930 VT-8 torpedoes passed ahead. 1025–1026 VB-3 (Leslie's group, 13 SBDs on her): two hits, forward elevator and aft of the second; 1029 third (1,000-lb) amidships, steam lines cut; engines stopped. 1040 lost way, list to port; 1045 abandon ordered; Yanagimoto stayed on the signal tower; *Isokaze*, *Hamakaze* stood by; *Chikuma*'s boat helped [modern: Tully, TROM; attested for the strike makeup: Nagumo report p. 42] | Scuttled 1912 by three torpedoes of *Isokaze* (≥2 hits); sank stern first in ~3 min at 30°38′N 179°13′W [modern: Tully, TROM]; Morison has 1913 |
| *Hiryū* | carrier, *Hiryū* class | 227.4 × 22.3 | 34 / 18 | Capt Kaku Tomeo (stayed aboard) | CarDiv 2, Yamaguchi's flag | 0430 17 B5N + 9 A6M for Midway (4 B5N lost, 2 A6M unserviceable) [attested: Nagumo report p. 42]. ~0755–0810 VMSB-241's SBD glide attack, no hits (Heinl named *Akagi*; Morison *Hiryū*); B-17s; SB2U. Escaped the 1020s, 10 nmi north of the others [modern: Wikipedia "Max Leslie"]. ~1050–1100 launched first strike (18 D3A, 6 A6M); 1331 second (10 B5N, 6 A6M). 1703 hit by 4 bombs of Gallaher's 24 SBDs (Kleiss, Best's gunner saw Best's hit); fires; 2123 dead in water; 0158 5 June explosion, abandon ordered; Yamaguchi and Kaku stayed [modern: Tully, TROM; Morison IV] | Scuttled 0510 5 June by one torpedo of *Makigumo*; still afloat 0630 when *Hōshō*'s plane saw men aboard; sank ~0912 at 31°38′N 178°51′W [modern: Tully, TROM]; ~35 engineers left aboard got away in a boat, picked up by *Ballard* after a PBY saw them 18 June [modern: Morison IV p. 138 note] |
| *Haruna* | battleship, *Kongō* class | 222 × 31 | 30.5 / — | Capt (RAdm from 1 May) Takama Tamotsu | BatDiv 3/2 | 0430 launched an E8N2 search. ~0817–0820 Norris's 11 SB2U-3 glide-bombed her, near misses only. ~1025 two VB-3 SBDs (3-B-12, -16) near misses (their report claims a hit). 1649, 1707, 1826 B-17 attacks, no hits [modern: Hackett & Kingsepp, TROM; attested: *Yorktown* report] | Undamaged |
| *Kirishima* | battleship, *Kongō* class | 222.65 × 31.02 | 29.8 / 14–18 | Capt Iwabuchi Sanji | BatDiv 3/2 | ~0820 *Nautilus* fired one torpedo at "a battleship" (*Nagara* TROM names *Kirishima*), missed; SB2U near miss [modern: Heinl ch. 4]; took carrier survivors | Undamaged |
| *Tone* | heavy cruiser, *Tone* class | 201.6 × 19.4 | 35 / 18 | Capt Okada Tametsugu | CruDiv 8, Abe's flag | Search plane No. 4 (E13A) launched 20–30 min late; its report "10 ships ... 240 miles from Midway" was filed at 0728 local (0428 JST) and reached Nagumo ~0800; "what appears to be a carrier" 0820 [attested: Nagumo report p. 41, JST converted]. E8N2 No. 3 lost [modern: TROM] | Undamaged |
| *Chikuma* | heavy cruiser, *Tone* class | 201.6 × 19.4 | 35 / 18 | Capt Komura Keizō | CruDiv 8 | Searches launched 0435–0500; No. 1 flew over TF16/17 in cloud and saw nothing (Nagumo report). No. 5 (PO3c Hara Hisashi) shadowed *Yorktown* from ~1045, shot down 1409 by VF-6 (Warden, Hoyle) (*Enterprise* report "1610" zone +10). 1112 sent her No. 2 boat to *Sōryū*. 1745 B-17 attack, missed [modern: TROM; attested: *Enterprise* report] | Undamaged |
| *Nagara* | light cruiser, *Nagara* class | 162.1 × 14.2 | 36 / 14 | Capt Naoi Toshio | DesRon 10 flag (Kimura) | Nagumo's flag from ~1130 (Akagi TROM 1127) | Undamaged |
| *Nowaki* | destroyer, *Kagerō* class | 118.5 × 10.8 | 35 / 18 | Cdr Koga Magotarō | DesDiv 4 | 1045–1130 took Nagumo and staff by boat from *Akagi* to *Nagara*; ~200 *Akagi* survivors; torpedo at *Akagi* 5 June | Undamaged |
| *Arashi* | destroyer, *Kagerō* | 118.5 × 10.8 | 35 / 18 | Cdr Watanabe Yasumasa (Capt Aruga Kōsaku, DesDiv 4, aboard) | DesDiv 4 flag | ~0825–0918 depth-charged *Nautilus* (28 charges; no damage); racing north to rejoin, sighted by McClusky ~0955, who followed her to the carriers. Took Ens. Wesley Osmus (VT-3) from the sea and killed him. ~500 *Akagi* survivors; torpedo at *Akagi* | 1 dead [modern: Wikipedia "Kōsaku Aruga", "C. Wade McClusky"] |
| *Hagikaze* | destroyer, *Kagerō* | 118.5 × 10.8 | 35 / 18 | Cdr Iwagami Jūichi | DesDiv 4 | Guarded *Kaga*, rescued; scuttled her 1925; torpedo at *Akagi* 5 June | Undamaged |
| *Maikaze* | destroyer, *Kagerō* | 118.5 × 10.8 | 35 / 18 | Cdr Nakasugi Seiji | DesDiv 4 | *Kaga* rescue; torpedo at *Akagi* 5 June | Undamaged |
| *Kazagumo* | destroyer, *Yūgumo* class | 119.15 × 10.8 | 35 / 18 | Cdr Yoshida Masayoshi (Capt Abe Toshio, DesDiv 10) | DesDiv 10 flag | Stood by *Hiryū*, took survivors | 1 dead |
| *Yūgumo* | destroyer, *Yūgumo* | 119.15 × 10.8 | 35 / 18 | Cdr Semba Shigeo | DesDiv 10 | Stood by *Hiryū* (fire pumps) | Undamaged |
| *Makigumo* | destroyer, *Yūgumo* | 119.15 × 10.8 | 35 / 18 | Cdr Fujita Isamu | DesDiv 10 | Took *Hiryū* survivors; scuttling torpedo 0510 5 June. Picked up Ens. Frank O'Flaherty and AMM1c Bruno Gaido (VS-6), killed ~9–15 June [modern: Nevitt, TROM; Wikipedia "Bruno Gaido"] | Undamaged |
| *Akigumo* | destroyer, *Yūgumo* | 119.15 × 10.8 | 35 / 18 | Cdr Sōma Shōhei | DesDiv 10, with Supply Unit | Detached 3 June; rejoined *Hiryū*'s screen after the morning attack (TROM) | Undamaged |
| *Isokaze* | destroyer, *Kagerō* | 118.5 × 10.8 | 35 / 18 | Cdr Toyoshima Shunichi | DesDiv 17 | *Sōryū*'s plane guard; near miss 1029; rescued; scuttled *Sōryū* 1912; then screened *Akagi* | Undamaged |
| *Hamakaze* | destroyer, *Kagerō* | 118.5 × 10.8 | 35 / 18 | Cdr Orita Tsuneo | DesDiv 17 | Stood by *Sōryū*; survivors | Undamaged |
| *Urakaze* | destroyer, *Kagerō* | 118.5 × 10.8 | 35 / 18 | Cdr Shiraishi Nagayoshi | DesDiv 17 | Screen | Undamaged |
| *Tanikaze* | destroyer, *Kagerō* | 118.5 × 10.8 | 35 / 18 | Cdr Katsumi Motoi (Capt Kitamura Masayuki, DesDiv 17) | DesDiv 17 | 5 June sent back to find *Hiryū*; attacked by B-17s and by 58 SBDs of TF16 (~1830–1900 local), one near miss burst in a turret; shot down one SBD — Lt Samuel Adams's per Wikipedia (Morison: Adams was lost 6 June over *Mikuma*) | 11 dead [modern: P&T via Wikipedia; TROM gives 6] |

**With the carriers on the morning of 4 June: 11 destroyers** (DesDiv 4 four, DesDiv 10 three, DesDiv
17 four) **[inferred from Morison's note and the TROMs]**, 12 counting *Akigumo* after she rejoined.
Who did what for whom: *Isokaze* + *Hamakaze* → *Sōryū* (scuttled by *Isokaze*); *Hagikaze* +
*Maikaze* → *Kaga* (scuttled by *Hagikaze*); *Arashi* + *Nowaki* → *Akagi* (scuttled by all four of
DesDiv 4); *Kazagumo* + *Makigumo* (+ *Yūgumo*) → *Hiryū* (scuttled by *Makigumo*); *Nowaki* →
Nagumo's transfer **[modern: TROMs]**. The order of 1130 from Yamaguchi: two destroyers to each
damaged carrier; 1147 cut to one, the rest to follow the attack **[modern: Tully, *Sōryū* TROM]**.

### 2.2 Close Support Group (RAdm Kurita Takeo, CruDiv 7), night 4–5 June and 5–6 June

| Ship | Type / class | L × B (m) | Top / cruise (kn) | Captain | What happened | Fate |
|---|---|---|---|---|---|---|
| *Kumano* | heavy cruiser, *Mogami* class | 201.6 × 20.6 | 35 / 14 | Capt Tanaka Kikumatsu | Kurita's flag. Ordered ~410 nmi off to close and bombard Midway; dash at 35 kn; cancelled by Yamamoto at 0020 5 June (general retirement 0255) [modern: Morison IV] | Undamaged |
| *Suzuya* | heavy cruiser, *Mogami* | 200.6 × 20.2 | 35 / 14 | Capt Kimura Masatomi | As *Kumano*; Capt Sakiyama of *Mikuma* died aboard her 13 June | Undamaged |
| *Mikuma* | heavy cruiser, *Mogami* | 198 × 20.2 | 35 / 14 | Capt Sakiyama Shakao (died of wounds) | Tambor sighted ~0215; on sighting the submarine (Morison 0342) the four turned together and *Mogami* rammed *Mikuma*'s port quarter; *Mikuma* leaking oil. 5 June: PBY ~0630; VMSB-241 ~0805 (Fleming's SB2U fell on or near her after turret); 8 B-17 ~0830, no hits. 6 June: *Hornet* strike ~0950; *Enterprise* ~1150, ≥5 hits, torpedoes exploded, abandon ordered; *Hornet* ~1445 hit *Arashio* crowded with her survivors [modern: Morison IV; Hackett & Kingsepp, TROM; attested: *Hornet*, *Enterprise* reports, times −2 h] | Sank ~1930 6 June (?) at 29°28′N 173°11′E; ~700 dead; *Trout* took 2 survivors 9 June |
| *Mogami* | heavy cruiser, *Mogami* | 198 × 20.2 | 35 / 14 | Capt Soji Akira | Bow crushed in the collision, 12 kn; 5 June near miss killed 2; 6 June No. 5 turret hit (18 killed), later a 1,000-lb hit | Reached Truk; 92 dead (P&T) / 91 (TROM) |
| *Asashio* | destroyer, *Asashio* class | 118.3 × 10.3 | 35 / 15 | Lt Cdr Yoshii Gorō | Escort; 6 June one bomb | 21–22 dead |
| *Arashio* | destroyer, *Asashio* | 118.3 × 10.3 | 35 / 15 | not verified | Took *Mikuma* survivors; hit 6 June ~1445 | 35 dead |

### 2.3 Submarine

| Ship | Type | L × B (m) | Surface / submerged (kn) | Captain | What happened | Fate |
|---|---|---|---|---|---|---|
| *I-168* | submarine, Kaidai VI-A | 98.4 × 8.2 | 23 / 8.2 | Lt Cdr Tanabe Yahachi | 2 June periscope reconnaissance of Sand Island; surfaced 2154 4 June, 4,500 yd east of Eastern Island; shelled Sand Island 0124 5 June (TROM: 6 rounds; Heinl: 0120–0128, 8 rounds). 6 June 0410 sighted *Yorktown* at 12 nmi; 1331 fired two pairs from ~1,900 yd under the screen; one hit *Hammann*, two *Yorktown* (CinCPac 1336); ~40 depth charges; 1640 surfaced, chased by *Gwin*, *Hughes*, *Monaghan*; got away [modern: Hackett & Kingsepp, TROM; attested: CinCPac] | Survived (damaged) |

Not within reach of the map: Yamamoto's Main Body (*Yamato* etc., with *Hōshō*) some 300 nmi
behind Nagumo; Kondō's Invasion Force and Tanaka's transports to the west and south-west (the
transports 570 nmi W of Midway when the B-17s found them 3 June) **[modern: Morison IV; Wikipedia]**.

## 3. United States ships

US captains and groups **[modern: Morison IV pp. 90–93]**. Just before launching on 4 June TF16 split:
*Enterprise* with *Northampton*, *Vincennes*, *Pensacola*, *Balch*, *Benham*, *Aylwin*, *Monaghan*,
*Phelps*; *Hornet* with *Minneapolis*, *New Orleans*, *Atlanta*, *Ellet*, *Worden*, *Conyngham*
**[modern: Morison IV p. 113]**. (*Maury* not in Morison's split list; she was with TF16.)

| Ship | Type / class | L × B (m) | Top / cruise (kn) | Captain | Group | What happened (local) | Fate |
|---|---|---|---|---|---|---|---|
| *Yorktown* (CV-5) | carrier, *Yorktown* class | 251.4 × 25.4 (flight deck 33.4) | 32.5 / 15 | Capt Elliott Buckmaster | TF17, Fletcher's flag | Dawn: 10 SBD of VS-5 searched north 100 nmi, back ~0630. Strike launched 0838–0906: 17 SBD (VB-3), 12 TBD (VT-3), 6 F4F (VF-3). ~1100 VS-5 sent to search; radar 1152 (32 nmi); 3 bomb hits ~1210–1214 (one in the uptakes); stopped ~1220; Fletcher to *Astoria* ~1315; underway 1340–1402, ~20 kn. Radar 1433; two torpedo hits ~1442–1445, port side; list 26°; abandon ~1455–1500. 6 June: 29 officers + 141 men reboarded (*Yorktown* report; CN 130 men); *Vireo* towing; *Hammann* alongside; 1336 two torpedoes from *I-168* [attested: CinCPac; *Yorktown* report, times −2 h; modern: Morison IV] | Sank 0501 7 June at 30°36′N 176°34′W [attested: CinCPac] (*Yorktown* report "0701", "167°-24′ W" = zone +10 and a misprint of 176°) |
| *Astoria* (CA-34) | heavy cruiser, *New Orleans* class | 179.2 × 18.8 | 32.7 / — | Capt Francis W. Scanland | TG 17.2 (RAdm W.W. Smith) | Fletcher's flag from ~1315; Leslie and Holmberg ditched beside her ~1148 [Wikipedia "Max Leslie": photo "13:48", zone +10] | Undamaged |
| *Portland* (CA-33) | heavy cruiser, *Portland* class | 186.0 × 20.1 | 32.7 / — | Capt Laurance T. DuBose | TG 17.2 | Screen | Undamaged |
| *Hammann* (DD-412) | destroyer, *Sims* class | 106.2 × 11.0 | 35 / 12 | Cdr Arnold E. True | TG 17.4 (Capt Gilbert C. Hoover) | 4 June picked up Buckmaster. 6 June alongside *Yorktown* (power, water, pumps); hit amidships ~1336 by *I-168*, sank ~1339; her depth charges exploded among the swimmers [attested: CinCPac; *Yorktown* report; *Hammann* report] | Sunk; 80–81 dead |
| *Hughes* (DD-410) | destroyer, *Sims* | 106.2 × 11.0 | 35 / 12 | Lt Cdr Donald J. Ramsey | TG 17.4 | Stood by *Yorktown* night 4–5 June; chased *I-168* | Undamaged |
| *Morris* (DD-417) | destroyer, *Sims* | 106.2 × 11.0 | 35 / 12 | Cdr Harry B. Jarrett | TG 17.4 | Survivors 4 June | Undamaged |
| *Anderson* (DD-411) | destroyer, *Sims* | 106.2 × 11.0 | 35 / 12 | Lt Cdr John K. B. Ginder | TG 17.4 | Survivors; *Yorktown* screen 6 June | Undamaged |
| *Russell* (DD-414) | destroyer, *Sims* | 106.2 × 11.0 | 35 / 12 | Lt Cdr Glenn R. Hartwig | TG 17.4 | Survivors 4 June | Undamaged |
| *Gwin* (DD-433) | destroyer, *Gleaves* class | 106.1 × 11.0 | 37.4 / — | Cdr John M. Higgins (Cdr Harold R. Holcomb, ComDesDiv 22) | joined 5 June ~1600 | Salvage party; chased *I-168* | Undamaged |
| *Enterprise* (CV-6) | carrier, *Yorktown* class | 246.7 × 25.3 (33.2) | 32.5 / 15 | Capt George D. Murray | TF16, Spruance's flag | Strike launched 0706: 33 SBD, 14 TBD, 10 F4F. Second strike 1530: 24 SBD. 5 June 1500: 32 SBD vs *Tanikaze*. 6 June 0502 search 18 SBD; 1045 31 SBD, 3 TBD, 12 F4F [attested: *Enterprise* report, −2 h] | Undamaged |
| *Hornet* (CV-8) | carrier, *Yorktown* class | 251.4 × 25.4 (34.7) | 32.5 / 15 | Capt Marc A. Mitscher | TF16 | Strike launched 0700: 35 SBD, 15 TBD, 10 F4F. 1603 16 SBD (too late). 5 June 1512 26 SBD. 6 June 0757 26 SBD + 8 F4F; 1330 24 SBD. A *Yorktown* F4F's guns went off on landing, killing Lt R.R. Ingersoll and 4 men [attested: *Hornet* report, −2 h] | Undamaged |
| *Northampton* (CA-26) | heavy cruiser, *Northampton* class | 183.0 × 20.1 | 32.7 / — | Capt William W. Chandler | TG 16.2 (RAdm Thomas C. Kinkaid) | Screen | Undamaged |
| *Pensacola* (CA-24) | heavy cruiser, *Pensacola* class | 178.5 × 19.9 | 32.7 / — | Capt Frank L. Lowe | TG 16.2 | Screen | Undamaged |
| *Vincennes* (CA-44) | heavy cruiser, *New Orleans* | 179.2 × 18.8 | 32.7 / — | Capt Frederick L. Riefkohl | TG 16.2 | Screen | Undamaged |
| *Minneapolis* (CA-36) | heavy cruiser, *New Orleans* | 179.2 × 18.8 | 32.7 / — | Capt Frank J. Lowry | TG 16.2 | Screen | Undamaged |
| *New Orleans* (CA-32) | heavy cruiser, *New Orleans* | 179.2 × 18.8 | 32.7 / — | Capt Howard H. Good | TG 16.2 | Screen | Undamaged |
| *Atlanta* (CL-51) | AA light cruiser, *Atlanta* class | 165.0 × 16.2 | 32.5 / — | Capt Samuel P. Jenkins | TG 16.2 | Screen | Undamaged |
| *Phelps* (DD-360) | destroyer, *Porter* class | 116.0 × 11.0 | 37 / — | Lt Cdr Edward L. Beck | TG 16.4 (Capt Alexander R. Early, DesRon 1) | Screen | Undamaged |
| *Worden* (DD-352) | destroyer, *Farragut* class | 104.0 × 10.4 | 36.5 / — | Lt Cdr William G. Pogue | TG 16.4 | Detached 1240 6 June to fuel | Undamaged |
| *Monaghan* (DD-354) | destroyer, *Farragut* | 104.0 × 10.4 | 36.5 / — | Lt Cdr William P. Burford | TG 16.4 | Sent to *Yorktown*; chased *I-168* | Undamaged |
| *Aylwin* (DD-355) | destroyer, *Farragut* | 104.0 × 10.4 | 36.5 / — | Lt Cdr George R. Phelan | TG 16.4 | Picked up a ditched *Hornet* SBD crew at night 5 June | Undamaged |
| *Balch* (DD-363) | destroyer, *Porter* | 116.2 × 11.3 | 37 / — | Lt Cdr Harold H. Tiemroth | DesRon 6 (Capt Edward P. Sauer) | To *Yorktown* 4 June; returned 0200 6 June with salvage party; rescued True | Undamaged |
| *Conyngham* (DD-371) | destroyer, *Mahan* class | 104 × 10.7 | 37 / — | Lt Cdr Henry C. Daniel | DesRon 6 | Screen | Undamaged |
| *Benham* (DD-397) | destroyer, *Benham* class | 103.9 × 10.8 | 38.5 / — | Lt Cdr Joseph M. Worthington | DesRon 6 | To *Yorktown*; screen 6 June | Undamaged |
| *Ellet* (DD-398) | destroyer, *Benham* | 104.0 × 10.8 | 38 / — | Lt Cdr Francis H. Gardner | DesRon 6 | Screen | Undamaged |
| *Maury* (DD-401) | destroyer, *Gridley* class | 104.0 × 10.9 | 36.5 / — | Lt Cdr Gelzer L. Sims | DesRon 6 | Detached 1240 6 June to fuel (15 % fuel left) | Undamaged |
| *Nautilus* (SS-168) | submarine, *Narwhal* class | 113.1 × 10.1 | 17.4 / 8 (cruise 10) | Lt Cdr William H. Brockman Jr. | TG 7.1 | ~0710 sighted masts; ~0820–0825 fired at a battleship (missed); depth-charged by *Arashi* until ~0918; 1359–1405 fired 3 torpedoes at a burning carrier — *Kaga*, one dud hit (Morison believed *Sōryū*) [modern: Morison IV; P&T pp. 184–185, 199 via Wikipedia] | Undamaged |
| *Tambor* (SS-198) | submarine, *Tambor* class | 93.6 × 8.3 | 20.4 / 8.75 | Lt Cdr John W. Murphy | TG 7.1 | ~0215 5 June sighted CruDiv 7; reported vaguely "many unidentified ships"; caused the collision | Undamaged |
| *Grouper* (SS-214) | submarine, *Gato* class | 95.0 × 8.3 | 21 / 9 | Lt Cdr C. E. Duke | TG 7.1 | Near the carriers 4 June, held down by aircraft and depth charges (TROM: "two submerged enemy submarines" 1435 = *Nautilus* and *Grouper*) | Undamaged |
| *Grayling* (SS-209) | submarine, *Tambor* | 93.6 × 8.3 | 20.4 / 8.75 | Lt Cdr E. Olsen | TG 7.1 | Bombed in error by B-17s 7 June | Undamaged |
| *Trout* (SS-202) | submarine, *Tambor* | 93.6 × 8.3 | 20.4 / 8.75 | Lt Cdr F. W. Fenno | TG 7.1 | Picked up 2 *Mikuma* survivors 9 June | Undamaged |
| *Vireo* (AM-52) | minesweeper (tug), *Lapwing* class | 57.3 × 10.8 | 15 / — | Lt James C. Legg | from Pearl and Hermes Reef | Reached *Yorktown* 1135 5 June, tow from 1308 (CN; CinCPac 1436); 6 June took the salvage party off after the torpedoes | Undamaged |
| PT boats (MTB Ron 1) | Elco 77-foot motor torpedo boats | ~23.5 long (77 ft) | not verified | Lt Clinton McKellar Jr. | Midway (8 at Midway, 2 at Kure: Morison; "11 PT boats": CN) | AA at Midway 4 June; left ~1930 4 June to attack the burning carriers, found nothing; 4 seen returning by TF16 1232 5 June [modern: CN ch. 10; CN times are zone +12] | — |

Other TG 7.1 boats on the arcs 150–200 nmi W and NW of Midway, none in action with the carriers:
*Cachalot* (Lt Cdr G. A. Lewis), *Flying Fish* (Lt Cdr G. R. Donaho), *Dolphin* (Lt Cdr R. L.
Rutter), *Gato* (Lt Cdr W. G. Myers), *Cuttlefish* (Lt Cdr M. P. Hottel, 700 nmi W), *Gudgeon* (Lt
Cdr H. B. Lyon), *Grenadier* (Lt Cdr W. A. Lent) **[modern: Morison IV p. 92]**. Oilers *Cimarron*,
*Platte* (168.6 × 22.9 m, 18 kn) with *Dewey*, *Monssen* stayed east. *Fulton* (sub tender) came out
to take *Yorktown* survivors; *Ballard* (seaplane tender, 95.8 × 9.7 m) was at French Frigate
Shoals **[modern: Morison IV]**.

## 4. Air units and strikes

### 4.1 Japanese carrier air groups on 4 June

Strengths per carrier (fighter / dive bomber / torpedo-level bomber) **[modern: Tully, TROMs; Wikipedia OOB]**:

| Carrier | Group leader | A6M2 (leader) | D3A1 (leader) | B5N2 (leader) | Extra |
|---|---|---|---|---|---|
| *Akagi* | Cdr Fuchida Mitsuo (aboard, did not fly; Tomonaga led) | 18 (Lt Cdr Itaya Shigeru) (Wikipedia: 24, i.e. with the 6th AG six) | 18 (Lt Chihaya Takehiko) | 18 (Lt Cdr Murata Shigeharu) | 6 A6M of the 6th Air Group |
| *Kaga* | Lt Cdr Kusumi Tadashi (killed) | 18 (Lt Satō Masao) | 18 (Lt Ogawa Shōichi, killed) | 27 (Lt Kitajima Ichirō) | 9 A6M 6th AG; 2 spare D3A |
| *Hiryū* | Lt Tomonaga Jōichi (killed) | 18 (Lt Mori Shigeru, killed) | 18 (Lt Kobayashi Michio, killed) | 18 (Lt Kikuchi Rokurō, killed) | 3 A6M 6th AG [inferred from the 248 total] |
| *Sōryū* | Lt Cdr Egusa Takashige | 18 (Lt Suganami Masaji) | 16 (Lt Ikeda Masai) | 18 (Lt Abe Heijirō) | 3 A6M 6th AG; 1–2 D4Y1 |

Morison's complements (*Akagi* 21/21/21, *Kaga* 30/23/30, *Hiryū* and *Sōryū* 21/21/21) are the old
US estimate and too high **[modern: Morison IV p. 88]**. Float planes: *Tone*, *Chikuma* 3 E13A1 + 2
E8N2 each (Wikipedia; Morison gives *Tone* 5), *Haruna*, *Kirishima* 3 E8N2 each.

**Strikes and patrols** (times local; Japanese report times converted from JST):

| Launch | Unit | Aircraft | Leader | Attacked | Losses / returned |
|---|---|---|---|---|---|
| 0430 (launched in ~7 min, 108 aircraft [modern: P&T p. 174 via Wikipedia]) | Midway strike | *Hiryū* 18 B5N (17 flew) with 800-kg bombs, *Sōryū* 18 B5N, *Akagi* 18 D3A, *Kaga* 18 D3A, 9 A6M each carrier = 108 (107 reached Midway) | Tomonaga; fighters Lt Suganami | Met VMF-221 at 0616 ~30 nmi out; bombed 0630–0643 (Hiryū's B5Ns from 3,400 m at 0634; Sōryū's from 2,700–3,400 m 0634–0635; Kaga's D3As 0640–0643); 0700 Tomonaga: "There is need for a second attack wave" | Lost: B5N *Hiryū* 4 (2 fighters, 2 AA), *Sōryū* 1; D3A *Kaga* 1; A6M *Akagi* 1, *Kaga* 2; *Hiryū*'s 9 A6M all hit, 2 unserviceable [attested: Nagumo report pp. 42–44]. Recovered 0837–0910 [modern: Morison; Tully] |
| ~0430–0500 | Searches | 7 lines: *Akagi*, *Kaga* 1 B5N each, *Tone* 2 E13A, *Chikuma* 2 E13A, *Haruna* 1 E8N2 | — | *Tone* No. 4 sighted TF16 ~0728; "carrier" 0820 | *Tone* No. 4 launched 20–30 min late [attested: Nagumo report p. 41] |
| 0830 | Shadower | 1 D4Y1 (*Sōryū*) | — | Found TF16/17 ~1110–1140 ("3 carriers ... 22 destroyers") | Landed on *Hiryū* 1330 [modern: Tully, *Sōryū* TROM] |
| ~1050–1100 | *Hiryū* first strike | 18 D3A (12 with 250-kg semi-AP, 6 with 250-kg land bombs), 6 A6M | Lt Kobayashi Michio; fighters Lt Shigematsu (given name not in the sources here) | 2 A6M turned off after a VT/SBD group; met VF-3 CAP ~1158–1240 (JST "0858–0940"); 7–8 got through; bombed *Yorktown* 1208–1212 ("5 hits"; in fact 3) | 13 D3A and 3 A6M lost [attested: Nagumo report p. 45]; Kobayashi killed; 5 D3A + 1 A6M back (P&T: 2 A6M turned back damaged) |
| 1331 (Morison) | *Hiryū* second strike | 10 B5N with torpedoes (9 *Hiryū* + 1 *Akagi*), 6 A6M (4 *Hiryū* + 2 *Kaga*) | Lt Tomonaga Jōichi; fighters Lt Mori Shigeru | Radar 1433; fought VF-3 1441–1446; torpedoes 1444–1446, 2 hits | 5 B5N and 2 A6M (+ *Kaga*'s PO1c Yamamoto, i.e. 3) lost [attested: Nagumo report p. 45]; Tomonaga killed |
| all day | CAP | relays of 3–6 A6M per carrier; after 1026 *Hiryū* alone, with orphaned fighters from the others | — | see below | — |

CAP launches recorded: *Kaga* 0700 (6), 0815 (5), 0830 (3), 0920 (6), 1000 (6) **[modern: Tully, Kaga
TROM]**; *Sōryū* 0600 (3), 0705 (3), 0945 (3), 1000 (3), 1015 (3) **[modern: Tully, Sōryū TROM]**.
Claims in the Nagumo report (fiction-high; for colour only): *Akagi* CAP 18 fighters used, 7 hit; *Kaga*
4 lost; *Hiryū* 4 lost; *Sōryū* 2 lost; "From 0726 [JST, i.e. 1026 local] when they could no longer land
on the Akagi, a part of the fighters were transferred to the Hiryu, and carried out their mission
... until 1600 (sundown)" **[attested: Nagumo report pp. 45–47]**. At the time of the dive-bomber
attack the CAP was low after VT-3; P&T count ~36 Zeros up **[modern: via Wikipedia]** (not
verified page).

### 4.2 US carrier squadrons on 4 June

Strengths at the start of the battle **[modern: Morison IV pp. 90–91]** (losses in brackets are
Morison's for the whole battle):

| Carrier | Squadron | Type, number | Commander | Losses |
|---|---|---|---|---|
| *Yorktown* | group | — | Lt Cdr Oscar Pederson (stayed aboard as FDO) | |
| | VF-3 | 25 F4F-4 (16 VF-42 + 11 VF-3 pilots) | Lt Cdr John S. Thach | 3 |
| | VB-3 | 18 SBD-3 | Lt Cdr Maxwell F. Leslie | 2 |
| | VS-5 | 19 SBD-3 (*Yorktown* report: 18) | Lt Wallace C. Short Jr. | 0 |
| | VT-3 | 13 TBD-1 (12 flew) | Lt Cdr Lance E. Massey (killed) | 12 |
| *Enterprise* | group | — | Lt Cdr C. Wade McClusky | |
| | VF-6 | 27 F4F-4 | Lt James S. Gray | 1 |
| | VB-6 | 19 SBD-2/-3 | Lt Richard H. Best | 11 |
| | VS-6 | 19 SBD-3 | Lt Wilmer E. Gallaher | 9 |
| | VT-6 | 14 TBD-1 | Lt Cdr Eugene E. Lindsey (killed) | 10 |
| *Hornet* | group | — | Cdr Stanhope C. Ring | |
| | VF-8 | 27 F4F-4 | Lt Cdr Samuel G. Mitchell | 12 |
| | VB-8 | 19 SBD-3 | Lt Cdr Robert R. Johnson | |
| | VS-8 | 18 SBD-3 | Lt Cdr Walter F. Rodee | |
| | VT-8 | 15 TBD-1 | Lt Cdr John C. Waldron (killed) | 15 |

*Hornet* had 35 SBDs (one lost 29 May) **[attested: *Hornet* report para. 1]**. *Enterprise*'s losses
by Bureau number: VT-6 10 TBD-1, VB-6 11 SBD, VS-6 9 SBD, VF-6 1 F4F-4 **[attested: *Enterprise*
report III.3]**.

**US carrier strikes, 4 June** (local; carrier report times −2 h):

| Launch | Group | Launched | Attack | Result | Returned / lost |
|---|---|---|---|---|---|
| 0700–~0755 | *Hornet* | 35 SBD (500-lb), 15 TBD, 10 F4F; deferred departure; group at 110 kn climbing to 19,000 ft, VT-8 at 100 kn below the clouds [attested: *Hornet* report para. 5, 7] | VT-8 broke away, attacked ~0920 (*Sōryū*/*Kaga* area) | No hits | VT-8 15 of 15 lost, 29 of 30 men; Ens. George Gay picked up by PBY next day. SBDs missed the enemy ("flight to nowhere"): 13 VB-8 to Midway (2 ditched in the lagoon), the rest back; 3 SBD lost; all 10 F4F ditched (8 pilots saved per CinCPac; 5 per *Hornet* report) |
| 0706–~0752 | *Enterprise* | 33 SBD (15 × 1,000 lb; 12 × 500 + 2 × 100; 6 × 500), 14 TBD, 10 F4F [attested: *Enterprise* report] | VT-6 0940–0958 on *Kaga*; McClusky's 30–31 SBD (3 dropped out) from ~19,000 ft (VB-6 down to 15,000 for oxygen) at 1022 on *Kaga* (both squadrons) and 1026 on *Akagi* (Best + 2) | *Kaga* ≥4 hits; *Akagi* 1 hit + near miss | VT-6 10 of 14 lost (9 shot down, 1 ditched later); SBDs: 14 of 37 lost [Morison] (VB-6 + VS-6 ran out of fuel on return); VF-6 under Gray stayed high over VT-8's target, never engaged, all back |
| 0838–0906 | *Yorktown* | 17 SBD (1,000-lb), 12 TBD, 6 F4F; rendezvoused ~0945: VT-3 1,500 ft, 2 F4F 2,500 ft, 4 F4F 5–6,000 ft, VB-3 16,000 ft [attested: *Yorktown* report, Air 2a] | VT-3 ~1000–1010 on *Hiryū* (Morison: *Sōryū*); VB-3 1025 on *Sōryū* from 14,500 ft, release ~2,500 ft | *Sōryū* 3 hits; 2 SBD on *Haruna*, 2 on a destroyer: near misses | VT-3 10 of 12 lost (7 before release, 3 after; 5 launched torpedoes); 2 TBD ditched near TF17; VB-3 none lost in attack (Leslie had no bomb: electrical release fault); ditched by TF17 ~1148 when *Yorktown* was under attack; VF-3: Thach's 6 claimed 4–5 Zeros, lost 1 |
| 1530 | *Enterprise* (with *Yorktown* SBDs) | 24 SBD: VS-6 6, VB-6 4, VB-3 14 (11 × 1,000, 13 × 500 lb) under Gallaher | 1703–1705 on *Hiryū* | 4 hits | 3 SBD lost; back 1808–1834 [attested: *Enterprise* report, −2 h; modern: P&T via Wikipedia] |
| 1603 | *Hornet* | 16 SBD | ~1730 on BB/CA | No hits on *Hiryū* (burning, left alone) | All back by 1859 |
| ~1100–1300 | *Yorktown* search | 10 SBD of VS-5, 280°–020° to 250 nmi | Lt Samuel Adams found *Hiryū* 1430–1445, 31°15′N 179°05′W | — | Landed on *Enterprise* |

### 4.3 Midway-based units on 4 June

Strength 3 June: "30 PBY's, 4 B-26's, 17 B-17's, and 6 TBF's, all in addition to the planes of MAG-22"
**[modern: Craven & Cate p. 455]**.

| Unit | Type, number | Commander | Took off / attacked | Result | Lost |
|---|---|---|---|---|---|
| PatWing 1 and 2 detachments | 30–32 PBY-5/-5A | Cdr Massie Hughes; Lt Cdr Robert Brixner | Searches from ~0415; Lt Howard Ady 0534 "enemy carriers", 0552 "2 carriers and battleships bearing 320 distance 180 course 135 speed 25"; Lt William Chase 0545 "many planes heading Midway bearing 320 distance 150" [attested: CinCPac; *Enterprise* report] | Night 3–4 June 4 PBY torpedoed *Akebono Maru* | 1 PBY lost in battle (Morison) |
| VMF-221 | 20 F2A-3, 7 F4F-3 (26 of 28 operational; 25 flew) | Maj Floyd B. Parks (killed); Capt Kirk Armistead | Scrambled ~0600; Parks's group 8 F2A-3 + 5 F4F-3, Armistead 12 F2A-3 + 1 F4F-3; contact 0616 at 14,000 ft, 30 nmi out, enemy 2,000 ft below [modern: Heinl ch. 4] | 3 Zeros lost by the strike in all | 13 F2A-3 + 2 F4F-3 lost, 15 of 25; 10 back, 2 fit to fly [modern: Heinl]; CinCPac: 15 of 27 lost, 7 damaged |
| VT-8 detachment | 6 TBF-1 | Lt Langdon K. Fieberling (killed) | Off ~0600; attacked ~0710 *Hiryū*? (P&T: *Akagi*) | No hits | 5 of 6; Ens. Albert K. Earnest's TBF back on one wheel [modern: CN] |
| 18th Recon Sqn / 69th BS, 22nd BG | 4 B-26 with torpedoes | Capt James F. Collins Jr. | Off ~0600; attacked ~0710 *Akagi*; Muri dropped at ~450 yd from 150 ft [modern: CN; Craven & Cate] | No hits | 2 of 4; Collins and Muri back, both planes unfit |
| VMSB-241 (SBD) | 16 SBD-2 | Maj Lofton R. Henderson (killed) | Off ~0600; 9,000 ft in two boxes; sighted 0755, glide from 4,000 ft; Capt Elmer Glidden led after Henderson fell [modern: Heinl] | No hits (target *Hiryū*) | 8 back, 6 of them unrepairable; Iverson's SBD 259 holes |
| 431st BS etc. | 15–16 B-17E (of 17) | Lt Col Walter C. Sweeney Jr. | Off ~0400 for the transports, diverted; 0810–0814 from 20,000 ft, 8 × 500 lb each [attested: CinCPac] | No hits (claimed) | 0 |
| VMSB-241 (SB2U) | 11 SB2U-3 | Maj Benjamin W. Norris | 13,000 ft; sighted 0820; glide at ~240 kn (Lumpkin) on *Haruna* | No hits | 3 shot down; others ditched short (Cummings 5 nmi off Midway); 9 back (Morison) |
| VMSB-241 night | 6 SBD-2 + 5 SB2U-3 | Norris | Off 1900 for the burning carrier, not found | — | Norris lost on return |
| B-17s afternoon | 6 (Sweeney, refuelled) + 6 (Maj George A. Blakey, from Molokai) | | 1810–1830 on burning *Hiryū* area; Blakey from cruising level 3,600 ft ~1830 [modern: CN] | No hits; one strafed *Hiryū*'s deck | 0 |
| MTB Ron 1 | 8–11 PT | Lt Clinton McKellar Jr. | off ~1930 | none found | 0 |

5 June: 6 SBD-2 (Capt Marshall A. Tyler) + 6 SB2U-3 (Capt Richard E. Fleming) off ~0700, attacked
*Mikuma*/*Mogami* 0805 (SBD dive from 10,000 ft, SB2U glide from 4,000 ft); Fleming killed; 8 B-17s
(Blakey) ~0830, 2 lost on return **[modern: Heinl; Morison IV]**. Marines killed at Midway 49,
wounded 53 **[modern: Heinl]**.

### 4.4 Later carrier strikes, 5–6 June

- 5 June: *Enterprise* 32 SBD launched 1500 (VB-3, VB-6, VS-5, VS-6), *Hornet* 26 SBD 1512; found
  only *Tanikaze* (*Hornet* group 1804, *Enterprise* group 1830); no hits; 1 SBD (Adams) lost; recovered in the dark by 2003 **[attested:
  *Enterprise*, *Hornet* reports, −2 h]**.
- 6 June: *Enterprise* search 18 SBD 0502; *Hornet* 26 SBD + 8 F4F launched 0757, attacked 0950
  (1 SBD lost); *Enterprise* 31 SBD, 3 TBD (held back), 12 F4F launched 1045, attacked ~1150;
  *Hornet* 24 SBD launched 1330, attacked 1445, back 1528 **[attested: same, −2 h; modern: Morison
  IV ch. VIII]**. *Mikuma* sunk, *Mogami*, *Arashio*, *Asashio* hit.

## 5. Aircraft performance

Figures are the type's maximum and cruising speed from the Wikipedia infobox **[modern: Wikipedia
aircraft articles]** unless a Japanese article's table for the 1942 model is cited ("ja"). km/h and
kn converted (1 kn = 1.852 km/h; 1 mph = 1.609 km/h) **[inferred]**.

| Type | Model at Midway | Crew | Max speed | Cruise | Attack / battle speed | Note |
|---|---|---|---|---|---|---|
| Mitsubishi A6M Zero | A6M2 Model 21 | 1 | 533 km/h (288 kn) at 4,550 m | 333 km/h (180 kn) (ja: 5½ h at 333 km/h) | dive limit 340 kn (ja) | en infobox is A6M2 |
| Aichi D3A "Val" | D3A1 Model 11 | 2 | 381.5 km/h (206 kn) at 2,300 m (ja) | ~296 km/h (160 kn) (D3A2 figure, en) | | en infobox is D3A2 (430 km/h) |
| Nakajima B5N "Kate" | B5N2 | 3 | 377.8 km/h (204 kn) at 3,600 m (ja) | 263 km/h (142 kn) at 3,000 m (ja) | torpedo run ~200 kn "about 200 knots loaded" [attested: DesRon 6 report] | |
| Yokosuka D4Y | D4Y1 (trial) | 2 | 552 km/h (298 kn) at 4,750 m (ja) | 426 km/h (230 kn) (ja) | | 1–2 aboard *Sōryū* |
| Aichi E13A "Jake" | E13A1 | 3 | 376 km/h (203 kn) (ja 367) | 222 km/h (120 kn) | | |
| Nakajima E8N "Dave" | E8N2 | 2 | 300 km/h (162 kn) (ja 299) | 185 km/h (100 kn) (ja 198) | | |
| Grumman F4F Wildcat | F4F-4 (carriers), F4F-3 (VMF-221) | 1 | F4F-4 ~512 km/h (276 kn) at 19,400 ft; F4F-3 533 km/h (288 kn) | not given | dives "better than 400 knots" to shake Zeros [modern: CN] | |
| Brewster F2A Buffalo | F2A-3 | 1 | 517 km/h (279 kn) | 259 km/h (140 kn) | | |
| Douglas SBD Dauntless | SBD-2, SBD-3 | 2 | 410 km/h (222 kn) (SBD-5 figure) | 298 km/h (161 kn) (SBD-5) | dive 70° at ~280 kn [modern: Morison IV]; SBD-2 glide ~240 kn [modern: Heinl]; formation cruise 110 kn [attested: *Hornet* report] | SBD-3 slightly slower than SBD-5 [inferred] |
| Vought SB2U Vindicator | SB2U-3 | 2 | 391 km/h (211 kn) | 245 km/h (132 kn) | glide ~240 kn (Lumpkin) [modern: Heinl] | |
| Douglas TBD Devastator | TBD-1 | 3 | 331 km/h (179 kn) | 206 km/h (111 kn) | VT-8 flew out at 100 kn [attested: *Hornet* report]; torpedo drop ~80–100 kn, 100 ft (not verified here) | |
| Grumman TBF Avenger | TBF-1 | 3 | 447 km/h (241 kn) | 346 km/h (187 kn) | | |
| Martin B-26 Marauder | B-26 (early) | 7 (crews at Midway smaller, not verified) | 462 km/h (249 kn) (B-26G) | 348 km/h (188 kn) (B-26G) | drop at 150 ft, 450 yd [modern: CN] | early models faster and lighter [inferred] |
| Boeing B-17 Flying Fortress | B-17E | 10 | 475 km/h (256 kn) (B-17G figure) | 293 km/h (158 kn) (B-17G) | bombed from 20,000 ft (4 June), 8,000 ft (3 June) | |
| Consolidated PBY Catalina | PBY-5, PBY-5A | 8 (Morison: 10–12 aboard searches) | 315 km/h (170 kn) | 201 km/h (109 kn) | | |

## 6. Heights, formations, frontages

- Japanese Midway strike: B5Ns at ~14,000 ft (4,300 m) on the approach; bombed from 3,400 and 2,700 m
  **[attested: Nagumo report p. 42]**; D3As dive-bombed. VMF-221 at 14,000 ft met them 2,000 ft below
  **[modern: Heinl ch. 4]**. Armistead saw "5 divisions of from 5 to 9 planes each, flying in division
  V's" (Heinl, quoting his report). Formation: chūtai of 9 (three shōtai of 3) in "Vee of Vees"
  **[modern: Heinl; inferred for the chūtai layout]**.
- *Hiryū*'s first strike approached at ~9,000 ft (VF-3 met it 15–20 nmi out); seven got through, bombs
  released ~500 ft **[attested: *Yorktown* report]**. Second strike came in low, climbing (radar 33
  nmi), torpedo planes "converging singly ... over an arc of about 45° in a shallow glide ... approaching
  200 knots" **[attested: DesRon 6 report]**; Japanese report: B5Ns approached at ~7,000 ft before
  descending (not verified here).
- US dive bombers: 19,000–20,000 ft on the way out (VB-6 dropped to 15,000 ft for oxygen), VB-3 at
  14,500 ft at push-over; 70° dives at ~280 kn; release ~2,500 ft **[attested: *Yorktown* report;
  modern: Morison; Wikipedia "Richard Halsey Best"]**. Leslie's squadron dived in sections at intervals
  of seconds; Glidden's Marines about 5 s apart **[modern: Heinl]**. Squadron layout: sections of 3,
  divisions of 6 (2 sections), squadron of 3 divisions = 18.
- Torpedo squadrons: VT-3 at 1,500 ft, down to 150 ft when attacked 14 nmi out **[attested: *Yorktown*
  report]**; VT-8, VT-6 low under the cloud base (~1,500 ft). Divisions of 6 in two sections of 3; at
  the attack they split for an anvil on both bows (VT-6 on *Kaga*: "six torpedoes dodged" — TROM).
- Marines: SBD-2s at 9,000 ft in two boxes, glide from 4,000; SB2U-3s at 13,000 ft **[modern: Heinl]**.
  B-17s in vees of 3 at 20,000 ft.
- Escorts: VF-3's 6 F4F in three pairs (Thach's beam defence); VF-6's 10 F4F at ~20,000 ft over the
  wrong squadron; VF-8's 10 F4F with the SBDs.
- Frontage: no source here gives metres. A Japanese chūtai of 9 in vee with ~30–50 m between aircraft
  is ~150–250 m across **[inferred]**; a US 18-SBD squadron in step-down vees was similar
  **[inferred]**. Ships: Japanese carriers in a box ~5–8 km apart, *Hiryū* and *Sōryū* drifted 10 nmi
  north of CarDiv 1 by 1020; TF17 screen radius 1 nmi (2,000 yd during the torpedo attack); TF16's two
  groups some miles apart **[attested: *Yorktown* report, DesRon 6 report; modern: Wikipedia]**.

## 7. Disputes and recommendations

1. **Japanese aircraft**: 248 (P&T, incl. 21 Zeros for Midway) — use it; Morison's 21-per-squadron
   complements are an old overestimate.
2. **Japanese dead**: 3,057 (P&T) vs ~2,155 for the carriers (Nagumo report, *Kaga* "about 800") vs TROM
   ship totals. Use P&T.
3. **Massey's target**: *Hiryū* (Wikipedia and Massey's own article) vs *Sōryū* (Morison). VT-3 came
   from the south-east onto the north-easterly carrier; Morison is older. Prefer *Hiryū*.
4. **Henderson's target**: *Hiryū* (Morison, P&T) vs *Akagi* (Heinl); Heinl's claimed hit is wrong.
5. ***Nautilus*'s afternoon torpedoes**: *Kaga*, dud hit (P&T, Tully); Morison said *Sōryū*.
6. **First hit on Akagi**: only Best's bomb hit; Kroeger's and Weber's were near misses (P&T via
   Wikipedia); older accounts give 2–3 hits.
7. ***Yorktown*'s torpedo hits**: 1442 (Morison) – 1445 (CinCPac) — the Nagumo report's 1144–1146 JST
   confirms ~1445. The *Yorktown* report's "1620" (= 1420 local) is from memory; drop it.
8. ***Yorktown* sinking**: 0501 (CinCPac, CN), 0458 (I-168 TROM), "0600" (Morison) — use 0501.
9. ***Hiryū* sinking**: ~0912 (Tully TROM; *Hōshō*'s plane saw her afloat at 0630); *Makigumo* TROM
   "around 0615" — use 0900–0912.
10. **3 June B-17 attack**: CinCPac 1523 vs Craven & Cate "1623"; Wikipedia: off 1230, attacked ~3 h
    later. Use ~1530–1630; not on the 3–7 June map unless the map starts 3 June.
11. **PT boats**: 8 at Midway + 2 at Kure (Morison) vs 11 (CN).
12. **CruDiv 7 collision time**: Morison (Tambor sighted 0215, collision soon after the Japanese sighted
    her) vs the cruiser TROMs' unconvertible "2138"; leave at ~0230–0345 with a note.
13. **Samuel Adams's death**: 5 June over *Tanikaze* (Wikipedia "Samuel Adams") vs 6 June over *Mikuma* (Morison IV p. 136 note 63). Morison's own ch. VIII counts one SBD shot down on 5 June, which fits Wikipedia; prefer 5 June.
14. **Hornet strike route**: 239° (Mitscher) vs ~265° (Symonds via Wikipedia); disputed — draw the
    SBD track as uncertain.

**Not verified** (no online source): *Arashio*'s captain; DesDiv 8 commander; Japanese CAP totals by
hour (Nagumo's supplementary tables are blank in the transcription); exact PT boat dimensions and
speed; *Yorktown*'s own dead; B-26 crew numbers at Midway; Hiryū second strike approach height.
