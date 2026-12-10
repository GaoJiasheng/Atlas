# South Asia dated OHM overlays

Build: `pnpm tsx scripts/geo/south-asia-states/build-overlays.ts`.

This writes ignored `work/overlays.geojson`. Missing cached Overpass responses are fetched into ignored `raw/`; the script does not write any topic content or manifest. Runtime source reference is **G4**, bibliography source **S903**. Select an exact feature using `{ "geojson": "G4", "where": { "id": "hyderabad-1857" } }` after registering `work/overlays.geojson` as the G4 dataset. Each feature retains `relations`, `sourceTags`, `date`, `license`, and the limitation in `note`.

## Licence and method

OHM copyright page read 2026-12-10: <https://www.openhistoricalmap.org/copyright>. The page dedicates data to CC0 except individual `license=*` exceptions. Downloaded raw responses: `ohm-overlays.json`, `ohm-medieval.json`, `ohm-colonial.json`, `ohm-tibet.json`, `ohm-more-polities.json`; discovery `ohm-south-asia-tags.json`, `ohm-extra-tags.json`; recursive element-tag audit `ohm-license-audit.json` plus `ohm-tibet-audit.json` and `ohm-more-polities-audit.json`; copyright-page evidence `ohm-copyright.html`.

**Audit:** all recursively referenced relations, ways and nodes, not merely the selected parent relations: **300,363 elements; zero `license=*` exceptions to CC0**. These may enter the topic's NC-SA derived control collection. No CC BY-SA map has been traced. Maratha's tagged source is Shepherd's public-domain *Historical Atlas* (1923); Gujarat's tagged source is Joppen's public-domain 1907 atlas (1525 map). Hyderabad retains a Shepherd source tag but OHM's chronology fixme means its geometry is not independently confirmed by that map.

`osmtogeojson` assembles existing real member-way geometry. The smaller-state class is dissolved with mapshaper `-clean -dissolve`. No manually drawn territorial polygons, coordinate boxes, raster tracing, georeferencing, control points or invented territorial edges are used. **Georeferencing residual: not applicable.** Historical boundary positional error is not quantified by OHM; the absence of a numerical fit residual must not be read as exactness.

## Feature inventory

OHM end dates are exclusive. These are source validity intervals, not claims that OHM resolved changes within each interval.

| Output feature(s) | OHM relation | Source validity | Limitation |
|---|---|---|---|
| `maratha-1707` | [2847581](https://www.openhistoricalmap.org/relation/2847581) | 1674-06-06–1739 | Source-tagged Shepherd 1923, *India 1700–1792*. OHM explicitly flags missing evolution. One broad interval, **approximate**, not a surveyed March 1707 frontier. |
| `gujarat-sultanate-1398` | [2847901](https://www.openhistoricalmap.org/relation/2847901) | 1394–1535 | Tagged Joppen **1525** map. Long-lived envelope applied to 1398; **approximate**, later source, potentially anachronistic edges. |
| `gujarat-sultanate-1525` | [2847901](https://www.openhistoricalmap.org/relation/2847901) | 1394–1535 | Source-tagged Joppen 1907 *India in 1525*. Approximate long-interval envelope, valid for target year. |
| `malwa-1525` | [2847908](https://www.openhistoricalmap.org/relation/2847908) | 1401–1562 | Source-tagged Joppen 1907 *India in 1525*. Approximate long-interval envelope. **Never backdate this relation to 1398.** |
| `sikh-1761` | [2847615](https://www.openhistoricalmap.org/relation/2847615) | 1707–1799-07-07 | Source-tagged Shepherd 1923 *India 1700–1792*. **Approximate**, broad confederacy envelope, not an exact Panipat-day frontier or a consolidated Sikh Empire. Label Sikh misls. |
| `kashmir-sultanate-1398` | [2847911](https://www.openhistoricalmap.org/relation/2847911) | 1339–1586-10-10 | Long interval, no source tag; **approximate**. |
| `hyderabad-1857` | [2923306](https://www.openhistoricalmap.org/relation/2923306) | 1798–1903-10-01 | Retains chronological-transformation fixme. |
| `hyderabad-1937` | [2922156](https://www.openhistoricalmap.org/relation/2922156) | 1903-10-01–1947-08-15 | Same fixme; Berar timing is 1903 in OHM. |
| `mysore-1937-proxy` | [2922159](https://www.openhistoricalmap.org/relation/2922159) | **Source 1947-08-15–1953-10-01; target 1937-04-01** | **Approximate temporal proxy**, borrowed ten years earlier. Original OHM name `Mysore` and source tags retained. Visually cross-checked against the PD 1908 Imperial Gazetteer map: older Mysore footprint includes Mysore/Bangalore, excludes Bellary. It is not the enlarged 1956 state. No exact 1937 survey or quantitative residual is claimed. |
| `hyderabad-1947` | [2922158](https://www.openhistoricalmap.org/relation/2922158) | 1947-08-15–1950-01-25 | Only use for pre-September-1948 control. Source end records constitutional reorganisation, not end of Hyderabad's control. |
| `kashmir-1857`, `kashmir-1937` | [2922316](https://www.openhistoricalmap.org/relation/2922316) | 1846-03-16–1947-08-15 | Historical whole-state extent; does not prove effective administration in the remote northeastern borderlands. |
| `kashmir-1947` | [2922315](https://www.openhistoricalmap.org/relation/2922315) | 1947-08-15–1947-10-26 | Whole pre-accession state, unlike CShapes' premature split. Label accession undecided. Aksai Chin needs the topic's separate no-effective-administration treatment. |
| `gwalior-1857`, `gwalior-1937` | [2923117](https://www.openhistoricalmap.org/relation/2923117) | 1818-06-25–1948-05-28 | No source tag; boundary precision unquantified. |
| `baroda-1857`, `baroda-1937` | [2922111](https://www.openhistoricalmap.org/relation/2922111) | 1721–1949-05-01 | No source tag; small enclaves may disappear during simplification. |
| `travancore-1857`, `travancore-1937` | [2922413](https://www.openhistoricalmap.org/relation/2922413) | 1795–1947-08-15 | No source tag; long-interval envelope. |
| `kalat-1857` | [2922445](https://www.openhistoricalmap.org/relation/2922445) | 1666–1876 | Broader earlier khanate envelope; no source tag. |
| `kalat-1937` | [2922449](https://www.openhistoricalmap.org/relation/2922449) | 1876–1947-08-15 | Kalat proper; Kharan, Las Bela and Makran are separately mapped under other states. |
| `kalat-1947` | [2922448](https://www.openhistoricalmap.org/relation/2922448) | 1947-08-15–1948-03-27 | Kalat proper, accession undecided on frame date. |
| `tibet-1947` | [2828810](https://www.openhistoricalmap.org/relation/2828810) | 1912–1951-05-23 | **Approximate** 1912 National Geographic map envelope reused in 1947. Tawang point inside, Bomdila/Itanagar/Walong outside. Label Tibet (Kashag administration), not Chinese-government control. OHM fixme warns Qinghai was never controlled by Kashag; do not interpret the polygon outside the southern topic plate. Commons API metadata actually read: October 1912, Public domain. |
| `sikkim` | [2922714](https://www.openhistoricalmap.org/relation/2922714) | 1642–1975-05-16 | Use for 1947–1975 only, approximate. Single envelope cannot represent Sikkim's earlier losses. Exclude at/after 1975-05-16. |
| `portuguese-india-1525` | [2962685](https://www.openhistoricalmap.org/relation/2962685) | 1515–1534 | Contains outposts beyond the regional plate; clip to real regional land. |
| `portuguese-india-1605` | [2962694](https://www.openhistoricalmap.org/relation/2962694) | 1581–1622 | Same external-outpost limitation. |
| `portuguese-india-1707` | [2962709](https://www.openhistoricalmap.org/relation/2962709) | 1661-05-11–1739 | Predates loss of Northern Province in 1739. |
| `portuguese-india-1761` | [2962693](https://www.openhistoricalmap.org/relation/2962693) | 1739–1763 | Predates Goa's New Conquests. |
| `portuguese-india-1857`, `-1937`, `-1947`, `-1949` | [2965458](https://www.openhistoricalmap.org/relation/2965458) | 1788–1954-07 | 1947/1949 holder `goa-portuguese`; earlier holder `portuguese-india`. Includes Daman, Diu and small enclaves. |
| `french-india-1707` | [2922309](https://www.openhistoricalmap.org/relation/2922309) | 1697-09-20–1721-04-02 | Small settlements; positional precision not quantified. |
| `french-india-1761` | [2961641](https://www.openhistoricalmap.org/relation/2961641) | 1759–1816 | **Do not use as 1761 actual control:** this interval carries a French-possession footprint through wartime British occupations. Kept as evidence/optional source geometry only. |
| `french-india-1857`, `-1937`, `-1947`, `-1949` | [2961649](https://www.openhistoricalmap.org/relation/2961649) | 1816–1950-05-02 | Includes Chandernagore before its 1950 transfer. Use only dates before that change. |

### Partial other-state class

The six named states in both 1857/1937 exports are Hyderabad, Kashmir, Gwalior, Baroda, Travancore and Kalat. `princely-states-1857` / `princely-states-1937` contain **only the mapped subset below**, not every other state. Until atlas tracing supplies completeness, the label must say **“Other mapped princely states / 其他已绘土邦”**. Unmapped areas must not be described as proven directly ruled provinces.

Both years: Rajputana Agency r2848329 (1832–1949-03-30); Khairpur r2857308 (1783–1955-10-14); Kolhapur r2922008 (1710–1949-03-01); Kurwai r2922136 (1713–1948-06-15); Alirajpur r2922150 (1437–1948-05-28); Rewa r2922162 (1140–1948-03-12); Gangpur r2922170 (1804–1948-01-01); Bonai r2922172 (1550–1948-01-01); Aundh r2922469 (1699–1947-08-15); Akkalkot r2922470 (1848–1947-08-15); Hill Tipperah r2923675 (1809–1947-08-15); Khasi and Jaintia Hills r2923710 (1835-03-15–1947-08-15); Bilaspur r2923777 (1815–1948-10-12); Nagar r2926492 (1350–1947-08-15).

1937 additionally: Bahawalpur r2857299 (1879–1955-10-14); Makran r2922439 (1745–1947-08-15); Las Bela r2922440 (1742–1947-08-15); Kharan r2922441 (1697–1947-08-15); Manipur r2923681 (1891–1947-08-15); Hunza r2926487 (1891–1947-08-15). Earlier Kalat's envelope already covers its western tributary region; do not overlay the later separate states on 1857.

**Known gaps:** Junagadh was not found by OHM boundary-name searches. Mysore has no exact-dated 1857/1937 OHM relation. At integration request, r2922159 (1947–1953) is now exported as `mysore-1937-proxy` with the ten-year temporal borrowing explicitly recorded. No 1857 proxy has been made. Individual Rajput large states are not individually available; Rajputana Agency remains aggregated. Other major Central India/Kathiawar/Orissa states remain missing. No fiction has been inserted to fill these gaps.

## Checks completed

`pnpm tsx scripts/geo/south-asia-states/build-overlays.ts`: **40 closed Polygon/MultiPolygon outputs**, no missing relation geometries, all source date intervals checked, 300,363-element licence audit clean. This is source preparation; runtime ring, size, frame screenshots and whole-topic gates belong to the integrating map pipeline. No browser tools used.

### Sri Lankan gaps and follow-up

Global OHM `name` and `name:en` searches for Kandy, Kotte, Portuguese Ceylon, Dutch Ceylon and Tawang returned no relevant relations (cached `ohm-ceylon-tags.json`). The current full Cliopatria v0.2.2 has **no Kandy record**, and its Kotte record ends in 1506. Its Portuguese Ceylon 1507–1581 polygon is a broad territorial envelope and must not be read as actual Portuguese control in 1525. One possible approximate rendering for 1605/1707/1761 is the real Sri Lanka land polygon minus Cliopatria's compatible Portuguese/Dutch coastal footprint, explicitly described as a complement assumption rather than an independent mapped source. This helper does not manufacture that assumption as a new authoritative Kandy geometry.

### Additional polity search, 2026-12-10

Global OHM relation name/name:en searches for Mewar, Udaipur, Mewad, Khandesh and Faruqi returned no records (`raw/ohm-extra-polities-tags.json`). Therefore no Mewar1525 or Khandesh1398 geometry is manufactured here. Gujarat1525, Malwa1525 and Sikh1761 added only from actual source-tagged OHM polygons, with recursive member licence audit. Maratha1707 retains its explicit approximate 1674–1739 envelope warning. Source preparation now yields **40 polygon features, 362 rings, zero open rings and zero zero-area rings**; runtime self-crossing and simplification checks remain with the integrating pipeline.

### Final targeted audit: Mysore proxy and missing Baroda city

Mysore source r2922159 was already included in the recursive licence audit. Source `start_date` 1947-08-15, `end_date` 1953-10-01 (OHM end event is transfer of Bellary district from Madras), `name=Mysore` and all source tags remain unchanged. The proxy stores separate `target_date=1937-04-01`, `source_date=1947-08-15`, `certainty=approximate`. Actual visual footprint comparison used cached `raw/atlas-checks/preview-British_Indian_Empire_Imperial_Gazetteer_of_India_1908_High_Resolution.jpg`. Point checks: Mysore [76.65,12.3] inside, Bangalore [77.59,12.97] inside, Bellary [76.92,15.14] outside; this guards against accidentally using the 1956 enlargement.

**Baroda defect confirmed in source:** Vadodara [73.18,22.3] is outside the original OHM r2922111 MultiPolygon, before any dissolve/simplification or frame painting. Therefore this is not a composition ordering or simplification artefact. Global relation `name`/`name:en` searches for Baroda, Vadodara and Gaekwad found only the same r2922111 (`raw/ohm-baroda-extra-tags.json`), no alternate source polygon. No hand-drawn patch is supplied. The integrating atlas-traced princely mask may identify the city as general princely-state territory; a precise Baroda-coloured city enclave requires tracing its real outline from the PD source rather than inventing an enclave. The r2922111 source name/tags are preserved and this defect remains documented.
