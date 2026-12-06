# 85 附 · 欧洲国家与边界（古代 → 今天）地图来源实查

2026-12-07 实查，供"欧洲版图变迁"历史主题（暂名 `europe-borders`）写 spec 之前用。体例照 docs/84 附的中国地图调查。

**查法**：
- 许可一律读页面原文（下面引号里的就是原文）。
- OpenHistoricalMap 用 Overpass（`overpass-api.openhistoricalmap.org`）取 [34–72°N, 12°W–45°E] 内全部 `boundary=administrative` + `admin_level` 1–2 的关系，只取标签，共 2472 条，再按 16 个样本日期过滤。
- CShapes 2.0 直接读仓库里已有的 `scripts/geo/ww2/raw/cshapes-2.0.geojson`。
- HistoGIS 用它的公开 API（`/api/tempspatial-simple/`）取全部 2617 条元数据，不含几何。
- Cliopatria 只读了 GitHub 上的 README、LICENSE、发布说明和 `original_map_images/` 里的帧预览图（看了 117、1000、1600、1648、1783 五张）。
- Commons 用 API 读 `LicenseShortName`、作者、尺寸和描述，必要时读 wikitext。
- Internet Archive 用 `advancedsearch` 和 `metadata` 接口查。
- 其余读网页原文。

**没有下载大数据集**：Cliopatria 47 MB 的 zip、CShapes-Europe 4.6 MB、Natural Earth、扫描图 JP2 都没下。临时文件只放在会话 scratchpad，仓库里只写了本文件。

"核实"一栏：**是** = 读到许可原文，并实际看过数据或图面；**许可是** = 读到许可，但数据或图没细看；**部分** = 只来自搜索摘要，或者站点打不开；**否** = 没查到。

---

## 0. 结论先说

1. **主干数据有了，而且大多已经在 Atlas 里用过**：
   - **Cliopatria**（Seshat，CC BY 4.0，3400 BCE–2024 CE，全球）：ancient-civilisations 和 silk-road 已经在用。它覆盖本主题 1815 年以前的全部帧，包括海外殖民帝国。按"帧年份"取数，帧年份很密：1648、1763、1788、1812、1815、1871 都有。精度是"示意级"：多边形是用今天的行政区拼出来的。
   - **CShapes 2.0**（CC BY-NC-SA 4.0，逐日，1886–2019，全球含殖民地）：ww1 和 ww2 已经在用。
   - **CShapes-Europe**：同一页面新增的欧洲专版，"from 1816"。
   - **OHM**（CC0）：1815 年以后的欧洲国家关系相当完整。中世纪和近代早期只有零散的关系，大多没有 `source`。
   - **Natural Earth 5.1.1**（公有领域）：今天的国界。
   - **HistoGIS**（ÖAW，CC BY 4.0，1815–1919）：德意志诸邦、奥地利各王冠领地分得很细。但它的几何部分来自 OSM（ODbL）和 MOSAIC（限非商业科研），**许可链不干净**。
2. **公有领域的老地图集比中国主题好得多**，可以给每一帧做"第二来源"，必要时配准描摹：
   - **Shepherd《Historical Atlas》**：1911 年版和 1926 年版都在 Internet Archive 上，400 / 360 ppi，可以直接下载。1926 年版的图目里有 Europe about 1000、Europe in 1360、Europe about 1560、Central Europe about 1648、Europe about 1740、Central Europe 1786、Treaty Adjustments 1814–15、Unification of Germany、Europe 1871–1914、"Europe at the Present Time"（1920 年代），还有 Age of Discovery、Struggle for Colonial Dominion 两张世界图。
   - **Cambridge Modern History Atlas**（1912 / 1924）：Commons 上有一张 "Europe in 1648" 的 6968 px 扫描，PD。
   - **Poole / W. & A.K. Johnston《Historical Atlas of Modern Europe》**（1902）：Commons 上有 4000 px 左右的 c.476、814、962、1360、1519、1740、1863、1897 欧洲图，以及 1713、1763 两张殖民地世界图，PD。
   - 另有 Colbeck《Public Schools Historical Atlas》（1905）、Droysen《Handatlas》（1886）、Putzger（1923 年及以前各版）。
3. **商业 / 受限来源全部排除**：Euratlas（Nüssli）、Centennia、GeaCron、Running Reality、HGIS Germany（Harvard EULA）、MOSAIC、historical-basemaps（GPL-3.0）。Chronas、ThenAndNow 查不到数据许可，也不用。
4. **许可策略（建议 A）**：`control.json` 归 **CC BY-NC-SA 4.0 一族**，和 ww1、ww2 一致。
   - 进几何的：CShapes 2.0 / CShapes-Europe（NC-SA）、Cliopatria（CC BY，可以并入 NC-SA）、OHM（CC0）、Natural Earth（PD），以及公有领域地图集的配准描摹。Rumsey 的扫描图按 CC BY-NC-SA 3.0，也可以用。
   - **一律不进几何**：Commons 上所有 CC BY-SA 地图（Altenhof、Petolaszlo、Eren Yetkinler 等），只作并排核对；HistoGIS 在 ODbL 问题澄清前也只作核对。
   - 如果 Gavin 想要一份完全不含 NC 的数据（为以后商用留路），走方案 B（§5）。
5. **底图建议用世界底图**（像 ww1 / ww2 那样），把欧洲和地中海设为细简化焦点框。原因是"地理大发现与殖民帝国"一章要画大西洋 / 印度洋航线和美洲、亚洲、非洲的海外领地，区域底图（`basemap.region`）会把这些都裁掉。详见 §6。
6. **建议 18 帧核心 + 3 帧可选**（§4）：
   - 117 → 476 → 814 → 1000 → 1360 → 1500（世界）→ 1600（世界）→ 1648 → 1763（世界）→ 1789 → 1812 → 1815 → 1871 → 1914（世界）→ 1923 → 1955 → 1993 → 今天。
   - 可选：1453、1942（建议直接链到 ww2）、1960（世界，去殖民化）。
   - 1815 年以前的帧全部 `certainty: approximate`。
7. **最大的风险不在数据，在立场**：CShapes（2014-03-17 起）和 Natural Earth 默认版（"de facto"）都把**克里米亚画进俄罗斯**；NE 默认版把北塞浦路斯、科索沃单列。"今天"那一帧必须按 CLAUDE.md 的中立规则另作处理：用国际公认的边界，加"实际控制 / 占领"斜线和文字，见 §7-1。

---

## 1. 矢量数据集

### 1.1 Cliopatria（Seshat Global History Databank）

- 页面：https://github.com/Seshat-Global-History-Databank/cliopatria ；Zenodo 13363121；数据论文 doi:10.1038/s41597-025-04516-9。
- 最新版本 **v0.2.2（2026-11-25）**，发布说明："34 polities added … 138 polities had dates changed … up to the limits of our current restriction to 'frame' years"。silk-road 用的是 v0.2.1。
- `LICENSE.md` 原文："This data is licensed under a Creative Commons Attribution 4.0 International License, which permits use, sharing, adaptation, distribution and reproduction in any medium or format, as long as you give appropriate credit … and indicate if changes were made." **核实：是。**
- 文件：`cliopatria.geojson.zip`，47,151,553 字节，约 14K 条记录。字段有 `Name / FromYear / ToYear / Area / Type / Wikipedia / Wikidata / SeshatID`。
- README 的免责原文："these maps reflect only one version of the territory held by past polities"。
- **帧年份**：`original_map_images/` 有 508 张帧图。公元后的帧年份很密，与本主题相关的有：117、476、814、1000、1352、1363、1453、1492、1497、1502、1556、1564、1600、1648、1713、1763、1788、1791、1812、1815、1871、1914、1920、1945、1991、2014。
- **亲眼看过的帧**（欧洲裁切）：
  - 1000：法国各大诸侯分开，神圣罗马帝国是一整块，波兰、匈牙利、波希米亚、丹麦、英格兰、苏格兰、拜占庭都有；基辅罗斯是一块渐隐的示意斑。
  - 1648：神圣罗马帝国内部的勃兰登堡、萨克森、巴伐利亚、奥地利哈布斯堡、瑞士、荷兰、萨伏依都分开上色；波兰-立陶宛、瑞典帝国、俄罗斯、奥斯曼都有。
  - 1783：普鲁士、哈布斯堡、意大利诸邦都分开。
  - 1600（世界）：西班牙、葡萄牙在美洲和菲律宾的领地、荷兰东印度公司的据点都有；非洲只有零星几块。
- **精度**：帧图上可以清楚看到，多边形的边就是今天的行政区（县 / 区）边界。所以国界精度 ≈ 今天一个县的尺度，欧洲约 10–40 km，东欧草原更粗。没有逐条注出处，只按地区列了参考地图集。
- **用途**：E1–E11 的主源，再加上 E6、E7、E9 的海外领地。全部写 `certainty: approximate`，和 ancient-civilisations、silk-road 的做法一样。
- **没核实的**：没下载 zip，所以没有逐个政体清点各帧有没有记录。施工第一步要照 silk-road 的 `inventory.ts` 做一份 `INVENTORY.md`。

### 1.2 CShapes 2.0 与 CShapes-Europe（ETH ICR）

- 页面：https://icr.ethz.ch/data/cshapes/ 。原文："CShapes 2.0 maps the borders and capitals of independent states and dependent territories from 1886 to 2019 **and from 1816 for CShapes-Europe**."
- 许可原文："CShapes by Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch is licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License." **核实：是。**
- 文件（HEAD 读到的大小与修改日期，2026-10-27 更新）：`CShapes-2.0.geojson` 26,344,671 字节，和仓库里 ww2 的 raw 文件同一大小；`CShapes-Europe.geojson` 4,574,391 字节。
- CShapes-Europe 的引用要求："please cite … Cederman, Girardin, Müller-Crepon, Pengl. 2025. *Nationalism and the Transformation of the State* … Cambridge University Press"。
- 本地 2.0 文件实读（GW 代码 200–399，欧洲 142 条记录）：
  - 1886 年以后欧洲各国逐日边界都有，包括 Danzig 1919–1938、FRG / GDR、捷克斯洛伐克、南斯拉夫的分合、苏联 / 俄罗斯 16 段。
  - **没有微型国家**：安道尔、摩纳哥、列支敦士登、圣马力诺、梵蒂冈。可以用 OHM 补，它们都有关系。
  - 1886 年以前的意大利、德意志诸邦不在 2.0 里，要看 CShapes-Europe。
- **立场陷阱（实读）**：乌克兰（369）在 **2014-03-17** 切成两段，面积从 597,503 降到 571,667 km²；同一天俄罗斯（365）从 16,882,600 增到 16,908,400 km²。也就是说，CShapes 从这天起把克里米亚画进俄罗斯。
- **日期陷阱**：沿用 geo-runbook 的说明，CShapes 在条约签署日才改边界。
- **CShapes-Europe 没有下载**，所以 1816–1885 的单位划分（德意志邦联诸邦、意大利诸邦是否单列）和它依据的底图**都没核实**。**许可是 / 数据未看**。
- **用途**：E12–E20 的主干（1816 年起）；E14、E18 的海外殖民地（1886 年起）。

### 1.3 OpenHistoricalMap（CC0）

- 版权页原文："Except where otherwise noted, OpenHistoricalMap data is dedicated to the public domain under a Creative Commons CC0 dedication … some individual map features … are available under an open license, such as … CC BY-SA, as noted in license=* tags"。
- 致谢里另有一句："Data about coastlines, bodies of water, and streams © OpenStreetMap contributors, CC BY-SA 2.0"。所以沿海的成员 way 可能带 BY-SA。按 Atlas 管线的做法，控制区一律裁到 Natural Earth 海岸，不用 OHM 的海岸几何，在 SOURCES-GEO.md 里写明。**核实：是。**
- Overpass 实查（2026-12-07）：范围内 2472 条国家级关系。`license=*` 只出现过 `CC0-1.0`（49 条）和 `CC0`（22 条），**没有一条是 BY-SA**。按样本日期取"当天有效"的关系：

| 日期 | 关系数 | 有 `source*` 标签 | 欧洲主要单位（节选） | 明显的缺口 |
|---|---|---|---|---|
| 117 | 4 | 2 | Roman Empire、Parthian Empire、爱尔兰两个王国 | 几乎全空；r2684681 罗马帝国只到 114 |
| 476-09-04 | 19 | 10 | 西 / 东罗马、苏维汇、西哥特、汪达尔、勃艮第、阿勒曼尼、苏瓦松，以及威尔士诸王国 | 东哥特、法兰克、伦巴第都没有 |
| 800-12-25 | 26 | 11 | Carolingian Empire、东罗马、Córdoba、Asturias、教宗国、英格兰七国 | 保加利亚、阿瓦尔、斯拉夫诸部都没有 |
| 1000 | 42 | 19 | 神圣罗马帝国、法兰西、勃艮第、Córdoba、León、Pamplona、匈牙利、克罗地亚、波希米亚、挪威、瑞典、苏格兰、东罗马 | **没有波兰、丹麦、英格兰、基辅罗斯** |
| 1200 | 40 | 14 | 安茹帝国、卡斯蒂利亚、阿拉贡、匈牙利、诺夫哥罗德、西西里、东罗马 | 没有波兰、丹麦、葡萄牙 |
| 1360 | 45 | 17 | 英、法、卡斯蒂利亚、阿拉贡、葡萄牙、匈牙利、条顿骑士团、莫斯科、塞尔维亚帝国、奥斯曼 | 没有波兰、立陶宛、丹麦、金帐汗国 |
| 1500 | 44 | 15 | 英、法、西班牙帝国、葡萄牙帝国、神圣罗马帝国、波兰-立陶宛、莫斯科、奥斯曼、卡尔马联盟、威尼斯 | 哈布斯堡、勃兰登堡等帝国内部单位都没有 |
| 1648-10-24 | 54 | 11 | 神圣罗马帝国（一整块）、瑞典帝国、丹麦-挪威、波兰-立陶宛、俄罗斯、奥斯曼、联省、瑞士，意大利诸邦很全 | **帝国内部没有任何邦国**；没有哈布斯堡的世袭领地 |
| 1789-07-14 | 53 | 11 | 法兰西、大不列颠、普鲁士、神圣罗马帝国、俄罗斯、波兰-立陶宛、奥斯曼、意大利诸邦 | **没有奥地利 / 哈布斯堡** |
| 1815-06-09 | 73 | 20 | 德意志邦联及其 30 多个邦（12 条带 `license=CC0`，`source` 是 Commons 上的 19 世纪地图）、奥地利帝国、俄罗斯、普鲁士、意大利诸邦 | 较全 |
| 1871-01-18 | 38 | 6 | 北德意志邦联、巴伐利亚、符腾堡、巴登、黑森（帝国宣告当天还是分开的）、奥匈、意大利、法兰西共和国 | German Reich 关系从 1871-05-04 才开始 |
| 1914-07-28 | 42 | 7 | 全部主权国家，外加各殖民帝国的关系 | — |
| 1923-07-24 | 58 | 10 | 全部主权国家、Danzig、Fiume、Levant 托管地 | — |
| 1945-05-08 | 50 | 6 | 英占区、德卢共管区、克罗地亚独立国…… | 占领区不全 |
| 1991-12-26 | 60 | 13 | 苏联解体后的各国、南斯拉夫 | — |
| 2024-01-01 | 64 | 11 | 全部国家，外加一条 "European Union" 关系 | — |

- **结论**：OHM 适合拿来补 1815 年以后 CShapes 缺的单位：微型国家、1815–1866 的德意志诸邦、Fiume、Danzig、占领区。1500–1789 的帧只能拿意大利诸邦、联省、瑞士这类"小而稳定"的单位作补充和核对。1000 年以前基本不能用。
- 大多数关系没有 `source`。少数有的，`source` 指向 **Shepherd 1911**（如 r2697816 Córdoba、r2696946 伊特鲁里亚王国）、Commons 上的 19 世纪地图，或 chronmaps.com（r2696913）。按 docs/27 的规矩，没有 `source` 的只作第二来源。

### 1.4 HistoGIS（奥地利科学院 ACDH）

- 平台：https://histogis.acdh.oeaw.ac.at/ ；数据仓库：https://github.com/acdh-oeaw/histogis-data （`LICENSE` 原文 "cc-by-4.0 / Creative Commons Attribution 4.0"）；Zenodo doi:10.5281/zenodo.2615387。
- API 实读（2617 条时空单位），与本主题相关的来源集：
  - "Europe Stateborders" 1815、1835、1850、1859、1860、1865、1866、1870、1873、1878、1880、1900、1908、1910、1913、1914、1919；
  - "German States Stateborders" 1820–1867；"German Empire Stateborders 1871"；
  - "Austrian Empire Crownlands" 1815–1867，"Austro-Hungarian Empire Crownlands" 1870 / 1910；
  - **"Holy Roman Empire Imperial Circles 1512 / 1555 / 1648 / 1792"**（帝国大区）。
- 每条有起止日期，精确到日，例如 Österreich 1815-06-09 → 1846-11-16。按日期数（只算 Europe Stateborders）：1815-06-10 有 31 个单位，1871-01-19 有 23 个，1914-07-01 有 30 个；德意志诸邦在另外的来源集里，1815 年有 47 个。
- **几何依据**（来源页原文，以 "Europe Stateborders 1815" 为例）："mostly based on a map of Europe from 1816 by Adrien Hubert Brue available through the Rumsey collection … Floder (Woldan Collection) … Arrowsmith, 1832 … Kiepert, 1853"，以及 "In order to improve geometry accuracy also other available vector data sets were used and adapted, viz.: data provided by the Mosaic Project … the Geo-Larhra Catalogue … the © OpenStreetMap collaborative project"。
- **许可链问题**：
  - OSM 是 ODbL；
  - MOSAIC 的条款（搜索摘要）是 "freely used for non-commercial scientific purposes … register as a user"；
  - HistoGIS 把整体标成 CC BY 4.0，但它从 OSM、MOSAIC 改编来的部分能不能这样再许可，**无法从页面判断**。
  - **核实：许可是 / 几何未看。**
- **用途**：先只作 E12、E13 的核对，以及帝国大区（1648）的核对。若要进几何，先写信问 ACDH，哪些单位用了 OSM / MOSAIC 的几何。

### 1.5 Natural Earth 5.1.1（公有领域）

- 条款原文："All versions of Natural Earth raster + vector map data found on this website are in the public domain … No permission is needed to use Natural Earth."
- Admin-0 页面原文："Natural Earth shows de facto boundaries by default according to who controls the territory, versus de jure. Optional point-of-view (POV) variants are available for several dozen countries"。
- naciscdn 上实测（HEAD 200）：`ne_10m_admin_0_countries.zip` 4,930,492 字节；`_ukr` 4,910,682；`_rus` 4,938,424；`_iso` 4,893,552。**核实：是。**
- 本地 `world-atlas@2.0.2`（NE 4.1.0）点测：辛菲罗波尔 → Russia；普里什蒂纳 → Kosovo；北尼科西亚 → N. Cyprus；蒂拉斯波尔 → Moldova。
- **用途**：E20（今天）的国界，2019 年以后用它接 CShapes。克里米亚的处理见 §7-1。

### 1.6 其他数据集（结论：不用）

| 来源 | 页面 / 证据 | 许可原文或要点 | 覆盖 | 核实 | 结论 |
|---|---|---|---|---|---|
| **aourednik/historical-basemaps** | GitHub API：`license: GPL-3.0`；README | README："work in progress: verify the maps by comparison to other sources"；"collected, adapted and converted from diverse sources … anonymous students from the 'ThinkQuest Team C006628'" | 公元前 123000 年到 2010 年，共 53 个年份文件（1000、1100、1200、1279、1300、1400、1492、1500、1530、1600、1650、1700、1715、1783、1800、1815、1880、1914、1920、1938、1945、1994…），每个 1–2.4 MB | 是 | **不用**：GPL 不是数据许可，和 CC 不兼容；来源不可追；`BORDERPRECISION` 多为 1。docs/27、docs/43 已经拒过一次 |
| **Euratlas**（Christos & Marc-Antoine Nüssli） | https://www.euratlas.net/eshop/en/3-28-georeferenced-historical-vector-data.html ；Stanford 记录 purl.stanford.edu/rj929ps0145 | 商店："€130.00 … License: Single computer … for each centennial year from 1 to 2000"；Stanford 原文："These data may not be reproduced or used for any purpose without permission. Copyright ownership resides with the originator."；网站条款："may not be reproduced, duplicated, copied … without express written consent of Christos Nüssli" | 公元 1–2000 年每百年一张，含主权国家与一、二级行政区 | 是 | **不用**（商业、禁止再分发） |
| **Centennia Historical Atlas**（Clockwork Mapping） | https://www.historicalatlas.com/ | 桌面软件，矢量数据单独卖（"CRE: Historical Vector Data ($$)"），页面写着 "usually unlicensed!" | 1000 年至今，"over 9,000 border changes" | 是 | **不用**（商业） |
| **GeaCron** | geacron.com | 页脚 "Copyright © 2011 - geacron.com - All Rights Reserved"；terms 页面重定向循环，打不开 | 公元前 3000 年至今 | 部分 | **不用** |
| **Running Reality** | https://runningreality.org/docs/policy/datausepolicy.jsp | "does not permit the commercial use, or use for mass-distribution (e.g., publication on a website) of large quantities of Running Reality raw digital data … digitally watermarked" | 公元前 3000 年至今 | 是 | **不用**（虽然它允许"visual and indirect tracing"，但没有出处，也不能写清来源） |
| **Chronas** | chronas.org；github.com/daumann/chronas（无 LICENSE；只有 chronas-community 是 MIT，代码） | 数据许可查不到 | 公元前 2000 年到 2000 年，按省份归属 | 否 | **不用** |
| **ThenAndNow** | thenandnow.co（Mod_Security 拦截） | 查不到 | — | 否 | 不用 |
| **HGIS Germany**（IEG Mainz） | hgis-germany.de（证书错，打不开）；Harvard Geospatial Library 元数据（搜索摘要）："Use of the datasets … implies acceptance of all the terms stated in the End User's License Agreement" | Harvard EULA（和 CHGIS 同类） | 德意志诸邦 1820–1914 | 部分 | **不用**（"需签协议 / 受限"） |
| **MOSAIC**（MPIDR） | mosaic.ipums.org（403）；搜索摘要 | "freely used for non-commercial scientific purposes … register as a user" | 欧洲 1900、1930、1960、1990、2003 的行政区 | 部分 | **不用** |
| **CLIO-INFRA** | https://clio-infra.eu/ | 首页只列经济、社会指标数据集，没有找到边界几何 | — | 是 | 与本主题无关 |
| **RShapes**（ETH） | 已在 industrial-revolution 使用 | CC BY-NC-SA 4.0 | 铁路 | — | 与本主题无关 |

---

## 2. 公有领域地图集（P 系列，配准描摹 / 第二来源）

**版权口径**：以下都是 1930 年以前在美国出版的作品，美国已进入公有领域（2026 年时，1930 及以前出版的都是）；作者或编者都在 1956 年以前去世，欧盟"作者去世后 70 年"也已过期。Commons 上标 `PD-old-70` 或 `PD-old-100-expired`。**David Rumsey 的扫描另当别论**：页面原文 "This work is licensed under a Creative Commons License"，链接是 `creativecommons.org/licenses/by-nc-sa/3.0`。按美国 Bridgeman 判例和欧盟 2019/790 号指令第 14 条，忠实复制公有领域平面作品不产生新版权；但为了稳妥，**从 Rumsey 扫描描出的几何，归 NC-SA 一族**。Internet Archive 上 `dr_` 开头的条目就是 Rumsey 的镜像，同样按 NC-SA 处理。

| P# | 地图集 / 文件 | 扫描来源 · 尺寸 | 与本主题相关的图 | 核实 | 用法 |
|---|---|---|---|---|---|
| P1 | **Shepherd, *Historical Atlas*（Holt, 1911）** | IA `historicalatlas00shep_0`（Boston Public Library，400 ppi，JP2 合集 247,541,431 字节，PDF 35 MB，公开）；IA `bub_gb_6Zc9AAAAYAAJ`（Google 扫描，PD mark）；Commons `Category:Historical Atlas by William R. Shepherd` 210 个文件**全部 "Public domain"**，但多数只有 1500–2300 px | 见 P2 | 是（许可和扫描元数据都读了，部分小图看过） | 各帧的主要第二来源；需要描摹时用 IA 的 400 ppi 原扫 |
| P2 | **Shepherd, *Historical Atlas*（1926 年版；另有 1923、1927 版）** | IA `historicalatlas0000will`（360 ppi，JP2 合集 316,934,082 字节，公开）；`historicalatlas0006edwill_s6c0`（1927） | 读 OCR 目录核实的图：Territorial Expansion of Rome；The Roman Empire about 395；Germanic Kingdoms 486 / 526；Carolingian and Byzantine Empires about 814；**Europe and the Byzantine Empire about 1000**；Europe and the Mediterranean Lands about 1097 / 1190；**Europe in 1360**；Central Europe about 1477；The Ottoman Empire 1451–1481；**The Age of Discovery 1340–1600**（世界）；The Imperial Circles about 1512；**Europe about 1560**；Treaty Adjustments 1648–1660；**Central Europe about 1648**；The Spread of Colonization 1600–1700；**Europe about 1740**；Treaty Adjustments 1713–1763；**The Struggle for Colonial Dominion 1700–1763**；Central Europe about 1786；France in 1789；Germany and Italy in 1803 / 1806；**Central Europe in 1812**（附 Europe in 1812）；**Treaty Adjustments 1814, 1815**；Central Europe 1815–1866；The Unification of Germany 1815–1871；The Unification of Italy 1815–1870；Dismemberment of the Ottoman Empire since 1683；**Europe 1871–1914**；**Europe at the Present Time**（1920 年代）；Growth of European and Japanese Dominions in Asia since 1801；The Partition of Africa；Colonies, Dependencies and Trade Routes | 是（目录）/ 图面未逐张看 | **全主题最重要的公有领域来源**。1926 年版多了战后的欧洲，可以作 E15 的第二来源 |
| P3 | **Poole（编）/ W. & A.K. Johnston, *Historical Atlas of Modern Europe from the Decline of the Roman Empire*（Clarendon, 1902）** | IA `india.history.resource.100631`（JP2 合集 299 MB）；Commons 上由 Ty's Commons "digitally-enhanced" 的版本，4000 px 左右，`PD-old-100-expired`：`C. 451 Europe.jpg`、`C. 476 Europe.jpg`、`C. 814 Europe and Asia Minor.jpg`（4086×3021）、`C. 962 Europe.jpg`（4066×3010）、**`C. 1360 Europe.jpg`（4045×3000）**、**`C. 1519 Europe.jpg`（4212×3212）**、`C. 1648 Central Europe (Northern).jpg`（4014×3110）、`C. 1740 Europe and Western Asia.jpg`（4024×3041）、**`C. 1713 / C. 1763 European colonies and dependencies.jpg`（3993×3000，世界）**、`C. 1863 Europe (1814-1863).jpg`（4086×2969）、`C. 1897 Europe (1863-1897).jpg`（4172×3167） | 每张一个年代的欧洲全图；1713、1763 是殖民地世界图 | 许可是（读了 wikitext）/ 图面未逐张看 | E2–E5、E6、E9、E12 的第二来源。Commons 的版本"经过数字增强"，颜色可能改过：**描摹前先和 IA 原扫对一遍** |
| P4 | **Ward, Prothero, Leathes（编），*Cambridge Modern History Atlas*（1912；1924 重印）** | Commons `C1910s Continent of Europe in 1648 Coloured Map Print Cambridge Modern History.jpg`（**6968×4976**，`PD-old-70`）；`French Empire and Central Europe 1811 Political Divisions.jpg`（3250×2608，PD，来自 PCL）；IA `cambridgemodernh0000awwa_i7i7`、`cambridgemodernh0000sira_i1w3`（1924，JP2 约 270–290 MB，公开）、`in.ernet.dli.2015.78914`（1912，JP2 754 MB） | 1450–1910 年的欧洲各年代图，含 1648 年欧洲全图、1811 年法兰西帝国 | 是（1648 那张的许可读了）/ 图目未读 | **E8（1648）首选的第二来源**（分辨率最高）；E11（1812）用 1811 那张 |
| P5 | **Colbeck, *The Public Schools Historical Atlas*（Longmans, 1905）** | Commons：`Public Schools Historical Atlas - Europe 476-493.jpg`（1579×1239）、`Europe1815 1905.jpg`（1503×1188）、`Europe 814.svg`（PD，Hel-hama 据 Colbeck 重绘并改正，"Avar Khaganate was disestablished c. 803…"）等；原扫在 PCL | 476、814、912、1135、13 和 14 世纪、1815 | 许可是 | 核对（分辨率偏低） |
| P6 | **Droysen, *Allgemeiner Historischer Handatlas*（Velhagen & Klasing, 1886）** | 波兰 RCIN 有全本（`rcin.org.pl … r1886_Allgemeiner`）；Commons `Europe at the fall of the Western Roman Empire in 476.jpg`（5491×3506），**但 Commons 上标的是 CC BY-SA 3.0**（上传者把扫描当作自己的作品） | 古代、中世纪 | 许可是 | 要用就去 RCIN 取原扫，不用 Commons 那份 |
| P7 | **Putzger, *Historischer Schul-Atlas*（1897–1923 各版）** | IA：`historischerschu0000putz`（1923 大版，360 ppi，公开）；1900–1906 各版有好几份 | 欧洲各年代图 | 许可是 / 图未看 | 德语核对；1923 年以后的编者，版权要单独核 |
| P8 | **Bacon's Standard Map of Europe（1923）** | Commons `Europe in 1923.jpg`（7097×5456，PD，LoC g5700.ct001973） | 1923 年欧洲政区，1:5,500,000 | 许可是 | **E15 的第二来源** |
| P9 | **Innes, *A General Sketch of Political History*，"Europe in 1789"** | Commons，1946×3030，PD | 1789 | 许可是 | E10 核对 |
| P10 | **Knopf / Brockhaus，"Europe About A.D. 1000"** | Commons，1557×1139，PD | 1000 | 许可是 | E4 核对 |
| P11 | **Spruner-Menke, *Hand-Atlas*（1846–1880）** | IA `drkarlvonspruner00spru`（1846，BPL，350 ppi，JP2 389 MB）；IA 上 `dr_…` 开头的是 Rumsey 镜像（NC-SA） | 中世纪、近代早期分图很细 | 许可是 / 图未看 | 中世纪各帧的细节核对（德意志、意大利） |

没能访问：Perry-Castañeda 图书馆（maps.lib.utexas.edu，Anubis 反爬拦截，和 docs/84 附那次一样），那里有 Shepherd 1911/1923 和 Cambridge 1912 的高清单图；Library of Congress 地图检索这次没试。施工时可以用浏览器手动去下。

---

## 3. Commons 上的 CC 地图（C 系列：只作并排核对，不进几何）

照 §0-4 的策略 A，下面这些 **CC BY-SA 地图一律不描**，只在 `check.ts` 并排图的右边当第三来源。

| C# | 文件 | 作者 · 许可 · 尺寸 | 描述 / 依据 | 核实 |
|---|---|---|---|---|
| C1 | `Europe 1812 map en.png`、`Europe 1815 map en.png`、`Europe 1848 map en.png`、`Europe 1867 map en.png`、`Europe 1871 map en.png`、`Europe 1878 map en.png` | **Alexander Altenhof** · 1812 是 CC BY-SA 3.0，其余 CC BY-SA 4.0 · 均为 2284×1503 | "Own work. Source of Information: Historical atlases – … Ramsay Muir, George Philip (ed.): Philip's New School Atlas of Universal History … Dr. Walter Leiserung (ed.): Histor[ischer Weltatlas]"；描述里写着 "Please don't alter the map…"。依据是受版权保护的现代地图集 | 是 |
| C2 | `Europe 1648.jpg`、`Europe 1789.jpg`、`Europe 1923.jpg`、`Europe in 1360.jpg` | Petolaszlo · CC BY-SA 4.0 · 6913×5190 | "Own work"，**没写依据** | 许可是 |
| C3 | `Europe 1500.png` | Eren Yetkinler · CC BY-SA 4.0 · 5244×4073 | "Created with Adobe CS2"，没写依据 | 许可是 |
| C4 | `Europe 1500 Infobox.svg` | HetmanTheResearcher · **CC BY 4.0** · 8054×6897 | "Borders sourced from Black, J. (1999). Atlas of world history. Dorling Kindersley"（依据是有版权的地图集） | 许可是 |
| C5 | `Europe 1648.svg`、`Europe 1789.svg`、`Blank map of Europe 1000.svg` | Goran_tek-en / Alphathon 等 · CC BY-SA 3.0–4.0 | 基于 `Blank map of Europe.svg`，各年代数据来源不一（含 Droysen） | 许可是 |
| C6 | `Europe 1740 en.png`、`Europe 1748-1766 en.png` | Bryan Rutherford · CC BY-SA 4.0 · 3872×2761 | 1739 年贝尔格莱德条约到 1740 年 | 许可是 |
| C7 | `Europe and the Near East at 476 AD.png` | Guriezous · CC BY-SA 4.0 · 2830×1967 | 据 "Putzger Historischer Weltatlas, Cornelsen, Berlin 1992"（有版权） | 许可是 |
| C8 | `Roman Empire Trajan 117AD.png` 及各语种版 | Tataryn · CC BY-SA 3.0 · 2534×1614 | 罗马帝国（红）及附庸（粉），117 年 | 许可是 |
| C9 | `Map of the Roman Empire during Trajan.png` | 6500×5000 · **CC0** | 只读到标题和许可，**描述、依据都未读** | 部分 |
| C10 | `Roman Empire 125.svg` | Andrein · Public domain · 2380×1884 | "Barbarian names and locations as in the works of Tacitus" | 许可是 |
| C11 | `Map Europe 1923-en.svg`、`Map Europe alliances 1914-en.svg` | historicair / Fluteflute · CC BY-SA 2.5 | 1923、1914 | 许可是 |
| C12 | `Cold War border changes.png` | Aivazovsky · PD · 599×436 | 1991 年前后公认国界的变化 | 许可是 |
| C13 | `Iron Curtain map.svg`、`Iron Curtain Final.svg` | CC BY-SA 4.0 / 3.0 | 铁幕线 | 许可是 |

---

## 4. 关键帧建议（18 帧核心 + 3 帧可选）

几个列的含义：
- **主源**：几何从哪里来；**核对**：并排图右边放什么。
- **精度**：**示意** = 1815 年以前，`certainty: approximate`，分界画虚线，残差无法量化；**中** = 来源图要配准描摹，欧洲残差 ≤ 30 km；**好** = 逐日矢量数据集。
- **风险**：低 / 中 / 高。

| E | 日期（建议） | 事件 / 内容 | 底图范围 | 主源 | 核对 | 精度 | 风险与说明 |
|---|---|---|---|---|---|---|---|
| E1 | **117** | 图拉真时罗马帝国最大版图；安息 | 欧洲 + 地中海 | Cliopatria "Roman Empire" 117–126（ancient-civilisations K12 已用过同一条记录） | P2 Territorial Expansion of Rome；C8 / C9 / C10 | 示意 | 低。帝国以外的日耳曼、萨尔马提亚诸部不是政体，留白，阅读说明写"空白不是无人"。图拉真的美索不达米亚 / 亚美尼亚行省只存在了 114–117 年，看 Cliopatria 记录的具体年份，写进 label |
| E2 | **476**（或 486） | 西罗马结束；各蛮族王国 | 欧洲 + 地中海 | Cliopatria 476 帧 | P3 `C. 476 Europe`；P2 Germanic Kingdoms 486；P5 476–493；OHM 19 条（10 条有 source） | 示意 | **中–高**：王国的边界在史学上本来就模糊，各来源差得多（东哥特、法兰克的范围）。按 Cliopatria 画，再把与 P3 差 > 100 km 的地方写进已知差距。也可以改到 **486**（苏瓦松战后），P2 有专图 |
| E3 | **814** | 查理曼去世：加洛林帝国、拜占庭、科尔多瓦、保加利亚 | 欧洲 + 地中海 | Cliopatria 814 帧 | P2 about 814；P3 `C. 814`；P5 / `Europe 814.svg`（PD，有改正说明）；OHM 800 年的 26 条 | 示意 | 低–中。斯拉夫地区留白 |
| E4 | **1000** | 神圣罗马帝国、法兰西、基辅罗斯、波兰、匈牙利、拜占庭鼎盛 | 欧洲 | Cliopatria 1000 帧（看过：基辅罗斯是渐隐的示意斑） | P2 about 1000；P10；OHM 42 条 | 示意 | 中。罗斯和草原只能"势力范围"式地画（用 docs/34 E1 的 `datedLayers` area，不进控制区），和 ancient-civilisations 处理曼荼罗政体一样 |
| E5 | **1360** | 百年战争中期、金帐汗国、奥斯曼进入欧洲之前夕；神圣罗马帝国、条顿骑士团 | 欧洲 | Cliopatria 1352 / 1363 帧（取最近一帧，写明） | **P2 Europe in 1360；P3 `C. 1360 Europe`（4045 px）**；OHM 45 条 | 示意 | 低–中。有两张高质量公有领域全图，是中世纪最稳的一帧 |
| E6 | **1500**（或 1492） | 地理大发现开端：葡萄牙航线、西班牙进入加勒比；奥斯曼；莫斯科 | **世界** | Cliopatria 1497 / 1502 帧 | P2 Age of Discovery 1340–1600（世界）；P3 `C. 1519 Europe`；OHM 44 条（Spanish / Portuguese Empire、葡属北非据点） | 示意 | 中。海外"据点"多是点，不是面：用事件点 + 航线（`movements.json`，路线照 Shepherd 的世界图描），不画面 |
| E7 | **1600** | 西葡殖民帝国（伊比利亚联合）、荷兰起家；奥斯曼、波兰-立陶宛、瑞典 | **世界** | Cliopatria 1600 帧（看过：美洲、菲律宾都有） | P2 Europe about 1560、Spread of Colonization 1600–1700；Commons `(Shepherd, 1911 Atlas) European colonial empires in the 16th century.jpg`（4593×2222，PD） | 示意 | 中。美洲内陆的"领土"其实是名义主张：label 写"西班牙声称 / 实际控制沿海与矿区"，用斜线区分（要和 Gavin 定图例） |
| E8 | **1648-10-24** | 威斯特伐利亚和约：神圣罗马帝国（内部的主要邦）、瑞典帝国、联省、瑞士独立 | 欧洲 | Cliopatria 1648 帧（看过：帝国内部主要邦国是分开的） | **P4 Cambridge "Europe in 1648"（6968 px）**；P2 Central Europe about 1648 + Treaty Adjustments；P3 `C. 1648 Central Europe (Northern)`；HistoGIS 帝国大区 1648；OHM 54 条 | 示意 | 低。帝国内部几百个单位**不逐个画**：画帝国外框（虚线）+ 约 10 个主要邦，其余归"帝国其他诸侯"一类，正文交代 |
| E9 | **1763-02-10** | 七年战争 / 巴黎和约：英法在北美、印度的格局；殖民帝国 | **世界** | Cliopatria 1763 帧 | **P3 `C. 1763 European colonies and dependencies`（世界，3993 px）**；P2 Struggle for Colonial Dominion 1700–1763、Treaty Adjustments 1713–1763 | 示意 | 中。同 E7，"主张"和"控制"要分开（北美内陆、印度） |
| E10 | **1789-07-14** | 法国大革命前夕：神圣罗马帝国晚期、普鲁士、哈布斯堡、波兰（第一次瓜分后） | 欧洲 | Cliopatria 1788 帧 | P2 Central Europe about 1786；P9 Innes 1789；P4（1789 图待查）；OHM 53 条 | 示意 | 低–中。OHM 没有哈布斯堡的关系，以 Cliopatria 为准 |
| E11 | **1812-06-24** | 拿破仑鼎盛：法兰西帝国、附属国、莱茵邦联、华沙公国 | 欧洲 | Cliopatria 1812 帧 | **P4 French Empire and Central Europe 1811**；P2 Central Europe in 1812 / Europe in 1812；C1 Altenhof 1812（只核对） | 示意 | 低 |
| E12 | **1815-06-09** | 维也纳会议最后议定书 | 欧洲 | **CShapes-Europe**（若 §1.2 核实它从 1815-06 起有数据）；德意志诸邦、意大利诸邦、微型国家用 OHM（CC0，1815 年 73 条，12 条带 CC0 和 Commons 源图） | HistoGIS 1815（Brue 1816 底图）；P2 Treaty Adjustments 1814–15；P3 `C. 1863 Europe (1814-1863)`；P5 1815；C1 Altenhof 1815 | 中–好 | 低。CShapes-Europe 的起点如果是 1816-01-01，就在 label 里写明"据 1816 年初的数据"（只差半年，期间没有边界变化） |
| E13 | **1871-05-10** | 法兰克福条约：德意志帝国（含阿尔萨斯-洛林）、意大利统一（1870-10 并入罗马） | 欧洲 | CShapes-Europe；OHM German Reich r2691465（**1871-05-04 起**，比条约早 6 天，写明） | HistoGIS German Empire 1871；P2 Unification of Germany / Italy；C1 Altenhof 1871 | 好 | 低。帝国宣告日（1871-01-18）那天 OHM 还是北德意志邦联加南德诸邦；**帧放在条约日**，宣告作为事件讲 |
| E14 | **1914-07-28** | 一战爆发；各殖民帝国的顶点 | **世界** | CShapes 2.0（含殖民地；照 ww1 K1 的配方）+ OHM | P2 Europe 1871–1914、Partition of Africa；ww1 的 `geo-K1.png` | 好 | 低。可以直接复用 ww1 的 K1 配方 |
| E15 | **1923-07-24** | 洛桑条约：一战后的新国家（波罗的海三国、波兰、捷克斯洛伐克、南斯拉夫、奥地利、匈牙利、土耳其） | 欧洲 | CShapes 2.0 + OHM（Fiume、Danzig） | **P8 Bacon 1923（LoC，7097 px）**；P2 "Europe at the Present Time"；ww1 K9 | 好 | 低 |
| E16 | **1955-05-15** | 冷战：北约（1949）/ 华沙条约（1955-05-14）、两个德国、奥地利国家条约（05-15） | 欧洲 | CShapes 2.0（FRG / GDR 从 1949 年起）；阵营归属是**实体属性**，不是几何；铁幕 = 两个阵营国界的交界（由数据推出，不另画线） | C13（只核对） | 好 | 低。柏林：CShapes 有没有西柏林要查；没有就用 OHM 或事件点 |
| E17 | **1993-01-01** | 苏联、南斯拉夫解体后；捷克和斯洛伐克分开；马斯特里赫特条约（1993-11-01 生效） | 欧洲 | CShapes 2.0 | C12；NE（今天）对照 | 好 | 低。帧日期改到 1993-11-01，可以和欧盟成立对上（那段时间国界没变） |
| E18 | **今天**（建议 2025-01-01，或写"今天"） | 欧盟 27 国（英国 2020 年退出）、申根、北约扩大；乌克兰战争 | 欧洲 | **NE 5.1.1**；用法律上的国界还是 `_ukr` / `_iso` 视角版，见 §7-1；欧盟成员是实体属性 | CShapes 2019（2019-12-30 那一条）；OHM 2024 年 64 条（有一条 "European Union" 关系，可作欧盟外框的核对） | 好 | **高（立场）**：克里米亚、2022 年以后被占的乌克兰领土、德涅斯特河左岸、阿布哈兹 / 南奥塞梯、北塞浦路斯、科索沃（部分承认），见 §7-1 |
| 可选 O1 | 1453-05-29 | 君士坦丁堡陷落 | 欧洲 + 近东 | Cliopatria 1453 帧 | P2 Ottoman Empire 1451–1481、Central Europe about 1477 | 示意 | 中。**没有同年的欧洲全图**，只能用局部图核对；建议不单独成帧，作为 E5 → E6 之间的事件讲 |
| 可选 O2 | 1942-11 | 二战轴心国控制的顶点 | 欧洲 | 直接复用 ww2 的 K8（`control.json`，已经是 NC-SA） | ww2 的 G14 | 中 | 建议**删**：二战主题已经讲透了，这里放一个"去看二战"的链接；也可以只在章节里用一拍 |
| 可选 O3 | 1960-12-31（或 1975-11-11） | 去殖民化：非洲独立年（或葡萄牙殖民帝国结束） | **世界** | CShapes 2.0（含殖民地） | — | 好 | 低。"殖民帝国"一章的收尾；用不用取决于 spec 的章节划分 |

**数量**：核心 18 个（E1–E18）。题目说"约 15–20 帧"，若要压到 15 帧，优先删 E2（476，风险最高）、E7（1600，与 E6 / E9 重叠）、E11（1812，可以并进 E12 的叙述）。

**施工顺序（照 geo-runbook "先做第一帧和最后一帧"）**：E14（复用 ww1）→ E18（今天，先把立场定下来）→ E8（1648，示意级的样板帧）→ E1 → 其余各帧。第一步照 silk-road 做 Cliopatria 清点（`INVENTORY.md`：每帧每个实体用了哪条记录、什么年份、多大面积）。

---

## 5. 许可策略（`control.json` 只能属于一族）

规则（docs/next-batch.md §三，Gavin 2026-10-26）原文："**同一份派生数据里不能同时混 CC BY-SA 和 CC BY-NC-SA**"。ODbL 衍生的数据库必须按 ODbL 提供，既不能并入 CC BY-SA，也不能并入 CC BY-NC-SA。

**方案 A（建议）：NC-SA 一族，输出 CC BY-NC-SA 4.0**

| 进几何的来源 | 许可 | 能否并入 NC-SA |
|---|---|---|
| CShapes 2.0 / CShapes-Europe | CC BY-NC-SA 4.0 | 同一许可 |
| Cliopatria v0.2.2 | CC BY 4.0 | 可以（BY 的作品可以放进 NC-SA 的改编作品） |
| OHM | CC0（逐条查 `license=*`；这次抽样只有 CC0） | 可以 |
| Natural Earth | PD | 可以 |
| 公有领域地图集的配准描摹（P1–P5、P7–P11） | PD | 可以 |
| 从 Rumsey 扫描描出的几何 | CC BY-NC-SA 3.0（保守口径） | 可以（3.0 → 4.0 同许可升级） |

**不进几何**：所有 CC BY-SA 的 Commons 地图（C1–C8、C11、C13）、Droysen 的 Commons 版、OHM 的 OSM 海岸 way（统一裁到 NE 海岸）、HistoGIS（ODbL / MOSAIC 来源未厘清）。

这和 ww1 / ww2 是同一族，`LICENSE-CONTENT` 与 THIRD-PARTY-NOTICES 的写法照抄 ww2 的账本。

**方案 B（不含 NC，为以后商用留路）：BY 一族，输出 CC BY 4.0**
- 去掉 CShapes 和 Rumsey 扫描。
- 1815–2019 改用：OHM（CC0）+ 公有领域地图集描摹 + HistoGIS（先厘清它的 OSM 部分）+ NE。
- 代价：
  - 1886 年以后失去逐日的、有出处的国界：OHM 的国家关系大多没有 `source`。
  - E14 世界帧的殖民地全靠 OHM 的殖民帝国关系，要逐块核对。
  - 工作量约是方案 A 的两倍。
- **建议不走 B**。除非 Gavin 明确要为商用留路；那样的话，ww1 / ww2 也得一起换。

**方案 C（BY-SA 一族）**：可以把 Altenhof、Petolaszlo 那些地图拿来描，但必须扔掉 CShapes。**不建议**：那些图自己的依据就是有版权的现代地图集，或者"Own work"没写依据，史料价值不比 Cliopatria + Shepherd 高。

**署名义务**：
- Cliopatria：写明 "Cliopatria v0.2.2, Seshat Global History Databank, CC BY 4.0, changes: clipped, simplified, merged"。
- CShapes / CShapes-Europe：两篇引文都要写。
- OHM：CC0，按惯例致谢。
- 公有领域地图：逐条记来源。

---

## 6. 底图：世界还是区域

**建议：世界底图**（`basemap` 不写 `region`，同 ww1 / ww2）。
- **理由**：
  - E6、E7、E9、E14（以及可选的 O3）必须看到美洲、非洲、印度洋和东南亚。
  - "地理大发现"一章要画达伽马、哥伦布、麦哲伦的航线（`movements.json`，过日界线的写法已经有了）。
  - 区域底图会把这些都裁掉；为了这几帧切换底图，引擎目前不支持（一个主题一种底图）。
- **焦点框**（`pipeline.focus`，细简化）：欧洲 + 地中海 + 近东 `[-25, 27, 60, 72]`；世界帧的海外部分走 `coarseKm`。ww1 吃过的教训是 15 km 比 50 km 不容易出自交环，照抄 15 km。
- **预算**：`plannedKeyframes: 18`、`budgetMB: 2.5`（与 ww1 / ww2 一致）。
  - 1815 年以前的帧 holder 少、边界粗，体积主要花在 1648 和 1815 两帧（小邦多）。
  - 世界海岸约 600 KB 是固定成本。
  - 估计成品约 1.6–2.2 MB，待 `simplify.ts` 实测。
- **镜头**：各章用 `camera` 预设，默认放在欧洲；世界帧的章节拉远到全球。缩到最小时世界可见是这个主题需要的效果，与春秋战国不同。
- **古今海岸**：底图是今天的 NE 海岸。荷兰（须德海、圩田）、波河三角洲、威尼斯潟湖、亚速海北岸的古今差别，在阅读说明里写一句，不画古海岸。没有可描的开放数据，也不值得为此投入。

---

## 7. 最难的问题

1. **"今天"的立场（必须由 Gavin 定）**：
   - CShapes 从 2014-03-17 起把克里米亚画进俄罗斯；NE 默认版也是。NE 页面原文："shows de facto boundaries by default according to who controls the territory"。
   - 依 CLAUDE.md "客观、全球视角、不带立场"，建议：
     - 国界按**国际公认**来画（联合国大会 68/262 号决议的立场；NE 的 `_ukr` 或 `_iso` 视角版要实测，看克里米亚归属）；
     - 克里米亚标"2014 年起由俄罗斯控制，大多数国家不承认吞并"，用斜线；
     - 2022 年以后被占的乌克兰领土，**找不到有开放许可、带日期的数据**（ISW、DeepState 都有版权），所以**不画面**，正文用文字和数字说明；
     - 北塞浦路斯、德涅斯特河左岸、阿布哈兹 / 南奥塞梯同样处理；
     - 科索沃画成单独的国家，但注明"部分国家承认"。
   - E17（1993）用 CShapes 没问题，那时克里米亚属乌克兰。
2. **1815 年以前的精度**：
   - Cliopatria 的边是今天的县界拼的，每一帧都是"一个版本"；
   - 公有领域地图集是 1900 年前后的史学认识（有些边界后来被修正，民族主义的着色也要提防，比如 Shepherd 1926 年版里的 "Distribution of Races"，**不用**）；
   - 所以 E1–E11 一律示意，阅读说明照 docs/27 的写法："国界在近代以前多半不是一条线"。
3. **神圣罗马帝国怎么画**：几百个单位，按帝国大区画也不对（帝国大区不是政权）。建议：
   - 帝国外框（虚线）+ 约 10 个主要邦（哈布斯堡世袭领地、勃兰登堡-普鲁士、萨克森、巴伐利亚、普法尔茨、几个大主教区）+ "其他帝国诸侯"一类；
   - 帝国外框来自 Cliopatria 或 OHM 的 Holy Roman Empire 关系，两者互相核对。
4. **殖民地"主张"和"控制"**：
   - 16–18 世纪美洲内陆、印度、非洲内陆的"殖民地"多是名义主张；
   - Cliopatria、Shepherd、Johnston 都按主张画；
   - 建议图例分"控制"（实色）和"主张 / 名义"（斜线），具体用哪种表现要和引擎的 `certainty` 字段对齐（引擎缺口待 spec 列）；
   - 写法要全球视角：原住民政体（易洛魁联盟、阿兹特克、印加、莫卧儿、马拉塔）在 Cliopatria 里有记录的也画，不只画欧洲人的领地。
5. **CShapes-Europe 没有下载核实**：1816–1885 是不是逐邦都有、依据什么底图，都不知道。如果不行，E12、E13 退回"OHM + HistoGIS 核对 + Shepherd 描摹"。

---

## 8. 没能核实的（施工前必须补）

1. CShapes-Europe：下载（4.6 MB），看起始日期、单位划分、依据，确认页面许可也覆盖它（页面的许可句只写了 "CShapes"）。
2. Cliopatria v0.2.2：下载（47 MB zip），逐帧逐实体清点（照 silk-road 的 `inventory.ts`）。
3. HistoGIS：写信问 ACDH，OSM / MOSAIC 衍生的几何是哪几个单位；否则只作核对。
4. NE `_ukr` / `_iso` 视角版里克里米亚、北塞浦路斯、科索沃的归属（下载 4.9 MB 实测）。
5. Shepherd 1926 年版各图的实际图面（只读了 OCR 目录）；Cambridge Modern History Atlas 的图目；Poole / Johnston 图在 Commons 上"数字增强"的程度。
6. Perry-Castañeda（被拦截）上 Shepherd、Cambridge 的高清单图；Library of Congress 地图检索。
7. Commons `Map of the Roman Empire during Trajan.png`（CC0，6500×5000）的依据。
8. GeaCron 的 terms 页面（重定向循环）、Chronas 的数据许可：结论已经是"不用"，补查只为把记录写全。
9. CShapes 有没有西柏林这个单位（E16）。

## 9. 本次读过的页面（2026-12-07）

- Cliopatria：GitHub 仓库（README、LICENSE.md、releases API、`original_map_images/` 列表与 5 张帧图）
- CShapes：https://icr.ethz.ch/data/cshapes/ （许可、文件列表，HEAD 取大小）；本地 `scripts/geo/ww2/raw/cshapes-2.0.geojson`
- OHM：https://www.openhistoricalmap.org/copyright ；Overpass 查询（见文首）
- HistoGIS：平台首页、source 142 / 160 页、API（tempspatial-simple 全量元数据）、github.com/acdh-oeaw/histogis-data 的 LICENSE / README
- Natural Earth：admin-0 下载页、terms-of-use 页；naciscdn 的 HEAD；本地 world-atlas 2.0.2 点测
- aourednik/historical-basemaps：GitHub API、README、`index.json`
- Euratlas：euratlas.com 首页、`shop/conditio.htm`、eshop 商品页、Stanford purl rj929ps0145
- Centennia：historicalatlas.com；Running Reality：datausepolicy.jsp；GeaCron 首页页脚；Chronas 网站与 GitHub；CLIO-INFRA 首页
- David Rumsey：https://www.davidrumsey.com/about （CC BY-NC-SA 3.0 链接）
- Internet Archive：advancedsearch（Shepherd、Putzger、Spruner、Poole、Cambridge、Droysen）与 7 个条目的 metadata；Shepherd 1926 的 OCR 全文（读目录）
- Commons API：Shepherd 分类（210 个文件）、约 70 个具体文件的许可、尺寸、描述和 2 份 wikitext
- 搜索摘要（未直接打开原页）：MOSAIC 条款、HGIS Germany 的 Harvard EULA、GeaCron 第三方介绍
