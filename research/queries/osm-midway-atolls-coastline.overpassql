/* Coastline, reefs, islands, beaches and lagoon water of Midway Atoll,
   Kure Atoll and Pearl and Hermes Atoll (three boxes, south,west,north,east).
   For research/notes/topography.md, section 4. ODbL: (c) OpenStreetMap contributors. */
[out:json][timeout:180];
(
  nwr["natural"~"^(coastline|reef|beach|sand|shoal|bare_rock|water|bay|strait|wetland)$"](28.17,-177.46,28.30,-177.29);
  nwr["place"~"^(island|islet|archipelago)$"](28.17,-177.46,28.30,-177.29);
  nwr["natural"~"^(coastline|reef|beach|sand|shoal|bare_rock|water|bay|strait|wetland)$"](28.36,-178.42,28.47,-178.26);
  nwr["place"~"^(island|islet|archipelago)$"](28.36,-178.42,28.47,-178.26);
  nwr["natural"~"^(coastline|reef|beach|sand|shoal|bare_rock|water|bay|strait|wetland)$"](27.72,-176.08,27.98,-175.68);
  nwr["place"~"^(island|islet|archipelago)$"](27.72,-176.08,27.98,-175.68);
);
out geom;
