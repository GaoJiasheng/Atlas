# Russia and North Asia: How the Map Changed — map data: source survey and per-keyframe provenance

Every edge in `src/content/topics/russia-north-asia-states/data/control.json` comes from a dataset below; nothing is drawn by hand. Boxes in the recipes only select parts of dataset geometry (Alaska, the Kurils, northern Sakhalin, Białystok) and never survive as edges. Reference ids `[G#]` are the same as in the topic's `data/SOURCES.md`. Survey of all candidate sources: `docs/92-russia-north-asia-map-sources.md`.

## 0. Rebuild

```bash
# raw data (git-ignored): symlinks to scripts/geo/europe-states/raw/{cliopatria,cshapes-2.0.geojson,ne_10m_admin_0_*.geojson};
# Ukraine's official list (raw/ualist/) and COD-AB admin 3 (raw/codab/), see §1.5–1.6; check plates (raw/shepherd-*.jpg)
pnpm tsx scripts/geo/lib/ohm-export.ts --topic russia-north-asia-states --force       # work/ohm-k10…k13.geojson
pdftotext -layout scripts/geo/russia-north-asia-states/raw/ualist/perelik-nakaz-1151-vid-15-lypnja-2025.pdf scripts/geo/russia-north-asia-states/raw/ualist/p1151.txt
python3 -I scripts/geo/russia-north-asia-states/parse-ua-list.py                       # raw/ualist/occupied.json
python3 -I scripts/geo/russia-north-asia-states/assemble-codab.py                      # raw/codab/ukr_admin3.*
pnpm tsx scripts/geo/russia-north-asia-states/build-occupied.ts                        # raw/ua-occupied.geojson
pnpm tsx scripts/geo/russia-north-asia-states/build-keyframes.ts                       # sources.json, INVENTORY.md, Cliopatria extract, entities.json dates
pnpm tsx scripts/geo/lib/compose.ts --topic russia-north-asia-states
pnpm tsx scripts/geo/lib/simplify.ts --topic russia-north-asia-states
pnpm tsx scripts/geo/russia-north-asia-states/finalize-control.ts                      # certainty: approximate; ring check
pnpm tsx scripts/geo/russia-north-asia-states/colour-groups.ts                         # entity colours (Soviet group; Russia + occupied Ukraine)
pnpm tsx scripts/geo/russia-north-asia-states/build-layers.ts                          # dated layers (southern Kurils claim, Ukraine border)
pnpm tsx scripts/geo/lib/check.ts --topic russia-north-asia-states                     # docs/screenshots/russia-north-asia-states/geo-K*.png
```

Run with `NODE_OPTIONS=--max-old-space-size=12000` (the Cliopatria release file is 177 MB).

Result (2026-12-11): 24 keyframes (23 geometries; K16 has the borders of K15), `control.json` **2,109,684 bytes (2.06 MB)**, budget 2.5 MB. Fine interval 1.5 km in the focus boxes ([20,43,60,62] eastern Europe, [36,40,50,46] Caucasus, [118,41,158,56] Amur–Sakhalin–Kurils, [-180,51,-130,62] southern Alaska and Aleutians, [87,41,120,54] Mongolia–Tuva, [22,44,41,53] Ukraine), 25 km elsewhere; detached parts under 30 km² (focus) / 1,000 km² (elsewhere) are dropped, so the smaller middle Kuril islands and most Arctic islets are not drawn. `rings: 2858, zero-area 0, self-crossing 0`. Deviation of original focus-box vertices from the written boundary: p50 0.02 km, p95 6.0 km, p99 17.5 km, max 50 km.

## 1. Survey (sources used)

| G | dataset / map | licence (page text) | used for |
|---|---|---|---|
| G1 | Cliopatria v0.2.2, Seshat Global History Databank, https://github.com/Seshat-Global-History-Databank/cliopatria (release file `cliopatria.geojson`, 13,246 records) | CC BY 4.0 — “This data is licensed under a Creative Commons Attribution 4.0 International License.” | K0–K10b (800–1868): 206 records, unchanged (INVENTORY.md) |
| G2 | CShapes 2.0, ETH Zürich ICR, https://icr.ethz.ch/data/cshapes/ | CC BY-NC-SA 4.0 | K11–K21 state borders; SSR borders from the 1991 successor units |
| G3 | Natural Earth 5.1.2 Admin 0 – Countries | public domain — “All versions of Natural Earth raster + vector map data found on this website are in the public domain.” | the Kuril Islands K11–K21; with G4 the layer `ukraine-border-rna` |
| G4 | Natural Earth 5.1.2 Admin 0 – Breakaway, Disputed Areas | public domain | Crimea outline, Transnistria, Abkhazia, South Ossetia, Donetsk / Luhansk 2015; layer `claim-southern-kurils-rna` |
| G5 | OpenHistoricalMap relations r2965979 Circassia (1427–1864-05-21), r2957591 Outer Mongolia (1911-12-01–1924-11-26), r2849759 Tuvan People's Republic (1921-08-14–1944-10-11), r2851273 Empire of Japan (1920–1925-01-20), r2885965 Manchukuo (1932–1945-08-17); Overpass export 2026-12-11 | CC0 — “OpenHistoricalMap data is dedicated to the public domain under a Creative Commons CC0 dedication.” No exported element carries a `license=*` tag. | K10, K11, K12, K13 |
| G6 | Ukraine's official List of territories where hostilities are (were) conducted or which are temporarily occupied by the Russian Federation (Ministry for Communities and Territories Development, order No. 376 of 2025-02-28 consolidated with order No. 1151 of 2025-07-15, PDF from mindev.gov.ua; amending orders No. 1609 of 2025-11-17, No. 239 of 2026-02-09, No. 454 of 2026-03-09, No. 562 of 2026-03-18, .docx copies from storage.dtkt.ua) × OCHA COD-AB Ukraine admin 3 (version 01, dataset date to 2025-12-18, source SSPE “Kartographia”, https://data.humdata.org/dataset/cod-ab-ukr) | list: official document (survey §1.5: not an object of copyright under Ukraine's copyright law — article number not verified); COD-AB: HDX `license_title` “Creative Commons Attribution for Intergovernmental Organisations (CC BY-IGO)” | K19b, K20, K21 |
| G7 | W. R. Shepherd, *Historical Atlas* (1911), pp. 138–139 “The Growth of Russia in Europe 1300–1796”, Commons `Shepherd-c-138-139.jpg` | public domain | check view K3–K7 (not traced) |
| G8 | Shepherd (1923) “The Mongol Dominions 1300–1405”, Commons `Mongol_dominions.jpg` | public domain | check view K3 (not traced) |
| G9 | Shepherd (1923) “Growth of European and Japanese Dominions in Asia since 1801”, Commons `Japan_euro_growth_1800.jpg` | public domain | check view K10, K11 (not traced) |
| G10 | Shepherd (1923) “Eastern Europe about 1796”, Commons `C._1796_Eastern_Europe.jpg` | public domain | check view K9 (not traced) |

Not used in geometry (survey §1.6, §3): DeepStateMap, ISW, Wikipedia control maps, Commons CC BY-SA maps, historical-basemaps.

### 1.5 Ukraine's list: how it was read

- `parse-ua-list.py` reads section II (“Тимчасово окуповані Російською Федерацією території України”) of the July 2025 consolidated PDF as layout text: 1,510 KATOTTG codes (2 at oblast level: Crimea, Sevastopol; 12 raions; 144 hromadas; 1,352 settlements), each with its start date and, where determined, end date of occupation; 47 codes have two periods (occupied, liberated, occupied again). A date line belongs to the nearest code line (2 ambiguous lines); a date right of column 82 is an end date.
- The four amendment orders available as .docx then replace or add rows of section II (the later row of a code wins): 1609 (4 rows), 239 (9), 454 (23), 562 (6). Rows with no period or an end before the start are dropped (none were). Result: 1,534 codes, `raw/ualist/occupied.json`.
- **Gap:** the amending orders of August–October 2025 and No. 1782 of 2025-12-16 (the version in force on 31 December 2025) were not readable (docs.dtkt.ua renders them by script; zakon.rada.gov.ua answers 405). Communities first occupied between July and December 2025 appear only if the 2026 orders carry them; others are missing from K21.

### 1.6 COD-AB download

The HDX file store served `ukr_admin_boundaries.shp.zip` (37,965,781 bytes) at a few hundred bytes per second per connection, so the archive's central directory and the byte range of the `ukr_admin3.*` members were fetched as HTTP ranges and inflated by `assemble-codab.py` (SHA-256: `ukr_admin3.shp` 779079cdaa86…afd, `ukr_admin3.dbf` af175c738d37…175). 1,769 hromadas; the join key is `adm3_srcid` (the KATOTTG prefix, e.g. UA1404005). The archive has no admin-4 (settlement) layer.

## 2. Keyframes

“Cliopatria” frames: each holder is the union of the named records valid in the frame year (INVENTORY.md; no nearest-year substitution was needed); paint order = order in `keyframes.json`, later wins. All Cliopatria frames are `certainty: approximate`; in the later frames the breakaway areas and the occupied mainland of Ukraine are approximate, Crimea is not (finalize-control.ts). Nothing is georeferenced: every frame is a dataset query, so there are no control-point residuals; a frame's residual is its dataset's own accuracy (CShapes / Natural Earth at 1:10m; Cliopatria unquantified). Check images: `docs/screenshots/russia-north-asia-states/geo-K#.png`.

| K | date | recipe | sources | holders | check | known simplifications |
|---|---|---|---|---|---|---|
| K0 | 0800 | Cliopatria 800 (Khazaria 778–813, Volga Bulgaria, Uyghur Khaganate 793–839, Kimek–Kipchak, Oghuz, Yenisei Kyrgyz, Byzantine Empire, First Bulgarian Empire, Abbasid Caliphate, Georgia) | G1 | 10 | raw G1 | East Slavic forest and Siberia blank (no polity in the dataset) |
| K1 | 1000 | Cliopatria 1000 (Kievan Rus' 990–1017 as one unit, Liao, Kimek–Kipchak, Oghuz, Yenisei Kyrgyz, Poland, Hungary, Sweden, Byzantium, First Bulgarian Empire, Kingdom of the Iberians) | G1 | 12 | raw G1 | |
| K2 | 1200 | Cliopatria 1188–1201: Novgorod, Rostov-Suzdal (as Vladimir-Suzdal), Ryazan, Chernihiv, Kyiv, Halych + Volhynia; Smolensk, Pereiaslav, Turov-Pinsk, Minsk, Drutsk merged as “other Rus' principalities” (decision 13) | G1 | 17 | raw G1 | no Polotsk record in 1200 (Minsk and Drutsk cover the Polotsk lands); the record “Halych-Volhynia occupation” is not used |
| K3 | 1300 | Cliopatria 1294–1304: Golden Horde, Yuan, Ilkhanate, Grand Principality of Moscow (label Principality of Moscow), Tver, Vladimir-Suzdal, Novgorod, Galicia-Volhynia, Lithuania, Teutonic Order; small principalities merged | G1 | 16 | G7, G8 | Moscow and Tver from Cliopatria (both are in the release), not OHM |
| K4 | 1480 | Cliopatria 1475–1481; Moscow + Novgorod Republic + Qasim Khanate = Muscovy (Novgorod annexed 1478); the Golden Horde record as the Great Horde; House of Jagiellon as Lithuania–Poland | G1 | 21 | G7, raw G1 | Khanate of Sibir drawn at the dataset's 4.4 million km² (label: approximate, actual rule along the Irtysh and Tobol) |
| K5 | 1560 | Cliopatria 1556–1563; Northern Yuan + Tümed one holder; Georgian kingdoms merged | G1 | 15 | G7 | |
| K6 | 1640 | Cliopatria 1640–1641 (Tsardom 9.5 million km², Khalkha, Later Jin, Ming, Dzungar, Kalmyk, Don Cossacks …) | G1 | 18 | raw G1 | Yakutsk (founded 1632) lies outside the Tsardom record: a conservative eastern edge, drawn as recorded |
| K7 | 1690 | Cliopatria 1687–1690; Sloboda Ukraine painted into Russia; Zaporozhian Cossacks their own holder | G1 | 18 | raw G1, G7 | the Cossack Hetmanate has no record: Left-bank Ukraine is inside the Tsardom record (label says so); the Amur border is Cliopatria's, not OHM's dated Nerchinsk relation; Ulaanbaatar inside the Dzungar record (Galdan's 1688 invasion) |
| K8 | 1725 | Cliopatria 1721–1726 | G1 | 18 | raw G1 | |
| K9 | 1796 | Cliopatria 1796; the Russian Empire record split by the Alaska boxes into the empire and “Russian America” (the record's own coastal parts, 24,000 km²) | G1 | 13 | G10, raw G1 | |
| K10 | 1860 | Cliopatria 1860–1861 Russian Empire minus the Alaska boxes (the record claims all Alaska); Russian America = the Alaska parts of the 1840–1845 record (coastal, 222,000 km²; decision 9); Circassia = OHM r2965979 painted over it | G1, G5 | 10 | G9, G5, raw G1 | Alaska drawn with the 1840s extent for 1860 (label says so); southern Sakhalin blank in the record |
| K10b | 1868 | Cliopatria 1868: Russian Empire minus Alaska; the USA record ∩ Alaska boxes; Tokugawa + Empire of Japan one holder, southern Sakhalin labelled (the Treaty of Shimoda left the island undivided) | G1 | 10 | raw G1 | eastern Chukotka partly blank in the 1868 record |
| K11 | 1914-06-28 | CShapes on the date (Russia incl. Finland, Poland, Tuva; China; Japan + Korea + Karafuto; Alaska GW 3; Ottoman Empire, Persia, Germany, Austria-Hungary, Romania, Sweden, Norway); Tuva relabelled (OHM r2849759 ∩ CShapes Russia); Outer Mongolia = OHM r2957591; all Kurils Japanese from G3 | G2, G5, G3 | 12 | G9, G5 | the Tuva step is painted before Mongolia (painted the other way, a mapshaper erase dropped Mongolia) |
| K12 | 1924-12-01 | CShapes on the date; the Soviet Union one holder (no 1922–1939 SSR dataset; the label lists the four union republics of 1924); MPR = CShapes 712; Tuva OHM; northern Sakhalin = OHM Empire of Japan 1920–1925 ∩ box north of 50° N; Kurils Japanese | G2, G5, G3 | 18 | G5 | |
| K13 | 1940-08-06 | CShapes on the date; each SSR = its CShapes 1991-12-26 successor ∩ CShapes USSR 1940; Białystok (USSR 1940 minus the 1991 western republics, north of 51.6° N) to the Byelorussian SSR; Crimea (G4 outline ∩ USSR) to the RSFSR; Tuva and Manchukuo OHM; Kurils Japanese | G2, G4, G5, G3 | 29 | G3/G4, G5 | Karelo-Finnish SSR not drawn separately (no dataset; label on the RSFSR); Pechory, Abrene and Ivangorod (Estonian / Latvian SSR in 1940) fall to the RSFSR with today's borders; German-occupied central Poland is blank (CShapes has no unit for it) |
| K14 | 1945-09-02 | CShapes on the date (southern Sakhalin Soviet from 1945-08-15); SSRs as K13; Crimea to the RSFSR; Kurils Soviet (G3); Korea north / south of the 38th parallel (CShapes 731 / 732) | G2, G4, G3 | 29 | G3/G4 | Shikotan and the Habomais were occupied 1–5 September 1945, around the frame date |
| K15 | 1955-01-01 | CShapes on the date; SSRs = 1991 successors ∩ USSR (Crimea in the Ukrainian SSR since 1954) | G2, G3 | 29 | G3/G4 | Karelo-Finnish SSR (until 1956) not separate |
| K16 | 1988-12-31 | as K15 on its own date (the same borders; keeps the map from fading to 1991 during the 1980s) | G2, G3 | 29 | G3/G4 | |
| K17 | 1991-12-26 | CShapes 1991-12-26 successor states and neighbours; Alaska = CShapes USA ∩ Alaska boxes; Kurils G3 | G2, G3 | 29 | G3/G4 | breakaway areas start in 1992 (not drawn) |
| K18 | 2008-08-26 | CShapes 2008 + Transnistria, Abkhazia, South Ossetia = CShapes state ∩ G4 (post-2008 extent) | G2, G4, G3 | 32 | G3/G4 | 1992–2008 extents (upper Kodori, Akhalgori) differ, explained in text; Bolshoy Ussuriysky island wholly Russian in CShapes (half Chinese since 2004–2008) |
| K19 | 2015-02-18 | CShapes 2015; Crimea = CShapes Russia + Ukraine ∩ G4 Crimea → `russia-occupied-ukraine`; Donbas = CShapes Ukraine ∩ G4 Donetsk + Luhansk (2015 line) → `russia-occupied-ukraine` | G2, G4, G3 | 33 | G3/G4 | the NE line was not compared with an OSCE map of the Minsk II line (survey §8.6) |
| K19b | 2022-03-25 | CShapes 2019-12-30; Crimea as K19; mainland = G6 hromadas occupied on the date ∩ CShapes Ukraine (230 hromadas, 131,900 km²) | G2, G4, G6 | 33 | G3/G4 | §2.1 |
| K20 | 2022-11-12 | as K19b (143 hromadas, 80,500 km²) | G2, G4, G6 | 33 | G3/G4 | §2.1 |
| K21 | 2025-12-31 | as K19b (152 hromadas, 84,700 km²) | G2, G4, G6 | 33 | G3/G4 | §2.1; amendments of August–December 2025 missing (§1.5) |

Not built (optional in the spec): K11b 1918-06-01, K13b 1942-11-08, K17b 1997-01-01 (Ichkeria). Frames after 2008 hold up to 33 holders (the ~30 of decision 13 plus Norway, Slovakia and South Korea at the edges).

### 2.1 Occupied Ukraine 2022–2025 (build-occupied.ts)

A hromada counts as occupied on date D when (1) its own row has a period covering D; else (2) the row of its administrative centre (settlement 001) does; else (3) its raion or oblast row does (whole-raion entries: Horlivka, Donetsk, Kalmiuske, Alchevsk, Dovzhansk, Luhansk, Rovenky raions from 2014; Mariupol, Henichesk, Skadovsk raions from 2022; Koriukivka and Novhorod-Siverskyi raions 24 February – 3 April 2022). A period covers D when start ≤ D and (no end or end > D). Crimea and Sevastopol are left to the Natural Earth outline.

Bias: the drawn areas are **smaller** than the areas held, by up to one hromada width (10–40 km): villages listed without their hromada or its centre are not drawn; communities where fighting continues are listed as “hostilities”, not “occupied”; and the amendments missing in §1.5. Mainland areas as drawn: 131,900 km² (2022-03-25), 80,500 km² (2022-11-12), 84,700 km² (2025-12-31). Not yet compared side by side with DeepStateMap or ISW (survey §7.1).

## 3. Licences

- `control.json` is in the **CC BY-NC-SA 4.0** family (CShapes is NC-SA): non-commercial, attribution, share-alike. Merged into it: Cliopatria **CC BY 4.0** (credit Seshat Global History Databank; changes: records selected per frame, parts selected by boxes, clipped to the basemap coast, simplified), OpenHistoricalMap **CC0**, Natural Earth **public domain**, OCHA COD-AB **CC BY-IGO** (credit OCHA / SSPE “Kartographia”), Ukraine's official list (official document; credited).
- Dated layers `claim-southern-kurils-rna` and `ukraine-border-rna`: Natural Earth, public domain.
- No CC BY-SA map, DeepStateMap or ISW geometry is used. G7–G10 are public-domain plates shown beside the product only.
