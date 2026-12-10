# The Americas: How the Map Changed map data — source survey and per-keyframe provenance

Every edge in `src/content/topics/americas-states/data/control.json` and the dated layers `public/geo/americas-states-*.json` comes from a dataset below; nothing is drawn by hand. Reference ids `[G#]` are the same as in the topic's `data/SOURCES.md`. Full survey of candidate sources (P#, C#, rejected datasets): `docs/91-americas-map-sources.md`. Spec: `docs/91-americas-content-spec.md` §0.1, §4.

## 0. Rebuild

```bash
# raw/ (gitignored): cliopatria/cliopatria.geojson (unzipped v0.2.2 release), cshapes-2.0.geojson,
# ne_10m_admin_0_countries.geojson, ne_10m_admin_0_disputed_areas.geojson, ne_10m_admin_1_states_provinces.geojson
# (the same files as scripts/geo/europe-states/raw), ne_10m_lakes.geojson (NE v5.1.2), royce/q*.geojson (below),
# and the check plates shepherd-colonial-16c.jpg, poole-1763-colonies.jpg, shepherd-us-expansion.jpg (URLs in sources.json)
pnpm tsx scripts/geo/americas-states/inventory.ts          # Cliopatria records per frame -> raw/cliopatria-subset.geojson
pnpm tsx scripts/geo/americas-states/build-keyframes.ts    # sources.json (keyframes, OHM sets, check datasets), data/entities.json, overlap check
pnpm tsx scripts/geo/lib/ohm-export.ts --topic americas-states
pnpm tsx scripts/geo/americas-states/prepare.ts            # Royce subtraction per frame, dated layers + topic.yaml datedLayers, check views
pnpm tsx scripts/geo/lib/compose.ts --topic americas-states
pnpm tsx scripts/geo/lib/simplify.ts --topic americas-states
pnpm tsx scripts/geo/americas-states/finalize-control.ts   # certainty: approximate; ring check
pnpm tsx scripts/geo/lib/colour-holders.ts --topic americas-states --keep --write
pnpm tsx scripts/geo/lib/check.ts --topic americas-states  # docs/screenshots/americas-states/geo-K#.png
```

Royce download (2026-12-11): `https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_TribalCessionLands_01/MapServer/0/query?where=1=1&outFields=*&outSR=4326&f=geojson&geometryPrecision=4&maxAllowableOffset=0.003&orderByFields=…objectid&resultOffset=N&resultRecordCount=25` (pages of 25, the slow ones in pages of 5) into `raw/royce/q<N>.geojson`; 718 polygons (the layer's `returnCountOnly`), 717 with a cession date.

The plan is `keyframes.json` (frames, holders, labels, paint order, overlap decisions, check plates, the names of all 77 entities); `sources.json` keyframes and `data/entities.json` are generated from it. Holder options: `year`, `partsAt` / `dropPartsAt`, `minusBox`; a holder item `{ step }` is a compose step written as is (OHM, Natural Earth, the Royce subtraction). Every step is clipped to the Americas (`AMERICAS` in build-keyframes.ts: five boxes whose edges lie in open sea; they leave out Hawaii, Polynesia, Iceland, the Azores and Cape Verde). `pipeline.coast.keepHoles` (scripts/geo/lib, opt-in, other topics unchanged): mapshaper's polygon buffer drops holes, so the coast step's gap fill would have coloured the uncoloured land inside the United States; with the flag the fill inside a hole is limited to a band of `gapKm` along the hole's rim.

**Size.** All 18 frames: **1,459 KB ( 1398688 bytes;   504213 bytes gzip)**, 13,127 arcs, budget 2.5 MB (`budgetMB` 2.5, not exceeded). Fine interval 1.5 km (the finest start: the automatic search stopped at once) inside the focus boxes [−106, 7, −59, 27] (Mesoamerica, Caribbean), [−105, 25, −66, 50] (eastern US, Great Plains), [−82, −40, −44, 5] (Andes, Amazon, Río de la Plata); 20 km outside (Arctic, Patagonia, Alaska); detached parts under 30 / 1,000 km² dropped; quantisation 400,000; `rings: 2849, zero-area 0, self-crossing 0`. Deviation of the original focus-box vertices from the written boundary: p50 0.03 km, p95 7.2 km, p99 84.9 km, max 308 km (42,817 vertices; the large values are Cliopatria's own coasts and lake shores replaced by the basemap coast, and the Royce subtraction). Dated layers: us-land-cessions 107 KB, nunavut-1999 26 KB, four claim layers 2–9 KB each.

## 1. Survey (sources used)

| ref | source | licence (quoted from its page) | used for | limits for this topic |
|---|---|---|---|---|
| [G1] | **Cliopatria v0.2.2**, Seshat Global History Databank (release 2026-11-25, doi:10.1038/s41597-025-04516-9); same file as europe-states | LICENSE.md: “This data is licensed under a Creative Commons Attribution 4.0 International License … as long as you give appropriate credit … and indicate if changes were made.” | K0–K11 (all holders not listed elsewhere); Greenland K7–K12; Russian America K9–K10 (American part of the Russian Empire record) | polygons built from today's districts; colonial records are “held” estimates (interior left blank), independent states after 1810 drawn to their legal claims; no Moche, Wari, Tiwanaku, Cahokia, Muisca, Mapuche; St Croix drawn British (overpainted with the Danish West Indies) |
| [G2] | **CShapes 2.0** (GW), ETH Zürich ICR, `CShapes-2.0.geojson` | page: “… licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License.” | K12–K16 sovereign and colonial borders | starts 1886, ends 2019; no Greenland, Falklands, small Antilles, Canal Zone; draws Tacna in Peru 1886–1929 |
| [G3] | **Natural Earth 1:10m Admin 0 – Countries v5.1.2** | “All versions of Natural Earth raster + vector map data found on this website are in the public domain.” | K17 (all units); Falklands from K10; Greenland (whole) K13–K16; South Georgia, Guantánamo, small Caribbean islands K12–K16; Danish West Indies and French Guiana on K6–K11 (same islands / today's outline) | de facto boundaries; Hans Island in its pre-2022 state |
| [G4] | **Natural Earth 1:10m Admin 1 – States, Provinces v5.1.2** | as G3 | Tacna + Arica y Parinacota (Chilean-administered 1883–1929) on K12–K13; Yucatán + Campeche + Quintana Roo as the Republic of Yucatán on K10; layer `nunavut-1999` | today's units stand for the 19th-century ones (approximate) |
| [G5] | **OpenHistoricalMap**, relation sets k7–k15 (Overpass exports 2026-12-11) | copyright page: data “dedicated to the public domain under a Creative Commons CC0 dedication”; `license=*` tags in the sets: only `CC0` (r2692912) | United States 1783 / 1828 / 1848 / 1867 (r2742953, r2800462, r2800549, r2874795: `source` = Newberry AHCB [G8]); Canal Zone as the zone part of the US relations r2873299 (1914) and r2815541 (1942, 1966) (zone traced in OHM from the public-domain File:CanalZone.png); Dominion of Canada 1867 r2831017; Mosquito Reserve r2808118 (source Library of Congress g4852m.ma001018) | relations without a `source` tag are used only where no other dataset exists (Canada 1867); the Comanchería relations r2959811, r2959812, r2692912 (traced from non-public-domain maps, §2), r2841938 Chan Santa Cruz (traced from a CC SA 1.0 Commons image) and r2808080 / r2808119 Miskito Kingdom, r2841053 Yucatán, r2851143 Russian America, r2696415, r2861194 (no source) are **not** used |
| [G6] | **USFS, Tribal Lands Ceded to the United States** (Royce, *Indian Land Cessions in the United States*, 18th Annual Report of the Bureau of American Ethnology, 1899; 67 maps scanned, georeferenced and digitised), ArcGIS layer EDW_TribalCessionLands_01/0 | data.gov: licence “https://creativecommons.org/publicdomain/zero/1.0”; layer description: “may not be used to determine title, ownership, legal descriptions or boundaries”; “Seven Cession Map IDs are missing spatial representation” | subtracted from the United States on K8–K11; layer `us-land-cessions` | cessions are legal acts (removal often came later); lower 48 states only; Texas and California largely not covered; overlapping cessions (a tract is taken as ceded at its latest date); missing maps (a gap in North Dakota dropped by point) |
| [G7] | **Natural Earth 1:10m Lakes v5.1.2** | as G3 | the Great Lakes, Lake of the Woods and Lake Champlain taken out of the US outline on K8–K11 | — |
| [G8] | **Newberry Library, Atlas of Historical County Boundaries — U.S. Historical States and Territories** (2011), via OHM | Newberry metadata: “Attribution-NonCommercial-ShareAlike Creative Commons License”; OHM import page: CC0 per the Library of Congress | the US outlines of [G5] | both licences fit the NC-SA family |
| [G9] | **Natural Earth 1:10m Admin 0 – Breakaway, Disputed Areas v5.1.2** | as G3 | layers `claim-falklands-am`, `claim-south-georgia-am`, `claim-essequibo-am`, `claim-belize-am` | NE's default (de facto) view only, no national point-of-view variant |
| [G10] | Shepherd, *Historical Atlas* (1911), “The Age of Discovery 1340–1600”, Commons | Public domain | check view K3, K5 (not traced) | small scale |
| [G11] | Poole (ed.), *Historical Atlas of Modern Europe* (1902), “European colonies and dependencies c. 1763”, Commons | Public domain | check view K7 (not traced) | small scale |
| [G12] | Shepherd, “Territorial Expansion of the United States since 1803”, Commons (1908×1432) | Public domain | check view K8, K10, K11 (not traced) | legal acquisitions, not control |

Not used (survey §3): Native Land Digital (terms forbid storing and redistributing), historical-basemaps (GPL-3.0), every CC BY-SA Commons map (C1–C7: cross-check only), OHM's fictional “Kongroneria”, “Goseria”, “Pulerid”, the 1860–1862 “Kingdom of Araucanía and Patagonia”.

## 2. Keyframes

Common to all: compose.ts with `compose.lightM` 300 m; simplify.ts as in §0 (one topology for 18 frames). No frame is georeferenced from a map image: every frame is a dataset query, so there is no control-point residual. Check images `docs/screenshots/americas-states/geo-K0.png` … `geo-K17.png` (left: product; right: the raw records, an independent dataset, or a public-domain plate) were looked at on 2026-12-11. K0–K8 are `certainty: approximate` on every feature; on K9–K12 the Miskito Kingdom / Reserve and the Republic of Yucatán are approximate (finalize-control.ts). Blank land is not empty land: it is land held by peoples without a dated polygon (decision 5).

**Comanchería.** Comanchería (Comanche lands) is shown by label only, not as an area: the only dated outlines (OHM r2959811 1760–1769 and r2959812 1770–1789, traced from maps in Hämäläinen, *The Comanche Empire*, Yale 2008, pp. 63 and 79; r2692912 1790–1860, traced from “The Comanche Country and Adjacent Territory, 1860”, published 1933, copyright status unconfirmed) are tracings of maps that are not public domain, and an OHM CC0 tag on such a tracing does not make the outline reusable (CLAUDE.md: real datasets or public-domain maps registered and traced). The land is left to the holders the other sources support (Spanish / Mexican / US records) or blank; frames K7–K10 carry the note “Comanchería (Comanche lands; extent not drawn) / 科曼奇里亚（科曼奇人的土地；范围未绘出）”. The entity `comancheria` stays, without geometry, for movements and the chapters.

### K0 · −0500
Cliopatria: Olmec Civilization −650–−367 (`olmec`), Zapotec Civilization −500–−292 (`zapotec`). 2 holders. Check: raw records (same shapes).

### K1 · 0600
Cliopatria: Mayan City-States 555–849, Zapotec 510–601, Teotihuacan 106–655, Classic Veracruz 555–704. 4 holders. South America has no record (Moche, Wari, Tiwanaku: points in the chapters).

### K2 · 1000
Cliopatria: Later Mayan City-States 960–1259, Classic Veracruz 705–1110, Toltec 900–1187, Puebloans – Chaco Regional System 850–1039, Chimor 911–1187; “Viking settlements” 1000–1002 split by part: the part at Nuuk → `norse-greenland`, the part at L'Anse aux Meadows → `norse-vinland` (Iceland and Europe clipped away). 7 holders.

### K3 · 1519-01-01
Cliopatria 1519: Kingdom of Spain 1519–1520 (Caribbean, Darién), Portuguese Empire 1516–1520 (Brazilian coast posts), Aztec Triple Alliance 1502–1520, Michoacán 1497–1520, Later Mayan City-States 1519–1525, Inca Empire 1497–1533, Haudenosaunee 1450–1571. 7 holders. Check: raw records; G10. The Triple Alliance's Soconusco exclave is in the record.

### K4 · 1550
Cliopatria 1547–1551: Spanish Empire, Portuguese Empire, Inca Empire 1540–1571 (Vilcabamba, painted over Spain), Itza Mayans 1547–1563 (over Spain), Haudenosaunee. 5 holders.

### K5 · 1600
Cliopatria 1600–1608: Spanish Empire, whose single polygons containing Salvador, Rio de Janeiro, São Vicente or Natal are given to `portuguese-empire` (the europe-states K6 method; Portugal under the Spanish king 1580–1640); Jesuit Reducciones 1595–1628, Itza, Haudenosaunee. 5 holders. Check: raw records; G10.

### K6 · 1700
Cliopatria 1700–1701: Spanish, Portuguese, Jesuit Reducciones, English Colonial Empire, New France (incl. the French Antilles), Dutch Republic, Haudenosaunee 1696–1701; French Guiana = NE France part at Cayenne. 7 holders. Overlap: Belize coast (Spain/England) drawn English.

### K7 · 1763-02-10
Cliopatria 1763–1768: Spanish, Portuguese (to the 1750 treaty line: label “claimed”), Jesuit Reducciones, British Colonial Empire (incl. the Mosquito Coast), First French colonial empire, Dutch Republic, Greenland (Danish trading stations), Haudenosaunee; Danish West Indies (NE US Virgin Islands); French Guiana (NE); Comanchería by label only (§2). 8 holders. Check: G11; raw records. Spanish Louisiana west of the Mississippi is not in the Spanish record (claim without control) and stays blank.

### K8 · 1783-09-03
United States = OHM r2742953 (Newberry) − (Royce tracts ceded after 1783-09-03, grown 12 km) − Great Lakes / Lake of the Woods / Lake Champlain (G7). Cliopatria 1783–1787: Spanish, Portuguese, British, First French colonial empire (incl. Demerara, held 1782–1784), Dutch, Greenland, Vermont Republic 1783–1790; Haudenosaunee record 1778–1782 (nearest, holder reads 1782) over the US; Danish West Indies, French Guiana (NE); Comanchería by label only. 9 holders. Royce starts in 1784, so every Royce tract is still “to come” on this date: the US is drawn as the land east of the Royce tracts. Check: OHM US; G12; raw records.

### K9 · 1828-08-28
United States = OHM r2800462 − Royce (582 tracts still to come) − lakes − the Oregon Country north of 49° (joint occupation under the 1818 convention; parts at three points and a box over the north coast islands) − a Royce gap in North Dakota (part at [−100.4, 47.4]). Cliopatria 1828: British, Federated Republic of Mexico, United Provinces of Central America, Gran Colombia, Peru, Bolivia, Chile, Río de la Plata (`argentina`), Paraguay, Uruguay, Empire of Brazil, Republic of Haiti (whole island), Spanish Empire (Cuba, Puerto Rico), Bourbon Kingdom of France, Netherlands Antilles, Greenland, Russian Empire (American part minus Chukotka box [−180, 64.3, −168.98, 72]: Russian America incl. Fort Ross); Danish West Indies, French Guiana (NE); Comanchería by label only. 18 holders. Check: OHM US; raw records.

### K10 · 1848-05-30
United States = OHM r2800549 (in force from the treaty's proclamation 1848-07-04; ratifications were exchanged on the frame date) − Royce (454 to come) − lakes − the North Dakota gap. Cliopatria 1848: British (minus the Falklands part, re-added from NE with the claim label), Second Federal Republic of Mexico, Central American republics, New Granada, Venezuela, Ecuador, Peru, Bolivia, Chile, Argentine Confederation, Paraguay, Uruguay, Empire of Brazil, Haiti, Dominican Republic, Spanish Empire, French Second Republic, Netherlands Antilles, Greenland, Russian Empire (American part), Mosquito Kingdom 1853–1859 (nearest record, over the British record); Republic of Yucatán = NE admin-1 Yucatán + Campeche + Quintana Roo (approximate); Comanchería by label only. 27 holders.

### K11 · 1867-10-18
United States = OHM r2874795 incl. Alaska (transferred at Sitka on the frame date) − Royce (247 to come) − lakes. Dominion of Canada = OHM r2831017 (no `source` tag; the only dated polygon of the four provinces). Cliopatria 1866–1867: British (BC, Newfoundland, PEI, Caribbean; Rupert's Land is not in the record and stays blank), Second Mexican Empire record as `mexico` (republic restored June 1867), Central America, Colombia, Venezuela, Ecuador, Peru, Bolivia, Chile, Argentina, Paraguay, Uruguay, Brazil, Haiti, Dominican Republic, Spain, Second French Empire, Netherlands Antilles, Greenland; Mosquito Reserve OHM r2808118; Falklands, Danish West Indies, French Guiana (NE). 26 holders. Not drawn: Chan Santa Cruz (only dataset traced from a CC SA image).

### K12 · 1890-01-01
CShapes 1890-01-01 by GW code (Alaska GW 3; Newfoundland GW 21 as `newfoundland`; colonies to their powers); Tacna + Arica (NE admin-1 ∩ CShapes Peru/Chile) → `chile`; Mosquito Reserve OHM r2808118; Greenland Cliopatria 1885–1894 (coastal); Falklands, Bermuda, Caymans, Turks and Caicos, BVI, Anguilla, Montserrat and the Leeward/Windward islands (NE) → `british-empire`; Aruba, Curaçao, Sint Maarten → `dutch-empire`; Saint-Martin, Saint-Barthélemy, Saint-Pierre-et-Miquelon → `french-empire`; US Virgin Islands → `danish-empire`. 27 holders.

### K13 · 1914-07-28
As K12 on CShapes 1914-07-28, plus Panama (GW 95), Cuba, Puerto Rico → `united-states`; Canal Zone (OHM r2873299 ∩ box over the isthmus); Guantánamo (NE lease unit); Greenland whole island (NE); South Georgia (NE). 27 holders.

### K14 · 1942-01-29
CShapes 1942-01-29 (Rio Protocol line; Chaco peace; Inini → `french-empire`); Canal Zone from r2815541 (zone unchanged 1935–1979); US Virgin Islands → `united-states`. 27 holders.

### K15 · 1966-11-30
CShapes 1966-11-30 (Jamaica, Trinidad and Tobago, Guyana, Barbados independent; Newfoundland in Canada); France, Netherlands and Denmark as holders from here; Canal Zone r2815541. 30 holders.

### K16 · 1983-09-19
CShapes 1983-09-19 (Bahamas, Suriname, Belize independent; Canal Zone returned 1979: Panama, label); the six small island states from NE; `united-kingdom` for the British territories. 39 holders.

### K17 · 2025-12-31
Natural Earth admin-0 for every unit in the Americas: 35 states + dependencies to their sovereign (US: Puerto Rico, US Virgin Islands, Guantánamo; UK: Falklands, South Georgia, six Caribbean territories; France: French Guiana, Guadeloupe, Martinique, Saint-Martin, Saint-Barthélemy, Saint-Pierre-et-Miquelon; Netherlands: Aruba, Curaçao, Sint Maarten; Denmark: Greenland). Essequibo stays inside Guyana (NE de facto). 39 holders (over the 30 guideline: the key folds the smallest, spec G1). Check: NE as published.

### Dated layers
- `us-land-cessions` (`americas-states-us-land-cessions.json`): the Royce tracts dissolved by year of their (latest) cession, `f` = that year; DP 4 km.
- `claim-falklands-am` (f 1833), `claim-south-georgia-am` (f 1927: Argentina's claim to South Georgia; the South Sandwich claim dates from 1938), `claim-essequibo-am` (f 1962: Venezuela's renewed claim at the UN), `claim-belize-am` (f 1945: Guatemala's constitution): the NE disputed-area polygons, approximate, DP 0.5 km.
- `nunavut-1999` (f 1999.25): NE admin-1 Nunavut, DP 8 km.

## 3. Licences

- `control.json` is a derivative in the **CC BY-NC-SA 4.0** family (CShapes NC-SA; Newberry AHCB NC-SA 2.5 or CC0), like ww1 / ww2 / europe-states. Cliopatria (CC BY 4.0), OHM (CC0), USFS Royce (CC0) and Natural Earth (public domain) are compatible with it; no CC BY-SA source is in the geometry (OHM relations traced from CC BY-SA / CC SA images are excluded).
- Attribution: “Cliopatria v0.2.2, Seshat Global History Databank, CC BY 4.0; changes: records selected per frame, clipped to the Americas and the coast, simplified”; CShapes: Schvitz et al. (2022), *Journal of Conflict Resolution* 66(1), CC BY-NC-SA 4.0; OpenHistoricalMap contributors (CC0); Newberry Library, Atlas of Historical County Boundaries (CC BY-NC-SA); USDA Forest Service after C. C. Royce (1899) (CC0); Natural Earth (public domain).
- `public/geo/americas-states-*.json`: Royce (CC0) and Natural Earth (public domain) only.
- G10–G12 are public-domain images used only in check views (gitignored raw/, not published).
