# Central Asia map job — delivery report

All 20 selected control frames are built. This is the 19-frame survey core plus K21 (2002). No content-owned chapters, events, movements or glossary files were changed. Worktree: `/Users/gavin/work/atlas-ca-m`, branch `ca-map`. No git write commands were run.

- Control: **1,739,593 bytes (1.659 MiB)** / 2.5 MiB budget; no raised budget.
- Public region/river/dispute assets: 12 files, 97,305 bytes total. Region land alone: 20,178 bytes.
- Registry: 104 entities (all 87 spec IDs, plus 17 neighbours), all `bloc: neutral`; 13 custom presets. Source entries added: S900–S912.
- Comparison images: 20 `geo-K*.png`, produced with the CPU fallback and inspected. Standard MapLibre/Chromium rendering is sandbox-blocked.
- Control: **rings 552, zero-area 0, self-crossing 0**. Region land: rings 40, zero-area 0, self-crossing 0. Seven named-place probes pass, including Samarkand, Ili, Tashkent, Astana, Dushanbe and Kabul.
- `ENTITIES-READY` was created only after the initial registry/region validation passed; it is removed before handoff.

## Frames

| frame | date | holders |
|---|---|---:|
| K0 | -0500 | 1 |
| K2 | 0150 | 6 |
| K3 | 0600 | 7 |
| K4 | 0751 | 8 |
| K5 | 0950 | 10 |
| K7 | 1215 | 8 |
| K8 | 1300 | 5 |
| K9 | 1405 | 8 |
| K10 | 1594 | 11 |
| K11 | 1720 | 13 |
| K12 | 1760 | 11 |
| K13 | 1840 | 10 |
| K14 | 1873-08-12 | 9 |
| K15 | 1914-06-28 | 8 |
| K16 | 1937-01-01 | 12 |
| K17 | 1945 | 13 |
| K18 | 1950 | 13 |
| K19 | 1992-06-01 | 12 |
| K21 | 2002-07-01 | 12 |
| K22 | 2025-12-31 | 12 |

Maximum 13 holders in any frame. Pre-1800 areas are approximate; the 1840 Kazakh sphere, K14 outlines, OHM SSRs and 1945 Three Districts shape are also approximate. Full per-frame source, licence, method, residual and comparison record: [SOURCES-GEO.md](SOURCES-GEO.md). Per-frame numerical statistics and holder IDs: [AUDIT.json](AUDIT.json).

## Gate results

Final acceptance results are below. Logs are under `/tmp/ca-*` in this session.

- `pnpm check`: **Passed**, exit 0: Astro reports 0 errors, 0 warnings, 58 existing hints; `tsc --noEmit` also completed successfully.
- `pnpm validate`: **Passed**; `validate-content: 109 topic(s), 0 error(s), 0 warning(s)`.
- `pnpm build`: **Passed**, exit 0: final rerun built 223 pages in 249.99 s.
- `pnpm vitest run tests/geo-rings.test.ts tests/content`: **Passed**; `Test Files 1 passed (1); Tests 13 passed (13)`. There is no `tests/content` path in this checkout.
- `pnpm shoot central-asia-states --keys --layout --beats --gpu`, and `--locale zh`: Chromium launch fails with `bootstrap_check_in … MachPortRendezvousServer … Permission denied (1100)`. **No key/layout/beat/highlight summary was produced**; zero failures cannot be certified. The standard pipeline `check.ts` is blocked by the same error. CPU PNGs do not replace these gates.

The content scaffold in this worktree still has content-job example cameras and text. Its chapter/beat/highlight acceptance belongs to the merged-content run. [CONTENT-HANDOFF.md](CONTENT-HANDOFF.md) lists exact dates and dispute-layer IDs that those chapters must use.

## Changed/dropped frames and disputed places

K1 omitted (optional). K6 removed (unfillable western Karakhanid data gap). K20 removed (no defensible redistributable 1996–2001 Afghan faction map). K10 moved to **1594**, because direct point tests show the erroneous Kazakh Samarkand polygon begins in 1595, including the survey's suggested replacement date. K14 moved to **1873-08-12** to use dated protectorate relations. K16 moved to **1937-01-01**, when all five OHM SSR relations exist. K19 is **1992-06-01**, K21 **2002-07-01**.

Modern Kashmir/Aksai Chin/Arunachal use Natural Earth default administration, with competing claims in full bilingual labels and optional hatching. Siachen retains the NE polygon, assigned Indian military control with both claims stated. LoC/LAC are explicitly approximate dashed reference layers; the LAC is modern, not a surveyed historical line. Durand is labelled with Afghan objections. The 1950 Aksai Chin area is unassigned rather than accepting CShapes' premature assignment to China. No South China Sea geometry is included. No Aral lake chronology is invented. Layers must be activated by content chapters; see the handoff.

## Licences

`control.json`: **CC BY-NC-SA 4.0**. Inputs: CShapes NC-SA 4.0; Cliopatria CC BY 4.0; selected OHM CC0; Natural Earth and original atlas/US government scans public domain. No CC BY-SA Commons map is traced. Attribution, modifications and exact input hashes are recorded in [SOURCES-GEO.md](SOURCES-GEO.md) and [PROVENANCE.json](PROVENANCE.json).

## Unverified / weak

- No source polygon for Saka/Karluk spheres or Yaqub Beg; intentional blanks and content event/site handoff.
- Five OHM SSR relations have no source tags and do not fully track internal transfers, including pre-1956 detail. Broad placement is compared with 1946/1949 US government maps; borders remain approximate.
- Three Districts control has only Cliopatria. The 1950 ethnic map is geographical context, not corroboration of control.
- Tawang administration before 1951 remains unresolved in the 1950 CShapes outline; the label says so. Source for the administration date is the administering district's government, not a sovereignty judgement.
- Natural Earth predates the 2023/2025 Kyrgyz border settlements. Shared southern geometry uses the same NE default datasets/selectors; serialization and chapter activation must be reconciled with the South Asia worktree on merge.
- Afghan 1992 and 2002 frames are national envelopes and do not resolve factional control. K20 is absent.
- Some ancient/intermediate frames have only same-source input/output comparisons. All are schematic; no claimed measured historical RMS. Modern K22 interior simplification max is 1.76 km; input-data uncertainty is additional.
- S908/S909 are honestly marked **indexed scholarly excerpts only** (full Iranica pages/PDFs blocked). S910 uses UN catalogue metadata/indexed report, not full resolution text. No Wikipedia-only citations were added.
- Runtime GPU, bilingual layout, key, beat and highlight acceptance remains unverified because Chromium cannot launch. No heavy-content prose was authored; no Chinese heavy-content review passages belong to this job.

## Final entity ID list

`achaemenid`, `saka-tribes`, `greco-bactria`, `xiongnu`, `yuezhi`, `kushan`, `parthia`, `kangju`, `wusun`, `han`, `sasanian`, `hephthalites`, `turkic-khaganate`, `eastern-turks`, `western-turks`, `sogdian-city-states`, `tang`, `tibetan-empire`, `abbasid`, `turgesh`, `karluks`, `uyghur-khaganate`, `qocho-uyghurs`, `kyrgyz-khaganate`, `samanids`, `ghaznavids`, `karakhanids`, `seljuks`, `qara-khitai`, `khwarazm`, `naimans`, `mongol-empire`, `chagatai-khanate`, `moghulistan`, `yarkent-khanate`, `golden-horde`, `ilkhanate`, `yuan`, `timurids`, `uzbek-khanate`, `bukhara`, `khiva`, `kazakh-khanate`, `nogai-horde`, `safavid`, `mughal`, `dzungar-khanate`, `kalmyk-khanate`, `qing`, `muscovy`, `russian-empire`, `kokand`, `durrani`, `afghanistan`, `turkmen-tribes`, `yettishar`, `sikh-empire`, `british-india`, `persia-qajar`, `soviet-union`, `uzbek-ssr`, `turkmen-ssr`, `tajik-ssr`, `kazakh-ssr`, `kirghiz-ssr`, `bukhara-prs`, `khorezm-prs`, `xinjiang-gov`, `etr-1933`, `etr-1944`, `republic-of-china`, `prc`, `mongolia`, `iran`, `pakistan`, `india`, `kazakhstan`, `kyrgyzstan`, `tajikistan`, `turkmenistan`, `uzbekistan`, `afghan-govt-1992`, `taliban`, `united-front`, `islamic-republic`, `russia`, `china`, `xianbei-ca`, `turk-shahis-ca`, `tuyuhun-ca`, `sui-ca`, `oghuz-ca`, `kimek-kipchak-ca`, `khotan-ca`, `buyids-ca`, `delhi-sultanate-ca`, `tibet-ca`, `ming-ca`, `oirats-ca`, `northern-yuan-ca`, `zand-ca`, `hotaki-ca`, `liao-ca`, `kashmir-ca`

## Final custom preset ID list

`default`, `central-asia`, `transoxiana`, `fergana`, `kazakh-steppe`, `semirechye`, `dzungaria-ili`, `tarim`, `khorasan`, `afghanistan-ca`, `pamirs-wakhan`, `aral-sea`, `mongolian-plateau`

`afghanistan-ca` replaces spec `afghanistan` to avoid the mandatory shared namespace collision with the entity. The engine supplies the whole-plate view (key 1), so there is no duplicate `whole-area` custom preset. Other requested camera IDs are unchanged.

## Files

- `scripts/geo/central-asia-states/`: recipes, build scripts, raw preparation/fetch helpers, source inventory, hashes, audit, per-frame ledger and content handoff.
- Topic `data/control.json`, `entities.json`, `presets.json`, map sections of `SOURCES.md`, and S900–S912 in `sources.json`.
- Map-only fields in topic `topic.yaml`.
- `public/geo/central-asia-states-*`: region land, modern rivers, dispute masks and dashed reference lines.
- `docs/screenshots/central-asia-states/geo-K*.png` (20 geographic comparisons; ignored by the repository's screenshot rule, present on disk for the main session to collect).
- `tests/geo-rings.test.ts`: added the slug.
