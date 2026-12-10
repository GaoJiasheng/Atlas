# South Asia map build report

The survey's complete recommended **19-frame set** is built: K1–K11, K13 and K15–K21. Each has a static source-comparison PNG under `docs/screenshots/south-asia-states/`. The first and last frames were composed, simplified and inspected before the middle frames were built.

## Size and geometry

- `control.json`: **1,689,481 bytes (1.611 MiB)** against `budgetMB: 2.5`; no budget increase.
- Shared topology: 20,542 arcs; DP 1.5 km in the region, quantisation 400000, clean snap 0.00005° / minimum ring 0.05 km².
- Final ring check: **rings: 1827, zero-area 0, self-crossing 0**.
- Region land: 180 rings, zero-area 0, self-crossing 0; approximately 60 KiB, DP 0.5 km, minimum island 0.05 km². Maldives also has an island-location point.
- 16 named rivers / 30 source reaches, present courses only. No speculative Sarasvati reconstruction.
- Simplification deviation: p50 0.01 km, p95 3.99 km, p99 5.06 km; aggregate maximum 100.21 km includes deliberately removed internal borders between the merged Tamil states. Local thin border fingers at the Afghan/Myanmar plate edges can differ by roughly 15–30 km; the 10 km modern target is not established everywhere.

## Frames

| Frame | Date | Holders | Labelled areas |
|---|---|---|---|
| K1 | -0250 | 4 | 4 |
| K2 | 0150 | 6 | 6 |
| K3 | 0400 | 9 | 9 |
| K4 | 0640 | 9 | 9 |
| K5 | 1030 | 11 | 11 |
| K6 | 1330 | 6 | 6 |
| K7 | 1398 | 14 | 14 |
| K8 | 1525 | 16 | 16 |
| K9 | 1605 | 11 | 11 |
| K10 | 1707 | 10 | 10 |
| K11 | 1761 | 14 | 14 |
| K13 | 1857-05-11 | 17 | 18 |
| K15 | 1937-04-01 | 19 | 21 |
| K16 | 1947-08-17 | 16 | 17 |
| K17 | 1949-01-01 | 12 | 13 |
| K18 | 1962-11-21 | 9 | 20 |
| K19 | 1971-12-17 | 10 | 21 |
| K20 | 1975-05-16 | 9 | 20 |
| K21 | 2025-12-31 | 11 | 24 |

K0 (500 BCE) and K12 (1818) are omitted as recommended; optional K14 (1886) and the unsupported LTTE frame are not built. K13 is dated 11 May 1857 and uses the explicitly disclosed 1856 Company baseline because Cliopatria's rebellion-year record omits major northern cities. Delhi uses its separate 1857 record. No 1942 frame belongs to the South Asia recommended set.

## Sources and rights

Map source ids **S900–S907** are registered. `control.json` is **CC BY-NC-SA 4.0**: CShapes 2.0 supplies the NC-SA condition; Cliopatria is CC BY 4.0; selected OHM elements are CC0; Natural Earth and the printed historical maps are public domain. OHM recursive audit found no non-CC0 exceptions in 300,363 elements. No CC BY-SA Commons redraw or excluded commercial atlas was traced. Survey-listed Gazetteer sheets identified as 1931 editions were replaced with verified 1907/1909 scans.

See `SOURCES-GEO.md` and the map section of `data/SOURCES.md` for every frame's source, licence, method, residual and date gap. Detailed audits: `ATLAS-CHECKS.md`, `OVERLAYS.md`, `PRINCELY-TRACE.md`, `MEDIEVAL-TRACE.md`, `JUNAGADH-TRACE.md`, `INVENTORY.md`.

## Disputed areas

Default Natural Earth actual-control view only. Kashmir, Aksai Chin, Shaksgam, Arunachal Pradesh and Kalapani labels state administrator and claimant; the Chinese name “藏南” appears only as China's claim wording. Aksai Chin and Siachen are uncoloured in early post-partition frames; Siachen uses India's colour in 2025 with an approximate outline and Pakistan's claim. The historical Tibet correction is restricted to the Tawang intersection so that a broad cultural Tibet envelope does not become a control area.

Ceasefire, LoC, LAC, McMahon, Durand and partition reference lines are dated and dashed. Today's LAC is only an approximate reference for 1962; the 1949 ceasefire line uses the disclosed four-day CShapes offset. An AGPL is not invented from NE's straight indeterminate frontiers. Doklam has a dispute-location point, with unresolved control omitted from the area fill. No South China Sea areas or claim lines are included.

## Weak or unverified

- Pre-1800 borders are approximate. K4 and K6 lack an independent appropriate public-domain atlas. The Delhi/Tomara gap in 1030 and substantial 1525 gaps remain visible; missing coverage does not mean uninhabited territory. Portuguese/Dutch Ceylon coast and residual Kandy are not independently verified by the Joppen plates.
- Maratha 1707 and Sikh misls 1761 use broad multi-decade OHM envelopes. Pre-unification Gorkha records that prematurely depict nearly modern Nepal were omitted rather than painted as unified control.
- The 1937 state mask is a 1909 proxy, 28 years earlier; Mysore uses a 1947 outline, ten years later. Tiny enclaves are generalised. Ajmer is incorrectly included in the merged princely mask, Baroda's source omits Vadodara, and Cochin has a local gap. These are known local limitations.
- Junagadh is an approximate mainland proxy from 1879, 68 years earlier. Detached enclaves, Mangrol's precise 1947 status and intervening changes remain unverified. Portuguese Diu is subtracted and its interior tests retain Portuguese control.
- No exact open 1962 LAC geometry or reusable Karachi agreement attachment was found. The modern dataset does not verify every local 2025 military position or internal Myanmar front line.
- GPU graticule, leader placement, keyboard, layout and beat checks remain unverified because Chromium cannot start in this sandbox. Chinese disputed-place wording requires the specified main-session review.

## Gates

- `pnpm check`: 1,820 files; 0 errors, 0 warnings (58 hints).
- `pnpm validate`: 109 topics; 0 errors, 0 warnings.
- `pnpm build`: 223 pages built; complete.
- `pnpm vitest run tests/geo-rings.test.ts`: all 13 tests passed.
- `git diff --check`: clean.

Browser `check.ts` and English/Chinese `shoot --keys --layout --beats --gpu` fail at launch with `bootstrap_check_in … Permission denied (1100)`. They produce no key/layout/beat summary; no zero-failure claim is made. The 19 PNGs are explicitly labelled static QA fallbacks, not GPU screenshots. `tests/content` does not exist in this worktree; the required geography ring suite is run.

## Assets

| Asset | Bytes |
|---|---|
| `south-asia-plate-rivers.json` | 93,024 |
| `south-asia-plate.json` | 61,928 |
| `south-asia-states-ceasefire-1949.json` | 2,685 |
| `south-asia-states-doklam-site.json` | 280 |
| `south-asia-states-durand.json` | 8,244 |
| `south-asia-states-gupta-vakataka-alliance.json` | 4,081 |
| `south-asia-states-island-sites.json` | 347 |
| `south-asia-states-lac.json` | 5,262 |
| `south-asia-states-loc.json` | 3,416 |
| `south-asia-states-mcmahon.json` | 3,131 |
| `south-asia-states-radcliffe.json` | 5,415 |

Changed scope: this topic's geography scripts and ledgers; control/entities/presets and map source ids; topic map fields; the eleven regional/dated geography assets; nineteen geo comparison PNGs; the slug entry in `tests/geo-rings.test.ts`. No chapter, event, movement, glossary, engine, schema, dependency or git-write changes.

The PNG directory is ignored by the repository and the review images remain on disk. Raw downloads and intermediate geometry are also ignored, as requested.

## Final entity and preset contract

Joined/left indicate first/last display in this topic, not founding/extinction dates. Required event-only entities may have no control polygon. Whole plate is the engine's built-in preset; the twelve custom views below supplement it. The temporary `ENTITIES-READY` marker has been removed.

## Entity ids (121)

`mahajanapadas`, `magadha`, `nanda`, `maurya`, `kalinga`, `achaemenid`, `seleucid`, `tamil-kingdoms`, `anuradhapura`, `shunga`, `indo-greeks`, `indo-scythians`, `indo-parthians`, `kushan`, `satavahana`, `western-satraps`, `gupta`, `vakataka`, `kalabhra`, `pallava`, `kamarupa`, `alchon-huns`, `hephthalites`, `harsha`, `chalukya`, `western-chalukya`, `rashtrakuta`, `pala`, `gurjara-pratihara`, `chola`, `pandya`, `kashmir`, `umayyad-sindh`, `habbari-sindh`, `ghaznavid`, `tibetan-empire`, `sena`, `eastern-ganga`, `paramara`, `chandela`, `chauhan`, `other-rajput-states`, `polonnaruwa`, `ghurid`, `delhi-sultanate`, `kakatiya`, `yadava`, `hoysala`, `pandya-empire`, `vijayanagara`, `bahmani`, `bijapur`, `golconda`, `ahmadnagar`, `bidar`, `berar`, `bengal-sultanate`, `jaunpur`, `gujarat-sultanate`, `malwa`, `mewar`, `kashmir-sultanate`, `kotte`, `jaffna`, `gampola`, `kandy`, `maldives-sultanate`, `timurid`, `mughal`, `sur`, `portuguese-india`, `portuguese-ceylon`, `dutch-ceylon`, `maratha`, `hyderabad`, `bengal-nawabs`, `awadh`, `carnatic`, `mysore`, `sikh`, `sikh-misls`, `sikh-empire`, `durrani`, `nepal`, `gorkha`, `kingdom-of-nepal`, `bhutan`, `ahom`, `mrauk-u`, `french-india`, `danish-india`, `company-india`, `princely-states`, `travancore`, `baroda`, `gwalior`, `kalat`, `bhopal`, `jammu-kashmir`, `junagadh`, `british-ceylon`, `maldives-protectorate`, `sikkim`, `burma-province`, `india`, `pakistan`, `bangladesh`, `sri-lanka`, `maldives`, `goa-portuguese`, `china`, `afghanistan`, `myanmar`, `tibet-sa`, `iran-sa`, `kadamba-sa`, `maitraka-sa`, `samma-sa`, `kidarites-sa`, `madurai-nayaks-sa`, `khandesh-sa`

## Preset ids

`south-asia-view`, `default-view`, `indus-ganges-view`, `deccan-view`, `tamil-south-view`, `sri-lanka-view`, `bengal-view`, `punjab-view`, `kashmir-view`, `himalaya-east-view`, `maldives-view`, `konkan-malabar-view`

## Dated layers

`kashmir-ceasefire-1949`, `line-of-control`, `lac-china-india`, `mcmahon-line`, `maldives-sites-sa`, `gupta-vakataka-alliance-sa`, `durand-line`, `radcliffe-line`, `doklam-site-sa`. Chapter jobs must include relevant ids in state.layers to show them.

Control aliases to reconcile: `kashmir` is the historical/princely holder; `jammu-kashmir` is available for content but has no separate polygon. Likewise `sikh` is the mapped misls holder; `sikh-misls` / `sikh-empire` are available to content. `nepal` is the mapped state; `gorkha` / `kingdom-of-nepal` remain content ids. Exact spec entity ids were preserved despite existing cross-topic names, following the job's explicit instruction. The engine supplies the whole-plate preset; custom duplicate whole-plate presets are rejected by validation.
