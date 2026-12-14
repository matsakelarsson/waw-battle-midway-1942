#!/bin/sh
# Sources for notes/chronology.md, notes/time-of-day.md and notes/weather.md
# (Battle of Midway, 3-7 June 1942). Saved in downloads/chronology/.
#
#   cn-*.html        ONI, The Battle of Midway, June 3-6, 1942, Combat
#                    Narrative (1943), HyperWar. Zone +12.
#   hw-cincpac.html  CinCPac (Nimitz), report of 28 June 1942. Zone +12.
#   hw-cruisers.html Fletcher, ComCruPac report. Zone +10.
#   hw-cv5/6/8.html  Yorktown, Enterprise and Hornet action reports. Zone +10.
#   hw-nagumo-*.html The Japanese Story of the Battle of Midway (ONI Review,
#                    May 1947): Nagumo's report, log and Tables 1-8. Tokyo time.
#   heinl-*.html     R. D. Heinl, Marines at Midway (USMC 1948), ch. 1-4
#                    (ch. 4 is the battle). Zone +12.
#   cf-*.html        Tully and others, tabular records of movement,
#                    combinedfleet.com (Akagi, Kaga, Soryu, Hiryu, Tone,
#                    Chikuma, Mikuma, Mogami, Arashi, I-168). Local time.
#   isom-2000.html   D. Isom, "The Battle of Midway: Why the Japanese Lost",
#                    Naval War College Review 53/3 (2000), copy at holtz.org.
#   morison-iv.txt   Morison, History of US Naval Operations in WWII, vol. IV
#                    (1949), Internet Archive text. Zone +12.
#   bates-1948.txt   Bates, The Battle of Midway including the Aleutian Phase
#                    (Naval War College 1948), Internet Archive text. Zone +12.
#   wp-*.wikitext    English Wikipedia, raw wikitext.
#
# The .txt beside each .html was made from it with a small HTML-to-text
# script (python3 -I), not kept; any converter will do.
#
# Not fetched, and why: Parshall & Tully, Shattered Sword (2005), and their
# NWC Review article (digital-commons.usnwc.edu and core.ac.uk refuse
# scripted downloads, 403); the NHHC H-Grams and Midway pages
# (history.navy.mil gave 404 or a certificate error); the Internet Archive
# copies of Fuchida, Lord, Prange, Lundstrom, Symonds and Mrazek (lending
# only).
#
# Skips files already present unless REFETCH=1; stops on the first failure.
set -e
cd "$(dirname "$0")/.."
mkdir -p downloads/chronology
UA="battle-map-research/1.0"
src() { # src <file> <url>
  if [ -s "downloads/chronology/$1" ] && [ -z "$REFETCH" ]; then return 0; fi
  curl -fsSL --retry 5 --retry-delay 30 -A "$UA" -o "downloads/chronology/$1" "$2" || { echo "fetch failed: $2" >&2; exit 1; }
  [ -s "downloads/chronology/$1" ] || { echo "fetch gave nothing: $2" >&2; exit 1; }
  echo "downloads/chronology/$1"
  FETCHED=1
}
ia() { # ia <file> <identifier> [<file in the item, URL-encoded>]
  src "$1" "https://archive.org/download/$2/${3:-$2_djvu.txt}"
}
chron_wp() { # chron_wp <file stem> <title, URL-encoded>: wikitext
  FETCHED=
  src "wp-$1.wikitext" "https://en.wikipedia.org/w/index.php?title=$2&action=raw"
  [ -z "$FETCHED" ] || sleep 10 # Wikipedia limits the request rate
}

HW=https://www.ibiblio.org/hyperwar
src cn-index.html "$HW/USN/USN-CN-Midway/index.html"
for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14; do
  src "cn-$i.html" "$HW/USN/USN-CN-Midway/USN-CN-Midway-$i.html"
done
src hw-cincpac.html "$HW/USN/rep/Midway/Midway-CinCPac.html"
src hw-cruisers.html "$HW/USN/rep/Midway/Midway-Cruisers.html"
src hw-cv5.html "$HW/USN/ships/logs/CV/cv5-Midway.html"
src hw-cv6.html "$HW/USN/ships/logs/CV/cv6-Midway.html"
src hw-cv8.html "$HW/USN/ships/logs/CV/cv8-Midway.html"
src hw-nagumo-index.html "$HW/Japan/IJN/rep/Midway/Nagumo/index.html"
for i in 1 2 3 4 5 6 7 8; do
  src "hw-nagumo-table$i.html" "$HW/Japan/IJN/rep/Midway/Nagumo/Table$i.html"
done
for i in 1 2 3 4; do
  src "heinl-$i.html" "$HW/USMC/Midway/USMC-M-Midway-$i.html"
done

CF=http://www.combinedfleet.com
src cf-akagi.html "$CF/Akagi.htm"
src cf-kaga.html "$CF/kaga.htm"
src cf-soryu.html "$CF/soryu.htm"
src cf-hiryu.html "$CF/hiryu.htm"
src cf-tone.html "$CF/tone_t.htm"
src cf-chikuma.html "$CF/chikuma_t.htm"
src cf-mikuma.html "$CF/mikuma_t.htm"
src cf-mogami.html "$CF/mogami_t.htm"
src cf-arashi.html "$CF/arashi_t.htm"
src cf-i168.html "$CF/I-168.htm"

src isom-2000.html "https://holtz.org/Library/Social%20Science/History/Machine%20Age/Battle%20of%20Midway%20-%20Isom%202000.htm"
ia morison-iv.txt husno-volume-iv-coral-sea-midway-and-submarine-actions-may-1942-august-1942 "HUSNO%20-%20Volume%20IV%20-%20Coral%20Sea%2C%20Midway%20and%20Submarine%20Actions%2C%20May%201942-August%201942_djvu.txt"
ia bates-1948.txt battleofmidwayin00bate

chron_wp Battle_of_Midway "Battle_of_Midway"
chron_wp Battle_of_Midway_order_of_battle "Battle_of_Midway_order_of_battle"
chron_wp Japanese_aircraft_carrier_Akagi "Japanese_aircraft_carrier_Akagi"
chron_wp Japanese_aircraft_carrier_Kaga "Japanese_aircraft_carrier_Kaga"
chron_wp Japanese_aircraft_carrier_S_C5_8Dry_C5_AB "Japanese_aircraft_carrier_S%C5%8Dry%C5%AB"
chron_wp Japanese_aircraft_carrier_Hiry_C5_AB "Japanese_aircraft_carrier_Hiry%C5%AB"
chron_wp Japanese_cruiser_Mikuma "Japanese_cruiser_Mikuma"
chron_wp Japanese_cruiser_Mogami__281934_29 "Japanese_cruiser_Mogami_%281934%29"
chron_wp Japanese_cruiser_Tone__281937_29 "Japanese_cruiser_Tone_%281937%29"
chron_wp Japanese_submarine_I_168 "Japanese_submarine_I-168"
chron_wp USS_Yorktown__28CV_5_29 "USS_Yorktown_%28CV-5%29"
chron_wp USS_Hornet__28CV_8_29 "USS_Hornet_%28CV-8%29"
chron_wp USS_Hammann__28DD_412_29 "USS_Hammann_%28DD-412%29"
chron_wp USS_Nautilus__28SS_168_29 "USS_Nautilus_%28SS-168%29"
chron_wp Richard_Halsey_Best "Richard_Halsey_Best"
chron_wp Lofton_R__Henderson "Lofton_R._Henderson"
