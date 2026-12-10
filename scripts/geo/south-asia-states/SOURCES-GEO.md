# South Asia control geography: provenance and rebuild

Rebuilt and audited in `/Users/gavin/work/atlas-sa-audit` (branch `sa-audit`). The map uses the 19-frame survey recommendation: K1–K11, K13, K15–K21. K0 (weak 500 BCE data), K12 (redundant 1818) and optional K14 (1886) are omitted; no LTTE control frame is fabricated. Background before 250 BCE uses sites/events with no territorial reconstruction. Maximum displayed holders is below 30.

## Map data

The composed `control.json` is **CC BY-NC-SA 4.0**. CShapes contributes the NC-SA condition; Cliopatria is CC BY4.0, OHM selected elements CC0, Natural Earth and the printed atlas scans public domain. No CC BY-SA Commons redraw, Schwartzberg, Bregel, Cribb or 1931 Gazetteer sheet contributes geometry. Raw downloads are ignored under this topic's `raw/`.

- **[S900]** Cliopatria v0.2.2, Seshat Global History Databank. Exact-year POLITY records (FromYear ≤ year ≤ ToYear); CC BY 4.0. https://github.com/Seshat-Global-History-Databank/cliopatria — Original polygons are one reconstruction with unquantified uncertainty. All pre-1800 boundaries are approximate; political alliances are separate overlays, not one sovereign state.
- **[S901]** Schvitz, Rüegger, Girardin, Cederman, Weidmann and Gleditsch, CShapes 2.0 (2022), ETH Zürich ICR. CC BY-NC-SA 4.0. https://icr.ethz.ch/data/cshapes/ — Modern historical national and colonial outlines, corrected with dated OHM states and Natural Earth actual-control geometry. CShapes does not distinguish princely states, Goa, French settlements or Sikkim; its early Kashmir/Tawang assignments must not be read as actual control.
- **[S902]** Natural Earth 1:10m, version 5.1.2: default countries, disputed areas, boundary lines, rivers; world-atlas 10m land. Public domain. https://www.naturalearthdata.com/about/terms-of-use/ — Default de facto view, not a country-specific claimant view. Modern LAC alignment is approximate and differs locally from 1962. LoC, LAC and ceasefire lines are not international borders. Small atolls and historical river changes are generalised.
- **[S903]** OpenHistoricalMap contributors: dated administrative relations exported 10 December 2026; CC0 1.0 where not otherwise noted. https://www.openhistoricalmap.org/copyright — Recursive member licence audit: no non-CC0 exception in the selected elements. Exact relation intervals, source tags and limitations are in OVERLAYS.md. Long-period historical envelopes are approximate.
- **[S904]** Charles Joppen, A Historical Atlas of India, Longmans, Green & Co., 1907; Justus Perthes maps. Public-domain scans on Wikimedia Commons. https://commons.wikimedia.org/wiki/File:India_in_250_BCE_Joppen.jpg — The same-year1398 scan also supplies traced Malwa/Khandesh fills (MEDIEVAL-TRACE.md). Independent comparison images for 250 BCE, second century, 350, 1022, 1398, 1525, 1605, 1700 and 1751. Date gaps retained; no modern CC BY-SA redraw traced. See ATLAS-CHECKS.md for each plate URL and limits.
- **[S905]** Imperial Gazetteer of India: OUP 1907 comparative 1837/1857 sheet and 1909 Political Divisions plate 20, Bartholomew / Edinburgh Geographical Institute. Public domain. https://commons.wikimedia.org/wiki/File:British_Indian_Empire_1909_Imperial_Gazetteer_of_India.jpg — Native-state colours traced using graticule control points. Maximum fit/leave-one-out error: 1857 12.70/20.12 km; 1909 30.00/33.90 km. 1909 is a disclosed 28-year proxy for 1937; tiny enclaves and later changes are not fully resolved. 1931 scans excluded.
- **[S906]** US Central Intelligence Agency: Kashmir region (2004) and Chinese claim lines in Ladakh (image dated December 1962; in 1963 report). US government works, public domain. https://commons.wikimedia.org/wiki/File:Kashmir_region_2004.jpg — Comparison only. The Ladakh image distinguishes Chinese 1956 and 1960 claims; neither is an observed ceasefire line and neither is traced as actual control. The 2004 map is not verification of 2025 local changes.
- **[S907]** Map of the Junagadh State, Kathiawar, Bombay Gazette Steam Press, 1879; public display scan courtesy of Geographicus Rare Antique Maps. Public-domain original; scan page permits reuse. https://www.geographicus.com/P/AntiqueMap/junagadh-bombaygazette-1879 — Approximate mainland proxy for1947, 68years later. Printed-grid numerical fit below0.01km does not establish metre accuracy; practical registration uncertainty roughly5km, not measured historical boundary error. Detached enclaves, Mangrol status and later changes unverified; PortugueseDiu subtracted usingOHM.

## Control keyframes

Registration residual applies only to traced atlas masks; dataset queries have no fitted residual. This is not a claim of zero historical error. Detailed known gaps: `ATLAS-CHECKS.md`, `OVERLAYS.md`, `PRINCELY-TRACE.md`, `MEDIEVAL-TRACE.md`, `JUNAGADH-TRACE.md` and `INVENTORY.md` alongside the build scripts. Every pre-1800 feature is approximate; traced or borrowed historical areas are also flagged approximate.

| K | Date | Holders | Source / method / residual limitation | Sources | Registration residual | Comparison |
|---|---|---|---|---|---|---|
| K1 | -0250 | 5 | Cliopatria −250 records; Tamil states merged, Kalinga already within Maurya. Same-year Joppen comparison; the northwest and Kashmir extents differ. | S900 | not fitted (dataset query; uncertainty unquantified) | geo-K1.png (static fallback) |
| K2 | 0150 | 10 | Cliopatria 150 records. Joppen dates its plate to the second century; Kushan, Andhra and Satrap extents are approximate. | S900 | not fitted (dataset query; uncertainty unquantified) | geo-K2.png (static fallback) |
| K3 | 0400 | 13 | Cliopatria 400 records: Gupta and Vakataka remain separate rulers; alliance shown as a separate overlay. Joppen 350 is 50 years earlier. | S900 | not fitted (dataset query; uncertainty unquantified) | geo-K3.png (static fallback) |
| K4 | 0640 | 15 | Cliopatria 640 records. Kashmir records merged by holder. No suitable independent public-domain 640 atlas located; single-source schematic. | S900 | not fitted (dataset query; uncertainty unquantified) | geo-K4.png (static fallback) |
| K5 | 1030 | 21 | Cliopatria 1030 records. Joppen 1022 is eight years earlier. Delhi/Tomara remains a source gap; Maldives control not verified. | S900 | not fitted (dataset query; uncertainty unquantified) | geo-K5.png (static fallback) |
| K6 | 1330 | 15 | Cliopatria 1330 Delhi/Tughlaq and neighbours. No suitable independent public-domain atlas located; Gazetteer has no medieval sheet. | S900 | not fitted (dataset query; uncertainty unquantified) | geo-K6.png (static fallback) |
| K7 | 1398 | 24 | Cliopatria 1398 plus OHM Gujarat. Same-year Joppen colour traces supply Malwa and Khandesh; Malwa labelled autonomous governors before 1401. All approximate. | S900, S903, S904 | PD1398: fit max12.74km; LOO14.68km | geo-K7.png (static fallback) |
| K8 | 1525 | 29 | Cliopatria 1525 plus OHM Gujarat, Malwa and Portuguese enclaves; same-year Joppen check. Rajputana, northern plains and Kotte remain source gaps. | S900, S903 | not fitted (dataset query; uncertainty unquantified) | geo-K8.png (static fallback) |
| K9 | 1605 | 22 | Cliopatria 1605 plus OHM Portuguese India. Kandy is island land minus the dated Portuguese coastal outline, approximate and not independently verified. Same-year Joppen comparison. | S900, S902, S903 | not fitted (dataset query; uncertainty unquantified) | geo-K9.png (static fallback) |
| K10 | 1707 | 19 | Cliopatria 1707 plus the broad OHM Maratha 1674–1739 envelope. Joppen 1700 is seven years earlier and shows a narrower Maratha strip. Chronological precision is weak. | S900, S902, S903 | not fitted (dataset query; uncertainty unquantified) | geo-K10.png (static fallback) |
| K11 | 1761 | 24 | Cliopatria 1761 plus OHM Sikh misls and enclaves. French 1761 possession footprint excluded under British occupation. Joppen 1751 and Gazetteer 1765 bracket the date. | S900, S902, S903 | not fitted (dataset query; uncertainty unquantified) | geo-K11.png (static fallback) |
| K13 | 1857-05-11 | 24 | 11 May 1857: disclosed 1856 Company baseline replaces the defective 1857 record; separate 1857 Delhi/Mughal court and same-year atlas state masks. Local rebellion control is not fully reconstructed. Named OHM states override the merged mask. | S900, S902, S903, S904, S905 | PD1857: fit max12.70km; LOO20.12km | geo-K13.png (static fallback) |
| K15 | 1937-04-01 | 23 | CShapes 1 April 1937, 1909 atlas mask (28-year proxy), OHM named states and enclaves. Mysore uses a disclosed 1947 outline, ten years later. Tiny states and later boundary adjustments remain uncertain. | S901, S903, S905 | PD1909: fit max30.00km; LOO33.90km | geo-K15.png (static fallback) |
| K16 | 1947-08-17 | 20 | CShapes 17 August 1947 plus whole OHM Kashmir, Hyderabad and Kalat, not acceded. Aksai Chin and Siachen left uncoloured. Sourced Tibet envelope restores Tawang. Junagadh uses an approximate 1879 mainland proxy (68-year gap); Portuguese Diu is subtracted. Tawang patch is restricted to the Arunachal intersection, avoiding the broad cultural Tibet envelope. | S901, S903, S907 | Junagadh: grid fit <0.01km; practical registration uncertainty ~5km, estimated; 68-year proxy | geo-K16.png (static fallback) |
| K17 | 1949-01-01 | 16 | 1 January 1949 uses CShapes 5 January (four-day offset), with a dashed shared-border ceasefire line. Aksai Chin omitted; Tawang under Tibet. No public-domain Karachi agreement map found. | S901, S903 | not fitted (dataset query; uncertainty unquantified) | geo-K17.png (static fallback) |
| K18 | 1962-11-21 | 13 | CShapes 21 November 1962 plus present NE dispute outlines. Shaksgam remains Pakistan before the 1963 agreement. Modern LAC alignment differs locally from 1962; CIA claim lines are comparison only. | S901, S902, S903 | not fitted (dataset query; uncertainty unquantified) | geo-K18.png (static fallback) |
| K19 | 1971-12-17 | 14 | CShapes 17 December 1971 includes Bangladesh; OHM separates Sikkim. The LoC overlay begins 3 July 1972; the earlier ceasefire reference applies until then. Siachen is not assigned to Pakistan. | S901, S902, S903 | not fitted (dataset query; uncertainty unquantified) | geo-K19.png (static fallback) |
| K20 | 1975-05-16 | 13 | CShapes 16 May 1975: Sikkim no longer cut out of India. NE dispute corrections; Siachen uncoloured before 1984. LAC is an approximate modern reference. | S901, S902 | not fitted (dataset query; uncertainty unquantified) | geo-K20.png (static fallback) |
| K21 | 2025-12-31 | 16 | Default NE de facto outlines and claim labels. Siachen assigned India since 1984 using the separate NE outline, approximate. CIA 2004 comparison is 21 years earlier; Myanmar internal control is not mapped. | S902 | not fitted (dataset query; uncertainty unquantified) | geo-K21.png (static fallback) |

## Basemap and disputed lines

Plate bounds `[60,-1,100,39]`, camera maxBounds `[58,-3,102,41]`: signed decision5 southward extent includes all Maldives rather than survey's northern-only `[58,4,100,38]`. Region land is NE 10m / world-atlas, DP 0.5 km, minimum island 0.05 km², quantisation 50000; 60 KB / 200 KB, 180 polygons, 6751 vertices; rings: 180, zero-area 0, self-crossing 0. Rivers are NE present courses, DP 500 m, 16 named rivers / 30 reaches; historical river/delta migrations not reconstructed. Maldives gets an island-location point because atolls remain too small at whole-plate scale.

Colour follows administration, labels carry claims. Default NE view only, no country-specific POV. Kashmir / Aksai Chin / Arunachal labels state administrators and claimants; Kalapani likewise. Doklam/Chumbi control is unresolved at this dataset scale: relevant surface is removed from country fill, with no fabricated occupied polygon. Siachen uses NE's separate outline; India assigned since 1984 in K21 with Pakistan's claim and no delimited boundary stated. Before 1984, no false Pakistani fill retained. No AGPL is manufactured from NE's straight indeterminate frontiers.

LoC: four NE India / Pakistan segments, dated 1972-07-03 onward. LAC: six NE India / China disputed segments, dated 1962-11-21 onward; these are today's geographic alignment and differ locally from 1962. McMahon approximate eastern reference alignment dated from 1914 onward; China does not recognise the 1914 agreement. The 1949 ceasefire line is extracted from shared India / Pakistan CShapes geometry dated 5 January 1949, within the old OHM Kashmir footprint; displayed from 1 January 1949 to 3 July 1972. The four-day offset is explicit. Durand: one NE Afghanistan / Pakistan segment, present alignment as an approximate reference from 1893. Radcliffe: two CShapes 1947 shared India / Pakistan line groups selected in Punjab / Bengal, dated 1947-08-17 onward; not a district-scale award survey. Doklam gets a dated dispute-location point derived from the NE area, with no fabricated control polygon. All lines are approximate dashed references, not international borders. CIA 1962 claim lines and NE indeterminate frontiers are never traced as actual-control lines. No South China Sea areas, claim lines or sites are included: they are outside this South Asia plate and not requested by this spec.

## Validation and static image QA

Browser `check.ts` launch fails in this sandbox: Chromium MachPortRendezvous `bootstrap_check_in … Permission denied (1100)`. `render-checks.ts` is an explicitly labelled static fallback: runtime TopoJSON and source images, no browser, no GPU, no leader-placement/layout claim. Browser checks require a permitted Chromium launch. Published primary outlines are sanity checks, not independent sources. PD Joppen / Gazetteer / CIA comparison rows retain dates and limitations. See ATLAS-CHECKS.md for actual observations.

## Rebuild

Run from this worktree; place or symlink full Cliopatria / CShapes / Natural Earth under `raw/`. Pipeline tools are read from the existing ignored `.tools` directory. Atlas originals and fetched OHM responses remain ignored. No external runtime requests.

```sh
python3 scripts/geo/south-asia-states/init-data.py
pnpm tsx scripts/geo/lib/region-land.ts --topic south-asia-states
pnpm tsx scripts/geo/south-asia-states/build-rivers.ts
pnpm tsx scripts/geo/south-asia-states/build-overlays.ts
pnpm tsx scripts/geo/south-asia-states/trace-princely.ts
pnpm tsx scripts/geo/south-asia-states/trace-medieval.ts
pnpm tsx scripts/geo/south-asia-states/trace-junagadh.ts
python3 scripts/geo/south-asia-states/build-keyframes.py
pnpm tsx scripts/geo/lib/compose.ts --topic south-asia-states
pnpm tsx scripts/geo/south-asia-states/build-dated.ts
pnpm tsx scripts/geo/lib/simplify.ts --topic south-asia-states
pnpm tsx scripts/geo/south-asia-states/finalize-control.ts
pnpm tsx scripts/geo/lib/colour-holders.ts --topic south-asia-states --write
pnpm tsx scripts/geo/lib/check.ts --topic south-asia-states
# Sandbox-only fallback, not a replacement for browser release checks:
pnpm tsx scripts/geo/south-asia-states/render-checks.ts
python3 scripts/geo/south-asia-states/write-ledger.py
```

## Quality measurements

See `work/simplify.log` for the measured build result and `MAP-CONTRACT.md` for final frame / holder counts, entity ids and preset ids. Georeferencing statistics are not boundary-accuracy estimates. Aggregate simplification max can include removed boundaries between adjacent parts deliberately merged into one holder (notably Chera/Chola/Pandya), not a lost exterior border. `audit-simplification.ts` locates such outliers. Tiny enclaves and thin border fingers are generalised; do not present these maps as surveyed/cadastral lines. This educational product stays within its NC-SA family.

Final audit output: **1758228 bytes**; **20921 arcs**; **rings: 1963, zero-area 0, self-crossing 0**. The 2.5 MB budget and CC BY-NC-SA 4.0 family are unchanged. Audit gate details are in `src/content/topics/south-asia-states/AUDIT.md`.


## Source-covered gaps repaired in the all-chapter audit

The audit compared every active Cliopatria POLITY record against the existing frame inside `[60,-1,100,39]`, clipping and erasing with mapshaper. It restored the material missing land using exact-year records, not nearest dates. Historical RELATION/tribute wrappers are excluded. Exact record names and year intervals are regenerated in `INVENTORY.md`; `keyframes.json` and `build-keyframes.py` are the reproducible selectors. The largest frame is K8 with 29 holders.

| Frames | Added context from existing licensed datasets |
|---|---|
| K1 | Yuezhi at the northern plate edge. |
| K2–K3 | Parthian/Sasanian western context, Pyu in Burma, Western Regions and Han/Tuyuhun at the northern edge. |
| K4 | Sasanian, Western Göktürk, Tuyuhun, Turk Shahi, Pyu and Lavo outlines. |
| K5 | Tibetan and Kara-Khanid context; Chaulukya fills the Gujarat gap; Pagan/Pyu/Chandra, Haripunjaya, Dali, Khmer and Srivijaya fill source-covered eastern/southern edges. |
| K6 | Yuan, Ilkhanate and Chagatai context; Shan, Pinya, Sagaing, Hanthawaddy, Lan Na and Sukhothai in the east. |
| K7–K8 | Tibet and the northwestern successor states; Ming and dated Burmese/Thai states; Safavid, Bukhara and northern/eastern Mongol context in K8. |
| K9–K10 | Tibet, Safavid and other exact-year northern context; Gorkha; Toungoo, Ayutthaya, Lan Na and Aceh. |
| K11 | Tibet and Qing remain separate source POLITY outlines, with later steps taking precedence; Zand/Bukhara/Gorkha, Konbaung/Mrauk U and Thai/Acehnese context. |
| K13 | Qing, Burma, Qajar, Bukhara, Khiva, Siam, Chiang Mai and Aceh; the disclosed Company 1856 baseline remains. |
| K15–K20 | Exact-date CShapes Iran, USSR, Thailand and Indonesia/Dutch East Indies edge outlines. Indonesia in 1947/January 1949 is labelled as an independence-war political outline; internal war fronts are not reconstructed. |
| K21 | NE default Thailand, Indonesia, Turkmenistan, Tajikistan and Uzbekistan, in addition to the existing actual-control countries. |

Remaining blanks are disclosed in the background reading note. There is no usable early Tibetan reconstruction at the checked locations before K4; early Burmese coverage is incomplete. Medieval Rajputana/northern plains and Kotte retain source gaps; Portuguese Ceylon's nominal 1525 outline is not substituted for actual administration. Small peripheral polities below the material-gap selection (roughly 25,000 km² of uncovered plate land), very small ports and coast generalisation can remain unfilled; the 18,500 km² Prome gap is included for Burmese continuity. Pre-1984 Siachen, early Aksai Chin and the unresolved Doklam surface retain their documented omissions. Blank land is never a claim that it had no inhabitants or rulers.

The audit also gives Nadir Shah's movement a geometry-less Afsharid Iran holder, the Salt March its own protesters holder, and adds a geometry-less Macedonian army holder for Alexander's place-based route. Arrian V.8–29 and VI.1–26 were re-read for that route: Punjab river crossings, return to the Jhelum, lower Indus/Patala and the westward Gedrosian return. Modern town/river anchors, ancient channels and the placement of Patala remain approximate; no daily track or surveyed road is claimed. Movement points and sources are in the generated topic source ledger's movement table.

Nadir Shah's event keeps its sourced coordinates and receives an `[80,80]` screen-only display offset to separate it from the Panipat marker at the chapter camera. Fresh English and Chinese shoots both failed before rendering with Chromium MachPortRendezvous `Permission denied (1100)`; the label fix has not been visually certified. All 126 supplied merged beat screenshots and all 19 newly rebuilt static frame images were read as images. Static frame QA is written under this worktree's ignored `work/checks/`, never into another worktree or `docs/`.

Simplification reports p50 0.01 km, p95 1.51 km, p99 4.71 km and aggregate max 100.22 km. The diagnostic `audit-simplification.ts` also finds isolated modern residuals around 20 km near omitted small coast/island or deliberately removed disputed surfaces; these are not a claim to 10 km surveyed accuracy. Geometry retains the pre-existing approximations and removals documented above. Registration residuals for the actual traced maps are unchanged.
