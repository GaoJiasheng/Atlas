# West Asia map geometry and provenance

All work and outputs are in the `wa-map` worktree. Every territory edge is a dataset edge, union, intersection, difference, or plate clip; no hand-drawn polygon or bbox territory is used. Data licence: **CC BY-NC-SA 4.0** for the CShapes-containing derivative. Source references G1–G6 and numbered sources S900–S924 are detailed below.

## Rebuild

```sh
# Raw is ignored. Place the four supplied NE/CShapes files and cliopatria/ under raw/.
# Read-only symlinks to the original downloads are sufficient; do not modify them.
pnpm tsx scripts/geo/west-asia-states/fetch-ohm.ts
python3 scripts/geo/west-asia-states/inventory.py
pnpm tsx scripts/geo/west-asia-states/build-keyframes.ts --ends
pnpm tsx scripts/geo/lib/region-land.ts --topic west-asia-states
pnpm tsx scripts/geo/west-asia-states/build-rivers.ts
pnpm tsx scripts/geo/lib/fetch.ts --topic west-asia-states
pnpm tsx scripts/geo/lib/compose.ts --topic west-asia-states K0 K20
pnpm tsx scripts/geo/lib/simplify.ts --topic west-asia-states --fine 0.5
# Inspect endpoint comparisons, then build all frames.
pnpm tsx scripts/geo/west-asia-states/build-keyframes.ts
pnpm tsx scripts/geo/lib/compose.ts --topic west-asia-states
pnpm tsx scripts/geo/lib/simplify.ts --topic west-asia-states
pnpm tsx scripts/geo/west-asia-states/finalize-control.ts
pnpm tsx scripts/geo/west-asia-states/build-layers.ts
pnpm tsx scripts/geo/west-asia-states/sync-entities.ts
pnpm tsx scripts/geo/lib/colour-holders.ts --topic west-asia-states --write
pnpm tsx scripts/geo/west-asia-states/verify-control.ts
pnpm tsx scripts/geo/west-asia-states/measure-deviation.ts
pnpm tsx scripts/geo/lib/check.ts --topic west-asia-states
# If Chromium cannot launch in this sandbox, CPU Mercator comparisons:
python3 scripts/geo/west-asia-states/render-checks.py
python3 scripts/geo/west-asia-states/build-provenance.py
pnpm tsx scripts/sources-md.ts west-asia-states
```

`check.ts` was attempted after endpoints, but macOS `bootstrap_check_in ... Permission denied (1100)` prevented headless Chromium from launching. `render-checks.py` renders the actual decoded final TopoJSON, plate, distinct holders and labels with Pillow in Mercator beside unchanged published source scans. These are **static geographic comparisons, not browser/engine acceptance screenshots**. Source scans remain ignored raw inputs; source URLs and hashes are retained in audit JSON.

## Licence text actually read

- cliopatria: https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/main/LICENSE.md. **CC BY4.0**. Licence excerpt: “This data is licensed under a Creative Commons Attribution 4.0 International License”. Attribution, licence link and changes indication required; dataset geometry used under its own explicit licence.
- cshapes: https://icr.ethz.ch/data/cshapes/. **CC BY-NC-SA4.0**. Licence excerpt: “Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License”. Official page states 2.0 covers independent states/dependent territories 1886–2019, cites Schvitz et al.2022, and separately links a Europe version.
- ohm: https://www.openhistoricalmap.org/copyright. **CC0 default; feature-level license tags may override**. Licence excerpt: “Except where otherwise noted, OpenHistoricalMap data is dedicated to the public domain”. Official page expressly warns about feature-level CC BY and CC BY-SA licences and identifies some coast/water data as CC BY-SA 2.0. Inspect actual relation tags before merging; a blank relation licence is not proof of every referenced historical map’s provenance.
- natural-earth: https://www.naturalearthdata.com/about/terms-of-use/. **Public domain**. Licence excerpt: “All versions of Natural Earth raster + vector map data found on this website are in the public domain.”. Official terms permit modification and electronic redistribution, and state no permission or author credit is needed.

OHM's default is CC0 with per-feature exceptions. This build recursively inspected relation/way/node `license` and `licence` tags, not just relation headers; none of the 43 used relation exports had an override. This does not establish the provenance of every source map used by individual OHM contributors. Historical Artsakh has no source tag and remains approximate. No Commons map was traced.

## Raw fingerprints

| file | bytes | SHA-256 |
|---|---:|---|
| `cliopatria/cliopatria.geojson` | 177317136 | `b099e8dd5efb1e7572b3ad59f5b69e2229fcd1688a46aaaefcb45cd99eb6d8d9` |
| `cshapes-2.0.geojson` | 26344671 | `384b1ea90b9419f30a858d7ec237c85a22c60d1b35b5f85f215a1204f9989d42` |
| `ne_10m_admin_0_countries.geojson` | 13287234 | `239eec57ac17f100a11e2536cffc56752c318b50ae765b0918ff7aab4ce8f255` |
| `ne_10m_admin_0_disputed_areas.geojson` | 701323 | `9cafef8b7dfb6b164dc58f218f981f4ace9f716f6c03795d4c62d1ac9f3d50f5` |
| `ne_10m_admin_1_states_provinces.geojson` | 40726851 | `22d0e3ad85eb3e27f17cabf8ba2d50e554fbc27a87796ff891d958185da62fb5` |
| `ne-rivers.geojson` | 7307743 | `bb854a900ecbd3b408df46d5e16e3e0f974ba55993f9d8b5c26e855273c0905a` |
| `ohm-supplements.geojson` | 2001325 | `90edbe130ee27ba3b64520e7db0d329de3696949954e67cd39d4f5a157635cf1` |
| `ohm-rivers.geojson` | 175701 | `ef94ff591741d143304d6796d2851048fab51523f89d8067dd40f9dd43400939` |

## Map data

- **[G1] / [S900] CShapes 2.0**, Schvitz et al. (2022), https://icr.ethz.ch/data/cshapes/ — **CC BY-NC-SA 4.0**. Modern dated states, colonial units and 1949 armistice edges. Corrected for Hatay, occupied Palestinian territory, post-1974 Golan and breakaway states.
- **[G2] / [S901] Cliopatria v0.2.2**, Seshat Global History Databank, https://github.com/Seshat-Global-History-Databank/cliopatria — **CC BY 4.0**. Pre-1886 frames plus 1914 Arabia gaps. Date inclusivity and record selections in `inventory.json`; 1639 Baghdad uses adjacent 1640 records. No temporal interpolation of geometry.
- **[G3] / [S902] © OpenHistoricalMap contributors**, https://www.openhistoricalmap.org/copyright — **CC0**, checked recursively for feature licence overrides. Historical gulf states, colonial units, occupied zones, Hatay, neutral zones, 1994 Artsakh; Orontes and Karun river sections. Raw tags and audit in `ohm-inventory.json`.
- **[G4] / [S903] Natural Earth**, https://www.naturalearthdata.com/about/terms-of-use/ — **public domain**. 1:10m land (world-atlas redistribution), rivers, countries, disputed areas and admin-1. No national point-of-view geometry; Palestine's `SOVEREIGNT` ignored. Modern river courses; source coast/small-island accuracy is kilometre-scale.
- **[G5] / [S904] William R. Shepherd, Historical Atlas**, Holt (1911; Ottoman dismemberment plate 1923), https://archive.org/details/historicalatlas00shep_0 — **public domain**. Inspected second-source plates; cross-check only. K6 uses circa-1000 and K8 the matching 1190 plate. The complete postwar Ottoman sheet is 1923, correcting the survey's 1926 attribution.
- **[G6] / [S905] US government published maps**, CIA historical Israel sheet (1973), CIA Israel and Neighboring States (January 1990), State Department Caucasus (June 1994), https://www.loc.gov/item/94686405/ — **public domain**. Published-map checks for K16–K19; none claims 2025 control. Authors, download URLs and limitations in `modern-map-crosschecks.json`.

Derived `control.json` and mixed-source overlays are released in the **CC BY-NC-SA 4.0 family**, with the attribution above. Natural Earth-only plate/claim assets retain their public-domain source status; OHM-only assets retain CC0. No CC BY-SA Commons map, OSM/ODbL, ISW, Liveuamap, UN map, or uncertain-licence Oslo dataset was traced or merged into geometry.

## Control keyframes

Residual terminology: no atlas was georeferenced or traced, so no fitted RMS is claimed. Pre-1800 and 1800 frontiers are **approximate**, not survey boundaries. The numeric column is the measured **simplification deviation** (non-coastal focus vertices to written boundaries), not upstream geographical accuracy. Narrow source gaps can close during the coast pass; maxima must not be read as positional confidence. Every frame has a CPU static `geo-K*.png`; Chromium rendering was denied by the sandbox.

| K | date | holders | source and method | second source / limits | simplification p99 / max km |
|---|---|---:|---|---|---|
| K0 | -0671 | 5 | G2. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: The Assyrian Empire and the Region about the Eastern Mediterranean, 750–625 B.C.. The plate combines 750–625 BCE and distinguishes Sargon II 720 from Assurbanipal 640; it cannot validate a unique −671 frontier or Urartu. Southern Arabia lies outside the sheet. | 0.42 / 0.42 |
| K1 | -0500 | 3 | G2. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: The Orient, 600–500 B.C. (Persian Empire about 500 B.C. panel). The sheet is explicitly about 500 BCE and uses satrapy lines. It gives no Saba/Hadramaut boundaries and cannot measure modern administrative outlines in Cliopatria. | 0.65 / 0.65 |
| K2 | -0200 | 15 | G2. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: The Macedonian Empire, 336–323 B.C.; inset Kingdoms of the Diadochi about 200 B.C.. The inset is at 1:36,000,000 and explicitly says the three larger kingdoms are partly coloured to distinguish principal provinces. Small Anatolian boundaries are schematic. | 0.46 / 0.46 |
| K3 | 0117 | 8 | G2. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: Territorial Expansion of Rome. The sheet synthesises acquisitions through Marcus Aurelius 180, with later status notes; its 116–117 inscriptions corroborate the brief conquest but do not supply a unique day-level 117 control line. Arabia south of Petra is largely outside the map. | 0.49 / 0.65 |
| K4 | 0600 | 5 | G2. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: The Germanic Kingdoms and the East Roman Empire, 526–600. Eastern Iran, southern Arabia and client-state lines are outside this Europe-centred sheet; it cannot independently validate the entire Sasanian outline or the Ghassanid/Lakhmid frontier. | 0.53 / 0.53 |
| K5 | 0800 | 6 | G2. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: The Califate in 750, The Carolingian and Byzantine Empires and the Califate about 814. The closer 814 sheet is 14 years later than the frame and ends near 49 E; the 750 conquest map is 50 years earlier. Neither establishes exact 800 Caucasus/client boundaries or Cyprus condominium control. | 0.38 / 0.38 |
| K6 | 1000 | 12 | G2. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: Europe and the Byzantine Empire about 1000. This adds a second source absent from the survey table, but Iran, east Caucasus and Arabia lie beyond its extent. Buyid/Ghaznavid and Arabian lines remain outside this atlas check. | 0.29 / 0.30 |
| K7 | 1100 | 16 | G2. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: Asia Minor and the States of the Crusaders in Syria, about 1140. The map is 40 years later; its solid outlines cannot validate exact 1100 size. It depicts Edessa before 1144 and a larger mature Kingdom of Jerusalem. OHM/date-specific data must carry the 1100 geometry. | 0.37 / 0.37 |
| K8 | 1190 | 14 | G2. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: Europe and the Mediterranean Lands about 1190, Asia Minor and the States of the Crusaders in Syria, about 1140. The exact-year 1190 plate is a better second source than the survey’s 1140 plate. Iran and southern Arabia are outside this sheet; the tiny Jerusalem remnant is too small for a measured fit at this scan scale. | 0.34 / 0.34 |
| K9 | 1300 | 12 | G2. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: The Mongol Dominions, 1300–1405. Its legend says approximate Mongol limits about 1300, and mixes in Timur 1405 and Ottoman 1402. The date layers must be distinguished rather than read as one simultaneous map. Arabia is mostly uncoloured. | 0.37 / 0.37 |
| K10 | 1405 | 15 | G2. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: The Mongol Dominions, 1300–1405. Approximate 1:40,000,000 regional synthesis, with overlain 1300 and 1402 layers. It does not resolve the restored beyliks following Ankara or exact Yemeni/Rasulid limits. | 0.38 / 0.38 |
| K11 | 1520 | 8 | G2, G4. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: The Ottoman Empire, 1481–1683. Multiple-date expansion sheet, not a single 1520 frontier. Its eastern edge is about 49 E and it does not show Portuguese Hormuz/Muscat or southern Arabian polities, which remain unverified by this plate. | 0.38 / 0.39 |
| K12 | 1639 | 7 | G2, G4. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. Ottoman and Safavid records are selected at1640: upstream1636–1639 still assigns Baghdad to Safavids, despite the1638 Ottoman conquest. The adjacent1640 records supply the post-Zuhab boundary without drawing a new line. | Shepherd: The Ottoman Empire, 1481–1683. It accumulates gains to 1683,44 years after the frame, and does not independently establish the 1639 Treaty of Zuhab border. Iran east of 49 E and most Arabian polities are outside the sheet. | 0.51 / 0.51 |
| K13 | 1800 | 9 | G2, G4. Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual. | Shepherd: Dismemberment of the Ottoman Empire since 1683, Dismemberment of the Ottoman Empire since 1683. A cumulative 1683–1910/1923 atlas layer cannot verify an exact 1800 frontier. Qajar, Diriyah, Oman, Yemen and Kuwait detailed outlines remain outside this atlas check; use OHM as the date-specific second source. | 0.35 / 0.37 |
| K14 | 1914-06-28 | 18 | G1, G2, G3. CShapes dated sovereign units, audited CC0 OHM protectorates/Asir/Aden/Cyprus, and CC BY Cliopatria Saudi/Shammar/Oman/Qatar supplements. Arabian interior selections are approximate. OHM Kuwait overrides Ottoman geometry. No georeferencing. | Shepherd: Dismemberment of the Ottoman Empire since 1683. Mixed-date map includes 1920–1923 red annotations. Cyprus annexation occurred after the frame; the 1914 prewar status needs a date-specific source. Arabian protection states are mostly beyond its extent. | 0.66 / 2.25 |
| K15 | 1923-07-24 | 23 | G1, G3. CShapes units at Lausanne, with Turkey explicitly selected at 1923-10-14 for post-Lausanne borders. Audited CC0 OHM supplements: Transcaucasian SFSR, Arabian kingdoms/protectorates, French mandate states and Aden. Hatay removed from Turkey and assigned to French mandate Syria using OHM 1939 province geometry. Active joint neutral zones omitted from national fills and supplied as dated area layers. No georeferencing. | Shepherd: Dismemberment of the Ottoman Empire since 1683. The sheet combines 1920–1922 red changes with a 1923 boundary rather than one date. It does not validate the exact internal Syrian states, Hatay polygon or Arabian protection boundaries. Those require OHM/CShapes checks. | 0.43 / 3.50 |
| K16 | 1949-07-20 | 24 | G1, G3, G4. CShapes 1949 armistice units: Israel, West Bank under Jordan and Gaza under Egypt. OHM Gulf protectorates, Aden colony/protectorate; Soviet republics use approximate NE administrative outlines inside USSR. Neutral zones excluded from national fills. No georeferencing. | Israel armistice outline; Gaza on Egyptian-administered side; West Bank on Jordanian-administered side. Qualitative only; coarse retrospective panel. Jerusalem enclaves and exact armistice segments remain dataset-dependent. | 0.46 / 1.86 |
| K17 | 1967-06-11 | 25 | G1, G3, G4. CShapes post-Six-Day-War units corrected by pre-1967 West Bank/Gaza polygons, Natural Earth East Jerusalem, and audited OHM Golan/Sinai. Palestinian territory remains a separate holder; Sinai and Golan carry Israeli occupation labels. South Arabia is grouped as British federation/protectorate. Soviet republic boundaries are approximate NE administrative outlines. No georeferencing. | June 10, 1967 occupied territory includes Sinai, Gaza, West Bank and Golan; occupied areas distinguished from Israel proper. One-day date offset; coarse panel cannot verify East Jerusalem boundary or local ceasefire lines. | 0.46 / 3.50 |
| K18 | 1990-05-22 | 25 | G1, G3, G4. CShapes on Yemeni unification date; pre-1967 Palestinian polygons retained separately. Post-1974 Golan corrected by pre-1967 Syria minus NE Israeli-administered Golan. NE northern Cyprus; OHM Israeli-controlled South Lebanon (relation valid 1982–1994). Sinai is Egyptian again after final withdrawal in 1982. USSR constituent republic boundaries are approximate NE outlines. No georeferencing. | Sinai under Egypt; Golan labelled Israeli occupied; West Bank/Gaza distinct; regional country arrangement in Levant/Iraq. January versus May date; Yemen unification, northern Cyprus, south-Lebanon strip and Gulf protectorate transitions are outside map coverage or unresolved. Iraq–Saudi neutral zone on this source is outdated and must not override dated vector evidence. | 0.38 / 0.49 |
| K19 | 1994-05-12 | 30 | G1, G3, G4. CShapes independent South Caucasus states; NE Abkhazia/South Ossetia current outlines used approximately for 1994. Audited OHM Artsakh 1994–2020, year precision with unspecified cartographic source; approximate. Kurdish control shown approximately by three NE Iraqi provinces. Palestinian self-rule labelled for May 1994 without importing unlicensed Oslo polygons. No georeferencing. | Caucasus country arrangement, Nakhichevan, and former autonomous-unit locations; stable Levant arrangement only. No scan located here verifies 1994 Artsakh ceasefire actual-control perimeter or Iraqi Kurdistan control. Abkhazia/South Ossetia modern vectors remain approximate historical substitutions. | 0.41 / 0.50 |
| K20 | 2025-12-31 | 28 | G4. Natural Earth 1:10m country and disputed-area geometry; Palestinian territory separate; East Jerusalem and Golan Israeli colour with recognition labels; Abkhazia / South Ossetia / Northern Cyprus separate. Karabakh reunited under Azerbaijan after September 2023. No contemporary intra-state front lines digitised. Modern dataset precision, not a measured historical registration residual. | Geographic orientation and stable national-boundary segments only. These dated scans cannot verify contemporary actual control, 2023 Karabakh change, Syria/Yemen fronts, Gaza ceasefire lines, or current recognition. Contemporary vector and primary textual checks are required separately; no claim of day-specific scan verification is made. | 0.44 / 0.50 |

Optional **K19b (2021)** is dropped: Natural Earth's post-2020 Artsakh mask includes Azerbaijani-controlled Shusha. No clean source was found for a correction, so retaining it would contradict actual-control colouring. All 21 core survey frames remain.

## Plate and optional layers

Plate bounds `[22,11,64,45]`; maxBounds `[20,9,66,47]`; padded land clip `[21.75,10.75,64.25,45.25]`. Natural Earth land via `region-land.ts`: DP 0.5 km, minimum island 1 km², quantisation 100000, 200 KB budget. This retains Abu Musa and Cyprus/Gulf islands without raising the land budget. Today’s coast is used in ancient frames; no reconstruction of Mesopotamian alluvium, Dead Sea levels or historic river mouths.

Eleven river systems: Tigris/Dicle, Euphrates/Firat/Al Furat, Shatt al-Arab, Jordan, Kızılırmak, Sakarya, Kura, Aras and Nile from Natural Earth; Orontes and Karun from recursively audited CC0 OHM river sections. DP 500 m; all courses modern. No invented connection joins separate source river sections.

- `green-line-1949`: only TopoJSON arcs shared by CShapes 666 and 6631/6511 on the 1949 frame, excluding sea coasts and external Jordan/Egypt borders; visible from 20 July 1949.
- East Jerusalem, Golan, UNDOF, Shebaa, Abu Musa and Northern Cyprus claims: NE disputed polygons, dated independently of control. East Jerusalem is Israeli colour with UNSC478 status; Golan Israeli colour with UNSC497 and US2019 recognition. UNDOF label notes Israeli entry since December2024, without inventing an incursion polygon.
- West Bank/Gaza1967 onward: separate `palestinian-territory`; East Jerusalem removed from old West Bank geometry. A/B/C not separately drawn. About40% A/B is Palestinian civil jurisdiction, not sovereignty or full security control; about60% C is Israeli control (OCHA, S920). Gaza is separately labelled for occupation, Hamas government and late2025 mixed control.
- 1949 West Bank: Jordanian administration with limited recognition of1950 annexation. Gaza: Egyptian administration and nominal All-Palestine Government. Sinai1967: Israeli colour, Egyptian territory; Egypt again in1990 onward. Golan's Syrian/UNDOF side restored after1974 rather than copying CShapes' Israeli envelope.
- Northern Cyprus uses the same NE/CShapes intersection and contemporary recognition label as europe-states. UN buffer zone is left with Cyprus. British sovereign base areas remain British.
- 1994 Abkhazia/South Ossetia: current NE outlines used approximately; labels explicitly state no recognition in1994 and the size mismatch. In2025 labels match europe-states. Artsakh1994: OHM1994–2020 relation, year precision and unspecified cartographic provenance; NE district positions and State1994 former autonomous boundaries checked, but neither independently verifies the ceasefire perimeter. 2025 Karabakh assigned to Azerbaijan (ICJ/UN2023 evidence).
- 1994 Kurdistan: NE Dihok+Arbil+As-Sulaymaniyah; approximate control, not a claim to independence. 2005 onward it is Iraqi colour with optional `kurdistan-region-outline`; province boundaries differ from historical control. Halabja remains within the NE Sulaymaniyah outline.
- Saudi–Kuwait and Saudi–Iraq neutral zones: OHM source polygons, dating to1922–1970 /1982, removed from national fills and provided in the optional `neutral-zones` area layer.
- 1923 Hatay: OHM1939 province polygon overlaid as French mandate Syria, correcting CShapes' Turkey encoding. The Turkish outline is explicitly the October1923 CShapes post-Lausanne segment, not a purported exact24July line.
- Abu Musa remains Iranian control/UAE claim. Greater/Lesser Tunb islands are too small/absent inNE; no invented polygons. Tiran/Sanafir are Saudi in2025 per State Department bulletin34, despite stale NE attributes.
- No Syria/Yemen/IS/Gaza YellowLine faction polygons or Oslo A/B/C polygons were imported. Compatible dated geometry is unavailable; labels and official textual sources describe divided control. No2026 development is folded into the cutoff.

## Corrections, residuals and weak points

K12 uses Ottoman1640–1644 and Safavid1640–1647 records at1639, because upstream1636–1639 falsely retains Safavid Baghdad after its1638 Ottoman capture. No new frontier was drawn. NE Istanbul province fills an omitted Ottoman shore patch in1520/1639/1800; the entire province was Ottoman, and the union contributes a coastline rather than a new invented inland frontier.

No numeric atlas-registration residual exists: scans are second-source checks only. `deviation.json` measures simplification separately and lists worst coordinates/holders. Coast handover uses a reduced0.25km reach to preserve narrow source gaps. The topic-specific diagnostic corrects an early-stop issue in the copied nearest-cell search: it uses the actual distance to the searched grid rectangle as a lower bound. A previously reported11.83km Turkey–Georgia outlier was a search artefact, not a geometry shift. K20 now measures p99 0.44km and maximum0.50km; these are simplification deviations, not a claim of upstream geographic accuracy. The present frame is intended at regional precision; Jerusalem/EastJerusalem/Gaza/Golan at zoom8–9 retain kilometre-scale NE/CShapes uncertainty, not parcel or street precision.

Blank does not mean uninhabited: ancient Arabian interiors, desert areas and some Caucasus segments are not bounded by the source. Peripheral African/European/Central Asian polities outside the narrative are deliberately not all added as holders; land remains visible. K0 Urartu has no dated source polygon; its entity exists but no invented territory is coloured. Arabian/client-state and easternIran boundaries often lie outside Shepherd's plate coverage. K11 Portugal is a coarse coastal envelope, explicitly labelled approximate outposts. K8 omits the stale Ghaznavid fringe after scholarly Iranica evidence dates the dynasty’s end to1186 (S924); no replacement territory is invented. No LSIB download was used. Uncertain-licence Oslo geometry was excluded. Kuwait official history was readable only in an official search extract; its limitation is retained in S923.

All source inspections and date mismatches are recorded in `atlas-crosschecks.json`, `modern-map-crosschecks.json`, `modern-source-audit.json`, `ohm-inventory.json`, `inventory.json`, and `entity-dates.json`. `registry.json` is the final machine-readable entity/preset ID list. Narrative actors without control geometry use dated upstream existence records; rendered holders use first/last map appearances. Reserved built-in presets `world`/`theatre` are not redefined; whole-region `west-asia` is provided. `straits-wa` and `mesopotamia-wa` avoid existing topic IDs; `cyprus-wa` avoids the entity/preset collision.

## Final entity and preset IDs

Entity IDs (159; all bloc neutral):

```text
neo-assyria, babylonia, neo-babylonia, media, urartu, elam, israel-kingdom, judah
phoenician-cities, neo-hittite-states, lydia, phrygia, sabaeans, hadhramaut, egypt, achaemenid
macedon-alexander, seleucid, ptolemaic, parthia, armenia-kingdom, atropatene, pontus, cappadocia
galatia, pergamon, bithynia, nabataeans, judea, osroene, caucasian-iberia, caucasian-albania
colchis-lazica, himyar, roman-empire, sasanian, eastern-roman-empire, palmyra, ghassanids, lakhmids
aksum, rashidun, umayyad, abbasid, samanids, tulunids, hamdanids, buyids
fatimids, qarmatians, ziyadids, bagratid-armenia, kingdom-of-georgia, georgian-states, shirvan, khazars
great-seljuk, sultanate-of-rum, danishmendids, crusader-states, kingdom-of-jerusalem, antioch, tripoli-county, edessa-county
zengids, ayyubids, cilician-armenia, trebizond, khwarazm, nicaea, latin-empire, rasulids
nabhanis, mamluks, mongol-empire, ilkhanate, jalayirids, kara-koyunlu, ak-koyunlu, anatolian-beyliks
ottoman-empire, karaman, cyprus-lusignan, timurids, golden-horde, jarwanids, safavid, afsharid
zand, qajar, portuguese-empire, oman, qasimids, jabrids, bani-khalid, diriyah
kuwait, hotaki, caucasian-khanates, kalmyk-khanate, russian-empire, egypt-muhammad-ali, nejd, jabal-shammar
hejaz, asir, yemen-imamate, aden, trucial-states, qatar, bahrain, muscat-oman
imamate-of-oman, british-empire, georgia, armenia, azerbaijan, transcaucasian-sfsr, greece, turkey
persia, saudi-arabia, yemen-kingdom, north-yemen, south-yemen, aden-protectorate, uae, iraq
syria, lebanon, transjordan, jordan, mandatory-palestine, french-mandate, israel, palestinian-territory
uar, cyprus, northern-cyprus, soviet-union, kurdistan-region, yemen, abkhazia, south-ossetia
artsakh, russia, turkmenistan, afghanistan, minaeans-wa, qataban-wa, paphlagonia-wa, sophene-wa
ghaznavids-wa, uyunids-wa, zurayids-wa, najahids-wa, usfurids-wa, genoa-wa, venice-wa
```

Preset IDs: `west-asia`, `anatolia`, `straits-wa`, `levant`, `jerusalem-region`, `mesopotamia-wa`, `iranian-plateau`, `caucasus`, `arabia`, `persian-gulf`, `yemen-aden`, `sinai-suez`, `cyprus-wa`. Built in: `world`, `theatre`.
