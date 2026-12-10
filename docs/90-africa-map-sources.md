# 90 附 · 非洲版图的变迁（约前 1000 → 2025）地图来源实查

2026-12-11 实查，供 `africa-states`（docs/90-africa-content-spec.md）施工用。体例照 docs/85 附（欧洲）与 docs/86 附（亚洲三区）。

**查法**：
- **Cliopatria v0.2.2**：读仓库里 europe-states 已下载的全量文件 `scripts/geo/europe-states/raw/cliopatria/cliopatria.geojson`（177,317,136 字节；zip 47,151,553 字节）。在会话 scratchpad 建索引：外框 [−20, −36, 52, 38] 内 4,044 条记录，再用"非洲陆地"判定（红海、西奈、地中海岛屿、伊比利亚南岸排除）筛出顶点 > 5% 落在非洲的 **1,853 条**；按 38 个样本年份列出政体与面积；对约 90 个"城市 × 年份"做点落多边形测试（下文"点测"）；按名称关键词检索约 70 个非洲政体。
- **CShapes 2.0**：读 `scripts/geo/europe-states/raw/cshapes-2.0.geojson`，列出非洲的全部单位（75 个，280 段），对 35 个地点 × 若干日期点测。
- **OpenHistoricalMap**：Overpass（`overpass-api.openhistoricalmap.org`，数据时间戳 2026-12-10T19:34Z）取外框内全部 `boundary=administrative`、`admin_level` 1–4 的关系，`out tags center`，用中心点筛出非洲 **1,573 条**（1 级 681、2 级 704、3 级 52、4 级 136）；按 32 个样本年份过滤；对 11 个关键关系取外包框（`out bb`）。
- **Natural Earth**：读本地 `ne_10m_admin_0_countries`、`ne_10m_admin_0_disputed_areas`、`ne_10m_admin_1_states_provinces`，点测 17 个争议地点，列出 13 国的一级行政区。
- 许可一律读页面原文（引号里是原文）。Internet Archive 用 `advancedsearch` 与 `metadata`，Shepherd 1926 读 OCR 全文；Commons 用 API 读 `LicenseShortName`、作者、尺寸（一次被限流 429，退避后重试成功）。
- 近期事实（索马里兰、西撒哈拉、苏丹）只用搜索摘要，见 §8。

**没有下载新的数据集或扫描图**。临时文件只在会话 scratchpad，仓库里只写了本文件和 spec。

"核实"一栏：**是** = 读到许可原文，并实际看过数据或图面；**许可是** = 读到许可，数据或图没细看；**部分** = 只来自搜索摘要或目录；**否** = 没查到。

---

## 0. 结论先说

1. **主干仍是四件套（Cliopatria + CShapes + OHM + Natural Earth），同属 CC BY-NC-SA 4.0 一族**，但非洲的洞比欧洲、亚洲都大：
   - **北非、尼罗河谷、萨赫勒、埃塞俄比亚**：Cliopatria 从前 1000 年（库施）到 1880 年代逐世纪都有，足够做示意帧。
   - **赤道以南与几内亚湾沿岸，1880 年以前**：Cliopatria 只有刚果王国（1440–1669）、隆达、伊默里纳、奥约、阿散蒂、开普殖民地等少数几个。**完全没有**：基尔瓦等斯瓦希里城邦、大津巴布韦、穆塔帕、贝宁王国、达荷美、豪萨诸城邦、布干达、莫西、阿朱兰。**OHM 补了一部分**：大津巴布韦（1290–1449，出处 Huffman 1997）、穆塔帕、托尔瓦、罗兹维、刚果诸国 / 恩东戈 / 马坦巴 / 隆达 / 卢巴（出处 Thornton 2020）、加纳（Levtzion 1973）、达荷美、卢旺达、沃洛夫诸国、伊默里纳、索科托。
   - **1886 年以后 CShapes 很好**（75 个非洲单位，殖民地逐段），**但它画的是条约 / 法理边界**：1890 年的阿散蒂已画进"Ghana"、1975 年以后的西撒哈拉全画给摩洛哥、1936—1941 年埃塞俄比亚仍是"Ethiopia"、马赫迪国家（1885—1898）一块空白、苏丹 1899 年才出现。按"颜色 = 实际控制"要逐帧改，见 §1.2 与 §7。
2. **公有领域地图集比亚洲好**：Hertslet《The Map of Africa by Treaty》（1894 / 1896 / 1909 三版，Internet Archive 与 Commons 都有，1909 年版附图 8776×9562 px）、Keltie《The Partition of Africa》（1893 / 1895）、Shepherd 1911 / 1926 的"The Partition of Africa"（第 174–175 页，带苏伊士与布尔共和国插图），加上 CIA 1940 年代的利比亚、非洲之角地图（DPLA，PD，4400–12600 px）。它们覆盖的是 1884 年以后；**殖民前的非洲没有可配准的公有领域地图**，只能靠 Cliopatria / OHM，一律示意。
3. **排除**：AWMC 古代地理数据（ODbL）、Commons 上大批 CC BY-SA 示意图（"Colonial Africa 1913"、"Scramble for Africa 1880–1913"、库施、西撒哈拉护堤图等）、GADM、ACLED / ISW 一类冲突控制区地图、联合国制图科地图。**OHM 里以 Commons BY-SA 图或维基百科插图为 `source` 的关系（迦太基 7 段、索科托、富塔托罗、里夫共和国等）也只作核对**。
4. **许可策略照欧洲方案 A**：`control.json` 一份派生文件，CC BY-NC-SA 4.0。
5. **底图建议世界底图**（理由在 spec 决策 5：大西洋、印度洋奴隶航线与宗主国），焦点框 [−20, −36, 52, 38]；没有跨日界线问题。若改用区域图版，建议 bounds [−30, −40, 65, 42]。
6. **帧数**：核心 20 帧（K0、K2–K10、K12–K21），K1（前 200）、K11（1830）可选。逐帧见 §4。
7. **争议区的数据其实够**：Natural Earth 默认版把西撒哈拉按护堤分成"摩洛哥管辖"与"自治（波利萨里奥）"两块，把索马里兰单列，伊莱米、哈拉伊卜、比尔泰维勒、阿卜耶伊都有单独多边形和"Admin. by X; Claimed by Y"说明。难的是 2023 年以后的变化（苏勒地区、苏丹战争），见 §7。

---

## 1. 矢量数据集

### 1.1 Cliopatria v0.2.2（Seshat，CC BY 4.0）

- 许可原文（GitHub `LICENSE.md`，2026-12-11 读）："This data is licensed under a Creative Commons Attribution 4.0 International License, which permits use, sharing, adaptation, distribution and reproduction in any medium or format, as long as you give appropriate credit …"。README："from 3400BCE to 2024CE"。发布：v0.2.2 2026-11-25（GitHub API）。**核实：是。**
- **按样本年份**（非洲份额 > 5% 的记录数；括号为记录总面积、非洲顶点比例）：

| 年 | 数 | 主要政体（节选） | 观感 |
|---|---|---|---|
| −1000 / −800 | 2 / 5 | 库施（336k）、埃及第 21—23 王朝、腓尼基 | 只有尼罗河谷 |
| −500 | 3 | 阿契美尼德（含埃及）、库施、迦太基（124k） | 可做 K0 |
| −300 / −200 | 4 / 6 | 库施、托勒密、迦太基、昔兰尼加；−200 加罗马共和国、毛里塔尼亚、努米底亚（−197 起） | 可做 K1 |
| 1 / 150 | 5 / 4 | 罗马、库施、阿克苏姆（97k）、毛里塔尼亚（到 42 年）、纳巴泰 | **加拉曼特人没有**（点测加拉马 1、150 年空） |
| 350 / 500 | 5 / 7 | 罗马 / 东罗马、诺巴提亚、马库利亚、阿勒瓦、阿克苏姆；500 年汪达尔王国（248k） | 罗马—柏柏尔诸王国没有 |
| 700 / 800 / 900 | 6 / 10 / 10 | 倭马亚 / 阿拔斯、鲁斯塔姆、阿格拉布、伊德里斯、巴尔加瓦塔、内库尔、图伦、马库利亚、阿勒瓦、阿克苏姆；**加纳帝国 793 起** | 好 |
| 1000 / 1100 / 1200 | 8 / 10 / 8 | 法蒂玛、阿尔摩拉维德（1,872k）、阿尔摩哈德、阿尤布、加纳、塔克鲁尔、加涅姆（20k）、扎格维（15k）、马库利亚、阿勒瓦 | **伊弗里奇亚 1100 年近乎空**：齐里王朝只有 30k（点测凯鲁万 1100 空） |
| 1300 / 1400 | 10 / 10 | 马里（973k）、马穆鲁克、马林、哈夫斯、扎亚尼、埃塞俄比亚、伊法特、加涅姆、马库利亚、阿勒瓦 | 好；赤道以南全空 |
| 1500 | 15 | 桑海（630k）、马里残部、博尔努、瓦塔斯、哈夫斯、马穆鲁克、埃塞俄比亚、阿达勒、刚果（132k）、丰吉前身、葡萄牙据点 | 好 |
| 1600 | 11 | 奥斯曼、萨阿德、丰吉、埃塞俄比亚、博尔努、刚果、马里残部；西属 / 葡属据点 | **点测阿尔及尔 1600 空**（奥斯曼记录未覆盖；阿尔及尔摄政国 1706 起） |
| 1700 / 1750 / 1800 | 22 / 26 / 26 | 奥斯曼、阿拉维摩洛哥、丰吉、达尔富尔、瓦达伊、博尔努、埃塞俄比亚、奥约、阿散蒂（1702 起）、隆达（1709 起）、班巴拉、伊默里纳（1792 起）、荷属 / 英属开普、葡属、阿曼 | 好；**1800 年葡萄牙记录覆盖到莫桑比克内陆**（宣称多于控制，§7） |
| 1830 / 1850 / 1870 / 1880 | 31 / 28 / 29 / 28 | 穆罕默德·阿里王朝 / 赫迪夫埃及（1880 年 3,001k）、索科托、伊默里纳、祖鲁兰（26k）、德兰士瓦、奥兰治、利比里亚、桑给巴尔（1856 起，只有岛）、马吉尔廷、霍比亚、法属非洲、英属开普 | 好 |
| 1885 / 1890 / 1900 | 31 / 28 / 20 | "British Africa""French Africa""German Africa""Belgian Congo""Italian Africa" 等大块 + 马赫迪国家（1890–1899，2,327k）、索科托、埃塞俄比亚、瓦达伊、阿散蒂 | 殖民地按宗主国合并；1885 年已画出德属非洲 803k（宣称） |
| 1914—2020 | 13—53 | 殖民帝国 → 各独立国家 | **年份粗**：卢旺达、布隆迪 1963 起（实际 1962）；**1976 年以后西撒哈拉一片空白**（点测阿尤恩、达赫拉、提法里提都空）；索马里兰没有；莫桑比克 1976 起 |

- **名称检索**：有 Kush（−1000…346）、Carthage（−650…−145，26 段）、Numidia、Mauretania、Axum（−50…946）、Nobatia / Makuria / Alodia、Vandal Kingdom、Ghana Empire（793–1201）、Sosso、Mali（1236–1611）、Songhai（1463–1608）、Kanem（1072–1384，一段 20k）、Bornu（1385–1884）、Ethiopian Empire（1272–1935，1942 起 "Ethiopia"）、Adal、Kingdom of Kongo（1440–1669）、Funj、Darfur（1609–1876）、Oyo（1609–1835）、Ashanti（1702–1884+）、Lunda、Bamana、Merina、Sokoto、Massina、Zululand（1820–1897）、Zanzibar（1856–1889）、Mahdist State（1890–1899）、Republic of the Rif（1922–1925）、Rhodesia（1967–1978）。**没有**：大津巴布韦、穆塔帕、基尔瓦、贝宁王国、达荷美、豪萨诸国、布干达、布尼奥罗、卢巴、恩东戈、图库勒尔、萨摩里、莫西、阿朱兰、西撒哈拉 / 撒哈拉民主共和国、索马里兰、比夫拉、加丹加。
- **点测**（节选）：麦罗埃 −300 → 库施；纳帕塔 −700 → 库施；孟菲斯 −700 → 库施（第 25 王朝，正确）；底比斯 −670 → 新亚述（正确）；阿克苏姆 350、阿杜利斯 500 → 阿克苏姆；昆比萨利赫 1000 → 加纳；尼亚尼、廷巴克图 1330 → 马里；杰内 1300 → 马里、1500 → 桑海；加奥 1500 → 桑海；廷巴克图 1595 → 萨阿德（正确），1650 起空；姆班扎刚果 1550 → 刚果；贡德尔 1700 → 埃塞俄比亚；库马西 1750、1800 → 阿散蒂；**阿波美 1800 → 奥约**（达荷美 1730—1823 向奥约纳贡，记录把它并进奥约）；**奥约旧城 1750 空**（奥约多边形只有 44–88k，位置要核）；卡诺 1400—1800 空、1850 → 索科托；乌隆迪 1870 → 祖鲁兰；桑给巴尔 1860 → 桑给巴尔；恩图曼 1890 → 马赫迪国家；哈勒尔 1880 → 赫迪夫埃及；阿杜瓦 1896 → 埃塞俄比亚；马萨瓦 1870 → 埃及、1890 → 意属；阿斯马拉 1936 → 意属、1952 → "British Africa"、1960 / 1990 → 埃塞俄比亚、1993 → 厄立特里亚；**亚的斯亚贝巴以北默克莱 1936、1940 → 意属非洲**（意大利占领期，可用）；哈尔格萨 1991、2000 → 索马里；伊莱米 2020 → 肯尼亚；哈拉伊卜 2020 → 埃及；比尔泰维勒 2020 → 苏丹（与 NE 不同）。
- **海岸太粗**：迦太基城（−300）、大莱普提斯（150）、马普托（1900—1976）的海边点测落空，内陆几公里就有。合成时照常沿 NE 海岸裁剪（管线做），不是数据洞。
- **标签问题**：Cliopatria 把 1814—1855 年阿曼治下的斯瓦希里海岸命名为 "Omani Slave Coast"，**不用这个名字**，label 写"阿曼治下的斯瓦希里海岸"。
- **精度**：同欧洲，多边形由今天的行政区拼成；**1880 年以前一律 `certainty: approximate`**。

### 1.2 CShapes 2.0（ETH ICR，CC BY-NC-SA 4.0）

- 页面原文（https://icr.ethz.ch/data/cshapes/，2026-12-11 读）："CShapes by Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch is licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License"；覆盖 "the borders and capitals of independent states and dependent territories from 1886 to 2019"。**核实：是**（数据本地实读）。
- **非洲单位**（75 个，节选；日期为 CShapes 起止）：1886-01-01 起就有的：几内亚比绍、赤道几内亚、塞内加尔、利比里亚、塞拉利昂、黄金海岸（"Ghana"）、德属多哥、德属喀麦隆、加蓬、法属刚果、**刚果（自由邦 → 比属 → 扎伊尔，同一 gwcode 490）**、英属索马里兰（到 1960-06-30）、吉布提、埃塞俄比亚、厄立特里亚、安哥拉、莫桑比克、开普、纳塔尔、德兰士瓦、奥兰治（四者到 1910-05-29）、纳米比亚、莱索托、博茨瓦纳、马达加斯加、摩洛哥、西属西非（到 1958）、阿尔及利亚、突尼斯、埃及、拉各斯、油河保护国、英属贝专纳。之后出现的：肯尼亚 1888-10、津巴布韦（罗得西亚）1889、科特迪瓦 1889、冈比亚 1889、意属索马里 1889-11、**桑给巴尔 1890-07 至 1964-04**、坦噶尼喀 1891、马拉维 1891、几内亚 1894、乌干达 1894、贝宁（达荷美）1895、斯威士兰 1895、法属西非 1895—1904、南北尼日利亚 1899—1913、**苏丹 1899-01-19**、东北 / 西北罗得西亚 1900—1911、乍得 1900、毛里塔尼亚 1904、马里 1905、尼日尔 1905、中非 1906、南非 1910-05-31、赞比亚 1911、**利比亚 1912-10-18**、西属摩洛哥 1912—1956、尼日利亚 1914、上沃尔特 1919、喀麦隆 1919、英属喀麦隆 1919—1961、卢旺达—乌隆迪 1920—1962、多哥与英属多哥 1922、科摩罗 1946、罗得西亚—尼亚萨兰联邦 1953—1964、西班牙撒哈拉 1958—1975-11-13、索马里 1960-07-01、卢旺达与布隆迪 1962-07-01、**南苏丹 2011-07-09**。
- **点测出的陷阱**（全部要在 SOURCES-GEO.md 写明，§7 给处理）：

| 地点 · 日期 | CShapes 给的 | 实际控制 | 处理 |
|---|---|---|---|
| 库马西 1890 | Ghana（黄金海岸） | 阿散蒂王国（1896 / 1901 年才被英国控制） | K13 叠加 Cliopatria 阿散蒂 |
| 索科托、廷巴克图、库卡瓦 1890 | 空 | 索科托哈里发国、图阿雷格 / 图库勒尔、博尔努 | K13 叠加 OHM / Cliopatria |
| 恩图曼 1886、1898 | 空 | 马赫迪国家 | K13 用 Cliopatria 马赫迪国家 |
| 乌隆迪 1886、1890 | 空 | 祖鲁兰（1887 年英国吞并） | 用 OHM "Zululand" 1887–1897 |
| 坎帕拉、阿波美 1890 | 空 | 布干达、达荷美 | 达荷美用 OHM；布干达画地点 |
| 埃塞俄比亚 1936—1941 | Ethiopia | 意大利占领（不完整） | K15 用 Cliopatria 意属非洲 / OHM "Italian Ethiopia" |
| 阿斯马拉 1953 起 | Ethiopia | 1952 联邦、1962 吞并 | 照画，label |
| 阿尤恩 1975-12 至 2019 | Morocco | 1975—1976 西班牙撤离；1976 起摩洛哥管辖护堤以西 | K19 起用 NE 两块 |
| 达赫拉 1977 | Mauritania；1979-09 起 Morocco | 正确（1976—1979 毛里塔尼亚） | 无帧落在这段，正文写 |
| **提法里提 1990、2019** | **Morocco** | **波利萨里奥控制（护堤以东）** | 用 NE "W. Sahara" 自治块 |
| 哈尔格萨 1995、2019 | Somalia | 索马里兰 | 用 NE Somaliland |
| 温得和克 1920—1989 | Namibia（单列） | 南非统治 | holder = south-africa，label |
| **鲸湾 1990-06** | Namibia | 南非（到 1994-03-01） | 无帧落在这段（K19 是 1994-05），正文写 |
| 奥祖 1980、1990 | Chad | 利比亚控制（1973—1994） | 无公有领域几何，label / 正文 |
| 巴卡西 2000 | Cameroon | 尼日利亚管辖到 2008 | 正文 |
| 巴德梅 1999、2005 | Eritrea | 2000 年后埃塞俄比亚管辖 | 正文 |
| 伊夫尼 1960、1970 | Morocco | 西班牙到 1969 | K17 用 NE / OHM 补一小块或 label |
| 丹吉尔 1930 | Spanish Morocco | 国际共管区 | label |
| 库夫拉 1900 | Egypt | 赛努西教团 | K13 / K14 利比亚内陆 label |
| 姆马巴托 1980 | South Africa | 博普塔茨瓦纳（名义独立，南非控制） | 照画，正文 |
| 埃努古 1968 | Nigeria | 比夫拉 | `datedLayers` |
| 休达、马约特 | 空（不画欧洲国家的非洲领地） | 西班牙、法国 | 用 NE |
| 1942 年各地 | 战前法理状态 | 北非战场、维希 / 自由法国 | 无帧落在 1940—1943 |

### 1.3 OpenHistoricalMap（CC0）

- 版权页原文（https://www.openhistoricalmap.org/copyright，2026-12-11 读）："Except where otherwise noted, OpenHistoricalMap data is dedicated to the public domain under a Creative Commons CC0 dedication."。Overpass 返回头同样写 "The data is made available under CC0."。**核实：是。**
- 非洲 1,573 条关系里 `license=*` 只有 `CC0-1.0`（35 条），**没有 BY-SA**；带 `source*` 标签的 232 条。最常见的 `source`：Hammond's Atlas of the Modern World 1917（19，PD）、Commons `Africa1910s.jpg`（19）、Commons `AOFMap1936.jpg`（11）、维基百科马穆鲁克插图（9）、mapwarper 配准图（8）、**Commons `Carthaginianempire.PNG`（7，迦太基全部 7 段）**、Commons `Algérie_1830-1930.JPG`（6）、DPLA "North Africa or Barbary I, Morocco"（6，PD）、Tsoupra 等 2022（刚果陶器论文，6）、worldstatesmen（5）、Bartholomew 1898 南非图（4，PD）、Leventhal 地图中心（4 + 3）、Thornton 2020（多条）。
- **用法规则**（同 docs/86 附 §1.3，再加一条）：`source` 是公有领域地图或学术著作的 → 可作主源（示意）；没有 `source` 的 → 只作第二来源；**`source` 是 Commons CC BY-SA 图或维基百科插图的 → 只作核对**（OHM 自称 CC0，但描自 BY-SA 图的几何，按"不描 BY-SA 进几何"的规矩一样对待）。
- **按年份有效的 1–2 级关系**（节选）：

| 年 | 数 | 内容 | 观感 |
|---|---|---|---|
| −800 / −300 | 1 / 3 | 迦太基（BY-SA 出处）、马塞西利 / 马西利 | 只作核对 |
| 500—1200 | 2—6 | 加纳（0200–1250，Levtzion）、马库利亚、阿克苏姆（632–960）、加涅姆—博尔努（0700–1380）、阿格拉布、刚果诸国早期（Thornton） | 补加涅姆早期 |
| 1300 / 1400 | 12 / 16 | **大津巴布韦（1290–1449，Huffman 1997）**、刚果与其属邦（Thornton）、卢旺达（1400 起，无出处）、沃洛夫帝国 | **K6 的赤道以南靠它** |
| 1500 / 1600 | 37 / 42 | **穆塔帕（1450–1760，Huffman）、托尔瓦**、恩东戈、马坦巴、本格拉、卡孔戈、恩戈约、桑海（1430–1591，无出处）、达荷美（1600–1894，无出处）、伊默里纳、洛安果、沃洛夫诸国（巴奥尔、卡约尔、萨卢姆、辛、瓦洛、伍利）、阿尔及尔摄政国、葡属据点 | 好 |
| 1700—1880 | 42—53 | 罗兹维（1681–1822，Huffman）、卢巴（1700–1800，Thornton）、隆达（1625–1719，Thornton）、库巴、布隆迪、富塔托罗（BY-SA 出处）、索科托（1804–1903，维基百科出处）、各殖民据点、德兰士瓦、奥兰治 | 好 |
| 1890 / 1900 / 1914 | 63 / 63 / 55 | 殖民单位逐个（刚果自由邦、德属东非、意属厄立特里亚、帝国英属东非公司、巴罗策兰……），埃塞俄比亚帝国（1889–1936，Hammond 1917） | 与 CShapes 对得上 |
| 1936 / 1945 | 50 / 53 | **"Italian Ethiopia" 1936-05-09—1941-11-27（4 级）**、意属东非、英管厄立特里亚 / 利比亚 / 索马里兰、"Ethiopia (1942–1952)" | K15、K16 好用 |
| 1968 | 50 | **"Biafra" 1967-05-30—1970-01-15**（外包框 5.32–9.49°E、4.22–7.10°N = 宣布独立时的东区） | `datedLayers` |
| 1975—2025 | 53—56 | 各国；**"Sahrawi Arab Democratic Republic" 1976-02-27 起（3 级），外包框 = 整个西撒哈拉**（关系说明原文："Spain gave this country independence in 1976, but they only effectively control the eastern fifth"）——画的是主张不是控制，不用；**"Somaliland" 1991-05-18 起（4 级）**；特兰斯凯 1976—1994；卡宾达 | 争议区用 NE（§7） |

- 缺：贝宁王国、奥约（OHM 也没有）、布干达、斯瓦希里城邦（只有 1505–1512 年"Portuguese Kilwa"）、马赫迪国家、萨摩里、图库勒尔、加丹加、北非 1250 年以前除阿格拉布外几乎全空。

### 1.4 Natural Earth 5.1.1（公有领域）

- 争议区页面原文（2026-12-11 读）："Natural Earth shows de facto boundaries by default according to who controls the territory"；该层摘要 "Kashmir to the Elemi Triangle, ~100 features"，版本 5.1.1（边界线 5.1.0）。条款原文（docs/85 附已读）："All versions of Natural Earth raster + vector map data found on this website are in the public domain"。**核实：是。**
- **非洲的争议区多边形**（`ne_10m_admin_0_disputed_areas`，实读）：

| NAME / BRK_NAME | NOTE_BRK | 用法 |
|---|---|---|
| Kenya / Ilemi Triangle | "Admin. by Kenya; Claimed by South Sudan" | 涂肯尼亚 + label |
| Somaliland / Somaliland | "Self admin.; Claimed by Somalia" | holder `somaliland` |
| Morocco / W. Sahara | "Admin. by Morocco; Claimed by Western Sahara" | 护堤以西，涂摩洛哥 + 斜线 + label |
| W. Sahara / W. Sahara | "Self admin.; Claimed by Morocco" | 护堤以东，holder `polisario` |
| Sudan / Abyei | "Admin. by Sudan; Claimed by South Sudan" | 涂苏丹 + label |
| Bir Tawil | "Between Egypt and Sudan" | 不涂色 |
| Halayib Triangle | "Admin. by Egypt; Claimed by Sudan" | 涂埃及 + label |
| Mayotte | "Admin. by France; Claimed by Comoros" | 涂法国 + label |
| Ceuta、Melilla、Peñón de Vélez、Alhucemas、Chafarinas、Perejil | 西班牙管辖，后四个 "Claimed by Morocco" | 涂西班牙（多数太小，只作点） |
| Juan de Nova、Europa、Bassas da India、Glorioso | "Admin. by France; Claimed by Madagascar" | 太小，只在正文 |
| Mbane Island | "Admin by Gabon; Claimed by Equatorial Guinea" | 2025 年 5 月国际法院判决（需核实）后，正文一句 |

- **`ne_10m_admin_0_countries` 点测**：阿尤恩、斯马拉、达赫拉 → Morocco；提法里提、比尔拉赫卢、阿格瓦尼特 → Western Sahara；哈尔格萨、**拉斯阿诺德**、埃里加沃 → Somaliland；伊莱米 → Kenya；哈拉伊卜 → Egypt；比尔泰维勒 → "Bir Tawil"；阿卜耶伊、卡菲亚金吉 → Sudan；巴德梅 → Eritrea；巴卡西 → Cameroon。Somaliland 属性 `FCLASS_ISO: Unrecognized`、`TYPE: Sovereign country`、`NOTE_ADM0: Disputed`；Western Sahara `TYPE: Indeterminate`、`FCLASS_ISO: Admin-0 dependency`。
- **一级行政区**（`ne_10m_admin_1_states_provinces`）可拼出的历史单位：苏丹的 Central / Eastern / North / Southern / Western Darfur 五州（= 1916 年前的达尔富尔苏丹国大致范围，也是 2025 年快速支援部队控制区）；刚果（金）旧 11 省里的 "Katanga" 与 "Kasaï-Oriental"（≈ 1960—1963 年加丹加、南开赛）；尼日利亚 37 州（东区 ≈ 比夫拉，但 OHM 已有现成关系）；埃及的北西奈、南西奈（西奈 1967—1982）。都是公有领域，用作 `approximate`。
- **注意**：NE 是 2022 年前后的数据，2023 年以后的变化（苏勒、苏丹战争）不在里面。

### 1.5 美国国务院 LSIB（CC0）

- 沿用 docs/86 附 §1.5 的记录（data.gov，CC0，"They do not necessarily reflect de facto limits of control."，v11.4 2025-02-24）。本次没有再打开。**核实：许可是（据 docs/86 附）/ 数据未看。** 用途：K21 的法理口径第二来源（西撒哈拉、索马里兰按美国政府政策怎样编码，施工时看 RANK / STATUS）。

### 1.6 其他数据集（结论：不用或只核对）

| 来源 | 证据 | 核实 | 结论 |
|---|---|---|---|
| **AWMC geodata**（Ancient World Mapping Center，GitHub） | 页面原文："The GeoJson files are offered under the ODC Open Database License"；数据派生自 Barrington Atlas；只有海岸、河流、道路、地区名，没有政区层 | 是 | **不用**（ODbL 相同方式共享，与 NC-SA 一族冲突；也没有罗马行省面） |
| GADM | 许可只允许学术非商业使用、禁止再发布（docs/85 附已排除） | 许可是 | 不用 |
| ACLED、ISW / Critical Threats、Sudan War Monitor 等控制区地图 | 条款限制再发布 / 有版权 | 部分 | 不用；苏丹、萨赫勒、刚果东部的控制区只写文字 |
| historical-basemaps、Euratlas、GeaCron、Centennia | 同 docs/85 附 §1.6 | — | 不用 |
| 联合国制图科（MINURSO 部署图、苏丹、索马里各图） | 联合国版权，页面一般写"may not be reproduced without permission"（本次未逐张读） | 否 | 只核对 |

---

## 2. 公有领域地图集（P 系列，配准描摹 / 第二来源）

版权口径同 docs/85 附 §2：1930 年及以前出版、作者去世超过 70 年的，美欧两边都过期；美国政府作品是公有领域。

| P# | 地图集 / 文件 | 扫描来源 · 尺寸 · 许可原文 | 与本题相关 | 核实 | 用法 |
|---|---|---|---|---|---|
| P1 | **Hertslet, *The Map of Africa by Treaty*（HMSO，1894；第 2 版 1896；第 3 版 1909，Brant 与 Sherwood 修订，3 卷）** | IA `mapofafricabytr01hert` / `…tre02hert` / `…tre03hert`（1909，500 / 584 / 622 页，元数据："Not in copyright. The Library knows of no copyright restrictions on this item."）；`mapafricabytrea01britgoog`（1894）、`mapofafricabytre02hertuoft`（1896）；Commons `Africa 1909, Edward Hertslet (Map of Africa by treaty, 3rd edition).jpg`（8776×9562，"Public domain"）、LOC 分图 `The map of Africa by treaty LOC 99446110-25.tif`（3957×10618，PD）等 | 1909 年全非洲殖民边界总图 + 各条约附图；Hertslet 1824–1902 | 是（许可、尺寸）/ 图面未逐张看 | **K13、K14 的第二来源**；殖民边界在两版之间的变化（1896 → 1909）可逐条对照 |
| P2 | **Keltie, *The Partition of Africa*（Stanford，1893；第 2 版 1895）** | IA `partitionofafric00kelt`（1893）、`partitionofafri00kelt`（1895，624 页）；Keltie 1840–1927 | 书中多幅"瓜分各阶段"地图 | 许可是（作者 1927 年卒，1895 年出版，按口径已过期；IA 未写权利声明）/ 图面未看 | K13 核对；1895 年的"势力范围"与实际控制的区别在图例里 |
| P3 | **Shepherd, *Historical Atlas*（1911；1926 年版）** | IA `historicalatlas0000will`（1926，OCR 已读）、`bub_gb_6Zc9AAAAYAAJ`（1911，"publicdomain/mark/1.0"）；Commons 上有 1911 版 "Partition of Africa" 的局部（BPL m0612008：蒙巴萨、摩加迪沙、亚的斯亚贝巴细部） | 1926 OCR 目录核实：Rome and Carthage at the Beginning of the Second Punic War, 218 B.C.（含迦太基城平面）；The Persian Empire about 500 B.C.；The Califate in 750；Principal Seats of War 1740–1763（插图 West Africa）；Napoleon's Campaign in Egypt；**The Partition of Africa（第 174–175 页；插图：The Suez Canal and Lower Egypt、The Boer Republics till 1902）**；参考书目列了 Hertslet 与 Keltie | 是（目录）/ 图面未看 | K0、K1、K2、K4、K14 的第二来源 |
| P4 | **CIA / 国务院 1940 年代地图（NARA → DPLA → Commons）** | `Boundaries of Libya - DPLA - 537dd…jpg`（4440×4506，1947，"Public domain"）；`Ethiopia- Eritrea- and British, French, and Italian Somaliland - DPLA - 90e5b…jpg`（8404×12579，1949，PD）及同名 3 张；`Sketch Map of British Somaliland - DPLA`；`French Somaliland- Status of Boundaries - DPLA`；`Madagascar Political Divisions - DPLA` | 1940 年代非洲之角、利比亚 | 许可是 / 图面未看 | K15、K16 第二来源；索马里兰—埃塞俄比亚 "Haud" 边界的历史画法 |
| P5 | Hammond's Atlas of the Modern World 1917、Bartholomew 1898 南非图 | OHM 已作 `source`（§1.3） | 1914 帧、南非 | 部分 | 通过 OHM 间接用 |
| P6 | 美国陆军地图局（AMS）1:1,000,000 非洲图幅、Perry-Castañeda 的 CIA 非洲政区图（1960—2000 年代） | maps.lib.utexas.edu（PD，美国政府作品） | 独立后各帧 | 否（本次未去；前几次调研 PCL 被反爬拦） | 备用 |

**没找到**：殖民前非洲任何可配准的公有领域地图（16—18 世纪欧洲人的非洲图内陆多是想象，**不能用作版图来源**，只能作"欧洲人当时怎样画非洲"的插图话题）；1967—1970 年比夫拉控制区逐月变化；1973—1994 年奥祖地带的公有领域几何；2023 年以后苏勒、苏丹的控制区。

---

## 3. Commons 上的 CC 地图（C 系列：只作并排核对，不进几何）

| C# | 文件 | 许可 · 作者 · 尺寸（Commons API 读） | 备注 |
|---|---|---|---|
| C1 | `Colonial Africa 1913 map.svg` | CC BY-SA 3.0 · Eric Gaba · 1390×1295 | K14 核对 |
| C2 | `Scramble-for-Africa-1880-1913.png`、`Afrika 1880.png` | CC BY-SA 4.0 · Somebody500 等 · 2311×1142 / 1148×1142 | K12、K14 核对 |
| C3 | `Kush 5th be.png` | CC BY-SA 4.0 · 800×734 | K0 核对 |
| C4 | `Map of the Mali Empire.png` | **CC BY 4.0** · HetmanTheResearcher · 2030×1431 | 许可上可并入，但个人绘制、未注依据，**只核对**（K6） |
| C5 | `Westernsaharamap.png`、`Western sahara walls moroccan oc.gif` | CC BY-SA 2.5 / 3.0 · Kmusser 等 · 600×584 / 904×727 | 护堤走向核对（NE 两块的分界） |
| C6 | `The partition of Africa (2709968693).jpg` | CC BY 2.0 · Flickr 转载 · 1562×2000 | 内容未看；只核对 |
| C7 | OHM 里以 `Carthaginianempire.PNG`、`Africa1910s.jpg`、`Algérie_1830-1930.JPG`、维基百科插图为 `source` 的关系 | 见 §1.3 | 只核对 |

---

## 4. 关键帧建议（20 帧核心 + 2 帧可选）

**精度**：**示意** = `certainty: approximate`，分界画虚线；**中** = 公有领域图配准描摹或行政区拼接，残差 ≤ 60 km；**好** = 逐日矢量数据集。**风险**：低 / 中 / 高。

| K | 日期 | 主源 | 核对 | 精度 | 风险与说明 |
|---|---|---|---|---|---|
| K0 | −0500 | Cliopatria：库施、迦太基、阿契美尼德（埃及） | P3 Persian Empire about 500 B.C.；C3；OHM 迦太基（只核对） | 示意 | 中。撒哈拉、赤道以南全空（阅读说明"空白 ≠ 无人"）。前 1000—前 500 没有帧，章节从 K0 显示 |
| K1（可选） | −0200 | Cliopatria：迦太基、努米底亚、毛里塔尼亚、托勒密、库施、罗马（伊比利亚） | P3 Rome and Carthage 218 B.C. | 示意 | 低。可省：K0 → K2 已能讲罗马取代迦太基 |
| K2 | 0150 | Cliopatria：罗马、库施、阿克苏姆 | P3 罗马帝国图 | 示意 | 低。加拉曼特人无数据 |
| K3 | 0500 | Cliopatria：汪达尔、东罗马、诺巴提亚、马库利亚、阿勒瓦、阿克苏姆 | — | 示意 | 中。罗马—柏柏尔诸王国无数据，正文写 |
| K4 | 0800 | Cliopatria（10 条） | P3 The Califate in 750；OHM 阿格拉布、加涅姆—博尔努（无出处，核对） | 示意 | 低 |
| K5 | 1200 | Cliopatria（8 条）+ OHM 加纳（Levtzion） | — | 示意 | 中。伊弗里奇亚 1100 年前后近乎空，1200 年由阿尔摩哈德覆盖，可用 |
| K6 | 1330 | Cliopatria（10 条）+ OHM 大津巴布韦（Huffman）、刚果早期（Thornton） | C4 | 示意 | 中。斯瓦希里城邦画地点 |
| K7 | 1500 | Cliopatria（15 条）+ OHM 穆塔帕、托尔瓦（Huffman）、沃洛夫帝国、卢旺达（无出处，核对） | — | 示意 | 低 |
| K8 | 1600 | Cliopatria（11 条）+ OHM 阿尔及尔摄政国、恩东戈 / 马坦巴（Thornton）、穆塔帕 | — | 示意 | 中。补阿尔及尔（Cliopatria 洞） |
| K9 | 1700 | Cliopatria（22 条）+ OHM 罗兹维（Huffman）、卢巴、隆达（Thornton）、刚果、达荷美（无出处，示意） | — | 示意 | 低 |
| K10 | 1800 | Cliopatria（26 条）+ OHM 达荷美、刚果、罗兹维 | — | 示意 | 中。葡萄牙在莫桑比克的记录覆盖内陆（宣称），**剪到赞比西河谷与沿海**（用 OHM "Captaincy-General of Mozambique, Sofala and Rivers of Sena" 核对）；达荷美从奥约里切出 |
| K11（可选） | 1830 | Cliopatria（31 条） | — | 示意 | 低。可省：K10 → K12 之间的变化（索科托、祖鲁、埃及南扩）用事件讲 |
| K12 | 1880 | Cliopatria（28 条）+ OHM 殖民据点、沃洛夫诸国 | P3 The Partition of Africa（"1880 年"图层若有） | 示意 | 低 |
| K13 | 1896-12-31 | **CShapes 1896-12-31 的殖民单位（holder = 宗主国，全部 approximate，label "按条约划分"）** + Cliopatria 1896 段的埃塞俄比亚、马赫迪国家、索科托、瓦达伊、摩洛哥、利比里亚、德兰士瓦、奥兰治 + OHM 祖鲁兰（已并入纳塔尔前）| **P1 Hertslet 1896 / 1909**、**P2 Keltie 1895**、C2 | 示意 / 中 | **高（立场与拼接）**：两个来源叠加的分界不重合，叠加部分以独立国家为准（在 CShapes 殖民单位里 `difference`）；阿散蒂 1896 年 1 月已被英国占领，按 CShapes 画 |
| K14 | 1914-06-28 | CShapes（同 ww1 K1、europe-states 的 1914 帧）+ **NE 达尔富尔五州 → `darfur`**（approximate） | **P1 Hertslet 1909**、**P3 Partition of Africa**、OHM 1914（Hammond 1917）、C1 | 好（达尔富尔示意） | 中。利比亚内陆、索马里兰内陆写 label |
| K15 | 1936-05-09 | CShapes 1936 + **OHM "Italian Ethiopia"（1936-05-09 起）或 Cliopatria 意属非洲 1936 段**（两者核对，取一份） | P4 CIA 1949 非洲之角图 | 好 / 中 | 中。label 写"意大利占领；各地抵抗持续" |
| K16 | 1950-01-01 | CShapes 1950 | P4 CIA 1947 利比亚、1949 非洲之角；OHM 英管厄立特里亚 / 利比亚 / 索马里 | 好 | 低 |
| K17 | 1960-12-31 | CShapes 1960 | NE | 好 | 低。加丹加、南开赛用 `datedLayers`（NE 旧省） |
| K18 | 1975-11-11 | CShapes 1975-11-11（西班牙撒哈拉仍单列，1975-11-13 止）+ NE 北 / 南西奈 → 以色列占领（与 west-asia 共用） | — | 好 | 中。罗得西亚、西南非 label；奥祖 label |
| K19 | 1994-05-10 | CShapes 1994 + **NE 西撒哈拉两块、索马里兰** | LSIB；C5 | 好 | 中（立场）。NE 的护堤分界 1987 年后有效，1994 年可用 |
| K20 | 2011-07-09 | CShapes 2011-07-09（南苏丹）+ NE 同上 | — | 好 | 低。阿卜耶伊 label |
| K21 | 2025-12-31 | **NE 5.1.1 默认版** + `rsf-darfur-2025`（NE 达尔富尔五州，斜线层） | LSIB；CShapes 2019 | 好 | **中—高（立场、时效）**：NE 不含 2023 年以后的变化，见 §7 |

**数量**：核心 20 帧；可选 K1、K11。若要压到 18 帧，先删 K3（汪达尔与努比亚可用事件讲，01 章 `t` 改到 0150）和 K16（08 章 `t` 改到 1941，用 K15 + 事件讲复国；但 K15 → K17 淡化会把意属埃塞俄比亚一直显示到 1955 年，**不建议**）。

**风险最高的三帧**：K13（宣称与控制拼接）、K21（2023 年以后的变化）、K6–K10（赤道以南全靠 OHM，出处少）。

---

## 5. 许可策略（照 docs/85 方案 A）

规则（docs/next-batch.md §三）："同一份派生数据里不能同时混 CC BY-SA 和 CC BY-NC-SA"。

| 进几何的来源 | 许可 | 并入 NC-SA |
|---|---|---|
| CShapes 2.0 | CC BY-NC-SA 4.0 | 同许可 |
| Cliopatria v0.2.2 | CC BY 4.0 | 可以（署名） |
| OHM（只限 `source` 为 PD 地图、学术著作或无 `source` 作第二来源的关系） | CC0 | 可以 |
| Natural Earth 5.1.1（国家、争议区、一级行政区） | PD | 可以 |
| LSIB（若用） | CC0 | 可以 |
| Hertslet 1894–1909、Keltie 1895、Shepherd 1911 / 1926、CIA / 国务院地图的配准描摹 | PD | 可以 |

**不进几何**：§3 全部 Commons CC 地图（含 CC BY 4.0 的 C4、C6：许可上可以，但没有依据，按"只核对"处理）；OHM 中出处为 BY-SA 图或维基百科插图的关系；AWMC（ODbL）；GADM；ACLED / ISW 等；联合国地图。

`control.json` 与 `datedLayers` 的派生文件都是 **CC BY-NC-SA 4.0**，署名照 docs/85 §5（CShapes 作者组、Seshat / Cliopatria、OpenHistoricalMap 贡献者、Natural Earth、所用 PD 地图）。

---

## 6. 底图：世界还是区域

**建议世界底图**（同 ww1 / ww2 / europe-states），焦点框 `pipeline.focus: [[-20, -36, 52, 38]]` 细简化，框外粗（`coarseKm` 50）。

- 理由：05 章的奴隶航线到巴西、加勒比、北美，印度洋航线到阿拉伯、波斯湾、印度；07–09 章要看到宗主国；与 europe-states 1914 帧非洲部分同源，读者在两个主题之间切换时边界一致。这与亚洲三区（docs/86 附 §6 建议区域图版）的理由相反。
- 若 Gavin 选区域图版：`bounds [-30, -40, 65, 42]`、`maxBounds [-35, -45, 70, 45]`（含佛得角、毛里求斯、留尼汪、塞舌尔、西奈与黎凡特南缘、伊比利亚南部与西西里），NE 10m 陆地裁切；岛多，`region-land.ts` 缺省 200 KB 先试。
- 没有跨日界线问题。马斯克林群岛（57.5°E）、佛得角（−25°）都在焦点框外缘，岛屿阈值 `islandsKm2.focus` 20 会丢掉塞舌尔小岛，焦点框外的 `coarse 300` 会丢掉毛里求斯（1,865 km² 不会丢）；施工时检查一次。
- 预算：`budgetMB: 2.5`、`plannedKeyframes: 20`。体积主要在 K17–K21（50 多国，海岸长）。
- 古今水面：乍得湖（1963 年后缩小）只在阅读说明写一句；底图用 NE 今天的湖面。

---

## 7. 争议区与立场的数据

### 7.1 西撒哈拉

| 要素 | 来源 | 用法 |
|---|---|---|
| 摩洛哥管辖区（护堤以西） | NE `disputed_areas` "Admin. by Morocco; Claimed by Western Sahara"；NE countries 点测阿尤恩、达赫拉 → Morocco | 涂摩洛哥 + 斜线，label 写主张方 |
| 波利萨里奥控制区（护堤以东） | NE "W. Sahara: Self admin.; Claimed by Morocco"（`TYPE: Indeterminate`） | holder `polisario`，label 写主张方 |
| 护堤 | 两块多边形的公共边（`western-sahara-berm` 线，1987 起） | 图例"护堤（摩洛哥修建的防御墙）" |
| 1975—1979 | CShapes：1975-11-14 起摩洛哥（北）/ 毛里塔尼亚（南，到 1979-08） | 无帧落在此段，正文 + 事件 |
| 不用的 | CShapes 1976 年起整块归摩洛哥；OHM 撒哈拉民主共和国关系（画整个领土 = 主张）；Cliopatria 1976 年起空白 | SOURCES-GEO.md 写明 |
| 文字依据 | 联合国非自治领土名单；1975-10-16 国际法院咨询意见；安理会第 2797（2025）号决议（2025-10-31 通过，11 票赞成、3 票弃权：中、巴、俄；阿尔及利亚未参加表决；要求"在摩洛哥提出的自治方案基础上"谈判，西撒特派团延至 2026-10-31） | 据联合国新闻稿与搜索摘要，施工时读原文（press.un.org/en/2025/sc16208.doc.htm、S/RES/2797） |

### 7.2 索马里兰

- 几何：NE Somaliland（与 1960 年英属索马里兰同界）。
- **2023 年以后**：拉斯阿诺德（NE 点测在 Somaliland 内）2023 年 8 月起由 SSC-Khaatumo 控制；索马里联邦政府 2025-04 承认其为联邦成员州，2025-07 宣布成立"东北州"（据 EUAA、Rift Valley Institute 2025-12 报告的搜索摘要）。**没有可再发布的控制线**：K21 照 NE 画，label 写"东部苏勒等地 2023 年起由 SSC-Khaatumo / 东北州控制"。
- **承认**：2025-12-26 以色列宣布承认索马里兰（据半岛电视台、The National 等多家报道的搜索摘要）；另有"南苏丹随后承认"的单一来源说法，**未证实，不写**。

### 7.3 苏丹 2023—

- 2025-10-26 前后快速支援部队攻占法希尔，至此控制达尔富尔五个州府（据 NPR、FDD Long War Journal、联合国秘书长声明的搜索摘要）；2025 年 7 月宣布以尼亚拉为驻地的"平行政府"，未获承认。
- 数据：没有可再发布的控制区地图（ISW、ACLED、Sudan War Monitor 都不能用）。**用 NE 一级行政区"达尔富尔五州"拼成 `rsf-darfur-2025` 斜线层**，approximate；科尔多凡、青尼罗前线不画。若 Gavin 不同意（spec ★3），删这一层，只写文字。

### 7.4 其他

- **伊莱米三角**：NE 两条记录（肯尼亚一侧 "Admin. by Kenya; Claimed by South Sudan"，南苏丹一侧小块）；Cliopatria 2020 → 肯尼亚；CShapes 1950 → 苏丹、2019 → 南苏丹（法理口径）。**涂肯尼亚。**
- **哈拉伊卜 / 比尔泰维勒**：NE 分开；CShapes 把比尔泰维勒画给苏丹、Cliopatria 也是，**用 NE**。
- **西奈 1967—1982**：NE 北 / 南西奈两省；west-asia-states 用同一份派生几何。
- **纳米比亚**：CShapes 一直单列；1915—1990 holder 改南非。
- **比夫拉**：OHM r2828654（1967-05-30—1970-01-15，东区范围）→ `biafra-1967`。
- **加丹加 / 南开赛**：NE 旧省 "Katanga"、"Kasaï-Oriental"（南开赛实际只是该省南部，approximate）。
- **黑人家园**：只有特兰斯凯有 OHM 关系（1976—1994），其余三个没有；不单画。
- **马约特、休达、梅利利亚**：NE。

---

## 8. 没能核实的（施工前必须补）

1. Hertslet 1909、Keltie 1895、Shepherd 1911 / 1926 "Partition of Africa"、CIA 1947 / 1949 各图的**图面**与经纬网（只读了许可、尺寸、目录）。
2. Cliopatria 逐帧清点（照 silk-road 的 `inventory.ts`）：奥约多边形的位置（奥约旧城 1750 点测落空）、阿克苏姆只有 97k 是否偏小、1885 年殖民记录哪些是宣称。
3. OHM 无 `source` 的关系（达荷美、桑海、卢旺达、加涅姆—博尔努）的几何质量；索科托关系出处为维基百科，只作核对后，K12 的索科托改用 Cliopatria。
4. LSIB 对西撒哈拉、索马里兰、伊莱米的编码。
5. 近期事实只来自搜索摘要，正文施工前读原文：安理会 2797（2025）号决议全文；以色列承认索马里兰的官方声明与其他国家的反应；东北州的成立日期；法希尔失守日期与快速支援部队"平行政府"；2025 年刚果东部 M23 的控制范围；姆巴内岛的国际法院判决（2025-05，记忆所及，需核实）。
6. Perry-Castañeda 与 Library of Congress 的非洲图幅（本次没去）。
7. 联合国制图科各图的使用条款（只作核对时也要在 SOURCES 写明）。
8. SlaveVoyages 网站的数据使用条款（页面由脚本渲染，WebFetch 读不到；数字引用不涉及几何许可，但 05 章航线若按其"主要航线"数字化，要在 SOURCES 记来源）。

## 9. 本次读过的页面与数据（2026-12-11）

- 本地数据：`scripts/geo/europe-states/raw/cliopatria/cliopatria.geojson`（v0.2.2）、`cshapes-2.0.geojson`、`ne_10m_admin_0_countries.geojson`、`ne_10m_admin_0_disputed_areas.geojson`、`ne_10m_admin_1_states_provinces.geojson`
- Cliopatria：https://github.com/Seshat-Global-History-Databank/cliopatria （README）、`LICENSE.md`（raw）、GitHub releases API
- CShapes：https://icr.ethz.ch/data/cshapes/
- OHM：https://www.openhistoricalmap.org/copyright ；Overpass（admin_level 1–4，`out tags center`；11 个关系 `out tags bb`）
- Natural Earth：https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-breakaway-disputed-areas/
- AWMC：https://github.com/AWMC/geodata
- Internet Archive：advancedsearch（Hertslet、Keltie、Shepherd）；metadata（`mapofafricabytr01hert`、`mapofafricabytre02hert`、`mapofafricabytre03hert`、`partitionofafri00kelt`）；`historicalatlas0000will_djvu.txt`（1926 OCR）
- Commons API：搜索与 imageinfo（Hertslet 1909 总图与 LOC 分图、Shepherd 1911 细部、CIA / DPLA 利比亚与非洲之角图、C1–C6 各图）
- 搜索摘要（未直接打开原页）：以色列承认索马里兰（2025-12-26）；安理会 2797（2025）号决议；快速支援部队攻占法希尔（2025-10）；SSC-Khaatumo / 东北州（2025）
- 打不开 / 读不到：slavevoyages.org（脚本渲染）
- 读过的仓库文件：CLAUDE.md；skill `atlas-history-topic` 的 SKILL.md 与 references（spec-template、writing-rules、build-order、data-cookbook、geo-runbook 相关节）；docs/85 spec 与附、docs/86 附、docs/88 spec；europe-states 第 06、10、13 章与 `sources.json`（S216、S217、S306–S309、S351–S354）；ancient-civilisations 第 02 章；ww1 第 04、09 章；ww2 第 09 章；zheng-he 第 05 章
