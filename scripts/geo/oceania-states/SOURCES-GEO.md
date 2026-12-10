# Oceania: How the Map Changed map data — source survey and per-keyframe provenance

Every edge in `src/content/topics/oceania-states/data/control.json` comes from a dataset below; nothing is drawn by hand. Reference ids `[G#]` are the same as in the topic's `data/SOURCES.md`; numbered sources `[S900]`–`[S908]` are in `data/sources.json`. Survey of all candidate sources: `docs/93-oceania-map-sources.md`. Decisions: `docs/93-oceania-content-spec.md` §0.1.

## 0. Rebuild

```bash
# raw/ (gitignored): cshapes-2.0.geojson, ne_10m_admin_0_countries.geojson, ne_10m_admin_0_disputed_areas.geojson,
# ne_10m_admin_1_states_provinces.geojson, cliopatria/cliopatria.geojson (links to scripts/geo/europe-states/raw/);
# cliopatria-oceania.geojson (the release's records with a polygon whose centroid lies in Oceania, geometry unchanged);
# ohm-tags-*.json, ohm-bb.json (Overpass exports, see G3); check plates shepherd-1923-australia.jpg, loc-oceania-1982.jpg,
# pacific-1941-42-usma.jpg, new-guinea-amh43.jpg (the last two copied from scripts/geo/ww2/raw; URLs in sources.json `datasets`)
pnpm tsx scripts/geo/oceania-states/build-keyframes.ts    # raw/parts.geojson, raw/coast-land.geojson, raw/ww2-k12.geojson, sources.json keyframes, data/entities.json dates
pnpm tsx scripts/geo/lib/compose.ts --topic oceania-states
pnpm tsx scripts/geo/lib/simplify.ts --topic oceania-states   # automatic search within pipeline.budgetMB
pnpm tsx scripts/geo/oceania-states/finalize-control.ts   # certainty: approximate; ring check
pnpm tsx scripts/geo/lib/colour-holders.ts --topic oceania-states --write
pnpm tsx scripts/geo/oceania-states/colour-by-distance.ts # overrides: island holders share no borders (see §2.3)
pnpm tsx scripts/geo/lib/check.ts --topic oceania-states  # docs/screenshots/oceania-states/geo-K#.png
```

The plan is `keyframes.json` (units, frames, steps, labels, paint order, check plates); `sources.json` keyframes and the `joined` / `left` dates in `data/entities.json` are generated from it. Each step names its geometry with selectors over the datasets (`ne` Natural Earth admin-0 unit, optionally only the single polygons whose centroid lies in given boxes = one island group; `ne1` Natural Earth admin-1 units; `cs` CShapes GW codes valid on the frame date; `clio` a Cliopatria record valid in a year; `region` keeps the parts inside the Pacific without the Americas (the Spanish Empire's records also cover Baja California), Australia, New Zealand, western New Guinea = inside Natural Earth's Papua and Papua Barat provinces, or Rapa Nui).

**Size.** All 15 frames: **413 KB (412,986 bytes; 107,626 bytes gzip)**, 2,451 arcs, fine interval 0.5 km (the automatic search started at `fineStartKm` 0.5 and fitted at once) inside the two focus boxes [110, −56, 180, 31] and [−180, −56, −105, 31] (the spec's boxes, extended to 31°N and 56°S so Midway, the north-western Hawaiian Islands and Macquarie Island are inside), quantisation 400,000; `rings: 4482, zero-area 0, self-crossing 0`; no ring spans more than 180° of longitude (all coordinates within ±180). Budget 2.5 MB: far below it, because every coast is the basemap's (§2.2) and arcs shared between frames are stored once. Deviation of the source vertices from the written boundary inside the focus boxes: p50 0.26 km, p95 26.5 km, p99 40.3 km, max 44.5 km (1,336 vertices) — the large values are Cliopatria and CShapes coast vertices drawn tens of km off the real coast (their coarse outlines), which the coast step replaces with the basemap coast; inland borders (New Guinea partition lines) keep the 0.5 km interval.

## 1. Survey (sources used)

| ref | source | licence (quoted from its page) | used for | limits for this topic |
|---|---|---|---|---|
| [G1] | **CShapes 2.0** (GW version), ETH Zürich ICR, `CShapes-2.0.geojson` (26,344,671 bytes; same file as ww1 / ww2 / europe-states) | page (read by the survey 2026-12-11): "licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License" | K5–K14: Australian colonies (901–906), Australia (900), New Zealand (920), Fiji (950), New Caledonia (930), French Polynesia (960, from 1903), Solomons (940), German Solomons (9401), Papua (911), German New Guinea / Territory of New Guinea (912), Papua New Guinea (910), Hawaii (4, 1898–1959), Chile (155, Rapa Nui part), Dutch East Indies / Indonesia (850, New Guinea part), West Irian (851) | no Samoa, Tonga, Micronesia, Gilbert and Ellice, Nauru, Cook Islands, New Hebrides, Guam; Australian colonies drawn whole from 1886 (legal jurisdiction, spec decision 7); Chile includes Rapa Nui from 1886 though annexed in 1888 (K5 does not draw it) |
| [G2] | **Cliopatria v0.2.2**, Seshat Global History Databank (doi:10.1038/s41597-025-04516-9); `raw/cliopatria-oceania.geojson` = the 52 record names with a polygon whose centroid lies in Oceania, extracted from the release file (177,317,136 bytes) unchanged (SHA-256 of the extract begins `689a732a`) | LICENSE.md (read by the survey 2026-12-11): "This data is licensed under a Creative Commons Attribution 4.0 International License" | K1–K3 all areas; K4 Australia, New Zealand, Guam, western New Guinea | nothing before 1668; no Tongan, Samoan, Tahitian, Māori or Aboriginal polity; "British Colonial Empire" grows with colonial settlement (1840: ~210,000 km² in Australia), drawn as settled area; every area from it is `approximate` |
| [G3] | **OpenHistoricalMap**, `boundary=administrative`, `admin_level` 1–4, two boxes [−50, 110, 31, 180] and [−50, −180, 31, −105], `out tags` (Overpass exports 2026-12-11, 3,252,217 + 3,051,925 bytes), then `out bb tags` for 82 relations (`raw/ohm-bb.json`, SHA-256 begins `74527cd7`) | copyright page: data "dedicated to the public domain under a Creative Commons CC0 dedication"; `license=*` tags on the relations used: only `CC0-1.0` (r2693750–r2693752 Hawaii) | the holder and the date of every island unit (relation ids in §2); the bounding boxes decide which island groups a relation covers (e.g. r2846231 Gilbert and Ellice Islands Colony 1919 reaches 150.1°W = the Line Islands) | **outlines not used**: OHM draws claims and legal limits (New South Wales 1788 = eastern half of the continent; island relations cover sea) |
| [G4] | **Natural Earth 1:10m Admin 0 – Countries** v5.1 (13,287,234 bytes, same file as europe-states) | terms of use (read by the survey 2026-12-11): "All versions of Natural Earth raster + vector map data found on this website are in the public domain." | island outlines of every island unit from K4; all of K15 | island outlines of today (no coastal change modelled) |
| [G5] | **Natural Earth 1:10m Admin 1 – States, Provinces** v5.1 | as G4 | Papua + Papua Barat (western New Guinea: the `west-papua` region and the 1942 split); PNG provinces of New Britain, New Ireland, Manus, North Solomons (Bougainville) and the north coast; Solomon Islands provinces (K9, K10, K12, K15) | provinces of today used as an administrative proxy for war-time holdings (approximate) |
| [G6] | **Natural Earth 1:10m Admin 0 – Breakaway, Disputed Areas** (701,323 bytes) | as G4 | K15 labels of Swains ("Admin. by American Samoa for U.S.A.; Claimed by Tokelau") and Wake ("Admin. by U.S.A.; Claimed by Marshall Islands") | Matthew and Hunter ("Admin. by New Caledonia for France; Claimed by Vanuatu") are not on any land file the pipeline clips to, so they cannot carry a tint or label (see §3) |
| [G7] | **Coast land** `raw/coast-land.geojson`: the runtime basemap `public/geo/land-50m.json` (Natural Earth 1:50m, 1,418 polygons) plus the 469 Natural Earth 1:10m islands in Oceania that no 1:50m polygon covers (world-atlas 2.0 `land-10m.json`; rings crossing 180° unwrapped) | Natural Earth: public domain; world-atlas: ISC | `pipeline.coast.land` (survey §6.3, option 2) | at zoom ≥ 6 the tint of an atoll can sit a few hundred metres off the drawn 1:50m coast, or show where the basemap draws no island |
| [G8] | US Military Academy, Department of History, "Micronesia, Melanesia and New Guinea — Japanese centrifugal offensive, December 1941 – April 1942" (map 12), Commons `Pacific War - Micronesia, Melanesia and New Guinea 1941-42 - Map.jpg` (1260 × 961) | Commons: public domain (US Government work) | dates of the Japanese landings on K9 (Guam and Makin–Tarawa 10 Dec 1941, Wake 23 Dec, Rabaul and Kavieng 23 Jan 1942, Gasmata 9 Feb, Lae–Salamaua 8 Mar, Buka and Shortland 30 Mar, Kieta 31 Mar, Manus and Talasea 7–8 Apr, Hollandia 20 Apr); check plate | ends April 1942 |
| [G9] | US Army Center of Military History, "The New Guinea Area — Allied Advance" (AMH-43), Commons (1200 × 491) | Commons: public domain (US Government work) | dates of the Allied advance on K9, K10 (Guadalcanal Aug 1942, Buna–Gona Nov 1942, Bougainville Nov 1943, Admiralties Feb 1944, Hollandia Apr 1944; Rabaul, Kavieng and New Ireland bypassed); check plate | arrows only, no lines of control |
| [G10] | Atlas topic **ww2**, `control.json` keyframe K12 (1945-09-02) | CC BY-NC-SA 4.0 (ww2 ledger) | which Micronesian islands were still Japanese-held on K10 (Truk, Pohnpei, Yap, Babeldaob–Koror, Rota, the northern Marianas); decoded to `raw/ww2-k12.geojson` as a check view; outlines on K10 are G4's | ww2 draws the Pacific at 1:50m with 20 km² islands, so it lacks Nauru, Wake, the Gilberts, Rabaul; ww2 K7 (1942) has no Japanese area on New Britain or Bougainville, so the survey's plan to reuse ww2 K7 / K12 geometry whole was dropped (§3) |
| [G11] | W. R. Shepherd, *Historical Atlas* (1923), "Australia and New Zealand 1788–1911", Commons `Australia shepherd 1923.jpg` (2350 × 1438) | Commons: public domain | check plate of K2–K5 (colony founding dates; legal colony limits) | legal limits, not settlement |
| [G12] | US Central Intelligence Agency, *Oceania* (1982), Library of Congress 2011586137, Commons `Oceania. LOC 2011586137.jpg` (5721 × 4096; 3840 px rendition) | Commons: public domain | check plate of K11–K14 (status of each territory) | 1982 |

Not used in geometry (survey §1.6, §3): every CC BY-SA Commons map; the AIATSIS Map of Indigenous Australia (not used, traced or compared); historical-basemaps (GPL); OHM outlines (claims); NZHistory / Te Ara maps (licence not read).

## 2. Method notes

### 2.1 Island recipe
Island units have the sea as their border, so no line is drawn at sea: the outline is Natural Earth 1:10m (G4), and the holder and date come from an OpenHistoricalMap relation valid on the frame date (G3), or from G8 / G9 / G10 for the war frames. Each step note in §2.4 names the relation id. Where neither CShapes nor OHM nor Cliopatria covers a unit on a date, it is left uncoloured rather than guessed: Cook Islands before 1900, Wallis and Futuna before 1917, the New Hebrides before the 1907 Condominium, Manuʻa before 1911, the Line and Phoenix Islands before 1919 / 1939, Tokelau 1926–1949 status (K9, K10 keep it uncoloured; K11 on shows it with New Zealand per r2945169), the US guano and minor islands before 2025.

### 2.2 Coast and small islands (survey §6.3, spec §8 G7)
Option 2 of the survey: `pipeline.coast.land` is G7 (the 1:50m basemap plus the 1:10m islands it lacks), `detailBox` / `detailLand` null. Small-island thresholds: `islandsKm2.focus` 0.3, `coast.islandKm2` 0.2, `clean.sliverKm2` 0.15 (snap 0.002°), `compose.sliverKm2` 0.05, `compose.lightM` 100. Every atoll state keeps a tint (Tuvalu's largest islet is 8.6 km², Nauru 29 km²); the runtime basemap still draws the 1:50m coast, so at high zoom an atoll may show as a tint without a drawn coastline.

### 2.3 Colours
`colour-holders.ts --write` colours by shared borders; island holders share almost none, so it gave Britain and France one colour and Germany, the United States and New Zealand another. `colour-by-distance.ts` then fixes the colonial powers (Britain 1, France 2, Germany 3, United States 4, Japan 5, Australia 6, New Zealand 7, Netherlands 8; Spain 7, Kingdom of Hawaiʻi 6, neither shown together with the holder of the same colour) and gives every other holder the colour whose nearest same-coloured holder in any frame is farthest away (closest pair: Tuvalu and Nauru 1,168 km, colour 6). `pnpm validate`: 0 warnings.

### 2.4 Keyframes

### K1 · 1700

Cliopatria v0.2.2 record valid in 1700 (Spanish Empire, its Mariana part), unchanged; approximate.

- Holders (1): spain. Features: 1. Certainty: whole frame approximate.
- Check: `docs/screenshots/oceania-states/geo-K1.png` (marianas).
- Steps (in paint order; later over earlier):
  - `spain` — Cliopatria: Spanish Empire 1700–1701, Mariana part [G2] — label “Guam (Spanish)”

### K2 · 1811

Cliopatria v0.2.2 records valid in 1811 (Kingdom of Hawaiʻi, British Colonial Empire in Australia, Spanish Empire in the Marianas), unchanged; approximate.

- Holders (3): britain, hawaii-kingdom, spain. Features: 3. Certainty: whole frame approximate.
- Check: `docs/screenshots/oceania-states/geo-K2.png` (australia vs shepherd-1923, hawaii).
- Steps (in paint order; later over earlier):
  - `spain` — Cliopatria: Spanish Empire 1811, Mariana part [G2] — label “Guam (Spanish)”
  - `britain` — Cliopatria: British Colonial Empire 1811, Australian parts [G2] — label “New South Wales and Van Diemen's Land (British penal colonies; settled area)”
  - `hawaii-kingdom` — Cliopatria: Kingdom of Hawaiʻi 1811–1819 [G2]

### K3 · 1840-01-01

Cliopatria v0.2.2 records valid in 1840 (British Colonial Empire in Australia and Aotearoa New Zealand, Kingdom of Hawaiʻi, Spanish Empire, Dutch East Indies in western New Guinea), unchanged; approximate.

- Holders (4): britain, hawaii-kingdom, netherlands, spain. Features: 5. Certainty: whole frame approximate.
- Check: `docs/screenshots/oceania-states/geo-K3.png` (australia vs shepherd-1923, aotearoa vs shepherd-1923).
- Steps (in paint order; later over earlier):
  - `spain` — Cliopatria: Spanish Empire 1834–1852, Mariana part [G2] — label “Guam (Spanish)”
  - `netherlands` — Cliopatria: Dutch East Indies 1834–1845, New Guinea parts [G2] — label “Western New Guinea (claimed by the Netherlands)”
  - `britain` — Cliopatria: British Colonial Empire 1840–1841, Australian parts [G2] — label “British colonies in Australia (settled area)”
  - `britain` — Cliopatria: British Colonial Empire 1840–1841, New Zealand parts [G2] — label “British settlements in Aotearoa New Zealand, before the Treaty of Waitangi”
  - `hawaii-kingdom` — Cliopatria: Kingdom of Hawaiʻi 1820–1894 [G2]

### K4 · 1872-01-01

Australia, New Zealand, the Marianas and western New Guinea: Cliopatria v0.2.2 records valid in 1872 (approximate). Island kingdoms and colonies: Natural Earth 1:10m island outlines, holder and date from the OpenHistoricalMap relation valid on the frame date (Tonga from the 1875 relation, the earliest in OHM).

- Holders (7): britain, fiji-kingdom, france, hawaii-kingdom, netherlands, spain, tonga. Features: 10. Certainty: approximate: britain, spain, netherlands.
- Check: `docs/screenshots/oceania-states/geo-K4.png` (oceania, australia vs shepherd-1923).
- Steps (in paint order; later over earlier):
  - `spain` — Cliopatria: Spanish Empire 1865–1872, Mariana part [G2] — label “Guam (Spanish)”
  - `netherlands` — Cliopatria: Dutch East Indies 1866–1872, New Guinea parts [G2] — label “Western New Guinea (claimed by the Netherlands)”
  - `britain` — Cliopatria: British Colonial Empire 1871–1872, Australian parts [G2] — label “British colonies in Australia (area of colonial settlement)”
  - `britain` — Cliopatria: British Colonial Empire 1871–1872, New Zealand [G2] — label “Colony of New Zealand (the Kīngitanga held the King Country, Te Rohe Pōtae, from 1864 to 1883)”
  - `britain` — NE Pitcairn Islands; OHM r2846172 from 1838-11-30 [G4, G3] — label “Pitcairn Islands (British)”
  - `hawaii-kingdom` — NE Hawaiian Islands; OHM r2874796 1862–1893 [G4, G3]
  - `fiji-kingdom` — NE Fiji without Rotuma; OHM r2846214 Matanitu o Viti 1871-06 – 1874-10-10 [G4, G3] — label “Kingdom of Fiji (1871)”
  - `tonga` — NE Tonga; OHM r2846201 Kingdom of Tonga (earliest OHM relation, 1875) [G4, G3] — label “Kingdom of Tonga”
  - `france` — NE New Caledonia; OHM r2874842 1864–1888 [G4, G3] — label “New Caledonia (French colony)”
  - `france` — NE Society Islands (Windward); OHM r2876350 Tahiti Protectorate 1842–1880 [G4, G3] — label “Tahiti (French protectorate)”

### K5 · 1886-01-01

CShapes 2.0 units valid on 1 January 1886 (Australian colonies, New Zealand, Fiji, New Caledonia, German and British New Guinea, German Solomons, Dutch western New Guinea); island units from Natural Earth 1:10m, holder and date from OpenHistoricalMap relations; Spanish Micronesia from Cliopatria 1885–1889.

- Holders (7): britain, france, germany, hawaii-kingdom, netherlands, spain, tonga. Features: 14. Certainty: certain.
- Check: `docs/screenshots/oceania-states/geo-K5.png` (oceania vs shepherd-1923, new-guinea).
- Steps (in paint order; later over earlier):
  - `britain` — CShapes 901–906 Australian colonies [G1] — label “British colonies in Australia: New South Wales, Victoria, Queensland, South Australia, Tasmania and Western Australia”
  - `britain` — CShapes 920 New Zealand [G1] — label “Colony of New Zealand”
  - `britain` — CShapes 950 Fiji [G1] — label “Colony of Fiji (ceded 1874)”
  - `britain` — CShapes 911 Papua [G1] — label “British New Guinea”
  - `britain` — NE Pitcairn; OHM r2846172 [G4, G3] — label “Pitcairn Islands (British)”
  - `netherlands` — CShapes 850 (Dutch East Indies), New Guinea part [G1] — label “Western New Guinea (Dutch East Indies)”
  - `germany` — CShapes 912 German New Guinea [G1] — label “German New Guinea (Kaiser-Wilhelmsland and the Bismarck Archipelago)”
  - `germany` — CShapes 9401 German Solomon Islands [G1] — label “German Solomon Islands”
  - `germany` — NE Marshall Islands; OHM r2889771 German protectorate 1885-08-29 [G4, G3] — label “Marshall Islands (German protectorate, 1885)”
  - `france` — CShapes 930 New Caledonia [G1] — label “New Caledonia (French colony)”
  - `france` — NE Society Islands (Windward); OHM r2876349 Tahiti Colony 1880–1889 [G4, G3] — label “Tahiti (French colony, 1880)”
  - `spain` — NE Guam and Pohnpei: the islands of Cliopatria's Kingdom of Spain 1885–1889 [G4, G2] — label “Guam and Pohnpei (Spanish)”
  - `hawaii-kingdom` — NE Hawaiian Islands; OHM r2874796 [G4, G3]
  - `tonga` — NE Tonga; OHM r2846201 [G4, G3] — label “Kingdom of Tonga”

### K6 · 1900-03-01

CShapes 2.0 units valid on 1 March 1900; island units from Natural Earth 1:10m with holder and date from OpenHistoricalMap relations valid on the frame date.

- Holders (7): britain, chile, france, germany, netherlands, tonga, usa. Features: 20. Certainty: certain.
- Check: `docs/screenshots/oceania-states/geo-K6.png` (oceania, samoa).
- Steps (in paint order; later over earlier):
  - `britain` — CShapes 901–906 [G1] — label “British colonies in Australia (to federate on 1 January 1901)”
  - `britain` — CShapes 920 [G1] — label “Colony of New Zealand”
  - `britain` — CShapes 950 [G1] — label “Colony of Fiji”
  - `britain` — CShapes 911 [G1] — label “British New Guinea”
  - `britain` — CShapes 940 [G1] — label “British Solomon Islands Protectorate”
  - `britain` — NE Gilbert group and Tuvalu; OHM r2831168 1892–1900 [G4, G3] — label “Gilbert and Ellice Islands Protectorate”
  - `britain` — NE Tokelau; OHM r2831185 1889–1916 [G4, G3] — label “Tokelau (British protectorate)”
  - `britain` — NE Pitcairn; OHM r2846172 [G4, G3] — label “Pitcairn Islands (British)”
  - `netherlands` — CShapes 850, New Guinea part [G1] — label “Western New Guinea (Dutch East Indies)”
  - `germany` — CShapes 912 [G1] — label “German New Guinea”
  - `germany` — NE Palau, FSM, Northern Marianas; OHM r2961779 Deutsch-Neuguinea 1900-02-16 [G4, G3] — label “Caroline, Palau and Mariana Islands (bought from Spain, 1899)”
  - `germany` — NE Marshall Islands and Nauru; OHM r2889770 1888–1906 [G4, G3] — label “Marshall Islands and Nauru (German protectorate)”
  - `germany` — NE Samoa; OHM r2961788 German Samoa 1900-02-16 [G4, G3] — label “German Samoa”
  - `usa` — CShapes 4 Hawaii (from 1898-07-06) [G1] — label “Hawaiʻi (annexed by the United States, 1898)”
  - `usa` — NE Guam; OHM r2854023 1898-12-10 [G4, G3] — label “Guam (ceded by Spain, 1898)”
  - `usa` — NE Tutuila; Samoa partition, OHM r2961788 (same date) [G4, G3] — label “Tutuila (US share of Samoa, 1900)”
  - `france` — CShapes 930 [G1] — label “New Caledonia (French colony)”
  - `france` — NE French Polynesia; OHM r2876347 Établissements de l'Océanie 1889–1903 [G4, G3] — label “French Establishments in Oceania”
  - `chile` — CShapes 155 Chile, Rapa Nui part [G1] — label “Rapa Nui (Chile, 1888)”
  - `tonga` — NE Tonga; OHM r2846201 Kingdom of Tonga 1875–1900-05-18 [G4, G3] — label “Kingdom of Tonga”

### K7 · 1914-06-28

CShapes 2.0 units valid on 28 June 1914 (the date of ww1 K1); island units from Natural Earth 1:10m with holder and date from OpenHistoricalMap relations valid on the frame date.

- Holders (10): australia, britain, chile, france, germany, netherlands, new-hebrides-condominium, new-zealand, tonga, usa. Features: 23. Certainty: certain.
- Check: `docs/screenshots/oceania-states/geo-K7.png` (oceania, micronesia).
- Steps (in paint order; later over earlier):
  - `australia` — CShapes 900 Australia [G1]
  - `australia` — CShapes 911 Papua [G1] — label “Territory of Papua (Australian)”
  - `britain` — NE Norfolk Island; to Australia on 1914-07-01 (OHM r2846174) [G4, G3] — label “Norfolk Island (British; to Australia on 1 July 1914)”
  - `new-zealand` — CShapes 920 New Zealand [G1] — label “Dominion of New Zealand”
  - `new-zealand` — NE Cook Islands; OHM r2846264 1901-06-11 [G4, G3] — label “Cook Islands (part of New Zealand)”
  - `new-zealand` — NE Niue; OHM r2846167 1901-06-11 [G4, G3] — label “Niue (part of New Zealand)”
  - `britain` — CShapes 950 [G1] — label “Colony of Fiji”
  - `britain` — CShapes 940 [G1] — label “British Solomon Islands Protectorate”
  - `britain` — NE Gilbert group, Banaba, Tuvalu; OHM r2831184 1900–1916 [G4, G3] — label “Gilbert and Ellice Islands Protectorate”
  - `britain` — NE Tokelau; OHM r2831185 [G4, G3] — label “Tokelau (British protectorate)”
  - `britain` — NE Pitcairn; OHM r2846172 [G4, G3] — label “Pitcairn Islands (British)”
  - `netherlands` — CShapes 850, New Guinea part [G1] — label “Western New Guinea (Dutch East Indies)”
  - `germany` — CShapes 912 [G1] — label “German New Guinea”
  - `germany` — NE Palau, FSM, N. Marianas, Marshalls, Nauru; OHM r2889769 1906–1914 [G4, G3] — label “German Micronesia: Caroline, Palau, Mariana and Marshall Islands, and Nauru”
  - `germany` — NE Samoa; OHM r2961788 [G4, G3] — label “German Samoa”
  - `usa` — CShapes 4 [G1] — label “Territory of Hawaii”
  - `usa` — NE Guam; OHM r2854023 [G4, G3] — label “Guam (US)”
  - `usa` — NE American Samoa (Tutuila, Manuʻa); OHM r2943773 1911 [G4, G3] — label “American Samoa”
  - `france` — CShapes 930 [G1] — label “New Caledonia (French colony)”
  - `france` — CShapes 960 [G1] — label “French Establishments in Oceania”
  - `new-hebrides-condominium` — NE Vanuatu; OHM r2846175 Condominium 1907-12-02 [G4, G3]
  - `chile` — CShapes 155, Rapa Nui part [G1] — label “Rapa Nui (Chile)”
  - `tonga` — NE Tonga; OHM r2846200 Protectorate of Tonga 1900-05-18 [G4, G3] — label “Kingdom of Tonga (British protected state, 1900)”

### K8 · 1922-06-01

CShapes 2.0 units valid on 1 June 1922; mandates and island units from Natural Earth 1:10m with holder and date from OpenHistoricalMap relations valid on the frame date.

- Holders (10): australia, britain, chile, france, japan, netherlands, new-hebrides-condominium, new-zealand, tonga, usa. Features: 24. Certainty: certain.
- Check: `docs/screenshots/oceania-states/geo-K8.png` (oceania, micronesia).
- Steps (in paint order; later over earlier):
  - `australia` — CShapes 900 Australia [G1]
  - `australia` — NE Norfolk; OHM r2846174 [G4, G3] — label “Norfolk Island (Australian territory)”
  - `australia` — CShapes 911 Papua [G1] — label “Territory of Papua (Australian)”
  - `australia` — CShapes 912; OHM r2801212 Territory of New Guinea 1920-12-17 [G1, G3] — label “Territory of New Guinea (League of Nations mandate held by Australia)”
  - `australia` — NE Nauru; OHM r2846179 1920 [G4, G3] — label “Nauru (League of Nations mandate of Britain, Australia and New Zealand; run by Australia)”
  - `new-zealand` — CShapes 920 [G1] — label “Dominion of New Zealand”
  - `new-zealand` — NE Cook Islands; OHM r2846264 [G4, G3] — label “Cook Islands (part of New Zealand)”
  - `new-zealand` — NE Niue; OHM r2846167 [G4, G3] — label “Niue (part of New Zealand)”
  - `new-zealand` — NE Samoa; OHM r2846170 Territory of Western Samoa 1922-04-01 [G4, G3] — label “Western Samoa (League of Nations mandate held by New Zealand)”
  - `britain` — CShapes 950 [G1] — label “Colony of Fiji”
  - `britain` — CShapes 940 [G1] — label “British Solomon Islands Protectorate”
  - `britain` — NE Pitcairn; OHM r2846172 [G4, G3] — label “Pitcairn Islands (British)”
  - `japan` — NE Palau, FSM, N. Marianas, Marshalls; OHM r2889780 South Seas Mandate 1919-06-28 [G4, G3] — label “South Seas Mandate (League of Nations mandate held by Japan)”
  - `usa` — CShapes 4 [G1] — label “Territory of Hawaii”
  - `usa` — NE Guam; OHM r2854023 [G4, G3] — label “Guam (US)”
  - `france` — CShapes 930 [G1] — label “New Caledonia (French colony)”
  - `france` — CShapes 960 [G1] — label “French Establishments in Oceania”
  - `france` — NE Wallis and Futuna; OHM r2876371 1917 [G4, G3] — label “Wallis and Futuna (French colony)”
  - `new-hebrides-condominium` — NE Vanuatu; OHM r2846175 [G4, G3]
  - `netherlands` — CShapes 850, New Guinea part [G1] — label “Western New Guinea (Dutch East Indies)”
  - `chile` — CShapes 155, Rapa Nui part [G1] — label “Rapa Nui (Chile)”
  - `tonga` — NE Tonga; OHM r2846200 [G4, G3] — label “Kingdom of Tonga (British protected state)”
  - `britain` — NE Gilbert group, Banaba, Tuvalu, Line Islands, Tokelau; OHM r2846231 Gilbert and Ellice Islands Colony 1919–1926 [G4, G3] — label “Gilbert and Ellice Islands Colony (with Tokelau and the Line Islands)”
  - `usa` — NE American Samoa; OHM r2943773 [G4, G3] — label “American Samoa”

### K9 · 1942-11-08

Base as K8 with 1939–1942 changes (OpenHistoricalMap relations); Japanese-held islands and provinces from Natural Earth 1:10m units, dated by the US Military Academy map of the Japanese advance Dec 1941–Apr 1942 (G8) and the US Army CMH New Guinea map (G9); the fronts on New Guinea and Guadalcanal are not drawn as lines (approximate).

- Holders (10): australia, britain, chile, france, japan, netherlands, new-hebrides-condominium, new-zealand, tonga, usa. Features: 32. Certainty: approximate: australia, britain, japan, netherlands.
- Check: `docs/screenshots/oceania-states/geo-K9.png` (melanesia vs pd-pacific-1942, new-guinea vs pd-new-guinea).
- Steps (in paint order; later over earlier):
  - `australia` — CShapes 900 Australia [G1]
  - `australia` — NE Norfolk; OHM r2846174 [G4, G3] — label “Norfolk Island (Australian territory)”
  - `australia` — CShapes 911 Papua [G1] — label “Territory of Papua (Australian)”
  - `australia` — CShapes 912; OHM r2801212 Territory of New Guinea 1920-12-17 [G1, G3] — label “Territory of New Guinea (League of Nations mandate held by Australia)”
  - `australia` — NE Nauru; OHM r2846179 1920 [G4, G3] — label “Nauru (League of Nations mandate of Britain, Australia and New Zealand; run by Australia)”
  - `new-zealand` — CShapes 920 [G1] — label “Dominion of New Zealand”
  - `new-zealand` — NE Cook Islands; OHM r2846264 [G4, G3] — label “Cook Islands (part of New Zealand)”
  - `new-zealand` — NE Niue; OHM r2846167 [G4, G3] — label “Niue (part of New Zealand)”
  - `new-zealand` — NE Samoa; OHM r2846170 Territory of Western Samoa 1922-04-01 [G4, G3] — label “Western Samoa (League of Nations mandate held by New Zealand)”
  - `britain` — CShapes 950 [G1] — label “Colony of Fiji”
  - `britain` — CShapes 940 [G1] — label “British Solomon Islands Protectorate”
  - `britain` — NE Pitcairn; OHM r2846172 [G4, G3] — label “Pitcairn Islands (British)”
  - `usa` — CShapes 4 [G1] — label “Territory of Hawaii”
  - `usa` — NE Guam; OHM r2854023 [G4, G3] — label “Guam (US)”
  - `france` — CShapes 930 [G1] — label “New Caledonia (French colony; Free French)”
  - `france` — CShapes 960 [G1] — label “French Establishments in Oceania (Free French)”
  - `france` — NE Wallis and Futuna; OHM r2876371 1917 [G4, G3] — label “Wallis and Futuna (French colony; Free French)”
  - `new-hebrides-condominium` — NE Vanuatu; OHM r2846175 [G4, G3]
  - `netherlands` — NE Papua province; Japanese landing at Hollandia 20 Apr 1942 (G8) [G5, G8] — label “Netherlands New Guinea (Japanese forces held Hollandia and other coastal points)”
  - `chile` — CShapes 155, Rapa Nui part [G1] — label “Rapa Nui (Chile)”
  - `tonga` — NE Tonga; OHM r2846200 [G4, G3] — label “Kingdom of Tonga (British protected state)”
  - `britain` — NE Gilbert, Tuvalu, Line, Phoenix (Banaba occupied by Japan in August 1942, left uncoloured); OHM r2846232 Gilbert and Ellice Islands Colony 1939–1976 [G4, G3] — label “Gilbert and Ellice Islands Colony”
  - `usa` — NE American Samoa; OHM r2943772 [G4, G3] — label “American Samoa”
  - `usa` — NE Swains Island; OHM r2943772 1925 [G4, G3] — label “Swains Island (American Samoa)”
  - `japan` — NE Palau, FSM, N. Marianas, Marshalls; OHM r2889780 [G4, G3] — label “South Seas Mandate (Japan)”
  - `japan` — NE Guam; Japanese landing 10 Dec 1941 (G8) [G4, G8] — label “Guam (occupied by Japan, December 1941)”
  - `japan` — NE Wake; Japanese landing 23 Dec 1941 (G8) [G4, G8] — label “Wake Island (occupied by Japan, December 1941)”
  - `japan` — NE Gilbert group; Japanese landings at Makin and Tarawa 10 Dec 1941 (G8) [G4, G8] — label “Gilbert Islands (Japanese garrisons on Makin and Tarawa)”
  - `japan` — NE Nauru; OHM r2846180 Japanese occupation 1942-08-25 [G4, G3] — label “Nauru (occupied by Japan, August 1942)”
  - `japan` — NE provinces New Britain, New Ireland, Manus, Bougainville; Japanese landings Jan–Apr 1942 (G8) [G5, G8] — label “New Britain, New Ireland, Manus and Bougainville (held by Japan from early 1942)”
  - `australia` — NE north-coast provinces; labelled only [G5, G8, G9] — label “North coast of New Guinea (Japanese bases at Lae, Salamaua, Finschhafen and Buna–Gona; Allied counter-attack from September 1942)”
  - `japan` — NE Western Province (Shortland Islands); Japanese landing 30 Mar 1942 (G8) [G5, G8] — label “Shortland and New Georgia islands (held by Japan)”
  - `britain` — NE Guadalcanal and Central provinces; US landing Aug 1942 (G9) [G5, G9] — label “Guadalcanal and Tulagi (fought over since US landings in August 1942)”
  - `japan` — NE Papua Barat province (Bird's Head); Japanese occupation April 1942, administrative proxy as in southeast-asia-states [G5, G8] — label “Western New Guinea, Bird's Head (occupied by Japan, April 1942)”

### K10 · 1945-09-02

Base as K8 with 1939–1945 changes (OpenHistoricalMap relations); in Micronesia the holders of ww2 K12 (G10) put onto Natural Earth 1:10m island outlines; Japanese positions bypassed by the Allied advance on New Guinea and in the Solomons dated by the US Army CMH map (G9); approximate.

- Holders (10): australia, britain, chile, france, japan, netherlands, new-hebrides-condominium, new-zealand, tonga, usa. Features: 30. Certainty: approximate: japan, usa.
- Check: `docs/screenshots/oceania-states/geo-K10.png` (micronesia vs ww2-k12, melanesia vs pd-new-guinea).
- Steps (in paint order; later over earlier):
  - `australia` — CShapes 900 Australia [G1]
  - `australia` — NE Norfolk; OHM r2846174 [G4, G3] — label “Norfolk Island (Australian territory)”
  - `australia` — CShapes 911 Papua [G1] — label “Territory of Papua (Australian)”
  - `australia` — CShapes 912; OHM r2801212 Territory of New Guinea 1920-12-17 [G1, G3] — label “Territory of New Guinea (League of Nations mandate held by Australia)”
  - `australia` — NE Nauru; OHM r2846179 1920 [G4, G3] — label “Nauru (League of Nations mandate of Britain, Australia and New Zealand; run by Australia)”
  - `new-zealand` — CShapes 920 [G1] — label “Dominion of New Zealand”
  - `new-zealand` — NE Cook Islands; OHM r2846264 [G4, G3] — label “Cook Islands (part of New Zealand)”
  - `new-zealand` — NE Niue; OHM r2846167 [G4, G3] — label “Niue (part of New Zealand)”
  - `new-zealand` — NE Samoa; OHM r2846170 Territory of Western Samoa 1922-04-01 [G4, G3] — label “Western Samoa (League of Nations mandate held by New Zealand)”
  - `britain` — CShapes 950 [G1] — label “Colony of Fiji”
  - `britain` — CShapes 940 [G1] — label “British Solomon Islands Protectorate”
  - `britain` — NE Pitcairn; OHM r2846172 [G4, G3] — label “Pitcairn Islands (British)”
  - `usa` — CShapes 4 [G1] — label “Territory of Hawaii”
  - `usa` — NE Guam; OHM r2854023 [G4, G3] — label “Guam (US)”
  - `france` — CShapes 930 [G1] — label “New Caledonia (French colony)”
  - `france` — CShapes 960 [G1] — label “French Establishments in Oceania”
  - `france` — NE Wallis and Futuna; OHM r2876371 1917 [G4, G3] — label “Wallis and Futuna (French colony)”
  - `new-hebrides-condominium` — NE Vanuatu; OHM r2846175 [G4, G3]
  - `netherlands` — CShapes 850, New Guinea part [G1] — label “Western New Guinea (Dutch East Indies)”
  - `chile` — CShapes 155, Rapa Nui part [G1] — label “Rapa Nui (Chile)”
  - `tonga` — NE Tonga; OHM r2846200 [G4, G3] — label “Kingdom of Tonga (British protected state)”
  - `britain` — NE Gilbert, Tuvalu, Line, Phoenix; OHM r2846232 [G4, G3] — label “Gilbert and Ellice Islands Colony”
  - `usa` — NE American Samoa; OHM r2943772 [G4, G3] — label “American Samoa”
  - `usa` — NE Swains Island; OHM r2943772 [G4, G3] — label “Swains Island (American Samoa)”
  - `usa` — NE Micronesia; US-held unless listed below (ww2 K12) [G4, G10] — label “Micronesia (taken by US forces, 1944–45)”
  - `japan` — NE FSM; Japanese garrisons on Truk, Pohnpei, Yap and other atolls until the surrender (ww2 K12) [G4, G10] — label “Caroline Islands (Japanese garrisons until the surrender)”
  - `japan` — NE Babeldaob and Koror (ww2 K12) [G4, G10] — label “Babeldaob and Koror (Japanese garrison until the surrender)”
  - `japan` — NE Rota and the northern Marianas (ww2 K12) [G4, G10] — label “Rota and the northern Mariana Islands (Japanese garrisons until the surrender)”
  - `japan` — NE Nauru; OHM r2846180 to 1945-09-13 [G4, G3] — label “Nauru (Japanese garrison until 13 September 1945)”
  - `japan` — NE Wake; Japanese-held from Dec 1941 [G4, G8] — label “Wake Island (Japanese garrison until the surrender)”
  - `japan` — NE provinces: Rabaul, New Ireland, Bougainville — bypassed by the Allied advance (G9) [G5, G9] — label “Rabaul, New Ireland and Bougainville (Japanese forces until the surrender; Australian campaigns 1944–45)”

### K11 · 1962-01-01

CShapes 2.0 units valid on 1 January 1962; island units from Natural Earth 1:10m with holder and date from OpenHistoricalMap relations valid on the frame date.

- Holders (10): australia, britain, chile, france, netherlands, new-hebrides-condominium, new-zealand, samoa, tonga, usa. Features: 24. Certainty: certain.
- Check: `docs/screenshots/oceania-states/geo-K11.png` (oceania vs loc-oceania-1982, fiji-tonga-samoa).
- Steps (in paint order; later over earlier):
  - `australia` — CShapes 900 [G1]
  - `australia` — NE Norfolk [G4, G3] — label “Norfolk Island (Australian territory)”
  - `australia` — CShapes 910; OHM r2801148 1949 [G1, G3] — label “Territory of Papua and New Guinea (Australian; New Guinea a UN trust territory)”
  - `australia` — NE Nauru; OHM r2846181 1945–1968 [G4, G3] — label “Nauru (UN trust territory run by Australia)”
  - `new-zealand` — CShapes 920 [G1]
  - `new-zealand` — NE Cook Islands; OHM r2846264 [G4, G3] — label “Cook Islands (part of New Zealand)”
  - `new-zealand` — NE Niue; OHM r2846167 [G4, G3] — label “Niue (part of New Zealand)”
  - `new-zealand` — NE Tokelau; OHM r2945169 [G4, G3] — label “Tokelau (New Zealand)”
  - `samoa` — NE Samoa; OHM r2798360 Western Samoa 1962-01-01 [G4, G3] — label “Western Samoa (independent, 1 January 1962)”
  - `britain` — CShapes 950 [G1] — label “Colony of Fiji”
  - `britain` — CShapes 940 [G1] — label “British Solomon Islands Protectorate”
  - `britain` — NE; OHM r2846232 [G4, G3] — label “Gilbert and Ellice Islands Colony”
  - `britain` — NE Pitcairn [G4, G3] — label “Pitcairn Islands (British)”
  - `usa` — NE Hawaiian Islands; OHM r2693750 State of Hawaii 1959-08-21 [G4, G3]
  - `usa` — NE Guam [G4, G3] — label “Guam (US territory)”
  - `usa` — NE American Samoa; OHM r2943772 [G4, G3] — label “American Samoa (US territory)”
  - `usa` — NE Micronesia; OHM r2889783 1947; OHM r2889777 Marshall Islands 1979-05-01 [G4, G3] — label “Trust Territory of the Pacific Islands (UN trust territory run by the United States; the Marshall Islands had their own constitution from 1979)”
  - `france` — CShapes 930 [G1] — label “New Caledonia (French overseas territory)”
  - `france` — CShapes 960 [G1] — label “French Polynesia (French overseas territory)”
  - `france` — NE Wallis and Futuna; OHM r2876370 1961 [G4, G3] — label “Wallis and Futuna (French overseas territory)”
  - `new-hebrides-condominium` — NE Vanuatu; OHM r2846175 [G4, G3]
  - `netherlands` — CShapes 851 [G1] — label “Netherlands New Guinea”
  - `chile` — NE Chile, Rapa Nui part [G4] — label “Rapa Nui (Chile)”
  - `tonga` — NE Tonga; OHM r2846200 [G4, G3] — label “Kingdom of Tonga (British protected state)”

### K12 · 1975-09-16

CShapes 2.0 units valid on 16 September 1975; island units from Natural Earth 1:10m with holder and date from OpenHistoricalMap relations valid on the frame date.

- Holders (15): australia, britain, chile, cook-islands, fiji, france, indonesia, nauru, new-hebrides-condominium, new-zealand, niue, papua-new-guinea, samoa, tonga, usa. Features: 25. Certainty: certain.
- Check: `docs/screenshots/oceania-states/geo-K12.png` (oceania vs loc-oceania-1982, new-guinea).
- Steps (in paint order; later over earlier):
  - `australia` — CShapes 900 [G1]
  - `australia` — NE Norfolk [G4, G3] — label “Norfolk Island (Australian territory)”
  - `new-zealand` — CShapes 920 [G1]
  - `new-zealand` — NE Tokelau; OHM r2945169 [G4, G3] — label “Tokelau (New Zealand)”
  - `britain` — CShapes 940 [G1] — label “British Solomon Islands Protectorate”
  - `britain` — NE; OHM r2846232 [G4, G3] — label “Gilbert and Ellice Islands Colony”
  - `britain` — NE Pitcairn [G4, G3] — label “Pitcairn Islands (British)”
  - `usa` — NE Hawaiian Islands; OHM r2693750 State of Hawaii 1959-08-21 [G4, G3]
  - `usa` — NE Guam [G4, G3] — label “Guam (US territory)”
  - `usa` — NE American Samoa; OHM r2943772 [G4, G3] — label “American Samoa (US territory)”
  - `usa` — NE Micronesia; OHM r2889783 1947; OHM r2889777 Marshall Islands 1979-05-01 [G4, G3] — label “Trust Territory of the Pacific Islands (UN trust territory run by the United States; the Marshall Islands had their own constitution from 1979)”
  - `france` — CShapes 930 [G1] — label “New Caledonia (French overseas territory)”
  - `france` — CShapes 960 [G1] — label “French Polynesia (French overseas territory)”
  - `france` — NE Wallis and Futuna; OHM r2876370 1961 [G4, G3] — label “Wallis and Futuna (French overseas territory)”
  - `new-hebrides-condominium` — NE Vanuatu; OHM r2846175 [G4, G3]
  - `chile` — NE Chile, Rapa Nui part [G4] — label “Rapa Nui (Chile)”
  - `papua-new-guinea` — CShapes 910 valid 1975-09-16; OHM r2801150 [G1, G3] — label “Papua New Guinea (independent, 16 September 1975)”
  - `papua-new-guinea` — NE North Solomons province [G5] — label “Bougainville (part of Papua New Guinea; declared itself the Republic of the North Solomons on 1 September 1975, unrecognised)”
  - `samoa` — NE Samoa; OHM r2959852 [G4, G3] — label “Western Samoa”
  - `nauru` — NE Nauru; OHM r2810386 1968-01-31 [G4, G3]
  - `fiji` — CShapes 950; OHM r2846212 1970-10-10 [G1, G3]
  - `tonga` — NE Tonga; OHM r2808483 1970-06-04 [G4, G3] — label “Kingdom of Tonga”
  - `cook-islands` — NE Cook Islands; OHM r2846263 1965-08-04 [G4, G3] — label “Cook Islands (self-governing in free association with New Zealand, 1965)”
  - `niue` — NE Niue; OHM r2945130 1974-10-19 [G4, G3] — label “Niue (self-governing in free association with New Zealand, 1974)”
  - `indonesia` — CShapes 850 valid 1975-09-16, New Guinea part [G1] — label “Irian Jaya (Indonesia)”

### K13 · 1980-07-30

CShapes 2.0 units valid on 30 July 1980; island units from Natural Earth 1:10m with holder and date from OpenHistoricalMap relations valid on the frame date.

- Holders (18): australia, britain, chile, cook-islands, fiji, france, indonesia, kiribati, nauru, new-zealand, niue, papua-new-guinea, samoa, solomon-islands, tonga, tuvalu, usa, vanuatu. Features: 26. Certainty: certain.
- Check: `docs/screenshots/oceania-states/geo-K13.png` (oceania vs loc-oceania-1982, marshall-kiribati).
- Steps (in paint order; later over earlier):
  - `australia` — CShapes 900 [G1]
  - `australia` — NE Norfolk [G4, G3] — label “Norfolk Island (Australian territory)”
  - `new-zealand` — CShapes 920 [G1]
  - `new-zealand` — NE Tokelau; OHM r2945169 [G4, G3] — label “Tokelau (New Zealand)”
  - `britain` — NE Pitcairn [G4, G3] — label “Pitcairn Islands (British)”
  - `usa` — NE Hawaiian Islands; OHM r2693750 State of Hawaii 1959-08-21 [G4, G3]
  - `usa` — NE Guam [G4, G3] — label “Guam (US territory)”
  - `usa` — NE American Samoa; OHM r2943772 [G4, G3] — label “American Samoa (US territory)”
  - `usa` — NE Micronesia; OHM r2889783 1947; OHM r2889777 Marshall Islands 1979-05-01 [G4, G3] — label “Trust Territory of the Pacific Islands (UN trust territory run by the United States; the Marshall Islands had their own constitution from 1979)”
  - `france` — CShapes 930 [G1] — label “New Caledonia (French overseas territory)”
  - `france` — CShapes 960 [G1] — label “French Polynesia (French overseas territory)”
  - `france` — NE Wallis and Futuna; OHM r2876370 1961 [G4, G3] — label “Wallis and Futuna (French overseas territory)”
  - `chile` — NE Chile, Rapa Nui part [G4] — label “Rapa Nui (Chile)”
  - `papua-new-guinea` — CShapes 910 valid 1975-09-16; OHM r2801150 [G1, G3] — label “Papua New Guinea (independent, 16 September 1975)”
  - `papua-new-guinea` — NE North Solomons province [G5] — label “Bougainville (part of Papua New Guinea; declared itself the Republic of the North Solomons on 1 September 1975, unrecognised)”
  - `samoa` — NE Samoa; OHM r2959852 [G4, G3] — label “Western Samoa”
  - `nauru` — NE Nauru; OHM r2810386 1968-01-31 [G4, G3]
  - `fiji` — CShapes 950; OHM r2846212 1970-10-10 [G1, G3]
  - `tonga` — NE Tonga; OHM r2808483 1970-06-04 [G4, G3] — label “Kingdom of Tonga”
  - `cook-islands` — NE Cook Islands; OHM r2846263 1965-08-04 [G4, G3] — label “Cook Islands (self-governing in free association with New Zealand, 1965)”
  - `niue` — NE Niue; OHM r2945130 1974-10-19 [G4, G3] — label “Niue (self-governing in free association with New Zealand, 1974)”
  - `indonesia` — CShapes 850 valid 1975-09-16, New Guinea part [G1] — label “Irian Jaya (Indonesia)”
  - `solomon-islands` — CShapes 940; OHM r2945164 (independent 1978-07-07) [G1, G3] — label “Solomon Islands (independent, 7 July 1978)”
  - `tuvalu` — NE Tuvalu; OHM r2831169 1978-10-01 [G4, G3] — label “Tuvalu (independent, 1 October 1978)”
  - `kiribati` — NE Kiribati; OHM r2831164 1979-07-12 [G4, G3] — label “Kiribati (independent, 12 July 1979)”
  - `vanuatu` — NE Vanuatu; OHM r2808481 1980-07-30 [G4, G3] — label “Vanuatu (independent, 30 July 1980)”

### K14 · 1994-10-01

CShapes 2.0 units valid on 1 October 1994; island units from Natural Earth 1:10m with holder and date from OpenHistoricalMap relations valid on the frame date.

- Holders (21): australia, britain, chile, cook-islands, fiji, france, indonesia, kiribati, marshall-islands, micronesia-fsm, nauru, new-zealand, niue, palau, papua-new-guinea, samoa, solomon-islands, tonga, tuvalu, usa, vanuatu. Features: 29. Certainty: certain.
- Check: `docs/screenshots/oceania-states/geo-K14.png` (micronesia, oceania vs loc-oceania-1982).
- Steps (in paint order; later over earlier):
  - `australia` — CShapes 900 [G1]
  - `australia` — NE Norfolk [G4, G3] — label “Norfolk Island (Australian territory)”
  - `new-zealand` — CShapes 920 [G1]
  - `new-zealand` — NE Tokelau; OHM r2945169 [G4, G3] — label “Tokelau (New Zealand)”
  - `britain` — NE Pitcairn [G4, G3] — label “Pitcairn Islands (British)”
  - `usa` — NE Hawaiian Islands; OHM r2693750 State of Hawaii 1959-08-21 [G4, G3]
  - `usa` — NE Guam [G4, G3] — label “Guam (US territory)”
  - `usa` — NE American Samoa; OHM r2943772 [G4, G3] — label “American Samoa (US territory)”
  - `france` — CShapes 930 [G1] — label “New Caledonia (French overseas territory)”
  - `france` — CShapes 960 [G1] — label “French Polynesia (French overseas territory)”
  - `france` — NE Wallis and Futuna; OHM r2876370 1961 [G4, G3] — label “Wallis and Futuna (French overseas territory)”
  - `chile` — NE Chile, Rapa Nui part [G4] — label “Rapa Nui (Chile)”
  - `papua-new-guinea` — CShapes 910 valid 1975-09-16; OHM r2801150 [G1, G3] — label “Papua New Guinea (independent, 16 September 1975)”
  - `papua-new-guinea` — NE North Solomons province [G5] — label “Bougainville (part of Papua New Guinea; declared itself the Republic of the North Solomons on 1 September 1975, unrecognised)”
  - `samoa` — NE Samoa; OHM r2959852 [G4, G3] — label “Western Samoa”
  - `nauru` — NE Nauru; OHM r2810386 1968-01-31 [G4, G3]
  - `fiji` — CShapes 950; OHM r2846212 1970-10-10 [G1, G3]
  - `tonga` — NE Tonga; OHM r2808483 1970-06-04 [G4, G3] — label “Kingdom of Tonga”
  - `cook-islands` — NE Cook Islands; OHM r2846263 1965-08-04 [G4, G3] — label “Cook Islands (self-governing in free association with New Zealand, 1965)”
  - `niue` — NE Niue; OHM r2945130 1974-10-19 [G4, G3] — label “Niue (self-governing in free association with New Zealand, 1974)”
  - `indonesia` — CShapes 850 valid 1975-09-16, New Guinea part [G1] — label “Irian Jaya (Indonesia)”
  - `solomon-islands` — CShapes 940; OHM r2945164 (independent 1978-07-07) [G1, G3] — label “Solomon Islands (independent, 7 July 1978)”
  - `tuvalu` — NE Tuvalu; OHM r2831169 1978-10-01 [G4, G3] — label “Tuvalu (independent, 1 October 1978)”
  - `kiribati` — NE Kiribati; OHM r2831164 1979-07-12 [G4, G3] — label “Kiribati (independent, 12 July 1979)”
  - `vanuatu` — NE Vanuatu; OHM r2808481 1980-07-30 [G4, G3] — label “Vanuatu (independent, 30 July 1980)”
  - `usa` — NE Northern Mariana Islands; OHM r2970659 (Trust Territory reduced to Palau 1986) [G4, G3] — label “Northern Mariana Islands (US commonwealth)”
  - `micronesia-fsm` — NE FSM; OHM r2918543 1986-11-03 [G4, G3] — label “Federated States of Micronesia (Compact of Free Association with the United States, 1986)”
  - `marshall-islands` — NE Marshall Islands; OHM r2889776 (Trust Territory ended for the Marshalls 1986-10-21) [G4, G3] — label “Marshall Islands (Compact of Free Association with the United States, 1986)”
  - `palau` — NE Palau; OHM r2889775; Trust Territory to 1994-10-01 (OHM r2970659) [G4, G3] — label “Palau (independent, 1 October 1994; Compact of Free Association with the United States)”

### K15 · 2025-12-31

Natural Earth 1:10m Admin 0 (v5.1.x, de facto) for every unit; Natural Earth Admin 1 for Bougainville and the Indonesian Papua provinces; Swains and Wake as separate parts with their disputed-area notes from the Natural Earth disputed-areas layer (coloured by the administering state).

- Holders (21): australia, britain, chile, cook-islands, fiji, france, indonesia, kiribati, marshall-islands, micronesia-fsm, nauru, new-zealand, niue, palau, papua-new-guinea, samoa, solomon-islands, tonga, tuvalu, usa, vanuatu. Features: 32. Certainty: certain.
- Check: `docs/screenshots/oceania-states/geo-K15.png` (oceania, new-caledonia-vanuatu).
- Steps (in paint order; later over earlier):
  - `australia` — Natural Earth: australia [G4]
  - `australia` — NE Norfolk Island [G4] — label “Norfolk Island (Australia)”
  - `new-zealand` — NE New Zealand [G4]
  - `new-zealand` — NE Tokelau [G4] — label “Tokelau (New Zealand; self-determination referendums in 2006 and 2007 fell short of the two-thirds needed)”
  - `cook-islands` — NE Cook Islands [G4] — label “Cook Islands (free association with New Zealand)”
  - `niue` — NE Niue [G4] — label “Niue (free association with New Zealand)”
  - `papua-new-guinea` — Natural Earth: png [G4]
  - `papua-new-guinea` — NE North Solomons [G5] — label “Autonomous Region of Bougainville (Papua New Guinea; voted for independence in a non-binding 2019 referendum; ratification by PNG's parliament pending at the end of 2025)”
  - `indonesia` — NE Papua and Papua Barat provinces [G5] — label “Papua and West Papua provinces (Indonesia)”
  - `solomon-islands` — Natural Earth: solomons [G4]
  - `vanuatu` — Natural Earth: vanuatu [G4]
  - `fiji` — Natural Earth: fiji [G4]
  - `tonga` — Natural Earth: tonga [G4]
  - `samoa` — Natural Earth: samoa-w [G4]
  - `tuvalu` — Natural Earth: tuvalu [G4]
  - `kiribati` — Natural Earth: kiribati [G4]
  - `nauru` — Natural Earth: nauru [G4]
  - `marshall-islands` — Natural Earth: marshall [G4] — label “Marshall Islands (Compact of Free Association with the United States)”
  - `micronesia-fsm` — Natural Earth: fsm [G4] — label “Federated States of Micronesia (Compact of Free Association with the United States)”
  - `palau` — Natural Earth: palau [G4] — label “Palau (Compact of Free Association with the United States)”
  - `usa` — NE Hawaii [G4]
  - `usa` — NE Guam [G4] — label “Guam (US territory; on the UN list of non-self-governing territories)”
  - `usa` — Natural Earth: nmi [G4] — label “Northern Mariana Islands (US commonwealth)”
  - `usa` — Natural Earth: am-samoa-1911 [G4] — label “American Samoa (US territory; on the UN list of non-self-governing territories)”
  - `usa` — NE Swains; NE disputed areas [G4, G6] — label “Swains Island (administered by American Samoa; claimed by Tokelau)”
  - `usa` — NE US Minor Outlying Islands [G4] — label “US Minor Outlying Islands”
  - `usa` — NE Wake; NE disputed areas [G4, G6] — label “Wake Island (administered by the United States; claimed by the Marshall Islands)”
  - `france` — NE New Caledonia [G4] — label “New Caledonia (France; independence rejected in referendums of 2018, 2020 and 2021 — the third boycotted by the Kanak independence movement; future status under negotiation in 2025)”
  - `france` — Natural Earth: fr-polynesia [G4] — label “French Polynesia (France; returned to the UN list of non-self-governing territories in 2013)”
  - `france` — Natural Earth: wallis [G4] — label “Wallis and Futuna (France)”
  - `britain` — Natural Earth: pitcairn [G4] — label “Pitcairn Islands (British overseas territory)”
  - `chile` — NE Chile, Rapa Nui [G4] — label “Rapa Nui (Chile)”

## 3. Changes from the survey's frame plan, and known gaps

- **15 frames as planned** (K1 1700 … K15 2025-12-31), none dropped or merged; the dates are the spec's (§4.2).
- **K9 and K10 are not copies of ww2 K7 / K12.** Decoded, ww2 K7 has no Japanese area on New Britain, New Ireland or Bougainville, and neither frame has Nauru, Wake, the Gilberts or most Micronesian islands (1:50m coast, 20 km² island floor). Both frames are built here from Natural Earth islands and provinces, with holders and dates from G8, G9, OHM r2846180 (Nauru) and, for Micronesia in 1945, the holders of ww2 K12 (G10). Western New Guinea in 1942 uses the same administrative proxy as southeast-asia-states K14 (Papua Barat Japanese, Papua province Dutch with a label). The fronts on mainland New Guinea (Lae–Salamaua–Finschhafen, Buna–Gona) and on Guadalcanal are labels, not lines: no public-domain map with a dated line at 8 November 1942 was registered. Japanese garrisons on bypassed atolls in 1945 (Wotje, Maloelap, Jaluit, Mili in the Marshalls; Kosrae; Banaba) are not separated: the Marshalls are coloured United States, the Caroline Islands Japanese (both labelled), Banaba (occupied in August 1942) is left uncoloured in K9 and K10.
- **Kīngitanga (King Country, 1864–1883)**: no public-domain map of its border was found (AJHR and DigitalNZ scans not reached; NZHistory / Te Ara 403), so `kingitanga` has no area; K4's New Zealand label states it held the King Country 1864–1883.
- **Samoa Kingdom** (OHM r2971108, 1889–1900) falls between K5 (1886) and K6 (1900-03-01, after the partition of 16 February 1900), so `samoa-kingdom` has no area.
- **Tonga** on K4 (1872) uses the 1875 relation (earliest in OHM; the kingdom was unified by 1845).
- **Spain on K5** = Guam and Pohnpei, the islands of Cliopatria's Kingdom of Spain 1885–1889 record; the Carolines as a whole are an OHM claim (r2889772) and are not coloured.
- **Matthew and Hunter** (disputed France / Vanuatu): not in the 1:50m or 1:10m land, so no area or label on K15; the New Caledonia label does not mention them. Text only (chapter 09).
- **Australia 1886–1900** is coloured whole (CShapes legal jurisdiction, spec decision 7); before 1886 only Cliopatria's settled area (approximate).
- **Minerva Reefs**: not in Natural Earth; text only.

## 4. Licences

`control.json` is in the CC BY-NC-SA 4.0 family (as ww1, ww2, europe-states): CShapes (G1) and the ww2 holder list (G10) are NC-SA; Cliopatria (G2, CC BY 4.0: credit given here and in `data/SOURCES.md`; changes: records selected per frame, split into single polygons by region, clipped to the basemap coast, simplified), OpenHistoricalMap (G3, CC0), Natural Earth and world-atlas (G4–G7, public domain / ISC) and the US Government maps (G8, G9, public domain) can all be combined into it. Shepherd 1923 and the 1982 CIA map (G11, G12) are check plates only. No CC BY-SA map was traced or used for geometry.
