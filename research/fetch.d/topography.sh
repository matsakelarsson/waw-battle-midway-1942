#!/bin/sh
# --- Topography (notes/topography.md): Midway Atoll, Kure Atoll, Pearl and
# Hermes Atoll, and the sea floor round them, June 1942.
# Depths: NOAA NCEI ETOPO 2022 15 arc-second surface elevation (CC0-1.0), four
# tiles cut by OPeNDAP to the frame with a 25 % margin: 26.9-33.1 N, 177.5 E-173.0 W (continuous longitudes -182.5..-173.0);
# research/bathy.mjs joins them into downloads/bathy/bathy.{bin,json}.
# Land heights: the three Copernicus GLO-30 tiles that hold the atolls, into
# ../.terrain-cache/ (the cache tools/terrain.mjs reads).
# Islands, reefs, runways: OpenStreetMap (ODbL), queries/osm-midway-*.overpassql.
# Places: Wikipedia articles (wikitext) and Wikidata coordinates (CC0).
# Skips files already present unless REFETCH=1; stops on the first failure.
set -e
cd "$(dirname "$0")/.."
mkdir -p downloads/bathy
UA="battle-map-research/1.0"
topo_src() { # topo_src <file> <url>
  if [ -s "downloads/$1" ] && [ -z "$REFETCH" ]; then return 0; fi
  curl -gfsSL --retry 3 --retry-delay 20 -A "$UA" -o "downloads/$1" "$2" || { echo "fetch failed: $2" >&2; exit 1; }
  [ -s "downloads/$1" ] || { echo "fetch gave nothing: $2" >&2; exit 1; }
  echo "downloads/$1"
}
# A Wikipedia article's wikitext (redirects followed), as topo-wp-<lang>-<file>.wikitext.
topo_wp() { # topo_wp <lang> <file> <title>
  f="downloads/topo-wp-$1-$2.wikitext"
  if [ -s "$f" ] && [ -z "$REFETCH" ]; then return 0; fi
  sleep 3   # Wikipedia answers 429 to quick runs of requests
  curl -fsSG --retry 4 --retry-delay 60 -A "$UA" "https://$1.wikipedia.org/w/api.php" \
    --data-urlencode action=query --data-urlencode prop=revisions --data-urlencode rvprop=content \
    --data-urlencode rvslots=main --data-urlencode redirects=1 --data-urlencode format=json \
    --data-urlencode formatversion=2 --data-urlencode "titles=$3" -o "$f.json" || { echo "fetch failed: $1 $3" >&2; exit 1; }
  python3 -I -c '
import json, sys
p = json.load(open(sys.argv[1]))["query"]["pages"][0]
if "revisions" not in p: print("no such article (skipped): " + p["title"], file=sys.stderr); sys.exit(3)
open(sys.argv[2], "w").write(p["revisions"][0]["slots"]["main"]["content"])' "$f.json" "$f" && echo "$f" || [ $? -eq 3 ] || exit 1
  rm -f "$f.json"
}
# An Overpass query from queries/ into downloads/ (same name, .json).
# overpass-api.de did not answer while this was written; the mail.ru mirror did.
topo_osm() { # topo_osm <name>
  if [ -s "downloads/$1.json" ] && [ -z "$REFETCH" ]; then return 0; fi
  curl -fsS --retry 3 --retry-delay 30 -m 300 -A "$UA" --data-urlencode "data@queries/$1.overpassql" \
    ${OVERPASS:-https://maps.mail.ru/osm/tools/overpass/api/interpreter} -o "downloads/$1.json" || { echo "fetch failed: overpass $1" >&2; exit 1; }
  head -c 400 "downloads/$1.json" | grep -q '"elements"' || { echo "overpass gave no data: $1" >&2; rm -f "downloads/$1.json"; exit 1; }
  echo "downloads/$1.json"
}

# Depths. ETOPO 2022 15s tiles are named by their north-west corner and their
# lat axis runs south to north (cell centres at (k + 0.5) / 240 degrees from
# the tile's south and west edges). Index ranges for 26.9-33.1 N and
# 177.5 E-173.0 W:
#   N30 tiles (15-30 N): rows 2856..3599 (26.9-30.0); N45 tiles (30-45 N): rows 0..743 (30.0-33.1)
#   E165 tiles (165-180 E): cols 3000..3599 (177.5-180); W180 tiles (180-165 W): cols 0..1679 (180-173 W)
# OPeNDAP binary (.dods: the DDS, "Data:", then big-endian XDR arrays).
ET=https://www.ngdc.noaa.gov/thredds/dodsC/global/ETOPO2022/15s/15s_surface_elev_netcdf
topo_src bathy/etopo2022-N30E165.dods "$ET/ETOPO_2022_v1_15s_N30E165_surface.nc.dods?z[2856:1:3599][3000:1:3599]"
topo_src bathy/etopo2022-N30W180.dods "$ET/ETOPO_2022_v1_15s_N30W180_surface.nc.dods?z[2856:1:3599][0:1:1679]"
topo_src bathy/etopo2022-N45E165.dods "$ET/ETOPO_2022_v1_15s_N45E165_surface.nc.dods?z[0:1:743][3000:1:3599]"
topo_src bathy/etopo2022-N45W180.dods "$ET/ETOPO_2022_v1_15s_N45W180_surface.nc.dods?z[0:1:743][0:1:1679]"
# The ETOPO 2022 metadata: a tile's attributes (vertical datum EGM2008) and the
# collection's ISO record (licence CC0-1.0, "Cite as" wording).
topo_src bathy/etopo2022-N30W180.das "$ET/ETOPO_2022_v1_15s_N30W180_surface.nc.das"
topo_src bathy/etopo2022-collection-iso.xml "https://www.ncei.noaa.gov/metadata/geoportal/rest/metadata/item/gov.noaa.ngdc.mgg.dem:etopo_2022/xml"
# NWHI multibeam synthesis, 60 m (HURL, v7, via PacIOOS ERDDAP), every second
# cell (about 120 m) round Midway, 28.10-28.35 N, 177.50-177.20 W, as CSV, to
# check ETOPO on the atoll slope (not used by bathy.mjs).
topo_src bathy/hurl-nwhi-60m-midway.csv "https://pae-paha.pacioos.hawaii.edu/erddap/griddap/hurl_bathy_60m_nwhi.csv?elev[(28.10):2:(28.35)][(-177.50):2:(-177.20)]"
node bathy.mjs

# Land heights: GLO-30 tiles (lower-left corner names): Midway N28 W178, Kure
# N28 W179, Pearl and Hermes N27 W176. All three exist (HEAD 200, 2026-12-14).
mkdir -p ../.terrain-cache
for t in N28_00_W178_00 N28_00_W179_00 N27_00_W176_00; do
  n="Copernicus_DSM_COG_10_${t}_DEM"
  if [ -s "../.terrain-cache/$n.tif" ] && [ -z "$REFETCH" ]; then continue; fi
  curl -fsSL --retry 3 -A "$UA" -o "../.terrain-cache/$n.tif" "https://copernicus-dem-30m.s3.amazonaws.com/$n/$n.tif" || { echo "fetch failed: $n" >&2; exit 1; }
  echo "../.terrain-cache/$n.tif"
done

# Wikidata coordinates (CC0) of the atolls and islands, by English Wikipedia titles.
if [ ! -s downloads/topo-wikidata.json ] || [ -n "$REFETCH" ]; then
  curl -fsSG --retry 4 --retry-delay 60 -A "$UA" https://www.wikidata.org/w/api.php \
    --data-urlencode action=wbgetentities --data-urlencode sites=enwiki --data-urlencode format=json \
    --data-urlencode "props=claims|sitelinks" --data-urlencode sitefilter=enwiki \
    --data-urlencode "titles=Midway Atoll|Kure Atoll|Pearl and Hermes Atoll|Henderson Field (Midway Atoll)|Henderson Field (East Midway)|Naval Air Facility Midway Island|World War II Facilities at Midway|Hancock Seamount" \
    -o downloads/topo-wikidata.json || { echo "fetch failed: wikidata" >&2; exit 1; }
  echo downloads/topo-wikidata.json
fi
# Wikipedia articles.
topo_wp en midway-atoll "Midway Atoll"
topo_wp en henderson-field "Henderson Field (Midway Atoll)"
topo_wp en henderson-east "Henderson Field (East Midway)"
topo_wp en naf-midway "Naval Air Facility Midway Island"
topo_wp en kure "Kure Atoll"
topo_wp en pearl-hermes "Pearl and Hermes Atoll"
topo_wp en nwhi "Northwestern Hawaiian Islands"
topo_wp en hawaiian-emperor "Hawaiian–Emperor seamount chain"
topo_wp en he-volcanoes "List of volcanoes in the Hawaiian–Emperor seamount chain"
topo_wp en hancock "Hancock Seamount"
topo_wp en battle-midway "Battle of Midway"
topo_wp en 6th-defense "6th Defense Battalion"
topo_wp en ww2-facilities "World War II Facilities at Midway"
# Period and official texts (HyperWar transcriptions of US Government works,
# public domain), as HTML, and the maps of the Marine monograph (GIF images).
#  topo-heinl-*.html   R. D. Heinl, Marines at Midway (USMC Historical Section, 1948)
#  topo-bases-22.html  Bureau of Yards and Docks, Building the Navy's Bases in
#                      World War II, vol. 2 (1947), ch. 22 (Midway section)
#  topo-oni-cn-*.html  ONI, The Battle of Midway (Combat Narrative, 1943)
HW=https://www.ibiblio.org/hyperwar
for c in 1 2 3 4 I II; do topo_src "topo-heinl-$c.html" "$HW/USMC/Midway/USMC-M-Midway-$c.html"; done
for m in 0 1 2; do topo_src "topo-heinl-map-$m.gif" "$HW/USMC/Midway/maps/USMC-M-Midway-$m.gif"; done
# The same monograph scanned (Internet Archive MarinesAtMidway, public domain
# mark): its OCR text, and Map 1 "Midway Islands, June, 1942" (leaf n25, face
# p. 18) as a 7576 px wide JPEG, which research/map1942_mask.py and
# research/map1942.mjs read for the 1942 outlines and marks.
topo_src topo-ia-MarinesAtMidway.txt https://archive.org/download/MarinesAtMidway/MarinesAtMidway_djvu.txt
topo_src topo-heinl-map1-ia.jpg "https://archive.org/download/MarinesAtMidway/page/n25_w4000.jpg"
topo_src topo-bases-22.html "$HW/USN/Building_Bases/bases-22.html"
topo_src topo-oni-cn-index.html "$HW/USN/USN-CN-Midway/index.html"
# OpenStreetMap.
topo_osm osm-midway-atolls-coastline
topo_osm osm-midway-features
