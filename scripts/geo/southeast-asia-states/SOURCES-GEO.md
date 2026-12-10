# Southeast Asia map geometry — sources and rebuild ledger

Build and editorial audit: 2026-12-10. Audit changes and rebuilds were made only in `/Users/gavin/work/atlas-sea-audit`; donor worktrees were read only. Raw inputs are local copies, not writable links to donors.

## Licence and source rules

`control.json` is **CC BY-NC-SA 4.0**. Contains CShapes 2.0 (same licence), Cliopatria CC BY 4.0, Natural Earth public domain, audited OHM CC0 and geoBoundaries CC BY 4.0. Attribution and change notice: this is an Atlas educational regional derivative, clipped, selected, merged, coast-fitted, simplified and quantised; historical uncertainty is explicitly labelled. See the bibliography for original authors and licence links.

No Commons CC BY-SA geometry is present. OHM Tidore r2948785 was rejected despite no licence exception tag: it traces a CC BY-SA 3.0 map dated 1800. The original USMA China raster is independently registered; no registration pixels or polygons were taken from its BY-SA derivative. Stale WW2 work/K6/K7 caches were not imported. Additional reproduced Bodard/RAND maps in a government report were also excluded.

Scans are visual cross-checks, never border traces except the original PD USMA China raster S926. For all vector selectors, **registration residual is not applicable**, not zero. Administrative-to-front uncertainty is separate and unquantified. The pre-1824 frames are all approximate; K11/K14 and the Vietnam parts of K16 are also approximate. Blank land means unmapped communities/polities, never uninhabited land.

## Inventory and frame choices

18 frames: K0, K2–K9, K11–K14, K16–K20. Omitted per survey: K1 550, K10 1820 (redundant at this scale), K15 1946 (no acceptable dated exclusive control polygons). K12 moved from 1886 to **1888-12-31** so CShapes contains North Borneo, Sarawak and Brunei. No optional 1951 frame: CIA NIE-5 depicts challenged authority and attacks, not exclusive control.

Exact-year Cliopatria selection uses `FromYear <= year <= ToYear`; no nearest-year borrowing and no nominal-subjection union records. Detailed matched record names, inclusive ranges and original areas are written by `build-keyframes.py` to `work/inventory.json`. The source recipes retain every selection and paint order. All frames have <=30 named holders.

## Source catalogue

| ID | Source | Licence / method |
|---|---|---|
| [S900] | [Cliopatria v0.2.2, Seshat Global History Databank, dated polity polygons.](https://github.com/Seshat-Global-History-Databank/cliopatria/releases/tag/v0.2.2) | CC BY 4.0. Exact inclusive FromYear/ToYear queries; no nearest-year borrowing. Approximate administrative reconstructions, with maritime claims excluded where identifiable. |
| [S901] | [Schvitz, Rüegger, Girardin, Cederman, Weidmann and Gleditsch, CShapes 2.0, 1886–2019 (2022).](https://icr.ethz.ch/data/cshapes/) | CC BY-NC-SA 4.0. Dated colonial units and national boundaries; administrative envelopes do not resolve local insurgent control. Changes and exact dates are recorded in the map ledger. |
| [S902] | [Natural Earth 1:10m Admin 0 countries, default de facto view, v5.1.2.](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/) | Public domain. Country outlines for the 2025 frame; this release is not a 2025 field survey. Myanmar internal control after 2021 is deliberately unrepresented. No South China Sea claim geometry imported. |
| [S903] | [Natural Earth 1:10m land (world-atlas redistribution) and rivers / lake centre lines.](https://www.naturalearthdata.com/about/terms-of-use/) | Public domain. Modern coastline and eight river systems clipped to the regional plate; historical delta migration and reclamation are not reconstructed. |
| [S904] | [Natural Earth 1:10m Admin 1 states and provinces, v5.1.2.](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/) | Public domain. South Sumatra/Jambi/Bangka-Belitung proxy limits Srivijaya’s broad maritime polygon; Papua Barat is a coarse 1942 Bird’s Head occupation proxy. Neither is a surveyed historical frontier. |
| [S905] | [Natural Earth 1:10m Admin 0 land boundary lines, default view.](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_boundary_lines_land.geojson) | Public domain. India–China disputed segments are shown as an approximate modern LAC, not a surveyed 1962 ceasefire line. Kashmir/LoC/Aksai Chin are west of this plate and not drawn. |
| [S906] | [Geneva Agreement on the Cessation of Hostilities in Vietnam, 20 July 1954; Final Declaration, 21 July 1954, FRUS 1952–1954, volume XVI, documents 1035 and 1038.](https://history.state.gov/historicaldocuments/frus1952-54v16/d1035) | Articles 1–2 and 14–15 describe provisional regrouping zones and staged transfers; the declaration says the line was not a political boundary. K16 labels zones, not precise control on 21 July. The inaccessible 1946 Indochina scan was not used as a verified cross-check. |
| [S907] | [United Nations, UNMISET background: East Timor’s occupation, referendum and independence.](https://peacekeeping.un.org/sites/default/files/past/unmiset/background.html) | Full official background page read during the editorial audit. UN did not recognise Indonesia’s integration. K18 colour follows occupation; the label explicitly withholds recognition. |
| [S910] | [William R. Shepherd, Historical Atlas (Henry Holt, New York, 1911), p. 92: Mongol dominions 1300–1405.](https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-092.jpg) | Public domain. Scan downloaded and inspected; comparison only, no tracing or registration. Its dates and omissions are documented in atlas-crosschecks.md; broad colours are not assumed to mean control. |
| [S911] | [William R. Shepherd, Historical Atlas (Henry Holt, New York, 1911), p. 112: Portuguese colonial ports, mixed dates.](https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-112.jpg) | Public domain. Scan downloaded and inspected; comparison only, no tracing or registration. Its dates and omissions are documented in atlas-crosschecks.md; broad colours are not assumed to mean control. |
| [S912] | [William R. Shepherd, Historical Atlas (Henry Holt, New York, 1911), p. 128: Dutch expansion 1602–1641, inset.](https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-128.jpg) | Public domain. Scan downloaded and inspected; comparison only, no tracing or registration. Its dates and omissions are documented in atlas-crosschecks.md; broad colours are not assumed to mean control. |
| [S913] | [William R. Shepherd, Historical Atlas (Henry Holt, New York, 1911), p. 170–171: Growth of European and Japanese dominions in Asia since 1801.](https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-170-171.jpg) | Public domain. Scan downloaded and inspected; comparison only, no tracing or registration. Its dates and omissions are documented in atlas-crosschecks.md; broad colours are not assumed to mean control. |
| [S914] | [J. G. Bartholomew, Imperial Gazetteer of India, Burma north/central/south maps, volume 9, 1907–1909.](https://dsal.uchicago.edu/maps/gazetteer/index.html) | Public-domain original maps, inspected scans; not the 1931 revised atlas. Later than K12 by about two decades. Karenni Native States are distinguished on the scan but aggregated in CShapes. |
| [S915] | [CIA NIE-5 map supplement, 5 January 1951: Dissident Activities in Indochina (3 November 1950), reproduced in NARA Pentagon Papers IV.A.2, printed map 5D.](https://www.archives.gov/research/pentagon-papers) | US government map, public domain; actual map inspected. Hatching means rebels challenge authority, not exclusive control. Supports omission of an optional 1951 control frame. Adjacent third-party Bodard/RAND maps are excluded. |
| [S916] | [ASEAN Secretariat, About ASEAN and Timor-Leste admission release, 26 October 2025.](https://asean.org/forging-a-new-era-timor-leste-admitted-into-asean/) | Official indexed membership paragraph and dedicated admission release read; live access blocked. Membership outline dates follow the Secretariat; modern country outlines provide geometry, not the web page. |
| [S917] | [US Department of State, Office of the Historian, Southeast Asia Treaty Organization (SEATO), 1954.](https://history.state.gov/milestones/1953-1960/seato) | Page read. Thailand and Philippines were the only Southeast Asian member states. Laos, Cambodia and South Vietnam had treaty protection but were not members; they are not outlined as members. |
| [S918] | [New Zealand Ministry for Culture and Heritage, New Zealand signs Manila Pact.](https://nzhistory.govt.nz/new-zealand-signs-the-manila-pact) | Page read. Pact signed 8 September 1954; organization established February 1955. Overlay begins at the pact and is labelled accordingly. |
| [S919] | [FRUS 1977–1980, volume XXII, document 17, memorandum of conversation, 30 September 1977.](https://history.state.gov/historicaldocuments/frus1977-80v22/d17) | Page 69 read: SEATO ceased on 30 June 1977, the outline’s exclusive end date. |
| [S920] | [OpenHistoricalMap contributors, dated administrative relations; individual IDs and complete tag audit in ww2-reuse.md.](https://www.openhistoricalmap.org/copyright) | Default CC0; all ten imported relations checked for licence exceptions and source tags. They have no source tags and remain secondary. Tidore r2948785 is rejected: underlying geometry is CC BY-SA and dated 1800. |
| [S921] | [geoBoundaries gbOpen Myanmar ADM2, MMR-ADM2-60261553, 2019 districts; Myanmar Analytics Project / USAID Burma, build 2023-12-12.](https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/gbOpen/MMR/ADM2/geoBoundaries-MMR-ADM2-metaData.json) | CC BY 4.0 in metadata. Puta-O district is a modern administrative proxy around Fort Hertz, not the 1942 British perimeter. |
| [S922] | [Mary H. Williams, compiler, Chronology 1941–1945, US Army in World War II (1960), printed pp. 37 and 47.](https://www.govinfo.gov/content/pkg/GOVPUB-D114-PURL-gpo90095/pdf/GOVPUB-D114-PURL-gpo90095.pdf) | Public-domain US government work; actual text read. May surrender orders and continued implementation; Myitkyina occupation; Aru/Kei/Tanimbar invasion on 30 July, after K14. Dates cross-check vector selection; no geometry traced. |
| [S923] | [Air Ministry, Air Historical Branch, The Campaigns in the Far East, volume V, Air Supply Operations in Burma 1942–1945, May 1949 draft, printed pp. 1–2.](https://www.raf.mod.uk/what-we-do/our-history/air-historical-branch/second-world-war-campaign-narratives/campaigns-in-the-far-east-vol-v-air-supply-operations-in-burma-1942-1945/) | Official narrative actually read. Fort Hertz remained an Allied garrison and RAF supply began on 9 May 1942. Factual cross-check only; no geometry or protected expression copied. |
| [S924] | [Romanus and Sunderland, Stilwell’s Mission to China, Map 3: Japanese advance in Burma, 20 January–19 March 1942.](https://commons.wikimedia.org/wiki/File:Japanese_advance_in_Burma,_20_January-19_March_1942.jpg) | US Army government work, public domain; donor WW2 cached image inspected. Earlier than May: date/location cross-check only, not the May front. |
| [S925] | [US Military Academy, Department of History, Map 10: Netherlands East Indies 1941–1942, Japanese centrifugal offensive.](https://commons.wikimedia.org/wiki/File:Pacific_War_-_Dutch_East_Indies_1941-42_-_Map.jpg) | Public-domain US government work; cached original image inspected. Landings and surrender dates cross-check the administrative occupation approximation; no geometry traced. |
| [S926] | [US Military Academy, Japanese Occupation, 1940, China 1900–1949 map 4, original public-domain raster.](https://commons.wikimedia.org/wiki/File:Japanese_Occupation_-_Map.jpg) | Original image independently downloaded, viewed and registered with 29 control points; fitted RMS 20.1 km, maximum 53.7 km; leave-one-out maximum 70.8 km. Used as an explicitly dated 1940 proxy in 1942, not an exact 1942 front. No BY-SA derivative geometry used. |
| [S927] | [United Nations Peace Operations, UN Temporary Executive Authority in West New Guinea, 1962–1963.](https://peacekeeping.un.org/en/united-nations-temporary-executive-authority-untea-of-west-new-guinea-west-irian-1962-1963) | Official text read: authority from 1 October 1962, transfer to Indonesia on 1 May 1963. K17 overrides CShapes’ separate West Irian code to Indonesian colour. |
| [S928] | [National Library Board Singapore, European Perceptions of Malacca in the Early Modern Period, BiblioAsia (2014).](https://biblioasia.nlb.gov.sg/chapters-of-asia/chapters-on-asia-2014-european-perceptions-of-malacca-in-the-early-modern-period/) | Full library article read during the editorial audit: Portuguese capture 1511, Dutch capture 1641. Supports K8 Portuguese Melaka label; the exact hinterland polygon remains approximate. |
| [S929] | [FRUS 1939, volume III, document 95: Ambassador Grew telegram, Tokyo, 10 February 1939.](https://history.state.gov/historicaldocuments/frus1939v03/d95) | Primary contemporary report of Japanese Army/Navy landings on Hainan that morning. This dates the occupation, not uniform control of the whole island. |
| [S930] | [US Office of Strategic Services, Research and Analysis Branch, R&A No. 742, Survey of Hainan, 1 June 1942; second edition 30 June 1943, paragraph 27, printed p. 27.](https://upload.wikimedia.org/wikipedia/commons/c/cd/NDL4010605_No._742%2C_30_June_1943%2C_survey_of_Hainan._Report_No._22-c%288%29%2C_USSBS_Index_Section_6.pdf) | Public-domain US government survey, title page and paragraph actually read. Japanese coastal control and a guerrilla-held central core; resistance continued in April 1942. K14 island envelope is labelled approximate, with interior resistance stated. |

Primary source licences were actually read; the supporting source researchers inspected the scans and title pages. Access limitations are explicit in each numbered record. Detailed image observations: [atlas-crosschecks.md](atlas-crosschecks.md). Occupation / OHM audit and rejection decisions: [ww2-reuse.md](ww2-reuse.md).

## Regional plate, rivers and budget

- Plate `[90,-12,142,29]`, camera bounds `[88,-14,144,31]`; regional engine fit provides the whole-plate view. `southeast-asia` is the additional whole-area camera preset; chapters own their camera overrides.
- Natural Earth 10m land: **190,041 bytes**, DP 1 km, islands >=10 km², grid 400000, 570 polygons/rings, zero-area 0, self-crossing 0; 300 KB allowance, actual about 186 KB. Grid raised from 50000 to avoid two post-quantisation crossings.
- Rivers: **45,397 bytes**, eight modern systems, DP 500 m. Mekong, Irrawaddy, Salween, Red, Chao Phraya, Pearl, Kapuas, Mahakam. Historical delta migration not reconstructed.
- Final control: **1,227,113 bytes** (1.170 MiB), budget **2.5 MB**; no exception needed. 18-frame shared topology, DP 1 km in the plate, 15 km outside, quantisation 400000, island floor 20 km², coast gap fill 4 km, post-quantisation snap 0.005° / sliver floor 1 km². Small islands can be visible in land but have no control fill.
- Automatic simplify and ring output (simplify prints its formatted file size; finalize compacts JSON and adds certainty, yielding the smaller final byte count above):

```text
cutting 18 keyframes along the focus boxes…
/Users/gavin/work/atlas-sea-audit/src/content/topics/southeast-asia-states/data/control.json: 18 keyframes, interval 1 km in focus areas / 15 km elsewhere, quantisation 400000, 1278 KB (budget 2560 KB = 2.5 MB × 18/18), 11686 arcs
rings: 3664, zero-area 0, self-crossing 0
deviation of original focus-box vertices from the written boundary (km): p50 0.01, p95 3.99, p99 5.06, max 43.90 (31128 vertices)
147 features approximate; rings: 3664, zero-area 0, self-crossing 0
```

The maximum simplification deviation is not a fitted map residual; it includes the difference between coarse historical source coastlines and modern coast fitting. Original/source point probes are recorded by `audit-control.ts`; all named acceptance probes passed.

## Disputed places and political status

- Colour follows mapped administration/occupation, with explicit status labels. East Timor 1976 is Indonesia with UN non-recognition stated; 2002 is Timor-Leste. West Irian is Indonesia from 1963, without a disputed hatch. Sabah is Malaysia without a map claim label, per signed decision.
- Myanmar 2025 is one international country outline, explicitly labelled that post-2021 internal control is not mapped. This is a disclosed exception to detailed ground control, not a claim of one authority throughout the country.
- Kashmir, Aksai Chin and the LoC are west of this 90E plate and absent. The visible India–China eastern Himalayan edge uses NE default de facto geometry; a dated, optional approximate dashed LAC line is labelled as a modern NE proxy, not a historical survey. Land south of it is labelled India administered / China claimed. No national POV edition is used.
- South China Sea: **no maritime areas, no claim lines, no coloured island groups**. Three named site points are integrated in the topic’s events.json; the content audit checks their chapter indexes.
- ASEAN is dated by actual admission (Timor-Leste 2025-10-26), shown as outlines on modern national shapes and labelled as such. SEATO/Manila Pact regional members are only Thailand and Philippines, 1954-09-08 to 1977-06-30. Both area overlays default off; content chapters select them. LAC is also a selectable dated layer.

## Per-frame source, method, cross-check and residual

| Frame | Date | Holders | Source / method | Independent check and limitation | Residual / remaining weakness |
|---|---|---:|---|---|---|
| K0 | 0150-01-01 | 3 | Cliopatria: Funan, Pyu, Han; exact 150 records. Islands uncoloured. | Same-source original-record QA; no independent early PD map found. | Approximate; no registration residual; no claim of empty islands. |
| K2 | 0800-01-01 | 8 | Cliopatria 800, Chenla water/land merged; newly dated Angkor small core; Srivijaya restricted to south Sumatra modern admin proxy. | Same-source QA only; ancient-civilisations uses the same database, not independent confirmation. | Approximate; administrative core proxy, no maritime dependencies. |
| K3 | 1000-01-01 | 9 | Cliopatria 1000; Dai Co Viet label; Dali, Pyu/Pagan, Angkor and Java. | Same-source original polygons. | Approximate; Srivijaya proxy; local Lavo/Haripunjaya/Sunda/Bali not reassigned to neighbours. |
| K4 | 1200-01-01 | 8 | Cliopatria 1200; independent Champa before its 1203 conquest; dated Angkor polygon. | Original Khmer/Champa intersection audited: 0 km². | Approximate; no false 1203 occupation anticipated in a 1200 frame. |
| K5 | 1300-01-01 | 10 | Cliopatria 1300; Yuan northeast, Sukhothai, Lan Na, Shan, Pasai, Majapahit Java component. | Shepherd p92 S910: broad mainland names / approximate Mongol limit, no archipelago detail. | Approximate; no Pagan-to-Myinsaing substitution, no invented 1300 Singhasari. |
| K6 | 1400-01-01 | 14 | Cliopatria 1400; Angkor, Ayutthaya, Lan Xang, Ava, Brunei, Java core. | Same-source QA; no newly inspected independent contemporary PD perimeter map. | Approximate; Singapura is a content site, not annexed into Johor or Melaka. |
| K7 | 1500-01-01 | 17 | Cliopatria 1500; correct 1459–1511 Melaka record; Le dynasty; local sultanates. | Shepherd p112 S911: named Melaka / Brunei / Moluccan ports only. | Approximate; Tidore 1800 BY-SA-derived OHM envelope rejected; no acceptable Ternate/Tidore area drawn. |
| K8 | 1600-01-01 | 21 | Cliopatria 1600 plus OHM real Melaka component only; Spain in Philippines; Portuguese eastern-island envelopes rejected. | Shepherd p112 S911 port geography; OHM source-tagless envelope secondary. NLB S928 dates Portuguese Melaka 1511–1641. | Approximate; Melaka envelope broader than fort/town; small VOC Batavia sites not yet founded in 1600. |
| K9 | 1700-01-01 | 18 | Cliopatria 1700; VOC, Spanish Philippines, restored Toungoo, Trinh/Nguyen under nominal Le dynasty. | Shepherd p128 S912 Dutch expansion inset, ends 1641: confirms named ports, not a 1700 border survey. | Approximate; Portuguese Timor/Flores envelopes omitted because settlement influence cannot prove uniform control. |
| K11 | 1870-01-01 | 16 | Cliopatria 1870, actual dated colonial growth; Sarawak separately coloured under Brooke rule. | Shepherd pp170–171 S913 acquisition dates, not its later end-state colour. | All approximate; colonial interiors and local Malay states remain incomplete; no reuse of 1896 geometry as if exact 1870. |
| K12 | 1888-12-31 | 11 | CShapes exact 1888-12-31, replacing 1886; all northern Borneo units present. Individual Malay protectorates retained. | IGI 1907–1909 Burma scans S914, about two decades later; Karenni differentiation read. | No fitted residual. British India Burma selected with modern Myanmar mask; Dutch Borneo/Papua whole landmass parts omitted conservatively, including unresolved coastal holdings. Colonial administrative envelope, not uniform occupation. |
| K13 | 1910-01-01 | 12 | CShapes exact 1910-01-01, after 1907/1909 settlements; Qing dynasty label, US Philippines. | Shepherd pp170–171 S913, visually checked broad colonial arrangement; map crops southern archipelago. | No fitted residual. Colonial administrative borders do not establish ground control of every interior; source resolution not a surveyed historical frontier. |
| K14 | 1942-05-20 | 6 | Clean reconstructed 1942-05-20 CShapes/NE/CC0 OHM and geoBoundaries; Fort Hertz retained British; New Guinea interior and pre-July Moluccas outside Japan. Original PD USMA China 1940 trace reused as dated proxy; Hainan island envelope labelled resistance. | USMA DEI S925, CMH Burma March S924, original USMA China S926; official chronology S922, RAF S923, OSS Hainan S930. | All approximate. China fitted RMS 20.1 km / max 53.7 km; LOO max 70.8 km. This passes fitted 60 km budget but LOO flags local instability. Burma/New Guinea/Hainan/Philippines administrative-versus-front errors unquantified. China source is 1940, not a 1942 survey. |
| K16 | 1954-07-21 | 18 | CShapes exact 1954-07-21; bilingual Vietnam labels say provisional Geneva regrouping zones. | FRUS Geneva agreement S906, articles 1–2,14–15 and final declaration §6. NE modern coast comparison; inaccessible 1946 Indochina image not counted as inspected. | Vietnam approximate: CShapes splits already in May; July agreement allowed staged transfers over 300 days. These are agreed regrouping zones, not claimed precise control on July 21; no internal insurgent areas invented. |
| K17 | 1965-08-09 | 18 | CShapes 1965-08-09; Singapore independent; West Irian assigned Indonesia despite separate CShapes code to 1969. | Natural Earth modern national outlines; UNTEA transfer 1963-05-01, S927. | No fitted residual. Brunei separately coloured, British protection labelled. Modern NE Chinese de facto eastern Himalayan outline used; not surveyed 1965 local line. |
| K18 | 1976-07-17 | 16 | CShapes 1976-07-17; unified Vietnam; Laos PDR; Democratic Kampuchea; East Timor Indonesian colour, UN non-recognition label. | UN official background S907 (full page read); modern NE comparison for general coast only. | No fitted residual. East Timor outline selected from its 2002 CShapes unit and overlaid on 1976 Indonesia solely to attach status label; colour stays Indonesia; local resistance unresolved. |
| K19 | 2002-05-20 | 17 | CShapes 2002-05-20; Timor-Leste independent, eleven regional countries plus Chinese context. | Natural Earth independent modern outlines. | No fitted residual; national envelopes, no internal insurgent control. |
| K20 | 2025-12-31 | 17 | Natural Earth default 5.1.2, 2025-12-31 as topic cutoff. Eleven Southeast Asian countries plus China context. | Independent CShapes 2019-12-30 side-by-side. No LSIB imported: policy lines are not de facto controls. | No fitted residual. NE release is older than cutoff; Myanmar post-2021 factions not mapped. South China Sea island areas excluded by island floor; no claims or maritime areas/lines. |

## Rebuild (run from this worktree)

No dependency/package/engine/schema edits are required. The ledger is maintained alongside audited recipes; the original write-ledger.py contains the prior build narrative and must not overwrite this ledger. Use installed geo tools; this worktree reads the donor `.tools` directory through an ignored symlink. Seed large source data from the authorized donor into this topic's ignored raw directory; never write donor files. See `prepare-raw.py`.

```sh
python3 scripts/geo/southeast-asia-states/prepare-raw.py
pnpm tsx scripts/geo/lib/region-land.ts --topic southeast-asia-states
pnpm tsx scripts/geo/southeast-asia-states/build-rivers.ts
pnpm tsx scripts/geo/southeast-asia-states/build-pd-china.ts
pnpm tsx scripts/geo/southeast-asia-states/build-occupation.ts --fetch
python3 scripts/geo/southeast-asia-states/write-sources.py
python3 scripts/geo/southeast-asia-states/build-keyframes.py
pnpm tsx scripts/geo/lib/compose.ts --topic southeast-asia-states
pnpm tsx scripts/geo/lib/simplify.ts --topic southeast-asia-states
pnpm tsx scripts/geo/southeast-asia-states/finalize-control.ts
python3 scripts/geo/southeast-asia-states/finalize-entities.py
pnpm tsx scripts/geo/lib/colour-holders.ts --topic southeast-asia-states --write
pnpm tsx scripts/geo/southeast-asia-states/build-overlays.ts
pnpm tsx scripts/geo/southeast-asia-states/audit-control.ts
pnpm tsx scripts/geo/lib/check.ts --topic southeast-asia-states
# If sandbox denies Chromium launch:
pnpm tsx scripts/geo/southeast-asia-states/render-checks.ts
```

First and last frames were composed, simplified, rendered and inspected before middle frames were built (initial two-frame 264 KB, rings 461 / 0 / 0). Standard check.ts Chromium launch failed with `MachPortRendezvousServer: Permission denied (1100)`. Local static Mercator comparison PNGs use the decoded final control and original source datasets/scans; **they do not substitute for GPU/interactive layout verification**. All 18 PNGs are stored locally under `scripts/geo/southeast-asia-states/work/audit-renders/geo-K*.png` (repository policy ignores screenshots).

## Raw input hashes

The following hashes identify upstream inputs; derived geometry is rebuilt by the scripts above.

| Raw file | Bytes | SHA-256 |
|---|---:|---|
| cliopatria/cliopatria.geojson | 177,317,136 | `b099e8dd5efb1e7572b3ad59f5b69e2229fcd1688a46aaaefcb45cd99eb6d8d9` |
| cshapes-2.0.geojson | 26,344,671 | `384b1ea90b9419f30a858d7ec237c85a22c60d1b35b5f85f215a1204f9989d42` |
| ne_10m_admin_0_countries.geojson | 13,287,234 | `239eec57ac17f100a11e2536cffc56752c318b50ae765b0918ff7aab4ce8f255` |
| ne_10m_admin_0_disputed_areas.geojson | 701,323 | `9cafef8b7dfb6b164dc58f218f981f4ace9f716f6c03795d4c62d1ac9f3d50f5` |
| ne_10m_admin_1_states_provinces.geojson | 40,726,851 | `22d0e3ad85eb3e27f17cabf8ba2d50e554fbc27a87796ff891d958185da62fb5` |
| ne_10m_rivers_lake_centerlines.geojson | 7,307,743 | `bb854a900ecbd3b408df46d5e16e3e0f974ba55993f9d8b5c26e855273c0905a` |
| ne_10m_admin_0_boundary_lines_land.geojson | 2,284,669 | `74d9c16229c095fde65943a9919e337682f044bcebccb120764f38edf3b70f4a` |
| gb-myanmar-adm2.geojson | 2,577,505 | `ac13eddca60dd54830e4951c3646d3898d8ec7ab086660dfb12d8f89579abf29` |
| ohm-sea-supplements.json | 8,171,751 | `1123ec5950e3fe205bcb286f7526412840cc6480df6ae98d4dd4d72151ac9e3c` |
| Japanese_Occupation_-_Map.jpg | 493,474 | `051be97270fb658b4cd411fb7af043c80db02ff8f606dd82799d021457aec777` |

## Entity / preset contract

All entities have bilingual names and `bloc: neutral`; exact spec IDs are retained despite cross-topic collisions (explicit job instruction takes precedence over generic suffix guidance). Canonical `siam` covers Thailand; no duplicate `thailand` entity. Arrow-successor IDs in §4.1 are included. Extra **sarawak** is required by decision 7: Brooke rule under British protection must retain its own colour. Thirteen entities have no sampled control polygon, including three neutral route holders; they remain available without invented geometry. Map-appearance joined/left dates are derived from frame coverage; unused entities carry era dates, not invented areas.

The preset `philippines` would collide with the entity under the existing schema; it is **philippines-sea**. The engine supplies its own whole-plate view; the extra `southeast-asia` preset is the default whole-area camera requested by the job.

Entity IDs (81):

`funan`, `champa`, `pyu`, `dvaravati`, `chenla`, `tarumanagara`, `china`, `nanzhao`, `dali`, `srivijaya`, `sailendra-medang`, `kediri`, `singhasari`, `majapahit`, `pasai`, `melaka`, `johor`, `aceh`, `demak`, `banten`, `mataram-sultanate`, `yogyakarta-surakarta`, `gowa-makassar`, `ternate`, `tidore`, `brunei`, `sulu`, `maguindanao`, `khmer`, `pagan`, `ava`, `hanthawaddy`, `mrauk-u`, `shan-states`, `toungoo`, `restored-toungoo`, `konbaung`, `sukhothai`, `lan-na`, `ayutthaya`, `siam`, `lan-xang`, `vientiane`, `luang-prabang`, `champasak`, `dai-viet`, `mac`, `trinh`, `nguyen-lords`, `tay-son`, `portugal`, `spain`, `netherlands`, `britain`, `france`, `usa`, `japan`, `indonesia`, `north-vietnam`, `south-vietnam`, `vietnam`, `laos`, `cambodia`, `burma-myanmar`, `philippines`, `malaya`, `malaysia`, `singapore`, `timor-leste`, `untea`, `sarawak`, `taiwan-roc`, `india-sea`, `bangladesh-sea`, `pakistan-sea`, `papua-new-guinea-sea`, `australia-sea`, `germany-sea`, `yijing-pilgrims-sea`, `vietnamese-refugees-sea`, `rohingya-refugees-sea`

Preset IDs (10):

`southeast-asia`, `mainland`, `straits`, `java-sea`, `philippines-sea`, `mekong`, `irrawaddy`, `south-china-sea`, `timor-papua`, `singapore-strait`


## Editorial audit: plate edges and control labels

The final source recipes append context after occupation overrides. These additions retain the existing licence family; no new geometry dataset was introduced.

- **Taiwan:** K9/K11/K12 retain source-covered Qing control. K13/K14 add CShapes Japanese Taiwan. K16–K19 use CShapes with the separate `taiwan-roc` holder; K20 uses Natural Earth TWN. Labels identify ROC administration and the PRC claim; later frames state limited diplomatic recognition. S931 (House of Commons Library, full history/recognition sections read) supports the chronology and status wording. There is no 1945–1949 keyframe. Early Taiwan is left uncoloured because these sources do not map its local polities; Qing rule is not projected backwards before 1683.
- **Philippines:** the 1888 frame explicitly labels Spanish Philippines; 1910 labels US-ruled Philippines. The 1898 beat says plainly that the map still shows 1888 borders.
- **Hainan:** checked in all 18 frames, China except the approximate K14 Japanese occupation envelope, whose label states interior resistance (S929–S930).
- **Andaman/Nicobar:** source-covered CShapes units and Natural Earth land/admin1 masks restore British/Indian administration from K12 onwards. K14 gives Japan only Andaman: the official Royal Indian Navy history, S932, dates Andaman occupation 23 March and Nicobar occupation 13 June 1942, after the 20 May frame. The 10°N clipping separation falls between island groups; it is not a historical border trace.
- **Eastern New Guinea:** dated CShapes units restore German/British, Australian and Papua New Guinean context east of 141°E from K12 onwards; K20 uses Natural Earth PNG. India, East Pakistan/Bangladesh and Ryukyu source-covered plate edges are restored with dated holders. Earlier blank islands/land lack acceptable local control polygons and are explained in the reading note.
- **QA:** 70 factual control probes pass, including every Hainan frame and applicable Taiwan, Andaman, Nicobar and eastern New Guinea frames. All 18 rebuilt static maps were viewed. Static QA does not verify GPU label collisions or chapter-camera visibility.

S931: https://researchbriefings.files.parliament.uk/documents/CBP-9254/CBP-9254.pdf (facts only). S932: https://www.ibiblio.org/hyperwar/UN/India/RIN/RIN-6.html (facts only). Original geometry licences above remain unchanged.
