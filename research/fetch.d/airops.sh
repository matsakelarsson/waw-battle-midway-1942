#!/bin/sh
# --- Air operations (notes/airops.md): every flight drawn as a moving unit.
# Sources: the US action reports as HyperWar prints them (Enterprise, Yorktown,
# Hornet, Spruance's TF16, CinCPac), the ONI Combat Narrative (1943), Nagumo's
# report with its tables (ONI Review 1947), Heinl's "Marines at Midway" (1948),
# Craven & Cate vol. 1 ch. 12-14; the Naval War College analysis (Bates, 1948)
# from the Internet Archive; the Battle of Midway Roundtable's scanned
# squadron reports (VB-3, VS-5, VT-3 Corl and Esders, VF-6, MAG-22, VMF-221,
# VMSB-241, the VT-8 TBF detachment), Gray's "Decision at Midway", VB-6's
# report, Ring's 1946 letter (newsletter 2009-39) and Russell's "Flight to
# Nowhere" update; combinedfleet.com records of movement; Budge's Pacific War
# Online Encyclopedia for aircraft data; Wikipedia wikitext on the battle,
# people, ships and aircraft types.
# The scanned PDFs have no text layer: read them page by page as images.
# Not reachable when this was written (December 2026), so used only at second
# hand through Wikipedia: NHHC H-grams 006-3/006-4 and 072-1 (history.navy.mil:
# certificate errors and 404s), Symonds, "Mitscher and the Mystery of Midway"
# (usni.org: challenge page), the cv6.org squadron reports (host gone), the
# Wayback Machine (429 on every request).
# Saves under downloads/airops/. Skips files already present unless REFETCH=1;
# stops on the first failure.
set -e
cd "$(dirname "$0")/.."
mkdir -p downloads/airops
UA="battle-map-research/1.0"
src() { # src <file> <url>
  if [ -s "downloads/airops/$1" ] && [ -z "$REFETCH" ]; then return 0; fi
  curl -fsSL --retry 5 --retry-delay 30 -A "$UA" -o "downloads/airops/$1" "$2" || { echo "fetch failed: $2" >&2; exit 1; }
  [ -s "downloads/airops/$1" ] || { echo "fetch gave nothing: $2" >&2; exit 1; }
  echo "downloads/airops/$1"
  FETCHED=1
}
hw() { # hw <file> <path under ibiblio.org/hyperwar/>
  FETCHED=
  src "$1" "https://ibiblio.org/hyperwar/$2"
  [ -z "$FETCHED" ] || sleep 1
}
m42() { # m42 <file> <path under midway42.org/>
  FETCHED=
  src "m42-$1" "http://www.midway42.org/$2"
  [ -z "$FETCHED" ] || sleep 2
}
cf() { # cf <page>: a combinedfleet.com tabular record of movement
  FETCHED=
  src "cf-$1" "https://www.combinedfleet.com/$1"
  [ -z "$FETCHED" ] || sleep 1
}
pwe() { # pwe <name> <dir>: Pacific War Online Encyclopedia entry
  FETCHED=
  src "pwe-$1.htm" "http://pwencycl.kgbudge.com/$2/$1.htm"
  [ -z "$FETCHED" ] || sleep 1
}
wp() { # wp <file stem> <title>: English Wikipedia wikitext
  f="downloads/airops/wpen-$1.wikitext"
  if [ -s "$f" ] && [ -z "$REFETCH" ]; then return 0; fi
  curl -fsSG --retry 4 --retry-delay 60 -A "$UA" "https://en.wikipedia.org/w/index.php" \
    --data-urlencode "title=$2" --data-urlencode action=raw -o "$f" || { echo "fetch failed: wp $2" >&2; exit 1; }
  [ -s "$f" ] || { echo "fetch gave nothing: wp $2" >&2; exit 1; }
  echo "$f"
  sleep 5   # Wikipedia answers 429 to quick runs of requests
}

# US action reports and official narratives (HyperWar).
hw USN_ships_logs_CV_cv6-Midway.html USN/ships/logs/CV/cv6-Midway.html   # Enterprise, zone +10
hw USN_ships_logs_CV_cv5-Midway.html USN/ships/logs/CV/cv5-Midway.html   # Yorktown, from memory, zone +10
hw USN_ships_logs_CV_cv8-Midway.html USN/ships/logs/CV/cv8-Midway.html   # Hornet, zone +10
hw USN_rep_Midway_Midway-Carriers.html USN/rep/Midway/Midway-Carriers.html   # Spruance, TF16
hw USN_rep_Midway_Midway-CinCPac.html USN/rep/Midway/Midway-CinCPac.html     # Nimitz, zone +12
hw USN_USN-CN-Midway_index.html USN/USN-CN-Midway/index.html
for n in 1 2 3 4 5 6 7 8 9 10 11 12 13 14; do
  hw "USN-CN-Midway-$n.html" "USN/USN-CN-Midway/USN-CN-Midway-$n.html"     # ONI Combat Narrative, zone +12
done
hw Japan_IJN_rep_Midway_Nagumo_index.html Japan/IJN/rep/Midway/Nagumo/index.html   # Tokyo time
for n in 1 2 3 4 5 6 7 8; do
  hw "Nagumo-Table$n.html" "Japan/IJN/rep/Midway/Nagumo/Table$n.html"
done
hw USMC_USMC-M-Midway_index.html USMC/USMC-M-Midway/index.html
for n in 1 2 3 4; do
  hw "USMC-M-Midway-$n.html" "USMC/USMC-M-Midway/USMC-M-Midway-$n.html"  # Heinl 1948
done
hw USMC-I-V-4.html USMC/I/USMC-I-V-4.html
for n in 12 13 14; do
  hw "AAF-I-$n.html" "AAF/I/AAF-I-$n.html"                                # Craven & Cate vol. 1
done

# Naval War College, The Battle of Midway including the Aleutian Phase (1948).
src bates-1948.txt "https://archive.org/download/battleofmidwayin00bate/battleofmidwayin00bate_djvu.txt"

# Battle of Midway Roundtable: squadron reports (scans), Gray, VB-6, Ring, Russell.
for f in vb-3 vs-5 vt3-corl vt3-esders vf-6 mag22co vmf-221 vmsb-241 tbf-detach; do
  m42 "$f.pdf" "Midway_AAR/$f.pdf"
done
m42 aar-index.html Midway_AAR/After_Action_Reports.aspx
m42 VB-6-1.html Midway_AAR/VB-6-1.aspx            # VB-6 report (Penland)
m42 VF-6-1.html Midway_AAR/VF-6-1.aspx            # Gray, "Decision at Midway", with Russell's notes
m42 2009-39.htm Backissues/2009/2009-39.htm        # Ring's letter of 28 March 1946
m42 Update_Flight_to_Nowhere.html RoundTableBook/Update_Flight_to_Nowhere.aspx

# combinedfleet.com records of movement (local time).
for p in kaga.htm Akagi.htm hiryu.htm soryu.htm tone_t.htm chikuma_t.htm arashi_t.htm mikuma_t.htm mogami_t.htm; do
  cf "$p"
done

# Aircraft data (Budge).
pwe F4F_Wildcat F/4
pwe F2A_Buffalo F/2
pwe SBD_Dauntless S/b
pwe SB2U_Vindicator S/b
pwe TBD_Devastator T/b
pwe TBF_Avenger T/b
pwe B-17_Flying_Fortress B/-
pwe B-26_Marauder B/-
pwe PBY_Catalina P/b
pwe A6M_Zero A/6
pwe D3A_Val D/3
pwe B5N_Kate B/5
pwe E13A_Jake E/1
pwe D4Y_Judy D/4
pwe Midway M/i

# Wikipedia: battle, people, ships, aircraft types.
wp Battle_of_Midway "Battle of Midway"
wp VT-8 "VT-8"
wp VMA-241 "VMA-241"
wp VMF-221 "VMF-221"
wp Thach_Weave "Thach Weave"
for t in "C. Wade McClusky" "Richard Halsey Best" "John C. Waldron" "George H. Gay Jr." \
         "Lofton R. Henderson" "Lance Edward Massey" "John Thach" "Stanhope C. Ring" \
         "Richard E. Fleming" "Floyd B. Parks" "Walter C. Sweeney Jr." "Eugene E. Lindsey" \
         "Benjamin White Norris" "Max Leslie" "USS Fieberling" "Clarence Dickinson" "Kiyoto Furuta" \
         "Japanese aircraft carrier Akagi" "Japanese aircraft carrier Kaga" \
         "Japanese cruiser Mikuma" "Japanese destroyer Arashi" \
         "Grumman F4F Wildcat" "Douglas SBD Dauntless" "Douglas TBD Devastator" "Grumman TBF Avenger" \
         "Brewster F2A Buffalo" "Vought SB2U Vindicator" "Boeing B-17 Flying Fortress" \
         "Martin B-26 Marauder" "Consolidated PBY Catalina" "Mitsubishi A6M Zero" "Aichi D3A" \
         "Nakajima B5N" "Aichi E13A" "Yokosuka D4Y Suisei"; do
  wp "$(echo "$t" | tr ' ' '_')" "$t"
done
wp Japanese_aircraft_carrier_Hiry_ "Japanese aircraft carrier Hiryū"
wp Japanese_aircraft_carrier_S_ry_ "Japanese aircraft carrier Sōryū"
wp Japanese_cruiser_Tone__1937_ "Japanese cruiser Tone (1937)"
wp Japanese_cruiser_Chikuma__1938_ "Japanese cruiser Chikuma (1938)"
wp Japanese_destroyer_Tanikaze__1940_ "Japanese destroyer Tanikaze (1940)"
wp Samuel_Adams__naval_officer_ "Samuel Adams (naval officer)"
