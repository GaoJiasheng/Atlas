# China's Struggle and Renewal map data — source survey and per-keyframe provenance

Every edge in `src/content/topics/china-1911-1949/data/control.json`, the plate land (`public/geo/china-1911-1949-region.json`) and the rivers (`public/geo/china-1911-1949-rivers.json`) comes from a dataset or a registered published map below; nothing is drawn by hand, no `bbox` is used as a territory. Reference ids `[G#]` are those of the topic's `data/SOURCES.md`; `P#` / `C#` are the ids of the source survey `docs/84-china-1916-1949-map-sources.md`. Skill: atlas-history-topic, `references/geo-runbook.md`.

Status (2026-12-07): **18 frames: K00, K0, K1–K15, K18.** The two conditional frames of spec §4.2 are **dropped**: K16 (1948-11-17; the only scan of its source, CIA ORE 77-48, does not show the controlled area) and K17 (1949-04-20; the source map was found and is public domain, but the 1-bit scan has lost the tint of the 20 April area, see §2 "Dropped"). Chapter 12 uses K15 → K18 plus arrows. K00 is named so that the spec's ledger keeps its numbers.

## Rebuild

```bash
pnpm tsx scripts/geo/lib/region-land.ts --topic china-1911-1949        # [G3] plate land
pnpm tsx scripts/geo/china-1911-1949/build-rivers.ts                    # [G3] rivers
pnpm tsx scripts/geo/lib/ohm-export.ts --topic china-1911-1949          # [G2] OHM sets k0, k18
python3 -E scripts/geo/china-1911-1949/trace-provinces.py               # [G5] raw/P-10743-provinces.png (palette printed; it is in sources.json raster.provinces)
python3 -E scripts/geo/china-1911-1949/flatten-p9.py                  # [G8] raw/P9-<date>.png -> raw/P9-<date>-flat.png (four panels; see §1 G8)
python3 -I scripts/geo/china-1911-1949/henriot-provinces.py             # [G7] .gpkg -> work/henriot-<period>-3857.geojson, then:
#   scripts/geo/.tools/node_modules/.bin/mapshaper -i work/henriot-<period>-3857.geojson -proj from=EPSG:3857 wgs84 -o raw/henriot-<period>.geojson
#   (1912_1921: -i raw/henriot/x/1912-1921_orig/1912_1921.shp encoding=utf8 -proj wgs84; its .gpkg is empty)
pnpm tsx scripts/geo/lib/georef-raster.ts --topic china-1911-1949       # [G4] p12, [G5] provinces, [G8] p9-*, [G9] p4-1940, [G10] p5-1945 -> work/raster-*.geojson
pnpm tsx scripts/geo/lib/compose.ts --topic china-1911-1949             # work/K00 … K18.geojson
pnpm tsx scripts/geo/lib/check.ts --topic china-1911-1949 --work K12    # look before simplifying
pnpm tsx scripts/geo/lib/simplify.ts --topic china-1911-1949            # control.json (all frames: automatic interval inside the budget)
pnpm tsx scripts/geo/china-1911-1949/finalize-control.ts                # certainty: approximate on the steps flagged in sources.json
pnpm tsx scripts/geo/lib/colour-holders.ts --topic china-1911-1949 --write   # entities.json colours (no two neighbours alike)
pnpm tsx scripts/geo/lib/check.ts --topic china-1911-1949               # docs/screenshots/china-1911-1949/geo-K*.png
```

Downloads (all in the gitignored `raw/`; nothing in it is executed):

| file | from | bytes | SHA-256 |
|---|---|---|---|
| `P12.jpg` | upload.wikimedia.org, original of `File:Communist China 14 December 1949 - DPLA - 96c46fc755f7c2c9d8637659fe17a37f.jpg` (3720×3334) | 1,340,868 | `64712f8084520c798b8c9b6f91eca94d4df0675b956c76be1cc997966c3447c4` |
| `P-10743.jpg` | original of `File:China Administrative Divisions - DPLA - 423936b7600ef26654ccf4aa810a08ab.jpg` (8772×7715) | 4,943,362 | `a773f9ff9d8588bec1cc69853cdc26de9e37da51ac7a6b4ecc36445dab9594d9` |
| `P-oss3448.jpg` | original of `File:Map of Greater China - NARA - 140696114.jpg` (14488×11136) | 9,208,458 | `3c5bf054dc7c6ea830dee3a0f6d06aad1ab0f45b4ddedc07abc82919d9b7f253` |
| `ne/ne_10m_rivers_lake_centerlines.geojson` | github.com/nvkelso/natural-earth-vector, `geojson/` (identical to warring-states `raw/ne-rivers.geojson`) | 7,307,743 | `bb854a900ecbd3b408df46d5e16e3e0f974ba55993f9d8b5c26e855273c0905a` |
| `cshapes-2.0.geojson` | copied from `scripts/geo/ww2/raw/` (same ETH ICR release) | — | `384b1ea90b9419f30a858d7ec237c85a22c60d1b35b5f85f215a1204f9989d42` |
| `P9.jpg` | original of `File:China Communist Controlled Areas, 1945-1947 - DPLA - fcf9e57e32bee59c1519defdd8d46e43.jpg` (8268×6888; Commons SHA-1 `bbfd895a…` matched) | 7,274,738 | `1f29b5fc568930492a4f9d0559eb2b2d1da69c9355860fe8d9819ce1aed6ef3a` |
| `Japanese_Occupation_-_Map.jpg` | original of `File:Japanese_Occupation_-_Map.jpg` (1119×857; SHA-1 `57277455…` matched) | 493,474 | `051be97270fb658b4cd411fb7af043c80db02ff8f606dd82799d021457aec777` |
| `Situation_at_the_End_of_World_War_Two.PNG` | copied from `scripts/geo/ww2/raw/` (Commons original) | 333,409 | `6858af35aeb25c6ceeff2d92d5e7cad5850693799cd32e0a1f33cc6bc85ed083` |
| `henriot/vc-01 … vc-06.zip` | Internet Archive copies (`web.archive.org/web/2025id_/…`) of `https://www.virtualshanghai.net/Asset/Source/vcMap_ID-2210_No-0N.zip` (No-01 1912_1921 gpkg, 02 1922_1928, 03 1928_1945, 04 1945_1946, 05 1947_1949, 06 1912-1921_orig shapefile; No-07 … 10 not archived) | 8,157 – 267,305 | not recorded per file; extracted to `raw/henriot/x/` |
| `p13/ORE-77-48.pdf` | `https://www.generalstaff.org/WW3/Docs/CIA/ORE-77-48_10-DEC-1948_Bin-3.pdf` | 4,654,942 | `962ddafda4369e70cb3043e9d3763a16d806e9559a7fae37d71c1450f18defd0` |
| `p14/rdp86.pdf` | Internet Archive copy (2025-03-06) of `https://www.cia.gov/readingroom/docs/CIA-RDP86B00269R000300040003-1.pdf` (CIA ORE 45-49) | 2,846,156 | `ab2f055852a46dfa0bebbf9b9430a03011de03b2c6eacae787ccf0546ad09b44` |

The SHA-1 of each Commons file matched the `sha1` the Commons API reports. Not downloads: `raw/P-10743-provinces.png` (`trace-provinces.py` from `P-10743.jpg`); `raw/P9-<date>.png` (the four panels cut out of `P9.jpg` at origins x, y = 460, 354 (15 Aug 1945), 3102, 353 (15 Jan 1946), 5751, 352 (1 Aug 1946), 5737, 3366 (1 Jul 1947), size 2357 × 2835 px; the origins come from template matching on the dark-green foreign land, and four 250-px corner patches of each panel match the first panel within 2 px) and `raw/P9-<date>-flat.png` (`flatten-p9.py`); `raw/henriot-<period>.geojson` (`henriot-provinces.py` + mapshaper).

## 1. Survey

| [G#] | source | licence (as read on its page) | used for | limits |
|---|---|---|---|---|
| G1 | **CShapes 2.0** (GW version), Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch, ETH Zürich ICR 2022, https://icr.ethz.ch/data/cshapes/ | "licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License" (survey §1.1) | outer border of China on each frame date (GW 710; 711 Tibet and 713 Taiwan separate in 1949), Mongolia 712, Japan 740, Korea 730, Taiwan 713 (1912) | no Manchukuo, no leases, nothing below state level; Kinmen and Matsu are inside GW 710 in Dec 1949 |
| G2 | **OpenHistoricalMap** relations via Overpass (`overpass-api.openhistoricalmap.org`), exported 2026-12-06 | CC0 ("dedicated to the public domain under a Creative Commons CC0 dedication"); none of the 12 relations used carries a `license=*` tag | K0: Outer Mongolia r2957591 (1911-12-01 → 1924-11-26), Uryankhay r2851292, Kwantung r2889837, Kiautschou r2889899, Weihaiwei r2848211, Kwangchowan r2889933, Hong Kong r2694575, Macau r2694462. K18: Republic of China r2694468 (only its Kinmen and Matsu parts), Hong Kong r2694460, Macau r2694462 (r2694466 PRC exported, not used) | no `source` tag on any of them: contributors' data, basis not stated; used only for small stable units and the outline of Outer Mongolia |
| G3 | **Natural Earth 1:10m** land (`world-atlas` `land-10m.json` in node_modules) and `rivers_lake_centerlines` | public domain | plate land and coast; rivers | today's coast and river courses (one dated change, §4) |
| G4 | **P12** "Communist China 14 December 1949", Map Division CIA, map 11460, 12-49; NARA scan via DPLA on Commons | Commons: "Public domain" (US Government work) | K18 Communist-controlled area (pink class) | 1:16 M-class national map; graticule 5°; Hainan's dotted "pro-Communist guerrilla activity" is not control |
| G5 | **10743** "China Administrative Divisions", Department of State, Map Division, August 1947; NARA (DECLASSIFIED NND 76630) via DPLA on Commons | Commons: "Public domain" | province units (red dash-dot provincial boundaries) for K0 | 1947 units: 35 provinces (nine in the north-east), Ningxia, Qinghai, Xikang, Rehe, Chahar, Suiyuan as provinces; no graticule inside the frame |
| G6 | **OSS R&A 3448** "Greater China", 3 August 1944; NARA 140696114 | Commons: "Public domain" | side-by-side check of the province layout in `geo-K0.png` (1928-scheme provinces) | no graticule; not traced |
| G7 | **Henriot / ENP-China "Provinces in Republican China"** (Christian Henriot, cartography Pierre-Henri Dubois), Virtual Shanghai map collection 2210, five period layers 1912–1921, 1922–1928, 1928–1945, 1945–1946, 1947–1949 | archived collection page (web.archive.org, capture 2025-01-01): "License: Creative Commons License CC0 1.0 Universal", copyright "ENP-China – ERC grant 788476" | **check only**: drawn beside K1–K9 in `geo-K#.png` (period layer as an independent dataset) | the page does not say what the boundaries were traced from; the outer edge follows today's borders (73.75–134.79° E); see below |
| G8 | **10745** "China: Communist Controlled Areas, 1945-1947", Department of State, Map Division, August 1947 (NARA 159081626, via DPLA) | Commons: "Public domain" | K12–K15: the Communist-controlled area (red) of the panels dated 15 Aug 1945, 15 Jan 1946, 1 Aug 1946, 1 Jul 1947, and "occupied by U.S.S.R." (pink) of 15 Jan 1946 | north and east China and Manchuria only (to about 29° N); the Hainan inset is not used; graticule printed only over the sea |
| G9 | **USMA "Japanese Occupation, 1940"** (China 1900–1949, map 4), US Military Academy, Department of History (= ww2 G23, same file and control points) | Commons: "Public domain" (US Government work; West Point's page asks for reprint permission, survey §2) | K10, K11: Japanese-occupied China | atlas sketch scale; one front for 1939–1944 |
| G10 | **USMA "Situation at the End of World War II"** (China 1900–1949, map 5) (= ww2 G19) | Commons: "Public domain" (US Government work) | K12: Japanese-occupied China, Aug 1945 | atlas sketch scale; its hatched Communist base areas are not used (G8 is far more detailed) |

**Henriot / Virtual Shanghai, second attempt (2026-12-07):** `www.virtualshanghai.net` still refused every connection, but the Internet Archive now answered. Its capture of the collection page (`https://web.archive.org/web/20250101165618/https://www.virtualshanghai.net/Maps/Collection?ID=2210`) shows the licence ("Creative Commons License CC0 1.0 Universal"), the copyright holder (ENP-China, ERC grant 788476), the field list and ten zip files; six were archived and downloaded (table above). The page describes the layers ("changes of provincial boundaries and names in Republican China (1912-1949) … five different configurations") but **not what they were traced from**, and the outer edge of every layer is today's border of China. Spec §4.2 / survey §1.4 ask for a re-evaluation if the basis is Tan Qixiang's atlas or CHGIS, which cannot be ruled out from what is published. Decision: **the frames keep the province units traced from the public-domain State Department map [G5]** (as K0, so every keyframe shares one set of edges), and the Henriot layer of each period is drawn beside each of K1–K9 in its check image as an independent comparison. On the plates the two agree on every province shape at plate scale; differences are where 1947 units differ from the period's (e.g. Rehe, Chahar, Suiyuan special districts; Xikang), which do not change any K1–K9 allegiance edge except the inner edges of those districts. If Henriot's basis is later confirmed acceptable, `sources.json` can switch the `provinces` selector to its period layers.

*First attempt (2026-12-06):* **not usable that day.** On 2026-12-06 `www.virtualshanghai.net` refused or timed out every connection (curl: connection timed out on :443; WebFetch: `ECONNREFUSED 134.158.33.174:443`), and the Internet Archive was "Temporarily Offline", so neither the licence text nor the files nor the description of what the boundaries were traced from could be read. A web search only repeats what the survey had: a summary that says "CC0 1.0 Universal", copyright ENP-China (ERC grant 788476), package `Provinces_ROC.zip` (about 5.14 MB, `.gpkg`). Following the spec fallback (§4.2 "不可用就退回 OSS 1944 / 国务院 1947 公有领域图自描省界"), the province units come from the 1947 State Department map 10743 [G5], with OSS 3448 [G6] as an independent check. Henriot's 1912–1921 layer should replace them when the site answers and its licence and basis are confirmed (it would give the 1912 units directly).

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

### K1–K9: province-level allegiance (1916–1936)

**Recipe (all nine):** base CShapes on the frame date (713 Taiwan, 730 Korea, 740 Japan, 7351 Karafuto → `japan`; 711 → `tibet` from 1913; 712 → `mongolia` from K3, 1924); each province group = `raster provinces` class [G5] ∩ CShapes GW 710 (the same units and registration as K0: lcc + poly2, RMS 9.8 km, max 24.6 km), coloured by its holder on the frame date; OHM sets `k1`…`k9` for Kwantung (`japan`), Qingdao under Japan (r2971055, K1–K2), Weihaiwei (to K6), Guangzhouwan (`foreign-leases`), Hong Kong, Macau; K1–K2 Outer Mongolia = OHM r2957591 ∩ GW 710. K6 borrows the relation set of K5 (`ohm: k5`; the Overpass export for 1928-12-29 failed twice; the five relations are the same and valid on both dates); K10 borrows `k9` the same way.

**Rule:** a province takes the faction of the military governor or army that held its capital on the frame date. Factions are merged into the 23 + 3 entities (below); where a province was split or changing hands, it is one feature with `certainty: approximate` and the split is said in its label; no boundary inside a province is drawn. Unit simplification as K0 (1947 units: Rehe, Chahar, Suiyuan, Ningxia, Qinghai, Xikang as their own units throughout; the north-eastern units grouped as Manchuria).

**Entities added** (`entities.json`): `national-protection` (Anti-Yuan provinces, K1 only; window 1915-12-25 → 1916-07-14), `hunan-army` (Hunan provincial army, K2–K4; 1920-06 → 1926-07-11), `xinjiang-gov` (Xinjiang provincial rulers Yang Zengxin, Jin Shuren, Sheng Shicai; K1–K11; 1912-05 → 1944-09). Entities that end before a frame cannot hold it (the engine greys a holder outside its `joined`/`left` window): Zhang Xueliang's Northeastern Army is `fengtian-clique` up to K6 (1928-12-29, the entity's `left`) and `kmt-gov` with a label from K7; `anhui-clique` ends 1924-10-13, so Shandong in K3 (Zheng Shiqi) is `beiyang-gov` with a label; `sichuan-armies` ends 1935-02, so Sichuan in K9 is `kmt-gov` (approximate).

**Sources (second pass, 2026-12-07): every province × frame cell checked against a text actually read.** The first pass (S900–S906, mostly Wikipedia) is kept only as an index. The texts are the China Year Book (CYB) and *Who's Who in China* (WW) full-text OCR of the Internet Archive items, downloaded to the gitignored `raw/cyb/` (`curl https://archive.org/download/<item>/<file>_djvu.txt`; items in each source's URL), plus FRUS 1930 on history.state.gov and two scholarly books with free full text. Page numbers are the printed pages read off the OCR running heads (may be one page off). Year-book officials tables are compiled lists dated a few months from a frame; where the frame date falls between two lists, a dated event in a chronology or a biography's tenure dates decides. Each step in `sources.json` carries its S-numbers in `src`, and they pass through to the `src` of each feature in `control.json`. The CYB 1932 (`chinayearbook1930000hgww_y9v2`) is lending-restricted and could not be read; CYB 1931, 1933, 1934 are not on the Internet Archive.

| source | what it gives |
|---|---|
| S907 Ch'i 1969 (DTIC) | p. 16 declarations of 1916; pp. 33–34 provinces of each clique, first half of 1920 and after the war |
| S908 McCord 1993 | pp. 210–223 the 1916 provinces; p. 300 Changsha June 1920 |
| S909 CYB 1916 | preface: seven provinces independent (incl. "Kiangsi"); chronology Dec 1915 |
| S910 CYB 1919 | pp. 307–308 provincial officials; Who's Who pp. 526–564 |
| S902 CYB 1921-22 | Who's Who pp. 878–960; historical sketch pp. 849–851; Tibet pp. 611–613; Mongolia pp. 622–627 |
| S911 WW 1918-19 | p. 61 Lu Rongting (check only) |
| S912 WW 3rd ed. (c. 1925–26) | tenure dates of governors 1912–1926 |
| S913 CYB 1924-5 | pp. 929–937 army distribution, mid-1924 |
| S914 CYB 1925-6 | pp. 1127–1137 operations of 1924; p. 1013 officials, mid-1925 |
| S915 CYB 1926-7 | pp. 1040–1042 Hunan 1926; pp. 1067–1085 army survey, May–June 1926; pp. 1247–1248 officials |
| S916 CYB 1928 | pp. 1238–1240 officials, late 1927; pp. 1263–1273 operations Aug 1926 – Nov 1927; pp. 1287–1288 strength 1 Oct 1927 |
| S917 CYB 1929-30 | pp. 696–697 chairmen, mid-1929; pp. 725–734 operations 1927–29; Who's Who pp. 919–997; pp. 1173, 1180, 1193, 1196 |
| S918 FRUS 1930 vol. II | docs. 20, 25–28, pp. 32–78: Legation monthly reports Sept–Dec 1930 |
| S919 WW suppl. to 4th ed. (1933) | Chen Jitang, Xu Yongchang, Tang Yulin |
| S920 WW 5th ed. (1936) | tenure dates of chairmen 1928–1936 |
| S921 CYB 1936 | pp. 158–161 provincial governments 30 Jun 1936; pp. 424–427 army May–June 1936 |
| S922–S924 Wikipedia | index only (chairmen lists; Ma Qi; Peng Hanzhang) |

Abbreviations below: units are the 1947 [G5] units; "NE" = the nine north-eastern units (Manchuria); "app." = `certainty: approximate`; **changed** = holder or certainty changed in this pass.

**K1 · 1916-06-06**

| unit | holder | source |
|---|---|---|
| Yunnan | national-protection | S908 p. 210 (declaration 25 Dec 1915); S912 pp. 704–705 |
| Guizhou | national-protection | S907 p. 16; S908 p. 219 |
| Guangxi | national-protection | S908 p. 221 (15 Mar 1916); S911 p. 61 gives Feb 1916 |
| Guangdong | national-protection | S907 p. 16 (April); S909 preface |
| Zhejiang | national-protection | S907 p. 16; S902 p. 896 |
| Shaanxi | national-protection | S912 pp. 133–134 (Chen Shufan declared independence, drove out Lu Jianzhang) |
| Sichuan, Hunan | national-protection | S907 p. 16 ("followed suit in May"); Hunan S908 p. 223 (29 May) |
| Zhili, Henan, Anhui | beiyang-gov | S907 p. 16 (Yuan could still count on them) |
| Hubei | beiyang-gov | S908 p. 212 (Wang Zhanyuan did not declare) |
| Jiangsu | beiyang-gov | S907 p. 16 (Feng Guozhang ambiguous) |
| **Jiangxi** | beiyang-gov, **app. (changed)** | S910 p. 528 (Li Chun, Beijing appointee) and S907 p. 16 (not among the declaring provinces) against S909 preface (lists "Kiangsi") |
| Shandong | beiyang-gov | S912 pp. 41–42 (Zhang Huaizhi, May 1916) |
| Fujian | beiyang-gov | S902 p. 913 (Li Houji) |
| Gansu | beiyang-gov | S912 pp. 47–48 (Zhang Guangjian) |
| Chahar | beiyang-gov | S912 p. 42 (Zhang Huaizhi tutung to May 1916) |
| Rehe, Suiyuan | beiyang-gov | S907 p. 16 (no declaration); no governor named in what was read |
| Ningxia | beiyang-gov | S902 p. 923 (Ma Fuxiang, Beijing's commissioner) |
| Qinghai | beiyang-gov | S923 (index only) |
| NE | beiyang-gov | S912 pp. 65–66 (Zhang Zuolin, Apr 1916), pp. 604–605 (Meng Enyuan, Jilin); Heilongjiang: no declaration (S907 p. 16) |
| Shanxi | shanxi-clique | S902 p. 958 (Yan Xishan supported the central government) |
| Xinjiang | xinjiang-gov | S912 pp. 912–913 |
| Xikang | beiyang-gov, app. | S902 p. 612 (Chinese garrisons in the Marches until 1917–18) |
| Outer Mongolia | mongolia | S902 p. 623 (1915 Kyakhta agreement) |

**K2 · 1920-07-19**

| unit | holder | source |
|---|---|---|
| Zhili, Henan, Hubei, Jiangsu, Jiangxi | zhili-clique | S907 pp. 33–34; S902 pp. 851, 886, 890, 514 |
| Shandong, Anhui | zhili-clique, app. | S907 pp. 33–34 (Anhui side before, lost after); S902 p. 937 (Tian Zhongyu); S902 p. 925 (Ni Sichong in Anhui to Oct 1920) |
| Zhejiang, Fujian | anhui-clique | S907 p. 34 (Anhui kept only these two); S912 pp. 581–582; S902 p. 913 |
| **Shaanxi** | anhui-clique, **app. (changed: own step)** | S912 pp. 133–134 (Chen Shufan in office to May 1921) against S907 p. 34 |
| NE | fengtian-clique | S907 p. 33; S912 pp. 65–66, 630–631; S902 p. 931 |
| Rehe, Chahar, Suiyuan | beiyang-gov, app. | S907 p. 33 (Anhui side before the war); S912 pp. 21–22 (Fengtian's Zhang Jinghui to Chahar only Sept 1920) |
| Gansu | beiyang-gov | S912 pp. 47–48 (Zhang Guangjian to Dec 1920) |
| Ningxia | northwest-ma | S902 p. 923 (Ma Fuxiang) |
| Qinghai | northwest-ma | S923 (index only) |
| Shanxi | shanxi-clique | S907 p. 33; S902 p. 958 |
| Hunan | hunan-army | S908 p. 300 (Zhang Jingyao fled 11 Jun); S912 pp. 702–703 |
| Guangdong, Guangxi | guangxi-clique | S902 pp. 850, 924 (Mo Rongxin, Lu Rongting's nominee, until Chen Jiongming's return in 1920) |
| Yunnan | yunnan-clique | S902 p. 934; S912 pp. 704–705 |
| Guizhou | yunnan-clique, app. | S912 p. 555; S910 p. 308 (Liu Xianshi); S907 p. 33 |
| **Sichuan** | **yunnan-clique, app. (changed from sichuan-armies)** | S912 pp. 704–705: Tang Jiyao "in July 1920 … drove out General Hsiung Ke-wu from Chengtu", was driven out in Sept 1920 |
| Xikang | sichuan-armies, app. | S902 p. 612 (1918 truce, Chinese at Kantze) |
| Xinjiang | xinjiang-gov | S912 pp. 912–913 |
| Outer Mongolia | beiyang-gov, app. | S902 p. 627 (autonomy cancelled 22 Nov 1919) |

**K3 · 1924-11-03**

| unit | holder | source |
|---|---|---|
| Zhili | guominjun, app. | S914 pp. 1131–1132 (Feng's troops in Beijing 22 Oct; Fengtian army at Qinhuangdao 30 Oct) |
| Chahar, Suiyuan | guominjun, app. | S914 p. 1013 (Feng's men tutung, mid-1925); nothing dated 3 Nov |
| NE, Rehe | fengtian-clique | S914 pp. 1128–1131 (Fengtian corps through Rehe by 28 Oct); p. 1013 |
| Hubei, Jiangsu, Jiangxi, Anhui, Zhejiang, Fujian, Shaanxi | zhili-clique | S914 pp. 1129, 1132, 1137; S912 pp. 158, 660–661, 524 |
| **Gansu** | zhili-clique, **app. (changed)** | S914 p. 1013, S913 p. 937: Lu Hongtao Beijing's governor; his faction is not stated |
| Henan | zhili-clique, app. | S914 p. 1132 |
| Shandong | beiyang-gov, app. | S914 p. 1131 (Shandong declared neutral 1 Nov) |
| Shanxi | shanxi-clique | S914 p. 1013 |
| Hunan | hunan-army | S914 p. 1128; S912 p. 88 (Zhao Hengti) |
| Guangdong | kmt-gov, app. | S914 pp. 1135–1136 (Sun at Canton; Chen Jiongming in the east) |
| Guangxi | guangxi-clique, app. | S914 p. 1137 (Li Zongren, Huang Shaohong at Nanning; Shen Hongying at Guilin) |
| Yunnan | yunnan-clique | S914 pp. 1128, 1013 |
| Guizhou | zhili-clique, app. | S913 p. 929 (Yuan Zuming's division, Wu Peifu's party; OCR partly illegible); S912 p. 964 |
| **Sichuan** | **zhili-clique, app. (changed from sichuan-armies)** | S914 p. 1128 (Wu Peifu "succeeded in conquering Szechwan" 1922–24); S912 p. 964 |
| Xikang | sichuan-armies, app. | **unsourced** (no text read names the frontier commander in 1924) |
| Ningxia, Qinghai | northwest-ma | S913 p. 937 (Ma brigades in Gansu; affiliation column not legible) |
| Xinjiang | xinjiang-gov | S912 p. 913 |

**K4 · 1926-07-01** (S915 = CYB 1926-7, army survey written about May–June 1926)

| unit | holder | source |
|---|---|---|
| Guangdong, Guangxi | kmt-gov | S915 p. 1068 (Canton "controls Kwangtung and Kwangsi"), p. 1040 |
| **Guizhou** | **yunnan-clique, app. (changed from kmt-gov)** | S915 p. 1248 (Wang Tianpei tupan, Peng Hanzhang governor), pp. 1068, 1085 (Tang Jiyao claims authority over Guizhou); S924 (index) Zhou Xicheng from June 1926; no text read puts Guizhou in the NRA on 1 Jul |
| **Hunan** | **zhili-clique, app. (changed from hunan-army)** | S915 pp. 1040–1042 (Ye Kaixin held Changsha 4 May – 11 Jul 1926; Tang Shengzhi in the south), p. 1070 (Hunanese under Wu's command) |
| Hubei, Henan | zhili-clique | S915 pp. 1070–1071, 1247 |
| Jiangsu, Zhejiang, Anhui, Jiangxi, Fujian | zhili-clique | S915 pp. 1068, 1078, 1247 (Sun Chuanfang) |
| Zhili, NE, Rehe | fengtian-clique | S915 pp. 1067, 1069, 1247–1248 |
| Shandong | fengtian-clique | S915 pp. 1069, 1248 (Zhang Zongchang) |
| Chahar, Suiyuan | guominjun | S915 p. 1073 |
| **Gansu** | guominjun, **app. (changed)** | S915 p. 1073 (Gansu troops "on the point of revolt against Kuominchun control") |
| Shaanxi | zhili-clique, app. | S915 pp. 1070, 1076, 1248 (Liu Zhenhua besieging Xi'an) |
| Ningxia, Qinghai | northwest-ma, app. | S915 p. 1075 |
| Shanxi | shanxi-clique | S915 p. 1067 |
| Yunnan | yunnan-clique | S915 p. 1068 |
| **Sichuan** | sichuan-armies, **app. (changed)** | S915 p. 1068 ("total confusion"), p. 1070 (Yang Sen with Wu's force) |
| Xikang | sichuan-armies, app. | **unsourced** (as K3) |
| Xinjiang | xinjiang-gov | S915 p. 1073 |

**K5 · 1927-04-12** — no holder changed.

| unit | holder | source |
|---|---|---|
| Guangdong, Guangxi, Hunan, Hubei, Jiangxi, Fujian, Zhejiang | kmt-gov | S916 pp. 1264–1267, 1272, 1287–1288; S915 p. 1067 |
| Jiangsu, Anhui | kmt-gov, app. | S916 pp. 1265–1266 (Shanghai 22 Mar, Nanjing 24 Mar; Zhang Zongchang at Bengbu and Xuzhou) |
| Guizhou | kmt-gov, app. | S917 p. 726 (Zhou Xicheng's 9th Army in the NRA); S916 p. 1288 ("not participating") |
| Zhili, Chahar, Rehe, NE | fengtian-clique | S916 pp. 1239, 1263, 1268–1269, 1287; S917 p. 979 (Tang Yulin) |
| Shandong | fengtian-clique | S916 pp. 1239, 1266 |
| Henan | fengtian-clique, app. | S916 pp. 1266–1267 |
| Shaanxi, Gansu | guominjun | S916 p. 1264 (Xi'an relieved 28 Nov 1926) |
| Ningxia, Qinghai | northwest-ma, app. | S915 p. 1075; S916 p. 1264 (mid/late-1926 statements) |
| Shanxi, Suiyuan | shanxi-clique | S916 pp. 1239, 1263–1264 (Shang Zhen tutung of Suiyuan) |
| Yunnan | yunnan-clique | S915 p. 1067; S916 p. 1273 (Tang Jiyao deposed by his generals in 1927; label changed: the earlier "Feb 1927" is not in the sources) |
| Sichuan | sichuan-armies | S916 pp. 1239, 1288 |
| Xikang | sichuan-armies, app. | S917 p. 956 (Li Jiayu, Sichuan frontier commander) |
| Xinjiang | xinjiang-gov | S916 p. 1239 |

**K6 · 1928-12-29** (S917 = CYB 1929-30)

| unit | holder | source |
|---|---|---|
| Jiangsu, Zhejiang, Jiangxi, Fujian, Anhui | kmt-gov | S917 pp. 970, 921, 937, 996, 1173 |
| **Guangdong** | kmt-gov, **app. (changed)** | S917 p. 927 (Chen Mingshu chairman Nov 1928, pro-Nanjing) against pp. 956, 1173, 733 (Li Jishen's Canton council, counted with the Guangxi group) |
| Guizhou | kmt-gov, app. | S917 p. 734 (Zhou Xicheng an ally of the Guangxi faction; label changed) |
| Guangxi, Hubei | guangxi-clique | S917 pp. 959, 919, 731–734 |
| **Hunan** | guangxi-clique, **app. (changed)** | S917 p. 1196 (chairman Lu Diping a Chiang supporter, dismissed by the Wuhan council Feb 1929) |
| Shaanxi, Henan | guominjun | S917 pp. 976, 962 |
| **Gansu, Ningxia, Qinghai** | guominjun, **app. (changed)** | S917 pp. 968, 697, 728 (Feng's appointees) and p. 1193 (Muslim revolt from Apr 1928, reached Ningxia) |
| Shandong | guominjun, app. | S917 pp. 731, 733, 1180 |
| Hebei, Shanxi, Chahar, Suiyuan | shanxi-clique | S917 pp. 1180, 933, 984, 729, 995, 924, 697 |
| NE, Rehe | fengtian-clique | S917 pp. 730, 1193, 922, 979 |
| Yunnan | yunnan-clique | S917 pp. 966, 725 |
| Sichuan | sichuan-armies | S917 pp. 965, 730 |
| Xikang | sichuan-armies, app. | S917 pp. 956, 697 |
| Xinjiang | xinjiang-gov | S917 p. 697 (Jin Shuren; label no longer gives "from July 1928", which was not in the source) |

**K7 · 1930-11-04** (S918 = FRUS 1930 vol. II; S920 = WW 1936)

| unit | holder | source |
|---|---|---|
| Hebei, Rehe, NE | kmt-gov (Zhang Xueliang) | S918 pp. 32–33, 42, 54; S920 p. 224 |
| **Chahar** | **shanxi-clique, app. (changed from kmt-gov)** | S918 p. 61 (Yan's circular of 4 Nov hands over "Shansi, Chahar, Suiyuan …"), p. 74 (Yang Aiyuan "former Chairman of Chahar" by Dec); S920 p. 267 |
| **Shandong** | kmt-gov, **app. (changed)** | S918 p. 45 (Han Fuju appointed; Liu Zhennian holds the north-east) |
| Henan | kmt-gov | S918 pp. 43–44; S920 pp. 10–11 |
| Shaanxi | kmt-gov, app. | S918 p. 56 (Xi'an taken 27 Oct); S920 p. 270 |
| Shanxi, Suiyuan | shanxi-clique | S918 pp. 61, 75 |
| Gansu, Ningxia, Qinghai | northwest-ma, app. | S918 p. 61 (Yan still claimed Gansu, Qinghai on 4 Nov); S920 pp. 184–185 |
| **Guangxi** | guangxi-clique, **app. (changed)** | S918 p. 46 (Nanning besieged; Cantonese at Wuzhou); S920 p. 112 |
| **Guizhou** | **yunnan-clique, app. (changed from kmt-gov)** | S918 p. 46: "Yunnan controls the province of Kweichow" |
| Yunnan | yunnan-clique | S920 p. 182; S918 p. 46 |
| Guangdong, Hunan, Hubei, Jiangxi, Anhui, Fujian, Jiangsu, Zhejiang | kmt-gov | S918 pp. 58, 62; S920 pp. 31, 80, 193; S917 pp. 696–697 |
| Sichuan, Xikang | sichuan-armies (Xikang app.) | S920 pp. 166, 173 |
| Xinjiang | xinjiang-gov | S920 p. 52 |

**K8 · 1932-03-01** (no source dated early 1932 could be read; CYB 1932 is restricted, so these rest on WW tenure dates)

| unit | holder | source |
|---|---|---|
| **NE** | manchukuo, **app. (changed)** | S920 pp. 183, 149, 229 (Ma Zhanshan, Li Du, Ding Chao still fighting) |
| Rehe, Hebei, Chahar | kmt-gov | S920 pp. 224, 252, 214; S919 |
| Shandong, Shaanxi | kmt-gov | S920 pp. 78, 270 |
| Henan | kmt-gov | S922 (index only: Liu Zhi, Oct 1930 – Dec 1935) |
| Jiangsu, Hunan | kmt-gov | S920 pp. 124, 80 |
| Zhejiang, Anhui, Jiangxi, Hubei, Fujian | kmt-gov | continuity: Nanjing-held in K7 (S918) and K9 (S921); no 1932-dated text read |
| Guangdong | kmt-gov, app. | S920 p. 31 (Chen Mingshu ousted by Chen Jitang 1931); S919 (Chen Jitang dominant in the south-west since 1931) |
| Guizhou | kmt-gov, app. | S922 (index only: Mao Guangxiang, then Wang Jialie from Mar 1932) |
| Shanxi, Suiyuan | shanxi-clique | S919; S920 pp. 101, 76 |
| **Gansu** | **kmt-gov, app. (changed from northwest-ma)** | S920 p. 201 (Shao Lizi "Chairman of Kansu Province, 1932"), p. 185 (Ma Hongbin at Lanzhou before); S922 (index) |
| Ningxia, Qinghai | northwest-ma, app. | S920 pp. 184, 185 (Ma Hongkui, Ma Lin); S922 |
| Guangxi | guangxi-clique | S920 p. 112 |
| Yunnan | yunnan-clique | S920 p. 182 |
| Sichuan, Xikang | sichuan-armies (Xikang app.) | S920 pp. 166, 173 |
| Xinjiang | xinjiang-gov | S920 p. 52 |

**K9 · 1936-12-12** (S921 = CYB 1936, governments of 30 Jun 1936 and the July Guangdong appointments)

| unit | holder | source |
|---|---|---|
| NE, Rehe | manchukuo | S921 pp. 158–160 ("Included in Manchoukuo"); S920 p. 224 (Chengde lost 3 Mar 1933) |
| Jiangsu, Zhejiang, Anhui, Jiangxi, Hubei, Hunan, Henan, Fujian | kmt-gov | S921 pp. 158–160 |
| Guangdong | kmt-gov | S921 p. 160 (appointments of 28 Jul 1936), pp. 426–427 |
| Guizhou | kmt-gov | S921 p. 160 (Wu Zhongxin), pp. 425–426 |
| Shandong | kmt-gov | S921 p. 160 |
| Hebei, Chahar | kmt-gov, app. | S921 pp. 158–159; S920 p. 214 |
| Shaanxi, Gansu | kmt-gov, app. | S921 pp. 159–160, 425; S920 p. 200 |
| Sichuan, Xikang | kmt-gov, app. | S921 p. 161 |
| Shanxi, Suiyuan | shanxi-clique | S921 pp. 160–161, 426–427 |
| Ningxia, Qinghai | northwest-ma | S921 pp. 158, 160, 426 (label changed: Qinghai's chairman was Ma Lin, Ma Bufang commanded the army) |
| Guangxi | guangxi-clique | S921 pp. 160, 427 |
| Yunnan | yunnan-clique | S921 p. 161 |
| Xinjiang | xinjiang-gov | S921 pp. 161, 426–427 (Sheng Shicai, border defence commissioner) |

The Xi'an and Lanzhou points of the K9 label still rest on [S906] (index).

**First pass, superseded** (`data/sources.json` S900–S906; all read 2026-12-07; Wikipedia used as an index only, the works it cites not opened unless said):

| K | date | holders (province units) | sources |
|---|---|---|---|
| K1 | 1916-06-06 | `national-protection`: Yunnan, Guizhou, Guangxi, Guangdong, Zhejiang, Shaanxi, Sichuan, Hunan (dates of declaration in labels) · `beiyang-gov`: the other provinces of China proper, Manchuria, Rehe/Chahar/Suiyuan, Gansu, Ningxia, Qinghai; Chuanbian (approximate) · `shanxi-clique`: Shanxi · `xinjiang-gov` · `mongolia`: Outer Mongolia (OHM) | S900 (eight declarations with dates); Yan Xishan, Yang Zengxin, Zhang Zuolin: general knowledge (Unverified) |
| K2 | 1920-07-19 | `zhili-clique`: Zhili, Henan, Hubei, Jiangsu, Jiangxi; Shandong, Anhui (approximate) · `anhui-clique`: Zhejiang, Fujian, Shaanxi · `fengtian-clique`: Manchuria · `beiyang-gov`: Rehe/Chahar/Suiyuan (approximate), Gansu, Outer Mongolia (approximate) · `northwest-ma`: Ningxia, Qinghai · `shanxi-clique` · `hunan-army`: Hunan · `guangxi-clique`: Guangdong, Guangxi · `yunnan-clique`: Yunnan; Guizhou (approximate) · `sichuan-armies`: Sichuan; Chuanbian (approximate) · `xinjiang-gov` | S901 (Zhili six provinces, Fengtian three, Lu Yongxiang); S902 (governors still in office 1921–22); Hunan, Shaanxi, Guangdong/Guangxi, Outer Mongolia: general knowledge (Unverified) |
| K3 | 1924-11-03 | `guominjun`: Zhili/Beijing, Chahar, Suiyuan (all approximate) · `fengtian-clique`: Manchuria, Rehe · `zhili-clique`: Hubei, Jiangsu, Jiangxi, Anhui, Fujian, Zhejiang, Shaanxi, Gansu; Henan, Guizhou (approximate) · `beiyang-gov`: Shandong (approximate) · `shanxi-clique` · `hunan-army` · `kmt-gov`: Guangdong (approximate) · `guangxi-clique`: Guangxi (approximate) · `yunnan-clique` · `sichuan-armies` · `northwest-ma` · `xinjiang-gov` | S903 (Beijing to the Guominjun; Sun Chuanfang keeps Jiangsu–Zhejiang; Zheng Shiqi; Rehe); the rest general knowledge (Unverified) |
| K4 | 1926-07-01 | `kmt-gov`: Guangdong, Guangxi; Guizhou (approximate) · `hunan-army`: Hunan (approximate; split) · `zhili-clique`: Wu Peifu (Hubei, Henan), Sun Chuanfang (Jiangsu, Zhejiang, Anhui, Jiangxi, Fujian), Shaanxi (approximate; siege of Xi'an) · `fengtian-clique`: Manchuria, Rehe, Zhili, Shandong · `guominjun`: Chahar, Suiyuan, Gansu · `northwest-ma` (approximate) · `shanxi-clique` · `yunnan-clique` · `sichuan-armies` · `xinjiang-gov` | S904 (Wu Peifu, Sun Chuanfang, Zhang Zuolin); the rest general knowledge (Unverified) |
| K5 | 1927-04-12 | `kmt-gov`: Guangdong, Guangxi, Hunan, Hubei, Jiangxi, Fujian, Zhejiang; Jiangsu, Anhui, Guizhou (approximate) · `fengtian-clique`: Manchuria, Rehe, Zhili, Chahar, Shandong; Henan (approximate) · `guominjun`: Shaanxi, Gansu · `northwest-ma` (approximate) · `shanxi-clique`: Shanxi, Suiyuan · `yunnan-clique` · `sichuan-armies` · `xinjiang-gov` | S904 (NRA provinces, Shanghai 22 Mar, Nanjing 24 Mar, pushed back to the Yangtze by 11 Apr); the rest general knowledge (Unverified) |
| K6 | 1928-12-29 | `kmt-gov`: Jiangsu, Zhejiang, Anhui, Jiangxi, Fujian, Guangdong; Guizhou (approximate) · `guangxi-clique`: Guangxi, Hunan, Hubei · `guominjun`: Shaanxi, Henan, Gansu, Ningxia, Qinghai; Shandong (approximate) · `shanxi-clique`: Shanxi, Hebei, Chahar, Suiyuan · `fengtian-clique`: Manchuria, Rehe · `yunnan-clique` · `sichuan-armies` · `xinjiang-gov` | S904 (Guangxi clique, Feng, Yan, Zhang Xueliang 29 Dec 1928); Guangdong, Yunnan, Xinjiang general knowledge (Unverified) |
| K7 | 1930-11-04 | `kmt-gov`: the Nanjing provinces, Shandong, Shaanxi (approximate), Guizhou (approximate), and Zhang Xueliang's Manchuria, Rehe, Hebei, Chahar (label) · `shanxi-clique`: Shanxi, Suiyuan · `northwest-ma`: Gansu, Ningxia, Qinghai (approximate) · `guangxi-clique` · `yunnan-clique` · `sichuan-armies` · `xinjiang-gov` | S905 (Nanjing won, Zhang took Beijing, Yan behind the Yellow River, resignations 4 Nov, Guangxi clique home, Ma generals loyal); province list otherwise general knowledge (Unverified) |
| K8 | 1932-03-01 | `manchukuo`: the north-eastern units · `kmt-gov`: the rest of China proper; Guangdong, Guizhou (approximate) · `shanxi-clique`: Shanxi, Suiyuan · `northwest-ma` (approximate) · `guangxi-clique` · `yunnan-clique` · `sichuan-armies` · `xinjiang-gov` | Manchukuo proclaimed 1 Mar 1932 (entity `joined`); province list general knowledge (Unverified) |
| K9 | 1936-12-12 | `manchukuo`: north-eastern units + Rehe · `kmt-gov`: the rest; Hebei–Chahar, Shaanxi–Gansu, Sichuan–Xikang (approximate, labelled) · `shanxi-clique`: Shanxi, Suiyuan · `northwest-ma`: Ningxia, Qinghai · `guangxi-clique` · `yunnan-clique` · `xinjiang-gov` | S906 (Xi'an, Lanzhou, Song Zheyuan, Liu Xiang, Guangxi); Manchukuo with Rehe from 1933, Fu Zuoyi, Ma Hongkui / Ma Bufang, Sheng Shicai: general knowledge (Unverified) |

**Not drawn (no public-domain map):** the Communist soviets of 1928–1934 (K7: Jiangxi–Fujian Central Soviet, E-Yu-Wan, Xiang-E-Xi and others; only the CC BY-SA Commons maps C11/C12 show them) and the Shaan-Gan-Ning base (K9; only the CC BY-SA C16); the East Hebei council and the Japanese-backed Mongol government in northern Chahar (K9; C13/C14 are CC BY-SA). The content chapters should show them as point events.

### K10 · 1940-12-31 and K11 · 1942-06-01

**Recipe:** base CShapes (710 → `kmt-gov` "Nationalist government (Chongqing) and the unoccupied provinces"; 711, 712, 713, 730, 740, 7351 as above); Ningxia + Qinghai → `northwest-ma`, Xinjiang → `xinjiang-gov` [G5]; **Japanese-occupied** = `raster p4-1940` class `occupied` (coastFillKm 40) ∩ GW 710 → `japan` [G9]; its part inside the Jiangsu, Zhejiang, Anhui units [G5] → `wang-regime` (`certainty: approximate`: the regime's nominal territory is not a map line; these three provinces were its core, the North China Political Council and Mengjiang are left `japan` and named in the label); Manchukuo = north-eastern units + Rehe [G5]; OHM Kwantung, Guangzhouwan, Hong Kong (K11: r2694574 under Japan), Macau. K11 adds CShapes 775 Burma → `japan`. **The same 1940 front is used for June 1942** (survey §4 K13: no public-domain map of 1942; the Zhejiang–Jiangxi campaign of May–Sept 1942 is said in the label). **Registration [G9]:** the ww2 G23 control points (29 city points), lcc + poly2, **RMS 20.1 km, max 53.7 km** (leave-one-out RMS 25.9, max 70.8 km), budget 60. Communist base areas are not drawn (survey §5: no public-domain map of 1938–1944). Check images `geo-K10.png`, `geo-K11.png` (beside G9).

### K12 · 1945-08-15

**Recipe:** base CShapes 1945-08-15 (710 → `kmt-gov`; 731/732 Korea → `japan` with a label; 711, 712, 740); Taiwan and Karafuto = CShapes 713 / 7351 **on 1945-08-13** (CShapes ends both on that day; Taiwan was handed over on 25 Oct 1945) → `japan`; Ningxia, Qinghai → `northwest-ma`; Japanese-occupied = `raster p5-1945` class `occupied` (coastFillKm 40) ∩ GW 710 [G10] (ww2 G19 registration: 16 points, lcc + affine, **RMS 15.1 km, max 28.3 km**, LOO 19.0 / 35.5); its part in Jiangsu, Zhejiang, Anhui → `wang-regime` (approximate); Manchukuo = north-eastern units + Rehe; **Communist-controlled** = `raster p9-1945-08-15` class `ccp` ∩ GW 710 [G8]; OHM Kwantung, Guangzhouwan (occupied by Japan since 1943) → `japan`, Hong Kong under Japan, Macau. The Soviet offensive into Manchuria (from 9 Aug) is in the Manchukuo label, not drawn (no public-domain map of its line on 15 Aug). Check image `geo-K12.png` (beside G10 and the G8 panel).

### K13 · 1946-01-15, K14 · 1946-08-01, K15 · 1947-07-01

**Recipe:** base CShapes (710 → `kmt-gov`, which includes Taiwan from 1945-08-14 in CShapes; 711, 712, 740 Japan under occupation); Ningxia, Qinghai → `northwest-ma`; Xinjiang → `kmt-gov` (approximate; the East Turkestan Republic in the Three Districts is in the label, not drawn); K13: `raster p9-1946-01-15` class `ussr` ∩ GW 710 → `soviet-union`; each frame: `raster p9-<date>` class `ccp` ∩ GW 710 → `ccp` [G8]; OHM Hong Kong r2694460, Macau.

**[G8] processing.** The four panels share one base plate: cut out of `P9.jpg` at one pixel frame (origins above). `flatten-p9.py` writes a flat image per panel: solid red per pixel (red − green > 60, opened 7 px so the red dots of the pink screen do not count, closed 5 px); the pink of 15 Jan 1946 from the density of its red dots in a 41-px window (0.02–0.6; solid red excluded with a 45-px margin; largest component; holes filled); lettering, railways, boundaries and the dark-green foreign land are written in colours outside the palette, so `georef-raster.ts` fills them from the nearest class: the red and pink therefore run to the CShapes border wherever the 1947 map's border differs, and the frame is clipped to CShapes China. `minRegionPx` ccp 400, other 150 (≈ 250 km²; smaller white specks are lettering), default 300. The inset (Hainan, Guangdong) and the note box are excluded.

**Registration [G8]:** the graticule is printed only over the sea, so control points are 24 city symbols read off the 15 Aug 1945 panel (Manzhouli, Hailar, Qiqihar, Harbin, Jiamusi, Changchun, Shenyang, Siping, Dandong, Chengde, Chifeng, Baoding, Jinan, Weifang, Nanjing, Zhenjiang, Hangzhou, Hankou, Kaifeng, Xi'an, Taiyuan, Hohhot, Yinchuan, Chongqing; modern coordinates; Jilin dropped as misread, 45.8 km); the same points serve all four panels. **equirectangular + poly2, RMS 6.5 km, max 11.3 km; leave-one-out RMS 8.6 km, max 14.3 km** (budget 60). `work/raster-p9-*-fit.json`.

**Limits (said in labels / here):** the map covers north and east China and Manchuria only (to about 29° N); Communist forces in south China (Dongjiang, Hainan's Qiongya column) are not drawn; the Port Arthur naval base area (Soviet, by the 1945 treaty) is not separately drawn; the 1947 panel's narrow Nationalist-held railway corridor (Shenyang–Changchun) survives only where it is wider than about 10 km.

Check images `geo-K13.png` … `geo-K15.png` (each beside its flattened panel).

### Dropped: K16 (1948-11-17) and K17 (1949-04-20)

- **K16 — dropped.** P13 = the map "China Communist-Controlled Areas, 17 November 1948" in CIA ORE 77-48. The only copy reachable is the generalstaff.org PDF (page 4, 1723 × 2220 px, 200 dpi black-and-white JPEG; the CIA Reading Room redirects scripts to its home page). Looked at in full resolution: the controlled-area tint is lost in the scan (it reads as white), the legend's six rows are illegible, only a few hatched pockets and arrows show. Nothing in it can be traced.
- **K17 — dropped (could be revived).** P14 = "China Communist-Controlled Areas, 23 May 1949" (CIA map 11282, 5-49) in ORE 45-49, found as the Internet Archive copy of `CIA-RDP86B00269R000300040003-1.pdf` (page 5, 3654 × 3504 px, 1-bit, 430 dpi). It is public domain, the legend is legible (area controlled 20 April 1949 = light stipple; gained 20 Apr–23 May = hatch; guerrilla areas = dots) and it has a 5° graticule. But the 1-bit scan has lost the light stipple: measured black-pixel density is the same inside and outside the 20 April area (0.02–0.12 against 0.02–0.05), so the area cannot be classified by colour or texture. Its boundary *is* printed as a heavy line (Suiyuan → Ordos → north of Xi'an → Hubei → the Yangtze), so the frame could be built with `lines.ts` (trace that line, subtract the hatched pockets of Taiyuan, Datong, Anyang, Xinxiang, Wuhan, Xi'an). Not done in this round; chapter 12 uses K15 → K18 plus arrows, as the spec allows.

### Simplification, 18 frames

`simplify.ts` with the automatic interval (all planned frames built; `plannedKeyframes` 18): focus box = the plate, **1.5 km** DP inside, 50 km outside, quantisation 400000, coast clipped to the plate land. Output (after the K1–K9 second pass) **971 KB as written by simplify** (budget 2560 KB = 2.5 MB × 18/18; no budget change needed), 7627 arcs, **rings: 2824, zero-area 0, self-crossing 0** (re-checked by `finalize-control.ts`, which marks 62 features approximate). Deviation of the original focus-box vertices from the written boundary: p50 0.46, p95 6.18, p99 7.66, max 43.59 km (as K0: the coast step). `colour-holders.ts --write`: 26 holders, 111 neighbouring pairs, eight tokens, no conflict.

### K18 · 1949-12-14 (two governments)

**Recipe:** base CShapes on 1949-12-14: 711 → `tibet` (Lhasa government), 712 → `mongolia`, 713 → `kmt-gov` (Taiwan and Penghu), 740 → `japan`. Steps: CShapes 710 → `ccp`; P12 pink ∩ CShapes 711 → `ccp` (the Qinghai side of CShapes' Tibet polygon, which P12 shows Communist-controlled); the parts of P12's white (not Communist-controlled) class ∩ GW 710 containing the south-west pocket (101.5 E, 30.5 N) and the Leizhou peninsula (110.0 E, 20.9 N) → `kmt-gov`; Hainan = the CShapes GW 710 island polygon → `kmt-gov` (P12 leaves the whole island white; the dotted "pro-Communist guerrilla activity" inside it is not control); OHM r2694468 parts at Kinmen and Matsu → `kmt-gov`; OHM Hong Kong, Macau.

Because China (GW 710) is first coloured `ccp` and only P12's white areas are taken out of it, the Yangtze and the coast (drawn blue on P12) cannot leave holes.

**Registration [G4]:** 70 graticule crossings (5° grid, 75–135 E × 20–50 N) found by `graticule-points.py` (Hough lines in a 80-px window around each crossing predicted from nine rough city seeds, three refits); **lcc + poly2, RMS 8.3 km, max 15.4 km, leave-one-out RMS 9.2 km, max 18.3 km** (budget 60 km). `work/raster-p12-fit.json`. Palette: pink `ccp`, off-white `other`, grey `_foreign`, blue `_sea`; frame margins and the legend box excluded.

**Labels** state what the source says: the white mainland area is "not under Communist control on 14 Dec 1949" (CIA), not "ROC-governed": Xikang's governor Liu Wenhui and Yunnan's Lu Han declared for the PRC on 9 Dec 1949, but P12 still shows Xikang white.

**Check image:** `docs/screenshots/china-1911-1949/geo-K18.png` (plate, south China, Taiwan Strait beside P12).

### Simplification (K00, K0, K18 at the time; superseded, see «Simplification, 18 frames» above)

`simplify.ts --fine 1.5` (only 3 of 19 frames; `plannedKeyframes` 19): focus box = the plate [73, 5, 146, 54], 1.5 km DP inside, 50 km outside, quantisation 400000, coast clipped to the plate land (`coast.land` = `public/geo/china-1911-1949-region.json`, gap 6 km). Output **251 KB** (budget 404 KB = 2.5 MB × 3/19), 1365 arcs, **rings: 331, zero-area 0, self-crossing 0** (re-checked by `finalize-control.ts`). Deviation of the original focus-box vertices from the written boundary: p50 0.51, p95 6.21, p99 7.80, max 43.59 km (the large values are where the coast step hands water / land along the plate coast, as in ww2). `tests/geo-rings.test.ts` includes this topic.

## 3. Plate land and rivers

- **Plate:** `bounds` [73, 5, 146, 54] (east edge at 146° E so that Japan, Karafuto and Hokkaido are whole), `maxBounds` [70, 12.5, 149, 56].
- **Land [G3]:** `region-land.ts` with `pipeline.regionLand { mapshaper: true, simplifyKm 1.5, quantization 1000000, budgetKB 250 }`: Natural Earth 1:10m land clipped to [72.75, 4.75, 146.25, 54.25], **92 KB**, 273 polygons, 7730 vertices, 283 coast arcs, DP 1.5 km, islands ≥ 4 km², **rings: 273, zero-area 0, self-crossing 0**. NE `land` counts lakes as land.
- **Rivers [G3]:** `build-rivers.ts`: 26 features from NE `name_en` (Yangtze + Tongtian, Yellow River (Huang + Yellow), Huai, Han, Xiang, Gan, Jialing, Wei, Fen, Hai, Xi (+ Xun, Hongshui), Min (Fujian), Liao (+ Xiliao), Songhua, Nen, Amur (+ Ergun), Ussuri, Yalu, Red, Mekong, Salween (+ Nu), Irrawaddy, Yarlung Tsangpo (Damqogkanbab + Brahmaputra + Dihang), Tarim), clipped to the plate, DP 500 m, **145 KB**. Today's courses. The Yellow River east of the Huayuankou breach (113.68° E) is split into `river-huang-lower-to-1938` (`to: 1938-06-09`) and `river-huang-lower-from-1947` (`from: 1947-03-15`), so between the breach and the closing of the dyke the lower course is not drawn. **The 1938–1947 course through the Huai basin is not drawn yet**: OSS 3448 [G6] shows it ("Since 1938") and is the candidate source for a registered trace (spec §8 G3).

## 4. Licences

- CShapes [G1]: **CC BY-NC-SA 4.0** — attribution, non-commercial, share-alike: `control.json` is derived from it and is offered under CC BY-NC-SA 4.0 (same as ww2).
- OHM [G2]: CC0 (no `license=*` tags on the relations used).
- Natural Earth [G3], CIA 11460 [G4], State Department 10743 [G5] and 10745 [G8], OSS 3448 [G6], USMA maps 4 and 5 [G9, G10]: public domain (US Government works / Natural Earth). Henriot [G7]: CC0 1.0 (check only, no geometry taken). **No CC BY-SA map is traced into any frame** (brief: control.json derives from CShapes, CC BY-NC-SA 4.0, and must not mix in BY-SA); the Commons CC BY-SA maps of the survey (C2, C3, C9–C16) were not used, not even as checks in the plates. `control.json` stays **CC BY-NC-SA 4.0**.

## Unverified

- **K1–K9 allegiances** (after the second pass, §K1–K9): cells resting only on Wikipedia as an index: Qinghai in K1 and K2 (S923; no year book read names the Xining commander), Henan and Guizhou in K8 (S922); K1 Rehe and Suiyuan rest on the absence of any declaration (S907 p. 16), no governor named; K8 Zhejiang, Anhui, Jiangxi, Hubei, Fujian on continuity between K7 and K9 (no 1932-dated text read; CYB 1932 restricted); **Xikang in K3 and K4 is unsourced** (drawn `sichuan-armies`, approximate, as in K2 and K5, which are sourced). Labels' names and dates that go beyond the cited pages: K1 declaration dates of Guizhou, Guangdong, Zhejiang, Shaanxi, Sichuan (S900, index; S907 gives months only).
- K10/K11: the 1940 front stands for 31 Dec 1940 and 1 Jun 1942; the Wang Jingwei regime's area is the occupied part of three provinces, not a mapped boundary.
- K12: CShapes gives Taiwan and Karafuto only to 13 Aug 1945; used for 15 Aug.
- [G8] city control points read by eye from 220-px crops (±3 px ≈ ±4 km).

- Henriot / Virtual Shanghai province layer: site unreachable (see §1); licence and basis not read.
- K0 allegiance: the per-province citations are those of Wikipedia's "1911 Revolution"; the books and articles themselves were not opened. Shanxi's Dec 1911 loss of Taiyuan comes from a search summary of the Wikipedia article "Shanxi Provincial Military Government". Hulunbuir and the Kham frontier are not sourced. These should be checked against a standard work (e.g. the Cambridge History of China vol. 11–12, or 《辛亥革命史地圖集》 1991 as a check only, it is copyrighted) before the chapter is final.
- Colours (`entities.json`, written by `colour-holders.ts --write` after the K1–K9 second pass, 2026-12-07; 26 holders, 111 neighbouring pairs, no conflict): `beiyang-gov` holder-7, `anhui-clique` holder-1, `zhili-clique` holder-2, `fengtian-clique` holder-8, `guominjun` holder-3, `shanxi-clique` holder-6, `guangxi-clique` holder-5, `yunnan-clique` holder-8, `sichuan-armies` holder-4, `northwest-ma` holder-5, `kmt-gov` holder-1, `ccp` holder-7, `japan` holder-3, `manchukuo` holder-8, `wang-regime` holder-2, `mongolia` holder-4, `soviet-union` holder-3, `british-hk` holder-2, `portuguese-macau` holder-6, `foreign-leases` holder-4, `qing` holder-5, `revolutionaries` holder-7, `tibet` holder-2, `national-protection` holder-1, `hunan-army` holder-3, `xinjiang-gov` holder-6.
- City control points of 10743 were read by eye from 260-px crops (±3 px ≈ ±3 km); Guilin's 24.6 km is the largest residual.

**2026-12-07 plate extended south to 5° N** (was 15° N): at the chapter cameras the paper frame below 15° N showed as a pale band along the bottom of the stage. Land, rivers and control were rebuilt with the commands above; land now 140 KB, 456 polygons (rings 456, zero-area 0, self-crossing 0); control 976 KB, rings 2826, zero-area 0, self-crossing 0. Frames and holders unchanged.
