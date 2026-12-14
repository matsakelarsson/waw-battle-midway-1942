#!/bin/sh
# --- Forces and people (notes/forces.md, notes/people.md): the US action
# reports as HyperWar prints them (CinCPac's report of 28 June 1942, Spruance's
# TF16 report, the Enterprise, Hornet, Yorktown and Hammann reports, Commander
# Cruisers' and DesRon 6's reports, the prisoner interrogations), the ONI
# Combat Narrative "The Battle of Midway" (1943), Heinl's "Marines at Midway"
# (USMC Historical Section 1948), the USSBS Campaigns of the Pacific War ch. 5,
# Craven & Cate vol. 1 (AAF at Midway), the ONI translation of Nagumo's report
# ("The Japanese Story of the Battle of Midway", OPNAV P32-1002, 1947);
# Tully's tabular records of movement (combinedfleet.com) for each Japanese
# ship that came near; Wikipedia on the battle, its order of battle, and each
# ship, person and aircraft type (wikitext through the API, up to 50 pages a
# request).
# Saves under downloads/forces/. Skips files already present unless
# REFETCH=1; stops on the first failure.
set -e
cd "$(dirname "$0")/.."
mkdir -p downloads/forces
UA="battle-map-research/1.0"
src() { # src <file> <url>
  if [ -s "downloads/forces/$1" ] && [ -z "$REFETCH" ]; then return 0; fi
  curl -fsSL --retry 5 --retry-delay 30 -A "$UA" -o "downloads/forces/$1" "$2" || { echo "fetch failed: $2" >&2; exit 1; }
  [ -s "downloads/forces/$1" ] || { echo "fetch gave nothing: $2" >&2; exit 1; }
  echo "downloads/forces/$1"
  FETCHED=1
}
hw() { # hw <path under ibiblio.org/hyperwar/>: saved as hw-<path with / as _>
  src "hw-$(echo "$1" | tr '/' '_')" "https://www.ibiblio.org/hyperwar/$1"
  sleep 1
}
cf() { # cf <page>: a combinedfleet.com tabular record of movement (Tully et al.)
  src "cf-$1" "https://www.combinedfleet.com/$1"
  sleep 1
}
wp() { # wp <file stem> <title, URL-encoded>: English Wikipedia wikitext
  FETCHED=
  src "wpen-$1.wikitext" "https://en.wikipedia.org/w/index.php?title=$2&action=raw"
  [ -z "$FETCHED" ] || sleep 5
}
wpbatch() { # wpbatch <file> <titles joined by |, URL-encoded>: wikitext of up to 50 pages in one JSON
  FETCHED=
  src "$1" "https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&formatversion=2&redirects=1&titles=$2"
  [ -z "$FETCHED" ] || sleep 10
}

# US reports and official narratives (HyperWar).
hw USN/rep/Midway/Midway-CinCPac.html          # Nimitz to King, 28 June 1942, with the Midway (Simard) and air unit summaries
hw USN/rep/Midway/Midway-Carriers.html         # Spruance, TF16 report, 16 June 1942
hw USN/rep/Midway/Midway-Cruisers.html         # Commander Cruisers (Fletcher's TF17 narrative)
hw USN/rep/Midway/Midway-DesRon6.html
hw USN/rep/Midway/Midway-Interrogations.html   # the Hiryu survivors picked up by Ballard
hw USN/ships/logs/CV/cv5-Midway.html           # Yorktown (Buckmaster)
hw USN/ships/logs/CV/cv6-Midway.html           # Enterprise (Murray)
hw USN/ships/logs/CV/cv8-Midway.html           # Hornet (Mitscher)
hw USN/ships/logs/DD/dd412-Midway.html         # Hammann's loss
hw Japan/IJN/rep/Midway/Nagumo/index.html      # Nagumo's report, ONI translation 1947
hw AAF/USSBS/PTO-Campaigns/USSBS-PTO-5.html
hw USMC/I/USMC-I-V-1.html                      # USMC official history vol. 1, part V
hw USN/USN-CN-Midway/index.html
for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14; do hw USN/USN-CN-Midway/USN-CN-Midway-$i.html; done
hw USMC/USMC-M-Midway.html
for s in 1 2 3 4 I II III IV V VI VII VIII; do hw USMC/Midway/USMC-M-Midway-$s.html; done
hw AAF/I/AAF-I-12.html                         # Craven & Cate vol. 1 ch. 12 (the B-17s and B-26s)

# Tully's TROMs (times there are Midway local, as in Shattered Sword).
for p in Akagi.htm kaga.htm soryu.htm hiryu.htm haruna.htm Kirishima.htm tone_t.htm chikuma_t.htm \
  nagara_t.htm nowaki_t.htm arashi_t.htm hagika_t.htm maikaz_t.htm kazagu_t.htm yugumo_t.htm \
  makigu_t.htm urakaz_t.htm isokaz_t.htm tanika_t.htm hamaka_t.htm akigum_t.htm \
  mikuma_t.htm mogami_t.htm kumano_t.htm suzuya_t.htm asashi_t.htm I-168.htm \
  atully01.htm atully04.htm atully07.htm MidwayFind.htm; do cf "$p"; done

# Wikipedia: the battle, its order of battle, the ships, people and aircraft.
wp Battle_of_Midway "Battle_of_Midway"
wp Midway_order_of_battle "Battle_of_Midway_order_of_battle"
wpbatch wpen-ships-us.json "USS_Enterprise_(CV-6)|USS_Hornet_(CV-8)|USS_Yorktown_(CV-5)|USS_New_Orleans_(CA-32)|USS_Minneapolis_(CA-36)|USS_Vincennes_(CA-44)|USS_Northampton_(CA-26)|USS_Pensacola_(CA-24)|USS_Atlanta_(CL-51)|USS_Astoria_(CA-34)|USS_Portland_(CA-33)|USS_Phelps_(DD-360)|USS_Worden_(DD-352)|USS_Monaghan_(DD-354)|USS_Aylwin_(DD-355)|USS_Balch_(DD-363)|USS_Conyngham_(DD-371)|USS_Benham_(DD-397)|USS_Ellet_(DD-398)|USS_Maury_(DD-401)|USS_Hammann_(DD-412)|USS_Hughes_(DD-410)|USS_Morris_(DD-417)|USS_Anderson_(DD-411)|USS_Russell_(DD-414)|USS_Gwin_(DD-433)|USS_Vireo_(AM-52)|USS_Fulton_(AS-11)|USS_Dewey_(DD-349)|USS_Monssen_(DD-436)|USS_Cimarron_(AO-22)|USS_Platte_(AO-24)"
wpbatch wpen-subs-us.json "USS_Nautilus_(SS-168)|USS_Grouper_(SS-214)|USS_Tambor_(SS-198)|USS_Trout_(SS-202)|USS_Grayling_(SS-209)|USS_Gudgeon_(SS-211)|USS_Cachalot_(SS-170)|USS_Flying_Fish_(SS-229)|USS_Dolphin_(SS-169)|USS_Gato_(SS-212)|USS_Grenadier_(SS-210)|USS_Cuttlefish_(SS-171)|USS_Pike_(SS-173)|USS_Tarpon_(SS-175)|USS_Narwhal_(SS-167)|USS_Plunger_(SS-179)|USS_Trigger_(SS-237)|USS_Growler_(SS-215)|USS_Finback_(SS-230)|USS_Ballard_(AVD-10)|USS_Thornton_(AVD-11)"
wpbatch wpen-ships-japanese.json "Japanese_aircraft_carrier_Akagi|Japanese_aircraft_carrier_Kaga|Japanese_aircraft_carrier_S%C5%8Dry%C5%AB|Japanese_aircraft_carrier_Hiry%C5%AB|Japanese_battleship_Haruna|Japanese_battleship_Kirishima|Japanese_cruiser_Tone_(1937)|Japanese_cruiser_Chikuma_(1938)|Japanese_cruiser_Nagara|Japanese_destroyer_Nowaki_(1940)|Japanese_destroyer_Arashi|Japanese_destroyer_Hagikaze|Japanese_destroyer_Maikaze|Japanese_destroyer_Kazagumo|Japanese_destroyer_Y%C5%ABgumo_(1941)|Japanese_destroyer_Makigumo_(1941)|Japanese_destroyer_Urakaze_(1940)|Japanese_destroyer_Isokaze_(1939)|Japanese_destroyer_Tanikaze_(1940)|Japanese_destroyer_Hamakaze_(1940)|Japanese_destroyer_Akigumo_(1941)|Japanese_cruiser_Mikuma|Japanese_cruiser_Mogami_(1934)|Japanese_cruiser_Kumano|Japanese_cruiser_Suzuya_(1934)|Japanese_destroyer_Asashio_(1936)|Japanese_destroyer_Arashio|Japanese_submarine_I-168|Kager%C5%8D-class_destroyer|Y%C5%ABgumo-class_destroyer|Mogami-class_cruiser|Tone-class_cruiser|Kong%C5%8D-class_battlecruiser|Nagara-class_cruiser|Asashio-class_destroyer|Yorktown-class_aircraft_carrier|Sims-class_destroyer|Porter-class_destroyer|Mahan-class_destroyer|Farragut-class_destroyer|Gridley-class_destroyer|Benham-class_destroyer|Gleaves-class_destroyer|Atlanta-class_cruiser|New_Orleans-class_cruiser|Northampton-class_cruiser|Portland-class_cruiser|Pensacola-class_cruiser|Narwhal-class_submarine|Gato-class_submarine"
wpbatch wpen-aircraft.json "Grumman_F4F_Wildcat|Douglas_SBD_Dauntless|Douglas_TBD_Devastator|Grumman_TBF_Avenger|Brewster_F2A_Buffalo|Vought_SB2U_Vindicator|Boeing_B-17_Flying_Fortress|Martin_B-26_Marauder|Consolidated_PBY_Catalina|Mitsubishi_A6M_Zero|Aichi_D3A|Nakajima_B5N|Yokosuka_D4Y|Aichi_E13A|Nakajima_E8N|Elco_77-foot_PT_boat"
wpbatch wpen-people-japanese.json "Ch%C5%AB%C5%8Dichi_Nagumo|Tamon_Yamaguchi|Minoru_Genda|Mitsuo_Fuchida|Joichi_Tomonaga|Michio_Kobayashi|Taijiro_Aoki|Jisaku_Okada|Ry%C5%ABsaku_Yanagimoto|Tomeo_Kaku|Ry%C5%ABnosuke_Kusaka|Hiroaki_Abe|Yahachi_Tanabe|Takeo_Kurita|Sh%C5%8Dji_Nishimura|Isoroku_Yamamoto|Nobutake_Kond%C5%8D|Susumu_Kimura|Shigeru_Itaya|Takashige_Egusa|Shigeharu_Murata|Sanji_Iwabuchi|Hashimoto_Toshio|Shigematsu_Yasuhiro|Raizo_Tanaka|K%C5%8Dsaku_Aruga|Masaji_Suganami|Saburo_Sakai|Rokuro_Kikuchi"
wpbatch wpen-people-us-1.json "Raymond_A._Spruance|Frank_Jack_Fletcher|Miles_Browning|Marc_Mitscher|George_D._Murray|Elliott_Buckmaster|C._Wade_McClusky|Richard_Halsey_Best|Wilmer_Earl_Gallaher|John_C._Waldron|George_H._Gay_Jr.|Eugene_E._Lindsey|Lance_Edward_Massey|John_Thach|Maxwell_Leslie|Stanhope_C._Ring|Samuel_G._Mitchell|Lofton_R._Henderson|Benjamin_W._Norris|Richard_E._Fleming|Floyd_B._Parks|Langdon_K._Fieberling|Walter_C._Sweeney_Jr.|William_H._Brockman_Jr.|N._Jack_Kleiss|Samuel_Adams_(naval_officer)|Howard_P._Ady|Chester_W._Nimitz|Cyril_Simard|Joseph_Rochefort|James_Gray_(naval_aviator)|William_R._Hollingsworth|Robert_R._Ruehlow|Thomas_F._Cheek|Bill_Esders|Harry_Corl|Lloyd_Childers|Norman_Francis_Vandivier|William_Ault|Clayton_E._Fisher|James_Muri|Louis_Lindsey|Wallace_C._Short|James_E._Collins_Jr.|Albert_K._Earnest|Clarence_Dickinson|John_Ford|Bert_Earnest|Roy_Pearson_Gee|Pete_Halsey"
wpbatch wpen-people-2.json "Ch%C5%ABichi_Nagumo|Ryusaku_Yanagimoto|Max_Leslie|Norman_Kleiss|Bruno_Gaido|Wesley_Osmus|Frank_O'Flaherty|Marion_Carl|Logan_C._Ramsey|Edwin_T._Layton|Tameichi_Hara|Francis_Massie_(aviator)|Harold_J._Bauer|John_Ford|Wilmer_E._Gallaher|Samuel_Adams_(Navy_officer)|Thomas_J._Eccles"

# Morison, History of US Naval Operations in WWII, vol. IV (1949; 1958 printing):
# Midway pp. 69-159, with the task organization (pp. 90-93) and the losses.
src morison-4.txt "https://archive.org/download/husno-volume-iv-coral-sea-midway-and-submarine-actions-may-1942-august-1942/HUSNO%20-%20Volume%20IV%20-%20Coral%20Sea%2C%20Midway%20and%20Submarine%20Actions%2C%20May%201942-August%201942_djvu.txt"
# The Sims-class articles take length, beam and speed from templates.
wpbatch wpen-sims-templates.json "Template:Sims_class_destroyer_length|Template:Sims_class_destroyer_beam|Template:Sims_class_destroyer_speed|Template:Sims_class_destroyer_complement|Template:Sims_class_destroyer_displacement"
# Variant data the English aircraft articles lack (D3A1, D4Y1, B-17E, SBD-3):
# the Japanese articles' tables by model, and the English variant articles.
FETCHED=
src wpja-aircraft.json "https://ja.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&formatversion=2&redirects=1&titles=%E4%B9%9D%E4%B9%9D%E5%BC%8F%E8%89%A6%E4%B8%8A%E7%88%86%E6%92%83%E6%A9%9F|%E5%BD%97%E6%98%9F_(%E8%88%AA%E7%A9%BA%E6%A9%9F)|%E4%B9%9D%E4%B8%83%E5%BC%8F%E8%89%A6%E4%B8%8A%E6%94%BB%E6%92%83%E6%A9%9F|%E9%9B%B6%E5%BC%8F%E8%89%A6%E4%B8%8A%E6%88%A6%E9%97%98%E6%A9%9F|%E9%9B%B6%E5%BC%8F%E6%B0%B4%E4%B8%8A%E5%81%B5%E5%AF%9F%E6%A9%9F|%E4%B9%9D%E4%BA%94%E5%BC%8F%E6%B0%B4%E4%B8%8A%E5%81%B5%E5%AF%9F%E6%A9%9F"
[ -z "$FETCHED" ] || sleep 10
wpbatch wpen-aircraft-variants.json "Boeing_B-17_Flying_Fortress_variants|Martin_B-26_Marauder_variants|Douglas_SBD_Dauntless_variants|Grumman_F4F_Wildcat_variants|Aichi_D3A_variants"
