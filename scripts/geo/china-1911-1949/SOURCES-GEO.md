# China's Struggle and Renewal map data — source survey and per-keyframe provenance

Every edge in `src/content/topics/china-1911-1949/data/control.json`, the plate land (`public/geo/china-1911-1949-region.json`) and the rivers (`public/geo/china-1911-1949-rivers.json`) comes from a dataset or a registered published map below; nothing is drawn by hand, no `bbox` is used as a territory. Reference ids `[G#]` are those of the topic's `data/SOURCES.md`; `P#` / `C#` are the ids of the source survey `docs/84-china-1916-1949-map-sources.md`. Skill: atlas-history-topic, `references/geo-runbook.md`.

Status (2026-12-06): **K00, K0 and K18** (build-order step 2: the pre-revolution frame for the background chapter, first and last keyframe). The other 17 keyframes of spec §4.2 are not built yet. K00 is named so that the spec's ledger K0–K18 keeps its numbers.

## Rebuild

```bash
pnpm tsx scripts/geo/lib/region-land.ts --topic china-1911-1949        # [G3] plate land
pnpm tsx scripts/geo/china-1911-1949/build-rivers.ts                    # [G3] rivers
pnpm tsx scripts/geo/lib/ohm-export.ts --topic china-1911-1949          # [G2] OHM sets k0, k18
python3 -E scripts/geo/china-1911-1949/trace-provinces.py               # [G5] raw/P-10743-provinces.png (palette printed; it is in sources.json raster.provinces)
pnpm tsx scripts/geo/lib/georef-raster.ts --topic china-1911-1949       # [G4] p12 and [G5] provinces -> work/raster-*.geojson
pnpm tsx scripts/geo/lib/compose.ts --topic china-1911-1949             # work/K0.geojson, work/K18.geojson
pnpm tsx scripts/geo/lib/check.ts --topic china-1911-1949 --work        # look before simplifying
pnpm tsx scripts/geo/lib/simplify.ts --topic china-1911-1949 --fine 1.5 # control.json (fixed interval while the frames are incomplete)
pnpm tsx scripts/geo/china-1911-1949/finalize-control.ts                # certainty: approximate on the steps flagged in sources.json
pnpm tsx scripts/geo/lib/check.ts --topic china-1911-1949               # docs/screenshots/china-1911-1949/geo-K0.png, geo-K18.png
```

Downloads (all in the gitignored `raw/`; nothing in it is executed):

| file | from | bytes | SHA-256 |
|---|---|---|---|
| `P12.jpg` | upload.wikimedia.org, original of `File:Communist China 14 December 1949 - DPLA - 96c46fc755f7c2c9d8637659fe17a37f.jpg` (3720×3334) | 1,340,868 | `64712f8084520c798b8c9b6f91eca94d4df0675b956c76be1cc997966c3447c4` |
| `P-10743.jpg` | original of `File:China Administrative Divisions - DPLA - 423936b7600ef26654ccf4aa810a08ab.jpg` (8772×7715) | 4,943,362 | `a773f9ff9d8588bec1cc69853cdc26de9e37da51ac7a6b4ecc36445dab9594d9` |
| `P-oss3448.jpg` | original of `File:Map of Greater China - NARA - 140696114.jpg` (14488×11136) | 9,208,458 | `3c5bf054dc7c6ea830dee3a0f6d06aad1ab0f45b4ddedc07abc82919d9b7f253` |
| `ne/ne_10m_rivers_lake_centerlines.geojson` | github.com/nvkelso/natural-earth-vector, `geojson/` (identical to warring-states `raw/ne-rivers.geojson`) | 7,307,743 | `bb854a900ecbd3b408df46d5e16e3e0f974ba55993f9d8b5c26e855273c0905a` |
| `cshapes-2.0.geojson` | copied from `scripts/geo/ww2/raw/` (same ETH ICR release) | — | `384b1ea90b9419f30a858d7ec237c85a22c60d1b35b5f85f215a1204f9989d42` |

The SHA-1 of each Commons file matched the `sha1` the Commons API reports. `raw/P-10743-provinces.png` is not a download: `trace-provinces.py` derives it from `P-10743.jpg`.

## 1. Survey

| [G#] | source | licence (as read on its page) | used for | limits |
|---|---|---|---|---|
| G1 | **CShapes 2.0** (GW version), Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch, ETH Zürich ICR 2022, https://icr.ethz.ch/data/cshapes/ | "licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License" (survey §1.1) | outer border of China on each frame date (GW 710; 711 Tibet and 713 Taiwan separate in 1949), Mongolia 712, Japan 740, Korea 730, Taiwan 713 (1912) | no Manchukuo, no leases, nothing below state level; Kinmen and Matsu are inside GW 710 in Dec 1949 |
| G2 | **OpenHistoricalMap** relations via Overpass (`overpass-api.openhistoricalmap.org`), exported 2026-12-06 | CC0 ("dedicated to the public domain under a Creative Commons CC0 dedication"); none of the 12 relations used carries a `license=*` tag | K0: Outer Mongolia r2957591 (1911-12-01 → 1924-11-26), Uryankhay r2851292, Kwantung r2889837, Kiautschou r2889899, Weihaiwei r2848211, Kwangchowan r2889933, Hong Kong r2694575, Macau r2694462. K18: Republic of China r2694468 (only its Kinmen and Matsu parts), Hong Kong r2694460, Macau r2694462 (r2694466 PRC exported, not used) | no `source` tag on any of them: contributors' data, basis not stated; used only for small stable units and the outline of Outer Mongolia |
| G3 | **Natural Earth 1:10m** land (`world-atlas` `land-10m.json` in node_modules) and `rivers_lake_centerlines` | public domain | plate land and coast; rivers | today's coast and river courses (one dated change, §4) |
| G4 | **P12** "Communist China 14 December 1949", Map Division CIA, map 11460, 12-49; NARA scan via DPLA on Commons | Commons: "Public domain" (US Government work) | K18 Communist-controlled area (pink class) | 1:16 M-class national map; graticule 5°; Hainan's dotted "pro-Communist guerrilla activity" is not control |
| G5 | **10743** "China Administrative Divisions", Department of State, Map Division, August 1947; NARA (DECLASSIFIED NND 76630) via DPLA on Commons | Commons: "Public domain" | province units (red dash-dot provincial boundaries) for K0 | 1947 units: 35 provinces (nine in the north-east), Ningxia, Qinghai, Xikang, Rehe, Chahar, Suiyuan as provinces; no graticule inside the frame |
| G6 | **OSS R&A 3448** "Greater China", 3 August 1944; NARA 140696114 | Commons: "Public domain" | side-by-side check of the province layout in `geo-K0.png` (1928-scheme provinces) | no graticule; not traced |

**Henriot / Virtual Shanghai "Provinces in Republican China"** (survey §1.4, the preferred province layer): **not usable today.** On 2026-12-06 `www.virtualshanghai.net` refused or timed out every connection (curl: connection timed out on :443; WebFetch: `ECONNREFUSED 134.158.33.174:443`), and the Internet Archive was "Temporarily Offline", so neither the licence text nor the files nor the description of what the boundaries were traced from could be read. A web search only repeats what the survey had: a summary that says "CC0 1.0 Universal", copyright ENP-China (ERC grant 788476), package `Provinces_ROC.zip` (about 5.14 MB, `.gpkg`). Following the spec fallback (§4.2 "不可用就退回 OSS 1944 / 国务院 1947 公有领域图自描省界"), the province units come from the 1947 State Department map 10743 [G5], with OSS 3448 [G6] as an independent check. Henriot's 1912–1921 layer should replace them when the site answers and its licence and basis are confirmed (it would give the 1912 units directly).

## 2. Keyframes

### K00 · 1911-10-09 (the day before the Wuchang Uprising)

For the background chapter (its `state.time` 1911-10-09 is before K0). **Recipe:** base as K0 (CShapes 1911-10-09: 713 Taiwan, 730 Korea, 740 Japan, 7351 Karafuto → `japan`); the same 1947 province units [G5] ∩ CShapes GW 710, every one `qing`, labelled with its 1912 name; Outer Mongolia and Uriankhai (Tuva) drawn with their OHM outlines (relations borrowed from set k0; both relations only start on 1911-12-01) as `qing`; OHM set `k00` (1911-10-09: Kwantung, Kiautschou, Weihaiwei, Kwangchowan, Hong Kong, Macau) as in K0. Same registration as K0.

**Sources for "all Qing":** the uprising began at Wuchang on 10 Oct 1911 and the provinces declared independence after it ([S2], Kawashima 2010; Wikipedia "1911 Revolution"); Outer Mongolia's declaration is of 1 Dec 1911 (OHM r2957591 start date; [S2] "Outer Mongolia declared independence"); Xinjiang a province since 1884 and Tibet with Qing troops in Lhasa since 1910 (Wikipedia "1911 Revolution", §Reactions outside China proper: Zhao Erfeng, Qing resident). Check image `docs/screenshots/china-1911-1949/geo-K00.png`.

### K0 · 1912-02-12 (Qing abdication)

**Rule:** each province takes the holder that held its **provincial capital** on 12 February 1912. Holders: `revolutionaries` (provinces that had declared independence; the Provisional Government in Nanjing from 1 Jan 1912) and `qing` (Qing court and Yuan Shikai's Beiyang Army). Partial control is said in the label (Yantai in Shandong, northern Shanxi, Ili in Xinjiang, Hulunbuir), not drawn.

**Hatching and certainty:** every control area in the TimeScene engine is drawn as a pale tint plus a 45° hatch in its holder's colour (docs/06 「`control`」 row; ww2 and warring-states look the same); the hatch does not mean "contested". What does mark doubt is `certainty: "approximate"` (docs/06 「不确定的边界」: tint ×0.7, hatch ×0.55, dashed frontier, key row "Approximate border"). It is set (`"certainty": "approximate"` on the step, copied by `finalize-control.ts`) only on the three K0 units whose holder was genuinely unsettled on 12 Feb 1912: **Shanxi** (Taiyuan lost and retaken), **Hulunbuir** (Mongol rising), **Kham frontier**. Shandong is not flagged: its declaration was retracted on 24 Nov 1911 and the Qing governor held Jinan; Yantai is in the label. A solid (unhatched) fill for well-sourced areas would need an engine change.

**Recipe:** base CShapes on 1912-02-12: 713 Taiwan, 730 Korea, 740 Japan, 7351 Karafuto → `japan`. Steps: each province group = `raster provinces` class ∩ CShapes GW 710 (1912-02-12) − OHM Uryankhay; then OHM Outer Mongolia (∩ GW 710) → `mongolia`; OHM Kwantung → `japan`; Kiautschou, Weihaiwei, Kwangchowan → `foreign-leases`; Hong Kong → `british-hk`; Macau → `portuguese-macau`. Tuva (OHM Uryankhay Republic) is left uncoloured: no entity in this topic, and its status in Feb 1912 is unsettled (OHM dates the republic from 1 Dec 1911; the banners' declaration is usually dated to early 1912).

**Province units [G5]** (`trace-provinces.py`): red dash-dot provincial lines, dark lines and the sea are masked on the scan at half resolution (≈1.8 km per pixel); a seeded watershed on the distance-to-line surface floods each 1947 province from one or two interior seed points (moved to the bottom of their basin, away from lettering) and the floods meet on the centre line of the map's dash-dot line; the gaps of the dash-dot pattern are saddles and cannot leak. Neighbouring countries are seeded too; their pixels within 40 px (≈70 km) of a province, and sea pixels within 20 px, are then handed to the nearest province, so that the outer edge always comes from CShapes and the coast from the plate land, never from this map. Registration: 36 city control points read off the scan (symbol centres; modern coordinates), **lcc + poly2, RMS 9.8 km, max 24.6 km (Guilin), leave-one-out RMS 11.4 km, max 27.3 km** (budget 60 km). `work/raster-provinces-fit.json` lists every point.

**1947 units vs 1912 provinces** (known simplification, said in the labels): 1947 Hopeh = Zhili without its Rehe/Chahar parts; Rehe, Chahar, Suiyuan were Inner Mongolian leagues and Zhili/Shanxi frontier districts in 1912 (all Qing, one label); Ningxia was part of Gansu (merged into the Gansu feature); Qinghai = Kokonor under the Xining amban; Xikang = the Sichuan–Tibet frontier (Chuanbian), drawn as its own feature "control unsettled"; the nine 1947 north-eastern provinces are merged into one Manchuria feature (all Qing), with Hsingan as Hulunbuir. Because every 1912 province on one side of the Qing / revolutionary line maps to whole 1947 units, the line itself is not moved by the change of units except where a 1912 province boundary differs from the 1947 one (e.g. the Zhili–Rehe edge, which lies between two Qing areas).

**One source per province** (allegiance on 12 Feb 1912). Read 2026-12-06: Wikipedia "1911 Revolution", §"Nationwide uprisings after Wuchang" and §"Reactions outside China proper" (used as an index), and the works it cites for each province, named below; **the cited works themselves were not read** (see "Unverified" below). [S2] = Kawashima 2010 (topic sources.json, read by the content agent) for the general sequence.

| province (1912) | holder | event | source (as cited) |
|---|---|---|---|
| Hubei | revolutionaries | Wuchang Uprising 10 Oct 1911 | Wikipedia "1911 Revolution"; [S2] |
| Hunan | revolutionaries | Changsha taken, military government 22 Oct 1911 | 张创新《中国政治制度史》(2nd ed., Tsinghua UP 2005) p. 377, as cited there |
| Shaanxi | revolutionaries | Xi'an taken 22–24 Oct 1911; Gansu attack failed | Rhoads, *Manchus and Han* (2017 ed.) pp. 190–193; Lipman, *Familiar Strangers* (1998), as cited there |
| Jiangxi | revolutionaries | Nanchang 30 Oct, independence 1 Nov 1911 | Wikipedia (Chinese-language sources "zhong1911-ch12", "zky" pp. 1031–1032) |
| Yunnan | revolutionaries | Double Ninth Uprising, Kunming 30–31 Oct 1911 | Wikipedia (as cited, "zhong1911-ch12") |
| Guizhou | revolutionaries | Guiyang taken 4 Nov 1911 | Wikipedia (note [142]) |
| Zhejiang | revolutionaries | Hangzhou rising 4–5 Nov 1911 | Wikipedia ("zhong1911-ch12") |
| Jiangsu | revolutionaries | independence 5 Nov; Nanjing taken 2 Dec 1911; Provisional Government 1 Jan 1912 | Rhoads 2017 pp. 194, 198, as cited; [S2] (Nanjing government 1 Jan 1912) |
| Guangxi | revolutionaries | independence 7 Nov 1911 | Boorman & Howard, *Biographical Dictionary of Republican China* (1967); 《辛亥革命史地圖集》(1991), as cited |
| Anhui | revolutionaries | independence Nov 1911 (date uncertain, ≈8 Nov) | Wikipedia (note [148]) |
| Guangdong | revolutionaries | independence 9 Nov 1911 | Xinhua 2011 "武昌起義之後各省響應與國際調停" (archived), as cited |
| Fujian | revolutionaries | independence 11 Nov 1911 | Wikipedia (notes [151]–[153]) |
| Sichuan | revolutionaries | Chengdu independence 22 Nov 1911 | Xinhua 2011, as cited |
| Shandong | qing | declared 13 Nov, governor Sun Baoqi rescinded 24 Nov 1911; revolutionaries held Yantai | Wikipedia (notes [157]–[159]) |
| Shanxi | qing | Taiyuan rising 29 Oct 1911; Qing troops took Niangziguan 12 Dec and Taiyuan soon after; military government dissolved 4 Apr 1912 | Wikipedia "Shanxi Provincial Military Government" (search summary only) |
| Zhili | qing | seat of the court; Beiyang Army | [S2] (Yuan Shikai in Beijing) |
| Henan | qing | Beiyang Army's base; no declaration | Wikipedia (no Henan declaration listed) |
| Gansu (with Ningxia) | qing | joined the Republic only after the abdication (Ma Anliang, Ma Fuxiang) | Lipman 1998 pp. 171–183, as cited |
| Kokonor (Qinghai) | qing | under the Xining amban | follows Gansu (Lipman 1998, as cited) |
| Xinjiang | qing | governor at Dihua; Ili rising 7 Jan 1912 | Wikipedia (notes [167]–[171]) |
| Fengtian, Jilin, Heilongjiang | qing | Qing officials kept control; revolutionary landings at Wafangdian (6 Feb) and Zhuanghe (10 Feb) only | Wikipedia (note [165]) |
| Inner Mongolian leagues, Rehe, Chahar, Suiyuan | qing | contested between the Bogd Khanate and China later in 1912 | Wikipedia §"Reactions outside China proper" |
| Hulunbuir | qing (label: Mongol rising took Hailar in Jan 1912) | — | **not sourced beyond general knowledge**; candidate to change to `mongolia` once checked |
| Tibet | qing (label) | amban and garrison still in Lhasa; expelled by the end of 1912; Dalai Lama in Sikkim | Wikipedia §"Reactions outside China proper" |
| Kham frontier (Xikang) | qing (label: control unsettled) | Zhao Erfeng killed in Chengdu Dec 1911 | Wikipedia §Tibet; status of the frontier garrisons in Feb 1912 **not sourced** |
| Outer Mongolia | mongolia | Bogd Khan enthroned 29 Dec 1911 | Wikipedia §Outer Mongolia; OHM r2957591 dates |

**Check image:** `docs/screenshots/china-1911-1949/geo-K0.png` (whole plate and the north-east beside 10743; north China and the south-east beside OSS 3448). Looked at: province layout matches both maps (Shaanxi's long N–S shape, the Henan–Hubei and Henan–Anhui edges, Jiangsu north of the Yangtze, Hainan with Guangdong); the outer border is CShapes 1912 (it does not follow 10743's 1947 border in the far west and south-west, by design).

### K18 · 1949-12-14 (two governments)

**Recipe:** base CShapes on 1949-12-14: 711 → `tibet` (Lhasa government), 712 → `mongolia`, 713 → `kmt-gov` (Taiwan and Penghu), 740 → `japan`. Steps: CShapes 710 → `ccp`; P12 pink ∩ CShapes 711 → `ccp` (the Qinghai side of CShapes' Tibet polygon, which P12 shows Communist-controlled); the parts of P12's white (not Communist-controlled) class ∩ GW 710 containing the south-west pocket (101.5 E, 30.5 N) and the Leizhou peninsula (110.0 E, 20.9 N) → `kmt-gov`; Hainan = the CShapes GW 710 island polygon → `kmt-gov` (P12 leaves the whole island white; the dotted "pro-Communist guerrilla activity" inside it is not control); OHM r2694468 parts at Kinmen and Matsu → `kmt-gov`; OHM Hong Kong, Macau.

Because China (GW 710) is first coloured `ccp` and only P12's white areas are taken out of it, the Yangtze and the coast (drawn blue on P12) cannot leave holes.

**Registration [G4]:** 70 graticule crossings (5° grid, 75–135 E × 20–50 N) found by `graticule-points.py` (Hough lines in a 80-px window around each crossing predicted from nine rough city seeds, three refits); **lcc + poly2, RMS 8.3 km, max 15.4 km, leave-one-out RMS 9.2 km, max 18.3 km** (budget 60 km). `work/raster-p12-fit.json`. Palette: pink `ccp`, off-white `other`, grey `_foreign`, blue `_sea`; frame margins and the legend box excluded.

**Labels** state what the source says: the white mainland area is "not under Communist control on 14 Dec 1949" (CIA), not "ROC-governed": Xikang's governor Liu Wenhui and Yunnan's Lu Han declared for the PRC on 9 Dec 1949, but P12 still shows Xikang white.

**Check image:** `docs/screenshots/china-1911-1949/geo-K18.png` (plate, south China, Taiwan Strait beside P12).

### Simplification (all three frames)

`simplify.ts --fine 1.5` (only 3 of 19 frames; `plannedKeyframes` 19): focus box = the plate [73, 15, 146, 54], 1.5 km DP inside, 50 km outside, quantisation 400000, coast clipped to the plate land (`coast.land` = `public/geo/china-1911-1949-region.json`, gap 6 km). Output **251 KB** (budget 404 KB = 2.5 MB × 3/19), 1365 arcs, **rings: 331, zero-area 0, self-crossing 0** (re-checked by `finalize-control.ts`). Deviation of the original focus-box vertices from the written boundary: p50 0.51, p95 6.21, p99 7.80, max 43.59 km (the large values are where the coast step hands water / land along the plate coast, as in ww2). `tests/geo-rings.test.ts` includes this topic.

## 3. Plate land and rivers

- **Plate:** `bounds` [73, 15, 146, 54] (east edge at 146° E so that Japan, Karafuto and Hokkaido are whole), `maxBounds` [70, 12.5, 149, 56].
- **Land [G3]:** `region-land.ts` with `pipeline.regionLand { mapshaper: true, simplifyKm 1.5, quantization 1000000, budgetKB 250 }`: Natural Earth 1:10m land clipped to [72.75, 14.75, 146.25, 54.25], **92 KB**, 273 polygons, 7730 vertices, 283 coast arcs, DP 1.5 km, islands ≥ 4 km², **rings: 273, zero-area 0, self-crossing 0**. NE `land` counts lakes as land.
- **Rivers [G3]:** `build-rivers.ts`: 26 features from NE `name_en` (Yangtze + Tongtian, Yellow River (Huang + Yellow), Huai, Han, Xiang, Gan, Jialing, Wei, Fen, Hai, Xi (+ Xun, Hongshui), Min (Fujian), Liao (+ Xiliao), Songhua, Nen, Amur (+ Ergun), Ussuri, Yalu, Red, Mekong, Salween (+ Nu), Irrawaddy, Yarlung Tsangpo (Damqogkanbab + Brahmaputra + Dihang), Tarim), clipped to the plate, DP 500 m, **145 KB**. Today's courses. The Yellow River east of the Huayuankou breach (113.68° E) is split into `river-huang-lower-to-1938` (`to: 1938-06-09`) and `river-huang-lower-from-1947` (`from: 1947-03-15`), so between the breach and the closing of the dyke the lower course is not drawn. **The 1938–1947 course through the Huai basin is not drawn yet**: OSS 3448 [G6] shows it ("Since 1938") and is the candidate source for a registered trace (spec §8 G3).

## 4. Licences

- CShapes [G1]: **CC BY-NC-SA 4.0** — attribution, non-commercial, share-alike: `control.json` is derived from it and is offered under CC BY-NC-SA 4.0 (same as ww2).
- OHM [G2]: CC0 (no `license=*` tags on the relations used).
- Natural Earth [G3], CIA 11460 [G4], State Department 10743 [G5], OSS 3448 [G6]: public domain (US Government works / Natural Earth). No CC BY-SA map has been traced into K0 or K18, so `control.json` does **not** carry CC BY-SA yet (it will from the first frame that traces a Commons CC BY-SA map, spec §4.2: K7, K9, K10).

## Unverified

- Henriot / Virtual Shanghai province layer: site unreachable (see §1); licence and basis not read.
- K0 allegiance: the per-province citations are those of Wikipedia's "1911 Revolution"; the books and articles themselves were not opened. Shanxi's Dec 1911 loss of Taiyuan comes from a search summary of the Wikipedia article "Shanxi Provincial Military Government". Hulunbuir and the Kham frontier are not sourced. These should be checked against a standard work (e.g. the Cambridge History of China vol. 11–12, or 《辛亥革命史地圖集》 1991 as a check only, it is copyrighted) before the chapter is final.
- Colours (`entities.json`, explicit, no two neighbours alike; `colour-holders.ts` reports no conflict): `japan` holder-1 indigo, `qing` holder-2 sand, `ccp` holder-3 rose, `revolutionaries` holder-4 teal, `mongolia` holder-5 olive, `kmt-gov` holder-6 sky, `foreign-leases` / `british-hk` / `portuguese-macau` holder-7 wine (never adjacent to each other), `tibet` holder-8 green.
- City control points of 10743 were read by eye from 260-px crops (±3 px ≈ ±3 km); Guilin's 24.6 km is the largest residual.
