#!/bin/sh
# --- Where the ships were (notes/positions.md, anchors.mjs): Bates, The
# Battle of Midway including the Aleutian Phase, Strategical and Tactical
# Analysis (Naval War College 1948: text and the PDF whose plates D-1 to D-4,
# E and F are measured in anchors.mjs); the Nagumo report as the ONI Review
# printed it in May 1947 ("The Japanese Story of the Battle of Midway",
# HyperWar); the US action reports on HyperWar (CinCPac, Spruance for TF16,
# Enterprise, Hornet, Yorktown, Hammann, DesRon 6, ComCruPac); the Nautilus
# patrol report for 4-5 June as the Naval Submarine League printed it (Weir,
# "On patrol fifty years ago", 1992); combinedfleet.com tabular records of
# movement (Tully, Hackett, Kingsepp); Wikipedia (en) for the ships, the
# atolls and the wrecks.
# NHHC's own copies of the action reports (history.navy.mil) refused
# scripted requests (404 on every page) in December 2026; the HyperWar
# transcriptions are used instead. Shattered Sword (Parshall & Tully 2005) is
# a lending-only item on the Internet Archive and is not fetched.
# Skips files already present unless REFETCH=1; stops on the first failure.
# The Bates plates are measured on pages rendered with
#   pdftoppm -f <page> -l <page> -r 110 -png downloads/positions/bates-1948.pdf <out>
# (pages 287 D-1, 289 D-2, 291 D-3, 293 D-4, 297 E): notes/positions.md 7.
set -e
cd "$(dirname "$0")/.."
mkdir -p downloads/positions
UA="battle-map-research/1.0"
src() { # src <file> <url>
  if [ -s "downloads/positions/$1" ] && [ -z "$REFETCH" ]; then return 0; fi
  curl -fsSL --retry 5 --retry-delay 30 -A "$UA" -o "downloads/positions/$1" "$2" || { echo "fetch failed: $2" >&2; exit 1; }
  [ -s "downloads/positions/$1" ] || { echo "fetch gave nothing: $2" >&2; exit 1; }
  echo "downloads/positions/$1"
  FETCHED=1
}
hw() { # hw <file> <path under hyperwar/>
  src "$1" "https://www.ibiblio.org/hyperwar/$2"
}
cf() { # cf <file> <page>: a combinedfleet.com tabular record of movement
  FETCHED=
  src "$1" "https://www.combinedfleet.com/$2"
  [ -z "$FETCHED" ] || sleep 2
}
wp() { # wp <file stem> <title, URL-encoded>: English Wikipedia wikitext
  FETCHED=
  src "wpen-$1.wikitext" "https://en.wikipedia.org/w/index.php?title=$2&action=raw"
  [ -z "$FETCHED" ] || sleep 5 # Wikipedia limits the request rate
}

# Bates (NWC 1948): OCR text and the scan with the plates.
src bates-1948.txt "https://archive.org/download/battleofmidwayin00bate/battleofmidwayin00bate_djvu.txt"
src bates-1948.pdf "https://archive.org/download/battleofmidwayin00bate/battleofmidwayin00bate.pdf"

# The Nagumo report (ONI Review, May 1947), Tokyo time throughout.
hw nagumo-index.html Japan/IJN/rep/Midway/Nagumo/index.html

# US reports (zone +10 in the carriers' reports, zone +12 in CinCPac's).
hw hw-midway-cincpac.html USN/rep/Midway/Midway-CinCPac.html
hw hw-midway-carriers.html USN/rep/Midway/Midway-Carriers.html
hw hw-midway-cruisers.html USN/rep/Midway/Midway-Cruisers.html
hw hw-desron6.html USN/rep/Midway/Midway-DesRon6.html
hw hw-cv5-midway.html USN/ships/logs/CV/cv5-Midway.html
hw hw-cv6-midway.html USN/ships/logs/CV/cv6-Midway.html
hw hw-cv8-midway.html USN/ships/logs/CV/cv8-Midway.html
hw hw-dd412-midway.html USN/ships/logs/DD/dd412-Midway.html

# Nautilus, 4-5 June, from her patrol report (Naval Submarine League, 1992).
src nsl-nautilus-1992.html "https://archive.navalsubleague.org/?p=1765"

# combinedfleet.com records (local Midway times for 4 June; Tully).
cf cf-akagi.html Akagi.htm
cf cf-kaga.html kaga.htm
cf cf-soryu.html soryu.htm
cf cf-hiryu.html hiryu.htm
cf cf-mikuma_t.html mikuma_t.htm
cf cf-mogami_t.html mogami_t.htm
cf cf-tone_t.html tone_t.htm
cf cf-chikuma_t.html chikuma_t.htm
cf cf-nagara_t.html nagara_t.htm
cf cf-I-168.html I-168.htm

# Wikipedia: sinking and wreck positions, the atolls.
wp Japanese_aircraft_carrier_Akagi_ "Japanese_aircraft_carrier_Akagi"
wp Japanese_aircraft_carrier_Kaga_ "Japanese_aircraft_carrier_Kaga"
wp Japanese_aircraft_carrier_S_C5_8Dry_C5_AB_ "Japanese_aircraft_carrier_S%C5%8Dry%C5%AB"
wp Japanese_aircraft_carrier_Hiry_C5_AB_ "Japanese_aircraft_carrier_Hiry%C5%AB"
wp USS_Yorktown__CV-5__ "USS_Yorktown_(CV-5)"
wp USS_Hammann__DD-412__ "USS_Hammann_(DD-412)"
wp Japanese_cruiser_Mikuma_ "Japanese_cruiser_Mikuma"
wp USS_Nautilus__SS-168__ "USS_Nautilus_(SS-168)"
wp Japanese_submarine_I-168_ "Japanese_submarine_I-168"
wp Battle_of_Midway_ "Battle_of_Midway"
wp Midway_Atoll_ "Midway_Atoll"
wp Kure_Atoll_ "Kure_Atoll"
wp Henderson_Field__Midway_Atoll__ "Henderson_Field_(Midway_Atoll)"
