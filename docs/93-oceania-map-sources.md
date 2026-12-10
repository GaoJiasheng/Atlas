# 93 附 · 大洋洲版图地图来源实查

2026-12-11 实查，供 `docs/93-oceania-content-spec.md`（slug `oceania-states`）施工用。体例照 docs/85 附（欧洲）、docs/86 附（亚洲三区）。

**查法**：
- **Cliopatria v0.2.2**：读仓库里 europe-states 已下载的全量文件 `scripts/geo/europe-states/raw/cliopatria/cliopatria.geojson`（177,317,136 字节；zip 47,151,553 字节，与 docs/85、docs/86 记的 v0.2.2 发布包同大小）。用 scratchpad 脚本：① 列出所有至少有一个多边形质心落在大洋洲框内的记录；② 按地区（澳大利亚 / 新西兰 / 美拉尼西亚 / 密克罗尼西亚 / 波利尼西亚）分年代统计面积；③ 对 42 个地点 × 16 个年份做点落多边形测试（下文"点测"，小岛容差 0.1°）。大洋洲框 = 纬度 −50…30，经度 ≥ 141°E 或 ≤ 105°W，外加 112–141°E 中南纬 10.5° 以南（澳大利亚），**两段框，避开反经线**。
- **CShapes 2.0**：读 `scripts/geo/europe-states/raw/cshapes-2.0.geojson`（26,344,671 字节），同框列出全部单位、各单位在框内的多边形质心。
- **OpenHistoricalMap**：Overpass（`overpass-api.openhistoricalmap.org`）分两个框取 `boundary=administrative`、`admin_level` 1–4 的全部关系标签（110°E–180° 一框 3,246,420 字节、180°–105°W 一框 2,983,309 字节，共 1,859 条），按名字筛出大洋洲约 120 条；再取 20 条关键关系的包围盒（`out bb`）看它画的是宣称还是实际控制。只存在 scratchpad。
- **Natural Earth**：读 `ne_10m_admin_0_countries.geojson`（13,287,234 字节）、`ne_10m_admin_0_disputed_areas.geojson`（701,323 字节）做单位清点。
- **底图小岛**：用 `topojson-client` 解码 `public/geo/land-50m.json`（运行时底图）与 `world-atlas/land-10m.json`，数 20 个群岛框内的多边形个数。
- **引擎**：读 `src/content/schema/topic.ts`（`lngLatBox`、`regionBasemap`）、`src/engines/time-scene/lib/region.ts`、`lib/model.ts`（`dataBounds`）、`lib/time.ts`（`keyframeWindow`）、`lib/territory.ts`（`TIER_MIN_AREA`）、`scripts/geo/lib/region-land.ts`、docs/06「区域底图」「movements」。
- 许可一律读页面原文；Commons 用 API 读 `LicenseShortName` 与尺寸。

**没有下载新的大数据集或扫描图**；仓库里只写了本文件和 spec。

"核实"一栏：**是** = 读到许可原文并实际看过数据或图；**许可是** = 读到许可，数据没细看；**部分** = 只来自搜索摘要，或站点挡了抓取；**否** = 没查到。

---

## 0. 结论先说

1. **主干仍是 Cliopatria + CShapes + OHM + Natural Earth 四件套（CC BY-NC-SA 4.0 一族）**，但在大洋洲三者的分量和欧洲、亚洲完全不同：
   - **Cliopatria 很薄**：1668 年以前大洋洲**一块面都没有**；整个数据集里大洋洲的岛民政体只有夏威夷王国（1791–1894）、斐济王国（1871–1876）、新赫布里底（1890–1982）几条。汤加、萨摩亚、塔希提、毛利各部族、原住民民族全都没有。它的长处是**澳大利亚英国殖民区逐年扩大**（1788 年约 2 千 km² → 1840 年约 21 万 → 1863 年约 531 万 → 1890 年约 780 万 km²），正好用来画"实际控制"而不是"宣称"。
   - **CShapes 只有大单位**：澳大利亚各殖民地、新西兰、斐济、新喀里多尼亚、德属与英属新几内亚、所罗门、夏威夷（1898 起）、法属波利尼西亚（1903 起）、智利（含拉帕努伊）。**没有萨摩亚、汤加、密克罗尼西亚、吉尔伯特 / 埃利斯、瑙鲁、库克、新赫布里底 / 瓦努阿图、关岛，也没有 1886–1898 年的夏威夷王国**（GW 国家表不收微型国家）。
   - **OHM 意外地好**：大洋洲约 120 条带日期的关系，CC0，覆盖夏威夷王国 1795 起、斐济诸王国联盟 1865、斐济王国 1871、汤加 1875 起、萨摩亚王国 1889–1900、塔希提保护国 1842、新喀里多尼亚 1853、德属新几内亚 / 马绍尔 / 萨摩亚、南洋群岛委任统治、太平洋岛屿托管地、所有殖民地与独立国家。**但它画的是宣称或法律边界**：1788 年新南威尔士殖民地的包围盒是 134°E–168°E、43.9°S–9.1°S（整个东澳大利亚），1840 年新西兰是整片群岛。定居殖民地的"实际控制"不能用 OHM。
   - **Natural Earth 10m** 把每个今天的岛国、属地都单列（含托克劳并入新西兰、库克 / 纽埃标"与新西兰自由联系"），并有三处小岛争议（见 §7）。
2. **岛屿配方**：岛屿单位的边界就是海岸，不需要描任何陆上边界。CShapes / OHM 都没有的单位，用 **NE 10m 岛屿多边形 + 按条约日期写的持有者表**（每行一条来源）。这是真实几何 + 有来源的归属，不是手画。
3. **公有领域地图集很少**：Commons 上能确认的只有 Shepherd《Historical Atlas》1923 的 "Australia and New Zealand 1788–1911"（2350 × 1438，Public domain）和美国国会图书馆 1982 年《Oceania》政区图（5721 × 4096，Public domain）。UT Austin Perry-Castañeda 图书馆整站被 Anubis 反爬页挡住（§9）。**殖民以前没有任何可用的公有领域地图**；新西兰"国王领地"（1864–1883）的边界要从 1880 年代新西兰议会文件（AJHR）的公有领域地图里找，本次没找到可读的扫描。
4. **排除**：AIATSIS《澳大利亚原住民地图》（版权，须逐次许可、不提供 GIS 数据，不得改动）——不用、不描、不核对；historical-basemaps（GPL-3.0）；所有 Commons 上 CC BY-SA 的拉皮塔、波利尼西亚迁徙、殖民地图——只并排核对。
5. **ww2 的两帧可以直接复用**：ww2 账本（`scripts/geo/ww2/SOURCES-GEO.md`，2026-11-09）写明 "Every runtime control/route file now uses only compatible sources"；K7（1942-11-08）与 K12（1945-09-02）在大洋洲框内有 `japan`（含 "Japanese-held coast of New Guinea"）、`australia`、`uk`、`usa`、`new-zealand`、`free-france`、`netherlands` 各块（解码 `control.json` 清点）。复用时持有者要改成本题的 id（`uk` → `britain`、`free-france` → `france`）。
6. **反经线：区域图版不能跨 180°**（schema 明写），**建议全球底图**（同 europe-states），引擎其余部分（控制区环切分、航线展开、镜头中心 −178°）都已支持跨反经线。见 §6。
7. **最大的风险**是小岛：运行时底图 `land-50m` 里许多环礁缺失，管线的海岸裁剪和小岛阈值会把它们删掉；就算留下，全景下也不到一个像素、没有名字。见 §6.2。
8. **帧数**：15 帧（K1 1700 → K15 2025），见 §4。

---

## 1. 矢量数据集

### 1.1 Cliopatria v0.2.2（Seshat，CC BY 4.0）

- 许可原文（GitHub `LICENSE.md`，2026-12-11 读）："This data is licensed under a Creative Commons Attribution 4.0 International License"。仓库首页说数据是单个 `cliopatria.geojson`（因 GitHub 限制以 zip 存放）、约 14K 条记录、EPSG:4326。**核实：是**。
- **大洋洲有面的记录**（多边形质心落在框内；括号为年份段）：西班牙帝国（马里亚纳，1670–1899，1877 年起记为 "Kingdom of Spain"）· 英国殖民帝国（1788–1978）· 夏威夷王国（1791–1894，4 段）· "Kingdom of Hawaiʻi nominally subject to British Empire"（1811–1819，RELATION 类）· 新喀里多尼亚（1856–1859）· 法国第二、第三、第四、第五共和国的太平洋部分（1860–2024；**注意**：1860–1955 年新喀里多尼亚被归在 "French Indochina" 记录里，点测努美阿 1870–1950 → French Indochina，是数据错误，持有者照"法国"用）· 斐济王国（1871–1876）· 德意志帝国（1885–1914）· 新赫布里底（1890–1982）· 夏威夷共和国（1895–1897）· 美国（1898–2024）· 澳大利亚联邦（1905–2024）· 日本帝国（1915–1945）· 巴布亚新几内亚领地（1946–1975）· 新西兰（**1948 起**，此前在英国殖民帝国里）· 斐济共和国（1973–）· 巴新（1976–）· 所罗门（1979–）· 瓦努阿图（1983–）· 密联邦（1987–）。荷属东印度 / 印尼只有新几内亚西半部。
- **英国在澳新的面积随年代**（千 km²，按多边形质心分区）：

| 年 | 澳大利亚 | 新西兰 | 备注 |
|---|---|---|---|
| 1788 | 2 | 0 | 悉尼一带 |
| 1811 | 8 | 0 | |
| 1828 | 126 | 2 | 1814 年起岛屿湾小块 |
| 1840 | 210 | 13 | |
| 1853 | 232 | 295 | 新西兰整片 |
| 1856 | 1,243 | 295 | |
| 1863 | 5,314 | 295 | |
| 1890 | 7,795 | 295 | 全大陆 |
| 1905 | 7,793（澳大利亚联邦） | 295 | |

  澳大利亚这条线是"殖民区"而不是"宣称"（1788 年宣称的东半大陆约 400 万 km²），**适合"颜色 = 实际控制"**，示意级。新西兰 1853 年整片涂色，与国王运动控制国王领地（1864–1883）的事实不符，见 spec 决策 7。
- **点测**（42 地点 × 16 年份，节选）：悉尼 1790 起英国；珀斯、霍巴特 1830 起；达尔文、艾丽斯斯普林斯 1870 起（1850 年还在殖民区外）；奥克兰 1870 起、惠灵顿 1850 起；苏瓦 1885 起（1870 年无，斐济王国 1871 年才开始）；火奴鲁鲁 1800–1885 夏威夷王国、1900 起美国；努美阿 1870 起"French Indochina"（错标）；莫尔兹比港 1885 起英国、1950 巴新领地；拉包尔 1885–1914 德国、1920–1942 英国（应为澳大利亚委任统治，Cliopatria 归在英国殖民帝国）；关岛 1700–1870 西班牙、1942 日本、1950 起美国；科罗尔、波纳佩 1885 西班牙、1900–1914 德国、1920–1942 日本。**全年代无记录**：阿皮亚、努库阿洛法、帕皮提、霍尼亚拉（1990 前）、塔拉瓦、马朱罗、瑙鲁、富纳富提、拉罗汤加、拉帕努伊、皮特凯恩、布干维尔、塞班、查塔姆、诺福克、纽埃、帕果帕果、瓦利斯、托克劳、圣诞岛、夸贾林、比基尼、穆鲁罗瓦。
- 结论：只用于 K1（西班牙马里亚纳）、K2–K4（澳大利亚殖民区、新西兰 1840、夏威夷），一律 `certainty: approximate`。

### 1.2 CShapes 2.0（ETH ICR，CC BY-NC-SA 4.0）

- 许可原文（icr.ethz.ch/data/cshapes/，2026-12-11 读）："licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License"；覆盖 1886–2019，"independent states and dependent territories"。页面对微型国家没有说明。**核实：是**。
- **大洋洲单位**（起止日期取 `gwsdate` / `gwedate`）：新南威尔士、昆士兰、南澳、塔斯马尼亚、维多利亚、西澳（1886–1900）· 澳大利亚（1901–；首都 1927 年前墨尔本；36 个多边形，含麦夸里岛）· 新西兰（1886–；13 个多边形，含查塔姆、亚南极诸岛，**不含库克、纽埃、托克劳**）· 斐济（1886–；1970 年起独立，几何不变）· 新喀里多尼亚及属地（1886–）· 法属波利尼西亚（**1903-05-19 起**，48 个多边形）· 德属所罗门（1886–1899）· 所罗门群岛（1893–）· 德属新几内亚（1886–1949，1914 年起为澳大利亚占领 / 委任统治，首都变化）· 巴布亚（1886–1949）· 巴布亚新几内亚（1949–）· 夏威夷（1898-07-06 至 1959-08-20，之后并入美国）· 智利（1886–，含拉帕努伊一个多边形）· 印尼（新几内亚西半部）。
- **全库按名字搜**（Samoa、Tonga、Vanuatu、Kiribati、Hebrides、Marshall、Caroline、Mariana、Nauru、Guam、Gilbert、Ellice、Tuvalu、Palau、Micronesia、Cook、Easter、Tahiti、Wallis、Pitcairn、Norfolk、Tokelau、Niue）：**只有 Hawaii、Fiji 两条**。所以 1886 年以后这些单位都要靠 OHM 或岛屿配方。
- 陷阱：① 澳大利亚各殖民地 1886 年起整块画（法律管辖），不是实际控制（spec 决策 7 的口径）；② 法属波利尼西亚 1886–1903 缺；③ 1898 年以前的夏威夷王国缺。**核实：是**（数据本地实读）。

### 1.3 OpenHistoricalMap（CC0）

- 许可原文（OSM wiki "OpenHistoricalMap/Reuse"，2026-12-11 读）："In general, OpenHistoricalMap data is in the public domain under a CC0 dedication."；个别要素可能另有署名要求，矢量瓦片里的 Landmasses 用 ODbL（本题不用瓦片）。**核实：是**。
- 两框共 1,859 条行政关系，名字筛出与本区相关的约 120 条（按年代，括号为 `start_date`–`end_date`）：

| 时期 | 关系（节选） |
|---|---|
| 1788–1860 | Colony of New South Wales（1788-01-26 起分 10 段）· Colony of Van Diemen's Land（1825–1856）· Colony of Western Australia（1832–1901）· Colony of South Australia（1836–）· Colony of Victoria（1851–）· Colony of Queensland（1859–）· United Tribes of New Zealand / Te Wakaminenga（1835–1840）· New Zealand（1840-05-21）· Crown Colony of New Zealand（1841–1852）· Ke Aupuni Hawaiʻi（**1795**–1862）· Protectorat de Tahiti（1842-09-09–1880）· Nouvelle-Calédonie（1853-09-24 起）· Pitcairn Islands（1838-11-30 起）· Las Carolinas（1787–1899，西班牙宣称，包围盒 134–163°E） |
| 1860–1914 | Confederacy of Independent Kingdoms of Fiji（1865–1871）· Kingdom of Fiji（1871-06–1874-10-10）· Colony of Fiji（1874–1970）· Puleʻanga Fakatuʻi ʻo Tonga（**1875**–1900）· Protectorate of Tonga（1900–1970）· British Western Pacific Territories（1877–1976）· Deutsch-Neuguinea（1884 起分 7 段）· German Protectorate of the Marshall Islands（1885-08-29–1906）· Territory of Papua（1883–1949）· New Hebrides（1887）/ Condominium（1907-12-02–1980-07-30）· Tokelau Islands Protectorate（1889–1916）· Kingdom of Samoa（1889-06-14–1900-02-16，来源标签写 1889 年《柏林总议定书》）· Gilbert and Ellice Islands Protectorate（1892–1916）· British Solomon Islands Protectorate（1893-03-15 起）· Provisional Government of Hawaii（1893–1894）· Republic of Hawaii（1894–1898）· Hawaii Annexation（1898-07-07）· Guam（1898-12-10 起）· German Samoa（1900-02-16–1914-08-29）· Cook Islands（1900-10-09 起）· Protectorate of Niue（1900）· Tahiti Colony（1880–1889）· Commonwealth of Australia（1901-01-01 起分 10 段）· Dominion of New Zealand（1907–1947）· American Samoa（1911 起） |
| 1914–1947 | Australian occupation of German New Guinea（1914-09–1920-12-17）· Australian occupation of Nauru（1914-11-06–1920）· British occupation of German Samoa（1914-08-29–1922-04-01）· Gilbert and Ellice Islands Colony（1916–1976）· Wallis and Futuna Colony（1917–1961）· 委任統治地域南洋群島（1919-06-28–1947-07-18）· Nauru（1920–1942）· Territory of New Guinea（1920-12-17–1949）· Territory of Western Samoa（1922-04-01–1962）· Japanese occupation of Nauru（1942-08-25–1945-09-13） |
| 1947–2025 | Trust Territory of the Pacific Islands（1947-07-18–1994-10-01，分 3 段）· Netherlands New Guinea（1949–1962）· West New Guinea（UNTEA 1962-10-01–1963-05-01）· Western Samoa（1962）/ Samoa（1997）· Nauru（1968）· Dominion of Fiji（1970）/ Fiji（1987）· Kingdom of Tonga（1970）· Papua New Guinea（1975-09-16）· Solomon Islands（1978-07-07）· Tuvalu（1978-10-01）· Kiribati（1979-07-12）· Marshall Islands（1979-05-01）· Vanuatu（1980-07-30）· Palau（1981）· Micronesia（1986-11-03）· Niue（1974）· Cook Islands（1965）· French Polynesia（1957 起）· New Caledonia（1971 起）· Wallis and Futuna（1961 起）· Tokelau（1916 起） |

- **包围盒抽查**（`out bb`）：新南威尔士 1788–1810 = 134.2°E–168.1°E、43.9°S–9.1°S（东半大陆，东界 168°E 到诺福克岛，即宣称范围）；1810–1825 南界到 55.2°S（含麦夸里岛）；西澳 1832 = 112.9–129.0°E（全西澳宣称）；Te Wakaminenga 1835 = 166.4°E–175.7°W（全新西兰，跨反经线 = 含查塔姆）；夏威夷王国 1795 = 178.4°W–154.8°W（**含西北夏威夷群岛**，1795 年并不符合，见 §4 K2）；汤加 1875、斐济殖民地 1874、斐济诸王国联盟 1865 = 汤加、斐济全群岛；塔希提保护国 1842 = 150.7–148.0°W（社会群岛向风群岛）；南洋群岛 1919 与托管地 1947 = 134.1–172.2°E、1.0–20.6°N。
- **用法**：岛屿王国和殖民地（边界 = 海岸）直接用 OHM；**澳大利亚、新西兰定居殖民地的 OHM 边界只能作"宣称"的 label / 细看，不作控制区**。逐条几何施工时再取（`out geom`），并在 `SOURCES-GEO.md` 记关系 id 与版本。**核实：是**（标签与包围盒实读；几何未取）。

### 1.4 Natural Earth 10m（公有领域）

- 许可原文（naturalearthdata.com/about/terms-of-use/，2026-12-11 读）："All versions of Natural Earth raster + vector map data found on this website are in the public domain." **核实：是**。仓库里的副本与 docs/85、docs/86 用的同一份（europe-states/raw，2026-12-07 下载，docs/85 记为 5.1.1）。
- **大洋洲 admin-0 单位**（ADMIN | SOVEREIGNT | TYPE | 多边形数）：Australia 94 · New Zealand 26（含托克劳）· Papua New Guinea 58 · Solomon Islands 48 · Vanuatu 27 · New Caledonia（法国属地）11 · Fiji 44 · Palau · Federated States of Micronesia 20 · Marshall Islands 22 · Kiribati 35 · Nauru 1 · Tuvalu 9 · Samoa 2 · American Samoa（美国属地）5 · Tonga 10 · Cook Islands（"Assoc. with N.Z."）13 · Niue（"Assoc. with N.Z."）1 · Wallis and Futuna 2 · French Polynesia 88 · Pitcairn Islands 4 · Guam 1 · Northern Mariana Islands 12 · United States Minor Outlying Islands 13（威克、约翰斯顿、豪兰、贝克、贾维斯、巴尔米拉、金曼、中途岛）· Norfolk Island 1 · Coral Sea Islands · Clipperton（法国，美洲一侧，不画）· 夏威夷在 United States of America 内（框内 14 个多边形）· 拉帕努伊在 Chile 内。中文名字段 `NAME_ZH` 齐全（"新西兰""密克罗尼西亚联邦""帕劳"……）。
- **争议区图层（本区三处）**：New Caledonia（"Admin. by New Caledonia for France; Claimed by Vanuatu"，即马修岛与亨特岛，质心 172.1°E 22.4°S）· American Samoa（"Admin. by American Samoa for U.S.A.; Claimed by Tokelau"，即斯温斯岛，171.1°W 11.1°S）· Wake Atoll（"Admin. by U.S.A.; Claimed by Marshall Islands"）。米涅瓦礁（汤加 / 斐济）NE 没有。
- **用法**：K15 全部；岛屿配方（§0 第 2 条）的几何；K11–K14 中 CShapes 缺的单位。**核实：是**。

### 1.5 AUSTLANG（AIATSIS，CC BY 4.0）—— 原住民民族的点位

- data.gov.au CKAN 接口（`package_show?id=austlang-dataset-001`，2026-12-11 读）：`license_title` = "Creative Commons Attribution 4.0 International"，发布者 AIATSIS，元数据修改 2026-11-18；说明原文："The dataset provided here includes the language names, each with a unique alpha-numeric code which functions as a stable identifier, alternative/variant names and spellings and the approximate location of each language variety." 下载页 `https://aiatsis.gov.au/austlang/download-data`（数据为动态生成的 CSV）。
- 用法：spec 决策 6 的约 10 个民族 `site`，坐标取对应语言的"approximate location"，`sources.json` 写 AUSTLANG 代码（如 Gamilaraay、Wiradjuri 的代码，施工时查）。**不做任何面**。**核实：许可是**（CSV 未下载）。

### 1.6 其他数据集与图（结论）

| 来源 | 许可 / 状态 | 结论 | 核实 |
|---|---|---|---|
| **AIATSIS《Map of Indigenous Australia》**（David R Horton，1996） | © AIATSIS；复制须经 Aboriginal Studies Press 许可，许可只给申请人、每种用途逐次申请，不得裁剪、改色、改字、去掉说明；"We can not provide the underlying GIS data"（据 AIATSIS 店铺"map licensing"页的搜索摘要；aiatsis.gov.au 地图页 403） | **不用、不描、不并排核对** | 部分 |
| **Colonial Frontier Massacres in Australia 1788–1930**（纽卡斯尔大学 Ryan 等） | 使用条款页原文："Screenshots, quotes and data … may be used … under a CC BY NC 4.0 licence/data use agreement"；地图另有澳大利亚数据档案馆存档 | 事件点位与数字的**来源**（CC BY-NC 与 NC-SA 一族相容），可引用，不作控制区 | 是（条款页） |
| Te Ara / NZHistory（新西兰文化与遗产部）"Māori land 1860–2000"等地图 | 网站 403，未读到许可；据通行说法为 CC BY-NC 3.0 NZ | 只作核对，需人工确认许可后再考虑 | 否 |
| LINZ 数据服务 | 多数 CC BY 4.0（据搜索摘要） | **没有**没收土地（raupatu）或国王领地的现成图层 | 部分 |
| DigitalNZ 收录的 1863 年没收土地与部族边界图 | 1863 年出版，按年代应为公有领域；记录页未打开 | 国王领地 / 没收区配准底本候选，施工时读记录页许可 | 否 |
| Marine Regions EEZ v12 | 未查 | spec 决策 9 不画 EEZ，不需要 | 否 |
| historical-basemaps（aourednik） | GPL-3.0 | 排除（同 docs/85） | 是（docs/85） |
| ww2 `control.json` K7、K12 | NC-SA 一族（ww2 账本 2026-11-09） | 复用为本题 K9、K10 | 是 |

---

## 2. 公有领域地图集（P 系列，第二来源 / 配准底本）

| # | 图 | 尺寸 | 许可 | 用途 | 核实 |
|---|---|---|---|---|---|
| P1 | Shepherd《Historical Atlas》1923，"Australia and New Zealand 1788–1911"（Commons `File:Australia shepherd 1923.jpg`，另有同图 `Poster australia NZ 1788 1911 shepherd 1923.png`；原扫描 Perry-Castañeda） | 2350 × 1438 | Public domain | K2–K7 澳新殖民地设立年代、殖民区的第二来源 | 许可是（图面未细看） |
| P2 | 美国国会图书馆《Oceania》（"505074 (545534) 4-82"，1982，Commons `File:Oceania. LOC 2011586137.jpg`） | 5721 × 4096 | Public domain | K12–K13 政区与属地状态核对 | 许可是 |
| P3 | CIA World Factbook "Political Oceania"（Commons，2013） | 650 × 446 | Public domain | 太小，只作 K15 名称核对 | 许可是 |
| P4 | Shepherd 1923 其余各图（"The Growth of European and Japanese Dominions in Asia since 1801"等，见 docs/86 附 §2） | — | PD | K6、K7 德属 / 西属密克罗尼西亚的日期核对 | 部分（PCL 被挡，未逐张查本区） |
| P5 | 美国陆军军事史中心 AMH-43 "The New Guinea Area – Allied Advance"（ww2 G20） | — | PD（美国政府作品） | K9、K10 的日期（ww2 已用） | 是（ww2 账本） |

殖民以前（K1 以前）**没有**任何可用的公有领域地图；拉皮塔与波利尼西亚航线只按考古遗址与测年论文取点，`certainty: approximate`。

## 3. 排除的来源与 C 系列

- 排除：AIATSIS 原住民地图（§1.6）、historical-basemaps（GPL）、Euratlas / GeaCron 等商业来源、运行时瓦片、任何"原住民领地"的众包多边形（如 Native Land Digital，不是各民族认可的边界，许可也不适合）。
- C 系列（Commons CC BY-SA，只并排核对，**不进几何**）：`Carte lapita.png`、`Map of Lapita culture, in Persian.png`、`Carte synthétiques des migrations en Océanie.jpg`、`Map of Near and Remote Oceania and location of Efate Island, Vanuatu.tif`（许可逐张施工时读，未读前当 BY-SA 处理）。

---

## 4. 关键帧建议（15 帧，对齐 spec §2 / §4.2）

| K | 日期 | 主源 | 第二来源 | 精度 | 备注 / 风险 |
|---|---|---|---|---|---|
| K1 | 1700 | Cliopatria Spanish Empire（马里亚纳） | OHM Las Carolinas（宣称，只核对） | approximate | 全图只有一块；03 章用 |
| K2 | 1811 | Cliopatria（夏威夷 1811–1819 段含考爱岛；英国 1811 段） | OHM Ke Aupuni Hawaiʻi 1795（含西北群岛，不用其外缘） | approximate | 夏威夷取 Cliopatria 不取 OHM：OHM 1795 起就画了考爱岛与西北群岛 |
| K3 | 1840-01-01 | Cliopatria（英国 1840 段：澳大利亚约 21 万 km²、新西兰约 1.3 万 km²） | P1 | approximate | 新西兰小块是岛屿湾一带；条约在 2 月 6 日，章节 `t` 落在帧后 |
| K4 | 1872-01-01 | Cliopatria（英国 1871–1872 段）· OHM（Kingdom of Fiji、Protectorat de Tahiti、Nouvelle-Calédonie、Ke Aupuni Hawaiʻi 1862 段、汤加用 1875 关系几何） | P1 | 澳新 approximate | 汤加几何借 1875 关系（统一于 1845，label 写明）；国王领地见 §7.4 |
| K5 | 1886-01-01 | CShapes 首日（澳六殖民地、新西兰、斐济、新喀里多尼亚、德属新几内亚与所罗门北部、巴布亚、智利拉帕努伊）· OHM（夏威夷王国、汤加、德属马绍尔、西属加罗林）· NE 岛屿配方（关岛、马里亚纳） | P1 | certain（澳大利亚内陆按决策 7 说明） | 可并入 K6 |
| K6 | 1900-03-01 | CShapes（夏威夷 1898、所罗门 1899）· OHM（German Samoa 1900-02-16、American Samoa 用 NE 几何 + 1900 年条约、Gilbert & Ellice Protectorate 1892、Tokelau 1889、Guam 1898、Deutsch-Neuguinea 1900 段含加罗林 / 马里亚纳）· NE（法属波利尼西亚：CShapes 1903 起，1900 用 NE + 1880 兼并） | P4 | certain | 汤加保护国 1900-05-18 在帧后，label 写 |
| K7 | 1914-06-28 | CShapes（与 ww1 K1 同日）· OHM（新赫布里底共管 1907、库克 / 纽埃 1901、Gilbert & Ellice）· NE | P4 | certain | |
| K8 | 1922-06-01 | OHM（南洋群岛 1919、Territory of New Guinea 1920-12-17、Territory of Western Samoa 1922-04-01、Nauru 1920）· CShapes | P2 | certain | |
| K9 | 1942-11-08 | **ww2 K7** | P5 | 战线 approximate | 持有者改名 |
| K10 | 1945-09-02 | **ww2 K12** · OHM | P5 | certain | |
| K11 | 1962-01-01 | CShapes · OHM（Western Samoa 1962、托管地、Netherlands New Guinea） | P2 | certain | 西新几内亚与 docs/86 同源 |
| K12 | 1975-09-16 | CShapes（巴新）· OHM（瑙鲁 1968、斐济 1970、汤加 1970、库克 1965、纽埃 1974、British Solomon Islands 1975、Gilbert & Ellice 到 1976） | P2 | certain | |
| K13 | 1980-07-30 | CShapes · OHM（所罗门、图瓦卢、基里巴斯、瓦努阿图、马绍尔 1979） | P2 | certain | |
| K14 | 1994-10-01 | OHM（Palau 1981 起、Micronesia 1986、托管地结束 1994-10-01） | — | certain | CShapes 无帕劳、马绍尔、密联邦 |
| K15 | 2025-12-31 | NE 10m（全部单位）| OHM | certain | 争议标注见 §7 |

**可删**（体积超预算时）：K5（并入 K6）、K2（并入 K3）。**不建议加**的帧：1850 年前后各王国（汤加、塔希提、斐济）——没有数据，只有 OHM 1865 年以后的。

**残差预算**：岛屿单位残差 = NE 10m 海岸本身（不另配准）；P1 配准澳新殖民区核对时记残差，预算 60 km（亚太）；1886 年以前的澳新只记"示意"。

## 5. 许可策略（照 docs/85 方案 A）

- `control.json` 归 **CC BY-NC-SA 4.0 一族**：CShapes（BY-NC-SA）为主，Cliopatria（BY 4.0）、OHM（CC0）、NE（PD）、ww2 两帧（NC-SA）、AUSTLANG 点位（BY 4.0，只在事件数据里）都能并入；纽卡斯尔大学屠杀数据（BY-NC 4.0）只作来源。
- **不描**：CC BY-SA 的 Commons 地图；AIATSIS 地图；许可未读到的 NZHistory / Te Ara 地图。
- `SOURCES-GEO.md` 每帧写：来源编号、许可、方法（数据集选择 / 岛屿配方 / 配准）、残差、与第二来源的差异；岛屿配方的持有者表每行一条来源（条约、兼并法令、独立日期）。

## 6. 底图：为什么用全球底图，以及反经线

### 6.1 区域图版不能跨 180°（引擎事实）

- `src/content/schema/topic.ts` 第 45–48 行：`lngLatBox` 的注释是 "west < east, south < north (no antimeridian crossing)"，四个数都限制在经度 ±180，`refine` 要求 `w < e`。所以 `[110, -50, -105, 30]` 和 `[110, -50, 255, 30]` 都过不了校验。
- `lib/region.ts`：`regionMaxBounds`、`aspectBounds` 把东西界夹在 ±180；`regionFrame` 用一个 −180…180 的外框挖掉 `bounds` 做纸色遮罩——跨 180° 的图版会把整个太平洋盖住。
- `scripts/geo/lib/region-land.ts`：裁切框 `Math.max(-180, w − pad)…Math.min(180, e + pad)`。
- 只画到 180° 的图版（110°E–180°）会切掉汤加东部、萨摩亚、库克、法属波利尼西亚、夏威夷、拉帕努伊——不可用。

### 6.2 全球底图下已经支持跨反经线的部分

- GeoStage 没有设 `renderWorldCopies: false`（只有 reconstruction / rotation / climatology 舞台关掉了），MapLibre 默认画相邻世界副本；ww2 `pearl-harbor-1941` 章镜头中心 [−160, 25]、拍镜头 [−178, 32] 已在用。
- 控制区：`compose.ts` 把经度跨度 > 180° 的环展开后在 ±180 切成两块（geo-runbook「跨反经线」）；`simplify.ts` 量化后 `-clean`；`tests/geo-rings.test.ts` 查"无环跨度 > 180°"。
- 航线：`unwrapPathCentred` 展开（珍珠港航线是先例），作者照实写 `[179.5, 38], [-175, 33]`。
- 底图 `land-50m.json`：构建时 `unwrapRing` 已处理斐济等跨 180° 的环（public/geo/README）。

### 6.3 仍然别扭的地方（spec §8 G2、G3、G5、G7）

- `theatre` 预设：`lib/model.ts` `dataBounds` 取经度 min / max，本题数据从 −109°（拉帕努伊）到 113°（西澳），包围盒成了 −180…180，`theatre` 会框住整个世界。用自定义预设 `oceania` 代替。
- `world` 预设中心固定 [20, 10]。
- 小岛：`land-50m` 与 `land-10m` 在 20 个群岛框内的多边形数（50m / 10m）：图瓦卢 3 / 9 · 马绍尔 6 / 23 · 塔拉瓦 4 / 6 · 瑙鲁 1 / 1 · 托克劳 2 / 2 · 库克 1 / 13 · 帕劳 1 / 5 · 莱恩群岛 3 / 3 · 法属波利尼西亚 22 / 89 · 皮特凯恩 1 / 4 · 拉帕努伊 1 / 1 · 纽埃 1 / 1 · 汤加 3 / 10 · 萨摩亚 2 / 2 · 夏威夷 7 / 8 · 密联邦 5 / 21 · 瓦利斯 2 / 3 · 布干维尔 3 / 4 · **诺福克 0 / 1** · 关岛 1 / 1。管线缺省（`coast.land` = land-50m 裁剪、`islandsKm2.focus` 20 km²、`coast.islandKm2` 2 km²）会删掉大部分环礁。**建议地图代理二选一并记进 SOURCES-GEO.md**：① 岛屿配方的要素不做海岸裁剪（它们本身就是 NE 10m 海岸），只对 CShapes / Cliopatria 的大陆要素裁剪；② 或在清单里把 `coast.land` 换成 10m 陆地的太平洋切片（放 `scripts/geo/oceania-states/raw/`，只供管线用，运行时底图不变），`islandsKm2.focus` ≈ 0.5、`coast.islandKm2` ≈ 0.2，看体积。无论哪种，运行时底图仍是 50m，放大到 zoom 6 以上时控制区与底图海岸会差几百米（`maxZoom` 8 可接受）。
- 焦点框不能跨 180°：写两个 `[110, -50, 180, 25]`、`[-180, -50, -105, 25]`。

### 6.4 结论

**全球底图**（`basemap: { maxZoom: 8 }`），不改引擎。区域图版跨反经线列为引擎缺口 G1（允许展开经度的 `bounds`），以后若做，大洋洲、白令海峡（92 俄罗斯与北亚的阿拉斯加 / 楚科奇）都能用。

## 7. 争议区与地位标注的数据

1. **新喀里多尼亚**：几何 NE "New Caledonia"（11 个多边形）；颜色法国；label 按 spec 决策 8。马修岛与亨特岛 = NE 争议区多边形，label "Administered by France (New Caledonia); claimed by Vanuatu" / "法国（新喀里多尼亚）管辖；瓦努阿图主张"，不加斜线。公投与 2025 年进展的来源（RNZ 2025-07-14、2025-08-14 等报道，施工时读原文）。
2. **布干维尔**：几何 = NE admin-1（Bougainville / North Solomons 省，`ne_10m_admin_1_states_provinces`，施工时确认名称）或巴新整体；颜色巴新。地位来源：RNZ 2025-12-05 报道（2019 年公投非约束性、须巴新国会批准；双方同意交国会表决、预期 2026 年上半年）。**截止日之后**：Al Jazeera 2026-12-02 报道巴新国会以 81 票反对、25 票赞成未通过（需四分之三多数），总理马拉佩提出 15 年自治期——不进本题正文（spec 决策 8）。
3. **西巴布亚**：几何与颜色照 docs/86 附 §7.3 与 `southeast-asia-states` 的帧（同一来源、同一日期），确保两个主题同一条线一致。
4. **新西兰国王领地（Rohe Pōtae，1864–1883）**：没有现成数据集。候选底本：1880 年代新西兰议会文件（AJHR，公有领域）里的国王领地 / 罗赫波塔埃地块图、DigitalNZ 的 1863 年没收土地图；找到就配准描为 `kingitanga` 一块（approximate），找不到就只写 label（spec 决策 7）。
5. **斯温斯岛**（美属萨摩亚管辖，托克劳主张）、**威克岛**（美国管辖，马绍尔群岛主张）：NE 争议区多边形，只写 label。
6. **米涅瓦礁**（汤加、斐济）：NE 没有，礁石几乎无陆地，只写细看。
7. **EEZ**：不画（spec 决策 9）。

## 8. 没能核实的（施工前必须补）

1. AIATSIS 地图许可原文：aiatsis.gov.au 地图页 403，只读到搜索摘要（店铺"map licensing"页）——结论（不用）不受影响。
2. AUSTLANG CSV 本身（字段名、所选民族的代码与坐标）。
3. NZHistory / Te Ara 地图许可（403）；DigitalNZ 1863 年地图记录页；AJHR 国王领地图。
4. P1 Shepherd 1923 图面是否画了殖民区 / 探险线（只读了 Commons 元数据）；P4 Shepherd 其他涉及太平洋的图（Perry-Castañeda 被 Anubis 挡）。
5. OHM 各关系的几何（只取了标签和包围盒）：特别是 Puleʻanga Fakatuʻi ʻo Tonga 1875 是否含米涅瓦礁、Ke Aupuni Hawaiʻi 1862 段是否仍含西北群岛、Las Carolinas 的范围。
6. Cliopatria 的澳大利亚"殖民区"多边形依据什么来源画的（Cliopatria 记录没有逐条来源字段）——作为示意级用，与 P1 并排核对后再定。
7. NE 本地副本的确切版本号（文件属性里没有版本字段；docs/85 记 5.1.1）。
8. Bougainville 2019 公投结果、新喀里多尼亚三次公投比例与投票率、2024 年骚乱死亡人数：spec 正文需要，施工时读选举机构 / 政府原文。
9. Marine Regions EEZ 许可（若以后做决策 9 选项 B）。

## 9. 本次读过的页面与数据（2026-12-11）

- GitHub Seshat-Global-History-Databank/cliopatria 首页与 `LICENSE.md`（CC BY 4.0 原句）。
- icr.ethz.ch/data/cshapes/（CC BY-NC-SA 4.0 原句、1886–2019、独立国家与附属领土）。
- naturalearthdata.com/about/terms-of-use/（公有领域原句）。
- wiki.openstreetmap.org/wiki/OpenHistoricalMap/Reuse（CC0 原句）。
- overpass-api.openhistoricalmap.org：两框 admin_level 1–4 标签；20 条关系 `out bb`。
- data.gov.au CKAN `package_show?id=austlang-dataset-001`（CC BY 4.0，AIATSIS，说明原文）。
- c21ch.newcastle.edu.au/colonialmassacres/termsofuse.php（CC BY NC 4.0 原句）。
- 搜索摘要：AIATSIS 地图许可（shop.aiatsis.gov.au "map licensing"、aiatsis.gov.au permissions）；迈奥溪屠杀（澳大利亚国家博物馆、纽卡斯尔大学数据库：至少 28 人遇难、7 人于 1838-12-18 被绞死）；LINZ 许可与没收土地图层（未找到）。
- RNZ 2025-12-05《Bougainville independence process enters final leg》；Al Jazeera 2026-12-02《Papua New Guinea rejects Bougainville's bid for independence》；RNZ 2025-07-14 / 08-14 等新喀里多尼亚《布日瓦尔协议》报道（搜索摘要）。
- Wikimedia Commons API：`Australia shepherd 1923.jpg`、`Poster australia NZ 1788 1911 shepherd 1923.png`、`"Political Oceania" CIA World Factbook.jpg`、`Oceania. LOC 2011586137.jpg` 的许可与尺寸；Shepherd 分类清单。
- 被挡：maps.lib.utexas.edu（Anubis "Access Denied"）、aiatsis.gov.au 地图页、nzhistory.govt.nz（403）、data.gov.au 网页版（403，改用 CKAN 接口）。
- 本地：Cliopatria v0.2.2、CShapes 2.0、NE 10m admin-0 与争议区、`public/geo/land-50m.json`、`world-atlas/land-10m.json`、ww2 `control.json`（K7、K12 解码清点）、ww2 `SOURCES-GEO.md`。
