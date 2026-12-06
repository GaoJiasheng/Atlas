# Europe: How the Map Changed map data — source survey and per-keyframe provenance

Every edge in `src/content/topics/europe-states/data/control.json` and `public/geo/europe-states-hre-outline.json` comes from a dataset below; nothing is drawn by hand. Reference ids `[G#]` are the same as in the topic's `data/SOURCES.md`. Full survey of all candidate sources (P#, C#, rejected datasets): `docs/85-europe-map-sources.md`. Spec: `docs/85-europe-content-spec.md` §0 decisions 5–9, §4.

## 0. Rebuild

```bash
# raw/ (gitignored): cliopatria/cliopatria.geojson (unzipped release), cshapes-2.0.geojson (same file as scripts/geo/ww2/raw),
# ne_10m_admin_0_countries.geojson, ne_10m_admin_0_disputed_areas.geojson, cambridge-europe-1648.jpg, shepherd-central-europe-1648.jpg, roman-empire-125.png
pnpm tsx scripts/geo/europe-states/inventory.ts           # Cliopatria records per frame -> raw/cliopatria-subset.geojson, INVENTORY table
pnpm tsx scripts/geo/lib/ohm-export.ts --topic europe-states   # OHM set k7 (1648-10-24)
pnpm tsx scripts/geo/europe-states/build-keyframes.ts     # sources.json keyframes + check datasets, data/entities.json, overlap check
pnpm tsx scripts/geo/lib/compose.ts --topic europe-states
pnpm tsx scripts/geo/lib/simplify.ts --topic europe-states --fine 1.5   # frames not complete: fixed interval (geo-runbook)
pnpm tsx scripts/geo/europe-states/finalize-control.ts    # certainty: approximate on K0, K7; ring check
pnpm tsx scripts/geo/lib/colour-holders.ts --topic europe-states --keep --write
pnpm tsx scripts/geo/europe-states/build-hre-outline.ts   # public/geo/europe-states-hre-outline.json
pnpm tsx scripts/geo/lib/check.ts --topic europe-states   # docs/screenshots/europe-states/geo-K#.png
```

The plan is `keyframes.json` (frames, holders, labels, paint order, overlap decisions, the 19 planned frames); `sources.json` keyframes and `data/entities.json` are generated from it.

## 1. Survey (sources used)

| ref | source | licence (quoted from its page) | used for | limits for this topic |
|---|---|---|---|---|
| [G1] | **Cliopatria v0.2.2**, Seshat Global History Databank (release 2026-11-25, Zenodo 13363121, doi:10.1038/s41597-025-04516-9). `cliopatria.geojson.zip` 47,151,553 bytes, SHA-256 `20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003`, downloaded 2026-12-07 from tag v0.2.2 | LICENSE.md (read 2026-12-07): “This data is licensed under a Creative Commons Attribution 4.0 International License … as long as you give appropriate credit … and indicate if changes were made.” | K0, K7 control areas | polygons are built from today's administrative units (border precision ≈ one district, 10–40 km); README: “only one version of the territory held by past polities”; gaps (§2) |
| [G2] | **CShapes 2.0** (GW version), ETH Zürich ICR, `CShapes-2.0.geojson` (26,344,671 bytes; same file as ww1 / ww2) | page (read 2026-12-07): “CShapes by Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch is licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License.” | K18 state borders | ends 2019-12-31; no microstates, Faroes, Svalbard; Crimea in Russia from 2014-03-17 |
| [G3] | **Natural Earth 1:10m Admin 0 – Countries v5.1.2**, GeoJSON from github.com/nvkelso/natural-earth-vector tag v5.1.2 (13,287,234 bytes, SHA-256 `239eec57ac17f100a11e2536cffc56752c318b50ae765b0918ff7aab4ce8f255`) | terms of use (read 2026-12-07): “All versions of Natural Earth raster + vector map data found on this website are in the public domain.” | K18 microstates, Faroes, Svalbard; check view | de facto boundaries by default |
| [G4] | **Natural Earth 1:10m Admin 0 – Breakaway, Disputed Areas v5.1.2** (701,323 bytes, SHA-256 `9cafef8b7dfb6b164dc58f218f981f4ace9f716f6c03795d4c62d1ac9f3d50f5`) | as G3 | K18 lines of Northern Cyprus, Transnistria, Abkhazia, South Ossetia; check view | its Donetsk / Luhansk “People's Republic” polygons are the 2014–2022 lines and its Artsakh polygon predates 2023: not used |
| [G5] | **OpenHistoricalMap**, set k7: 20 country relations valid on 1648-10-24 (Overpass export 2026-12-07; r2750054 Kingdom of Hungary has no closed area and is skipped) | copyright page: data “dedicated to the public domain under a Creative Commons CC0 dedication”; `license=*` tags in the export: only r2860342 Spain `CC0-1.0` | `hre-outline` from r2831515 “Holy Roman Empire” (1648-10-24 – 1659-11-07, no `source` tag); K7 check view | most relations have no `source` tag: outline drawn approximate (dashed) |
| [G6] | **Cambridge Modern History Atlas** (1912), map 41 “Europe in 1648”, Commons `C1910s Continent of Europe in 1648 Coloured Map Print Cambridge Modern History.jpg` (6968×4976; 3840 px rendition used) | Commons: Public domain | K7 check view (not traced) | — |
| [G7] | **Shepherd, Historical Atlas** (1911), “Central Europe about 1648”, Commons `C. 1648 Central Europe.jpg` (1682×1303) | Commons: Public domain | K7 check view (not traced) | low resolution |
| [G8] | **Andrein, Roman Empire 125.svg** (2009), Commons (2380×1884; 3840 px PNG rendition) | Commons: Public domain | K0 check view (not traced) | drawn for 125, after Hadrian gave up Mesopotamia and Armenia |

Not used in geometry (survey §3, §5): every CC BY-SA Commons map; HistoGIS (OSM / MOSAIC provenance unclear); historical-basemaps (GPL); Euratlas, Centennia, GeaCron, Running Reality (commercial or no licence).

## 2. Keyframes

Common to all: compose.ts with `compose.lightM` 300 m; simplify.ts with one topology for all frames, `--fine 1.5` km inside the focus box [-25, 27, 60, 72] (Europe, Mediterranean, Near East), 15 km outside (ww1 value), quantisation 400,000, coast cut to Natural Earth 1:50m (`land-50m.json`, gap fill 6 km). Result: **451,553 bytes (441 KB; 163 KB gzip)** for 3 frames, 3,656 arcs; pro-rata budget 2.5 MB × 3/19 = 404 KB, exceeded because the world coast is a fixed cost (geo-runbook); the automatic search runs once all 19 frames exist. `rings: 594, zero-area 0, self-crossing 0`. Deviation of original focus-box vertices from the written boundary: p50 0.03 km, p95 8.6 km, p99 36.9 km, max 92.1 km (8,729 vertices) — the large values are Cliopatria's own coast and Caspian / Black Sea shores, which the coast step replaces with the Natural Earth coast; inland borders follow the records within the 1.5 km interval.

No frame is georeferenced from a map image: all three are dataset queries, so there is no control-point residual. Check images: `docs/screenshots/europe-states/geo-K0.png`, `geo-K7.png`, `geo-K18.png` (left: product; right: source image or independent dataset).

### K0 · 0117 (Roman Empire at its largest)

- **Recipe**: Cliopatria records valid in 117 (FromYear ≤ 117 ≤ ToYear), one holder each, unchanged: Parthian Empire 117–126, Roman Empire 117–126 (5.26 million km², includes Trajan's provinces of Armenia and Mesopotamia; label says 114–117), Kingdom of Kush −630–346, Cimmerian Bosporus 78–370 (as `bosporan-kingdom`), Lazica 114–126, Caucasian Iberia −63–259, Caucasian Albania −63–259, Huns 106–370, Goths 60–153. Paint order: Parthia, Rome, then the client kingdoms (later wins).
- **Overlaps decided**: Lazica, Iberia and Albania lie wholly inside the Roman record and are records of their own: drawn as clients, labelled “Roman client”.
- **Not drawn**: Kushan Empire and Indo-Scythians (beyond the theatre). Peoples outside Rome without a Cliopatria record (Germanic, Sarmatian, Caledonian, Irish, Arabian) stay uncoloured: blank is not “empty” (reading note).
- **Certainty**: every feature `approximate`.
- **Check**: G8 (Rome 125) agrees on the frontier (Rhine–Danube, Dacia, Britain to the Antonine/Hadrian line area, Africa, Egypt to Syene); it shows 125, so Mesopotamia is already Parthian there. Cliopatria's Black Sea and Caspian shores are older coasts; the product uses today's.

### K7 · 1648-10-24 (Peace of Westphalia)

- **Recipe**: Cliopatria records valid in 1648 (INVENTORY.md), 34 holders: Russia, Safavid Iran, Ottoman Empire, Poland–Lithuania, Swedish Empire, Denmark–Norway, Spanish Monarchy, Portugal (Muscat removed: box [50, 10, 70, 32]), France (+ Duchy of Lorraine, see below), Scotland (nearest record 1595–1608: Cliopatria has none for 1609–1648; borders unchanged), England (Commonwealth of England + Kingdom of England records 1648–1652, labelled “Kingdom of England”, as it still was in October 1648), Confederate Ireland, Dutch Republic (West African forts removed: box [-30, -10, 2, 30]), other states of the Holy Roman Empire (Cliopatria “Holy Roman Empire Minor States”), Habsburg Monarchy, Brandenburg–Prussia, Bavaria, Saxony, Swiss Confederation, Venice, Papal States (+ Comtat Venaissin), Savoy, Tuscany, Genoa, Ragusa, Transylvania, Moldavia, Wallachia, Crimean Khanate, Nogai Horde, Kalmyk Khanate, Georgian kingdoms and principalities (Kartli, Imereti, Mingrelia, Guria, Abkhazia merged), Saadi Morocco, Andorra. The removal boxes cover the overseas parts whole, so no box edge is left on the map.
- **Holy Roman Empire** (decision 9): Cliopatria has no outline of the whole Empire in 1648 (its “(Holy Roman Empire)” group is only the minor states). The outer border is the dated line layer `hre-outline` (`public/geo/europe-states-hre-outline.json`, 16 KB): OHM r2831515, boundary as lines, DP 1.5 km, minus the parts within 5 km of the sea (only the land border is drawn), shown [1648.81, 1659.85) (the relation's dates). OHM and Cliopatria are independent, so the dashed outline does not follow the coloured borders exactly.
- **Deviation from Cliopatria's holder**: the Duchy of Lorraine record is given to `france` with the label “occupied by France, 1634–1661” (decision 7: colour = actual control). Catalonia (in revolt under French protection 1640–1652) stays in Spain's record: no dated geometry of the line exists in these sources; noted as a known gap.
- **Overlaps decided** (16, all in keyframes.json `overlapDecisions`): vassals and clients drawn inside a suzerain's outline win (Wallachia, Georgian states, Ragusa, Nogai, Ducal Prussia as part of Brandenburg–Prussia, Saxony inside the Habsburg record, papal enclaves in France, Andorra); Venetian Dalmatia and Candia win over the Ottoman record; England wins the Antrim piece of the old Scotland record; small border strips go to the later step.
- **Gaps** (uncoloured): the Pontic steppe between Poland–Lithuania, Russia and the Crimean Khanate (Wild Fields / Zaporozhian lands; the Khmelnytsky rising began in 1648); Malta (Knights Hospitaller, no Cliopatria record). Monaco and Nice have no usable record and go to the nearest holder in the coast step.
- **Certainty**: every feature `approximate`.
- **Check**: G6 Cambridge 1648 agrees on all major units (Spain with Italy and the Southern Netherlands, Swedish Pomerania, Bremen-Verden and Livonia, Ottoman Hungary, Polish Ukraine); it colours Crete Venetian, Cliopatria splits it (Candia Venetian). G7 Shepherd shows the Empire's internal fragmentation that the “other states” holder merges. G5 OHM relations (drawn as is) agree on the large states' extents; the `hre-outline` layer itself is checked in the TimeScene shots, not in geo-K7.png (check.ts draws control areas only).

### K18 · 2025-12-31 (today)

- **Recipe**: CShapes 2.0 polygons valid on 2019-12-30 for 47 states (GW → holder in keyframes.json; European states, Türkiye, the South Caucasus, Kazakhstan and all of Russia), then: Crimea = the CShapes Russia part containing it, holder `russia`, label “Russian-controlled since 2014; internationally recognised as Ukraine”; Northern Cyprus, Transnistria, Abkhazia, South Ossetia = their CShapes state ∩ the Natural Earth G4 polygon, own holders, labels stating recognition (decision 7); Kosovo = CShapes GW 347, label “independence not recognised by Serbia and some other states”; Andorra, Liechtenstein, San Marino, Faroe Islands (Denmark) and Svalbard (Norway, NE polygons north of 74° N) from G3. 53 holders.
- **Date gap**: CShapes ends 2019-12-31; no European border changed by treaty from then to 2025-12-31 (North Macedonia's name is from 2019-02-12, already in CShapes). Cross-checked against G3 (NE 5.1.2).
- **Not drawn**: areas of Ukraine occupied by Russia since 2022 (no republishable dated dataset: ISW and DeepState maps are copyrighted; NE's Donetsk / Luhansk polygons are the 2014–2022 lines); the chapter text states this. Monaco and Vatican City (2 and 0.4 km², under the 5 km² sliver filter; their land goes to France / Italy at the coast step); Gibraltar, Ceuta and Melilla stay inside their CShapes polygons. North Africa and the Middle East are not drawn on this frame (decision 6: only Europe and its rim; the frame stops at the states with territory in Europe plus Türkiye, Cyprus, the Caucasus and Kazakhstan).
- **Certainty**: certain (no flag).
- **Check**: G3 matches every border at the check scales; G4 lines match the cut-outs (Cyprus buffer zone stays with Cyprus).

### Planned frames (K1–K6, K8–K17)

`pipeline.plannedKeyframes` = 19. Per frame (keyframes.json `planned`): K1 0476, K2 0814, K3 1000, K4 1360 (Cliopatria 1352 / 1363), K5 1500 world, K6 1600 world, K8 1763-02-10 world, K9 1789-07-14 (Cliopatria 1788), K10 1812-06-24 — Cliopatria, approximate, same recipe as K0 / K7; K11 1815-06-09 and K12 1871-05-10 — CShapes-Europe (not yet downloaded) + OHM; K13 1914-07-28 world (ww1 K1 recipe), K14 1923-07-24, K15 1946 (added: post-war frame; CShapes keeps Hungary's 1938–41 gains until the Paris treaties of 1947-02-10, so move the frame there or take Hungary / Czechoslovakia `at` 1947-02-10 and say so), K16 1955-05-15, K17 1993-11-01 — CShapes 2.0 (+ OHM). Second sources for each: survey §4.

## 3. Licences

- `control.json` is a derivative in the **CC BY-NC-SA 4.0** family (CShapes, NC-SA), like ww1 / ww2. Cliopatria (CC BY 4.0), OHM (CC0) and Natural Earth (public domain) are compatible with it; no CC BY-SA source is in the geometry.
- Attribution: “Cliopatria v0.2.2, Seshat Global History Databank, CC BY 4.0; changes: records selected per frame, clipped to the coast, simplified, overseas parts removed”; CShapes: Schvitz et al. (2022), “Mapping the International System, 1886–2019: The CShapes 2.0 Dataset”, *Journal of Conflict Resolution* 66(1), CC BY-NC-SA 4.0; OpenHistoricalMap contributors (CC0, credited by custom); Natural Earth (public domain, credited by custom).
- `public/geo/europe-states-hre-outline.json`: OHM only (CC0).
- G6–G8 are public-domain images used only in check views (gitignored raw/, not published).
