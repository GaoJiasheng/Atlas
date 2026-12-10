# Africa: How the Map Changed map data — source survey and per-keyframe provenance

Every edge in `src/content/topics/africa-states/data/control.json` and in the dated overlays `public/geo/africa-states-*.json` comes from a dataset below; nothing is drawn by hand. Reference ids `[G#]` are the same as in the topic's `data/SOURCES.md`; the numbered dataset sources are S900–S904. The full survey (licence quotes, point tests, frame plan) is `docs/90-africa-map-sources.md` (2026-12-11); this file records what was built.

## 0. Rebuild

```bash
# raw/ (git-ignored): cliopatria/ (v0.2.2), cshapes-2.0.geojson and the three Natural Earth 10m files,
# linked from scripts/geo/europe-states/raw/; check plates (G7–G13) downloaded from Wikimedia Commons (check-images.json)
pnpm tsx scripts/geo/africa-states/build-keyframes.ts      # sources.json, raw/cliopatria-subset.geojson, raw/check-*.geojson, INVENTORY.md
pnpm tsx scripts/geo/lib/ohm-export.ts --topic africa-states
pnpm tsx scripts/geo/africa-states/ohm-rings.ts             # relations made of one closed way (osmtogeojson returns them as ways)
pnpm tsx scripts/geo/africa-states/build-keyframes.ts      # again, for the Ghana check view
pnpm tsx scripts/geo/lib/compose.ts --topic africa-states
pnpm tsx scripts/geo/lib/simplify.ts --topic africa-states
pnpm tsx scripts/geo/africa-states/finalize-control.ts     # certainty, ring check, entity joined/left
pnpm tsx scripts/geo/lib/colour-holders.ts --topic africa-states --keep --write
pnpm tsx scripts/geo/africa-states/build-overlays.ts       # datedLayers files
pnpm tsx scripts/geo/lib/check.ts --topic africa-states    # docs/screenshots/africa-states/geo-K*.png
```

Result (2026-12-11): 20 keyframes, `control.json` 1,563 KB (budget 2.5 MB = `budgetMB` 2.5 × 20/20), fine interval 1.5 km inside the focus box [−26, −36, 58.5, 38] (widened from the spec's [−20, −36, 52, 38] so Cabo Verde, Seychelles, Mauritius and Réunion keep their islands), 15 km outside; `rings: 1548, zero-area 0, self-crossing 0`; deviation of original focus-box vertices from the written boundary p50 0.01, p95 5.97, p99 10.58, max 44.93 km (the large values are coarse Cliopatria coasts moved onto the basemap coast). 128 of 142 entities are drawn; the 14 undrawn ones (numidia, mauretania, ptolemaic-egypt, umayyad, tulunids, fatimids, zirids, hammadids, almoravids, sosso, ndongo, wolof-kingdoms, massina, rif-republic) keep a narrative `joined` date from `entity-names.json` (no frame falls in their time, or no licence-clean polygon exists).

## 1. Survey (summary; quotes and point tests in docs/90-africa-map-sources.md)

| G | Dataset | Licence (as read on its page) | Used for | Limits for Africa |
|---|---|---|---|---|
| G1 | Cliopatria v0.2.2 (Seshat) | CC BY 4.0 (“permits use, sharing, adaptation … as long as you give appropriate credit”) | K0–K12; Mahdist State, Wadai, Sokoto on K13 | nothing south of the equator before 1440 except via OHM; no Swahili cities, Benin, Hausa states, Buganda, Tukulor, Samori; coarse coasts |
| G2 | CShapes 2.0 (ETH ICR) | CC BY-NC-SA 4.0 | K13–K20 | treaty (de jure) borders: Asante inside the Gold Coast in 1890, all of Western Sahara Moroccan after 1975, no Somaliland, Bir Tawil Sudanese; no Seychelles or São Tomé and Príncipe |
| G3 / G4 / G6 | Natural Earth 1:10m admin-0, disputed areas, admin-1 | public domain (“shows de facto boundaries by default”) | K21; disputed areas K18–K21; islands; Darfur 1914; Sinai 1975; overlays | state of about 2022: SSC-Khaatumo (2023) and the Sudan war (2023–) are not in it |
| G5 | OpenHistoricalMap | CC0 (copyright page) | kingdoms south of the Sahara 1330–1880, Algiers 1600–1700, Mozambique cut 1800, Biafra | relations with a Commons BY-SA or Wikipedia `source` tag are not used (Carthage, Sokoto, Futa Toro, Wolof kingdoms, Rif) |
| G7–G13 | Shepherd 1923/1926, Hertslet 1909, Andrein 2009, CIA 1947/1949 | public domain (Commons file pages, read 2026-12-11) | side-by-side check views only | not georeferenced, not traced |

Not used (survey §1.6, §3): AWMC (ODbL), GADM, ACLED / ISW / Sudan War Monitor, UN Cartographic Section maps, every Commons CC BY-SA map.

## 2. Keyframes

All frames before 1900 carry `certainty: approximate` on every feature (finalize-control.ts); after 1900 only the layers named below. Residual: no frame is georeferenced from a raster (dataset queries only), so the 60 km residual budget does not apply.

| K | Date | Holders | Recipe | Check view | Notes and known gaps |
|---|---|---|---|---|---|
| K0 | −0500 | 3 | G1: Achaemenid Empire, Carthage, Kingdom of Kush (whole records) | G7, raw G1 | Nothing west of the Nile valley but Carthage; nothing south of Kush. No frame before −500 |
| K2 | 0150 | 3 | G1: Roman Empire, Kush, Kingdom of Axum | G8, raw G1 | No Garamantes or Berber polities. Aksum record 97,000 km² (Eritrea and Tigray only) |
| K3 | 0500 | 6 | G1: Eastern Roman Empire, Vandal Kingdom, Nobatia, Makuria, Alodia, Axum | raw G1 | Romano-Berber kingdoms absent |
| K4 | 0800 | 10 | G1: Abbasid, Aghlabid, Rustamid, Idrisid, Barghawata, Nekor, Makuria, Alodia, Axum, Ghana | G9, raw G1 | Kanem has no polygon before 1072; the Umayyad Emirate of Córdoba (Iberia) is left out |
| K5 | 1200 | 8 | G1: Ayyubid, Almohad, Makuria, Alodia, Zagwe, Ghana, Takrur, Kanem | G5 Ghana (Levtzion 1973), raw G1 | Kanem is a 20,000 km² core only (label says so) |
| K6 | 1330 | 12 | G1: Mamluk, Marinid, Zayyanid, Hafsid, Mali, Makuria, Alodia, Ethiopia, Ifat, Kanem; G5: Great Zimbabwe r2914617 (Huffman 1997), Kongo r2914589 (Thornton 2020) | raw G1 | Swahili city-states are sites, not areas |
| K7 | 1500 | 16 | G1: Mamluk, Wattasid, Zayyanid, Hafsid, Songhai, Mali, Bornu, Makuria, Alodia, Ethiopia, Adal, Kongo; Portugal and Castile: African parts only (polygons whose centroid lies in the Africa boxes of keyframes.json); G5: Mutapa, Torwa (Huffman) | raw G1 | OHM Jolof and Rwanda have no source tag: not drawn |
| K8 | 1600 | 13 | G1: Ottoman, Saadi, Funj, Ethiopia, Bornu, Mali (remnant), Kongo; the Iberian Union record “Spanish Empire” split by parts into Spain (Canaries, Oran, Melilla) and Portugal (the rest, label on the crown union); G5: Algiers r2861415 (no source tag), Matamba (Thornton), Mutapa, Torwa | raw G1 | Algiers missing from Cliopatria in 1600; Ndongo has no relation valid in 1600; Saadi record ends near 23° N (the Timbuktu pashalik is not in it) |
| K9 | 1700 | 21 | G1: Ottoman, Morocco (Sharifian Empire), Funj, Ethiopia, Darfur, Wadai, Bornu, Oyo, Portuguese, Dutch Cape, Dutch Gold Coast, English and French African parts, Oman (Ya'ariba) East African parts; G5: Algiers, Dahomey, Kongo r2962053 (both no source tag), Lunda, Luba (Thornton), Mutapa, Rozvi (Huffman) | raw G1 | Danish and Brandenburg forts too small |
| K10 | 1800 | 25 | G1 1800 records; Egypt from the French Consulate record (French occupation 1798–1801: Nile valley and Delta; the Ottoman record keeps the deserts); Portuguese Mozambique intersected with G5 r2698260 (Captaincy-General: coast and Zambezi valley); G5 Dahomey over Oyo, Kongo, Rozvi, Luba (OHM set dated 1799-12-31 so the Luba relation ending in 1800 is valid) | raw G1 | The spec plan said “Ottoman Egypt”; the data show the French occupation, kept with a label |
| K12 | 1880 | 22 | G1 1880 records (Khedivate Egypt with the Sudan; Ottoman incl. Tripolitania; French Africa; British colonies incl. the Transvaal annexed 1877–1881 as its own labelled part; Mauritius; Sokoto, Bornu, Wadai, Ethiopia, Asante, Liberia, Orange Free State, Zululand, Merina, Lunda, Zanzibar, Hobyo, Majeerteen; Spanish and Portuguese parts); G5 Dahomey | raw G1 | No Tukulor, Samori, Buganda, Bunyoro, Kongo; Swahili mainland only as Zanzibar island |
| K13 | 1896-12-31 | 17 | G2 base: every colonial unit mapped to its metropole, label “by treaty; interior largely not yet occupied” on the units where that holds; metropoles (UK, France, Spain, Portugal, Germany, Italy) and the Ottoman Empire with Tripolitania; Ethiopia, Liberia, Morocco, Transvaal, Orange Free State, Egypt from G2; G1 Mahdist State, Wadai, Sokoto painted over; G3 Seychelles, São Tomé | G10 (1909 treaty map), raw G1 | All approximate (spec decision 6). Dongola (retaken September 1896) still inside the Mahdist record; Samori, Rabih and the Tuareg have no polygon; Swaziland shown under the South African Republic |
| K14 | 1914-06-28 | 12 | G2 (same date as ww1 K1); Darfur = G6 five Darfur states (approximate, holder `darfur`); G3 islands | G11, raw G2 | Libyan interior and British Somaliland interior written in labels (no geometry) |
| K15 | 1936-05-09 | 9 | G2; Ethiopia = G2 outline, holder `italy`, approximate, label on continuing resistance | G12, raw G2 | Italian control on the day was partial |
| K16 | 1950-01-01 | 9 | G2; Eritrea, Somalia, Libya under British administration (labels) | G13, raw G2 | Fezzan (French administration) not separated |
| K17 | 1960-12-31 | 32 | G2: independent states own holders; colonies to their metropole; G3 islands | raw G2 | Katanga and South Kasai are overlays; Ifni written in Morocco's label |
| K18 | 1975-11-11 | 54 | G2; Sinai = G6 two governorates, holder `israel`, approximate (same geometry as `sinai-1967`); Mayotte G4 → France; G3 Seychelles (British until June 1976), São Tomé | raw G2 | Rhodesia own holder; South West Africa under South Africa; Aouzou in Chad's label (no geometry) |
| K19 | 1994-05-10 | 58 | G2 for all but Egypt and Sudan; G3 Egypt, Sudan + South Sudan (one holder), Western Sahara east of the berm (`polisario`), Somaliland; G4 Western Sahara west of the berm (Morocco, label), Ilemi (Kenya, label: claimed by Sudan), Halayib (Egypt, label), Mayotte | raw G2 | Egypt and Sudan from G3 so that Bir Tawil is a gap between two outlines of one dataset (a CShapes-minus-G3 hole collapsed in simplification) |
| K20 | 2011-07-09 | 59 | as K19 with South Sudan its own holder and Abyei (Sudan, label) | raw G2 | — |
| K21 | 2025-12-31 | 59 | G3 every state (France, Spain, Portugal kept to their European and African parts by a box that cuts no polygon); G4 Western Sahara, Ilemi, Halayib, Abyei, Mayotte with status labels; Somaliland label adds SSC-Khaatumo (2023–); Sudan and Libya labels | raw G3 | NE predates 2023: Sool control and the Sudan front lines are labels and the `rsf-darfur-2025` overlay only |

Approximate layers after 1900 (work/approximate.json): Darfur K14, Ethiopia K15, Sinai K18 — plus every feature of K13.

Historic frames K14–K18 follow CShapes' de jure Egypt–Sudan line (22° N): Halayib is drawn Egyptian and Bir Tawil Sudanese, although Sudan administered Halayib under the 1902 line until the 1990s. Not corrected (no frame-dated geometry; a text point for the content).

### Dated overlays (`public/geo/africa-states-*.json`, build-overlays.ts; TopoJSON, DP 0.5 km, quantisation 100000; every feature approximate)

| id | kind | [from, until) | geometry | source |
|---|---|---|---|---|
| katanga-1960 | area | 1960-07-11 – 1963-01-15 | NE admin-1 “Katanga” (old province) | G6 |
| south-kasai-1960 | area | 1960-08-08 – 1962-10-01 | NE admin-1 “Kasaï-Oriental” (the breakaway state held only its south) | G6 |
| biafra-1967 | area | 1967-05-30 – 1970-01-15 | OHM r2828654 “Biafra” (Eastern Region at the declaration; no source tag) | G5 |
| sinai-1967 | area | 1967-06-10 – 1982-04-25 | NE admin-1 North + South Sinai, dissolved | G6 |
| western-sahara-berm | line | from 1987 | shared edge of the two NE Western Sahara areas (about 1,300 km) | G3, G4 |
| rsf-darfur-2025 | area | from 2025-10-26 | NE admin-1 five Darfur states, dissolved | G6 |

## 3. Licences

`control.json` and the overlays are derived data in the CC BY-NC-SA 4.0 family: CShapes 2.0 (CC BY-NC-SA 4.0; attribution: Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch, ETH Zürich ICR) requires non-commercial use, attribution and the same licence for the derivative. Cliopatria (CC BY 4.0; attribution: Seshat Global History Databank, changes listed in SOURCES.md G1), OpenHistoricalMap (CC0; no `license=*` tag on any relation used) and Natural Earth (public domain) are compatible. The check plates (G7–G13) are public domain and are not part of the published geometry.
