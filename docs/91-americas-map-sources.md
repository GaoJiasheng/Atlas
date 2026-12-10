# 91 附 · 美洲版图（约前 500 → 今天）地图来源实查

2026-12-11 实查。供 `americas-states`（docs/91-americas-content-spec.md）写 spec 和施工用。体例照 docs/85 附（欧洲）和 docs/86 附（亚洲三区）。

**查法**：
- **Cliopatria v0.2.2**：读仓库里 europe-states 已下载的全量文件 `scripts/geo/europe-states/raw/cliopatria/cliopatria.geojson`（177,317,136 字节；GitHub releases API 显示 v0.2.2 发布于 2026-11-25）。在 scratchpad 里建索引：外环顶点过半落在美洲框（lon −180 至 −25、lat −60 至 84，另加格陵兰框 lon −75 至 −10、lat 59 至 84）的记录共 **995 条**（含冰岛、夏威夷，下文已剔除）；再对约 60 个"地点 × 年份"做点落多边形测试（"点测"）。
- **CShapes 2.0**：读 `scripts/geo/europe-states/raw/cshapes-2.0.geojson`，列出质心在美洲的全部单位与起止日期（109 条要素），并做点测（约 40 个地点 × 日期）。
- **OpenHistoricalMap**：Overpass（`overpass-api.openhistoricalmap.org`）取框 [−60, −170, 84, −10] 内全部 `boundary=administrative`、`admin_level` 1–2 的关系，只取标签：**2,170 条**（框会带进西非、伊比利亚的关系，按名称剔除）；按样本年份过滤"当天有效"的关系，并按名称检索关键政权。
- **Natural Earth**：读 `ne_10m_admin_0_countries.geojson`（258 个单位）与 `ne_10m_admin_0_disputed_areas.geojson`，列出美洲的全部单位与争议区。
- 许可一律读页面原文（引号里是原文）。Commons 用 API 读 `LicenseShortName`、作者、尺寸；Internet Archive 读 OCR 全文。

**没有下载新的大数据集或扫描图**（只下了 Shepherd 1926 的 OCR 文本和 OHM 标签 JSON，放在会话 scratchpad）。仓库里只写了本文件和 spec。

"核实"一栏：**是** = 读到许可原文，并实际看过数据或图面；**许可是** = 读到许可，但数据或图没细看；**部分** = 只来自搜索摘要，或互相矛盾；**否** = 没查到。

---

## 0. 结论先说

1. **主干仍是四件套**（Cliopatria + CShapes + OHM + Natural Earth），再加两件美洲特有、许可干净的数据：
   - **USFS《Royce 印第安人割让土地》数字化**（CC0，752 个多边形，带条约日期）：美国 1784—1894 年每一块原住民土地何时被割让。可以把 1783—1867 年美国帧里"条约上属美国、实际仍由原住民持有"的土地扣出来，让"颜色 = 实际控制"在北美成立（spec 决策 6）。
   - **纽伯里图书馆《历史县界地图集》（AHCB）的"美国历史州与领地"**：OHM 的 37 个"United States"版本里 33 个写明来自它。许可两说：纽伯里 2011 年元数据写 CC BY-NC-SA；OHM 导入项目页称 2019 年转交美国国会图书馆后为 CC0。**两说都和本主题的 NC-SA 一族兼容**。
2. **各时段够不够**：
   - **前 650 至 1400**：只有墨西哥—中美洲（奥尔梅克、萨波特克、特奥蒂瓦坎、玛雅、托尔特克、韦拉克鲁斯）、普韦布洛（查科）、奇穆和北欧人定居点。**南美的莫切、瓦里、蒂瓦纳库，北美的卡霍基亚在 Cliopatria 里没有**（点测为空）；OHM 有莫切、瓦里、蒂瓦纳库，但来源是"Thinkquest.org"或空白，只能作第二来源 → 这些画点，不画面。
   - **1400—1600**：三方同盟（1429—1520 逐段）、印加（1440—1571）、普雷佩查、玛雅、豪德诺索尼、西班牙、葡萄牙齐全，好。
   - **1600—1885**：殖民帝国与独立后各国齐全，逐段很密（美国 84 段、西班牙 72 段）。两个系统性问题：① Cliopatria 殖民时期画"据有估计"（内陆留白），**独立后的国家却按法理疆域画**（点测 1825 年得克萨斯内陆、1850 年堪萨斯都已上色）；② 加拿大 1932 年以前在 "British Colonial Empire" 里，没有单独的"Canada"。
   - **1886 以后**：CShapes 很好，但**没有格陵兰、福克兰群岛、小安的列斯独立小国**（安提瓜、格林纳达、圣卢西亚、库拉索、百慕大任何年份都是空），**塔克纳 1886—1929 年画给秘鲁**（实际由智利管辖到 1929 年）。
3. **原住民的疆域**：只有少数能画。可用：Cliopatria 豪德诺索尼（1450—1782，26 段）、OHM 科曼奇里亚（1760—1860，CC0，来源北得州大学 Portal to Texas History 上的地图）、米斯基托王国 / 保留地（1740—1905）、昌圣克鲁斯（1849—1901）、肖肖尼（1700—1877）、阿普萨卢克（1851—1868）、加州的米沃克、奥隆尼各部（OHM，无来源）。**不能用**：Native Land Digital（条款禁止存储和分发，§3.1）。
4. **公有领域地图集**：Shepherd《Historical Atlas》1926 年版美洲部分很全（OCR 目录读过，列在 §2），加上 CIA / 国务院的 20 世纪地图（DPLA 扫描）、Codazzi 1890《哥伦比亚地理历史地图集》、美国人口普查局"Territorial Acquisitions"图、加拿大自然资源部《Territorial Evolution》（Open Government Licence – Canada）。
5. **许可策略照 docs/85 方案 A**：`control.json` 归 **CC BY-NC-SA 4.0 一族**。Commons 上的 CC BY-SA 地图（阿兹特克 1519、印加扩张、巴拉圭战争、埃塞奎博、福克兰地形图等）只作并排核对。
6. **底图：建议世界底图**（spec 决策 4）：区域图版不能跨 180° 经线（阿留申西端），且 03、04 章要看到大西洋对岸。
7. **关键帧**：18 帧（2 帧可选），§4。最大风险：① 美国 1783—1867 各帧的 Royce 扣地工作量和"割让 ≠ 控制"的解释；② 1828 帧拉美各国边界（Cliopatria 与 OHM 各一版，彼此和公有领域图要逐国对）；③ 1600 帧西葡共主（Cliopatria 把巴西并在 "Spanish Empire" 里，要按 europe-states K6 的办法拆）。
8. **争议区**：NE 争议区图层在美洲有 18 块，福克兰、南乔治亚、南桑威奇、埃塞奎博、伯利兹、关塔那摩都在，带 "Admin. by …; Claimed by …" 字段，够画"实际控制 + 斜线 + 主张写在 label"。汉斯岛仍是 2022 年以前的状态。

---

## 1. 矢量数据集

### 1.1 Cliopatria v0.2.2（Seshat，CC BY 4.0）

- 许可原文（`LICENSE.md`，今天读）："This data is licensed under a Creative Commons Attribution 4.0 International License, which permits use, sharing, adaptation, distribution and reproduction in any medium or format, as long as you give appropriate credit to the original author(s) and the source, provide a link to the Creative Commons license, and indicate if changes were made."。版本：GitHub releases 列出 v0.2.2（2026-11-25）、v0.2.1（2026-10-03）。**核实：是**（数据本地实读）。
- 带括号的名字（"(Spanish Empire)"、"(British Empire)"）是聚合记录，和不带括号的同名记录重叠，清点时只取不带括号的。

**按年份（剔除冰岛、夏威夷；括号里是面积 km²、记录起止）**：

| 年 | 记录数 | 主要政体（节选） | 观感 |
|---|---|---|---|
| −1000 | 0 | — | 全空 |
| −500 | 2 | 奥尔梅克（17k，−650 至 −367）、萨波特克（6k） | 只有墨西哥湾—瓦哈卡 |
| 1 / 300 | 3 | 玛雅城邦（198k / 378k）、萨波特克、特奥蒂瓦坎（6k） | |
| 600 | 4 | 玛雅城邦 378k（555—849）、萨波特克、特奥蒂瓦坎（106—655）、古典韦拉克鲁斯 | **南美全空** |
| 1000 | 7 | 后古典玛雅（135k）、北欧人定居点（35k，1000—1002，含纽芬兰北端）、查科普韦布洛（21k）、韦拉克鲁斯、托尔特克、奇穆（3k） | |
| 1200 / 1300 | 5–6 | 后古典玛雅、北欧人格陵兰、普韦布洛阿兹特克区系、奇穆、库斯科（9k，1294 起）、特斯科科 | |
| 1450 | 6 | 后古典玛雅、印加（154k，1450—1474）、奇穆（97k）、豪德诺索尼（72k）、三方同盟（54k）、米却肯 | |
| 1500 / 1519 | 5 | **印加 2,095k（1497—1533）**、三方同盟（176k / **211k，1502—1520**）、玛雅、米却肯（74k）、豪德诺索尼；1519 年加勒比的西班牙属地在 "Kingdom of Spain" 记录里（点测圣多明各、哈瓦那） | 好 |
| 1550 | 5 | 西班牙（4,106k）、豪德诺索尼、伊察、印加残余（5k，比尔卡班巴） | |
| 1600 | 4 | 西班牙（6,383k，**含葡属巴西**：点测萨尔瓦多 1550 → 葡萄牙，1600 → 西班牙，1650 → 葡萄牙）、瓜拉尼传教区（216k）、豪德诺索尼、伊察 | 西葡共主要拆 |
| 1650 / 1700 | 9–11 | 西班牙、葡萄牙、英格兰殖民地、新尼德兰（1622—1669）、新法兰西、新瑞典（1640—1658）、豪德诺索尼（1700 年 534k，1659—1701 年各段 287k—570k）、传教区 | 好 |
| 1750 / 1763 | 10–11 | 西班牙（7,078k / 9,555k）、葡萄牙（1,690k / **6,509k**：1763 年把巴西内陆画到 1750 年条约线）、英国（741k / 1,677k）、新法兰西（246k，止于 1762）、格陵兰（丹麦殖民地，沿岸）、豪德诺索尼 | 好；葡萄牙 1763 是宣称 |
| 1783 / 1800 | 10–12 | 西班牙（11,196k）、葡萄牙（7,832k）、英国、**美国**（1,009k / 1,185k）、佛蒙特共和国（1783—1790）、法属路易斯安那（1800—1804）、圣多明各（1792—1802）、西北公司（1788—1821） | 好 |
| 1825 | 15 | 巴西帝国（7,994k）、墨西哥联邦共和国（3,188k）、大哥伦比亚（2,847k）、美国（2,378k）、玻利维亚、拉普拉塔、秘鲁、中美洲联合省（444k）、巴拉圭、智利、海地（全岛，84k） | 好 |
| 1850 / 1867 | 23 | 巴西、美国、墨西哥、玻利维亚、阿根廷邦联、新格拉纳达、秘鲁、委内瑞拉、智利、厄瓜多尔、乌拉圭、中美洲五国、多米尼加、海地；1867 年英国 7,286k（含今加拿大） | 好 |
| 1880 / 1900 | 22–23 | 同上；阿根廷 1885 年起 2,793k（含巴塔哥尼亚） | 1886 以后改用 CShapes |
| 1945 / 1990 / 2020 | 24 / 38 / 41 | 各独立国家；"Canada" 1932 年起；"Communist Cuba" 1960 起 | 年份偏粗，不用 |

**题目点名的政体**：奥尔梅克 −650 至 −351（2 段）；萨波特克 −500 至 895（6 段）；玛雅城邦 −247 至 849（4 段），后古典玛雅 850—1546（12 段）；特奥蒂瓦坎 −50 至 704；三方同盟 1429—1520（11 段）；印加 1440—1571（7 段）；奇穆 / 奇穆帝国 911—1481；豪德诺索尼 1450—1782（26 段）；米却肯（普雷佩查）1305—1533（10 段）；伊察 1547—1699；北欧人格陵兰 1072—1384。**没有**：莫切、纳斯卡、瓦里、蒂瓦纳库、穆伊斯卡、密西西比文化 / 卡霍基亚、马普切、科曼奇、拉科塔、切罗基。

**点测（Cliopatria，节选）**：

| 地点 | 年份 → 结果 | 说明 |
|---|---|---|
| 卡霍基亚 | 1100、1200 → 空 | 只能画点 |
| 蒂瓦纳库 | 600、800 → 空 | 同上 |
| 特鲁希略（莫切 / 奇穆） | 500 → 空；1300、1450 → 奇穆 | |
| 库斯科 | 1400 → 空（"Cuzco" 记录 1294—1439 只 9k，不含城中心点）；1500、1530 → 印加；1550 → 西班牙 | |
| 基多、圣地亚哥（智利） | 1500 → 印加；1550 → 西班牙 | |
| 波哥大 | 1500 → 空（穆伊斯卡无记录）；1550 → 西班牙 | |
| 锡特卡、阿拉斯加内陆 | 1800 → 俄罗斯帝国（锡特卡）/ 空（内陆）；1850 → 俄罗斯帝国；1868 → 美国 | 俄属美洲在 "Russian Empire" 记录里 |
| 圣安东尼奥 | 1830 墨西哥；1840 得克萨斯共和国；1847 美国 | |
| 洛杉矶 | 1800 → 空；1847 墨西哥；1850 美国 | 西属上加利福尼亚沿海未画 |
| 圣菲（新墨西哥） | 1700、1800 西班牙；1830 墨西哥；**1850 → 空** | Cliopatria 的缺口 |
| 新奥尔良 | 1750 新法兰西；1770 西班牙；1801 法属路易斯安那；1803 美国 | 好 |
| 魁北克 | 1759 新法兰西；1765 英国 | 好 |
| 堪萨斯中部 | 1783、1800、1825 → 空；**1850 → 美国** | 独立后按法理画（结论 2） |
| 得克萨斯内陆 | 1783 → 空；**1825 → 墨西哥** | 同上；科曼奇里亚被涂成墨西哥 |
| 亚马孙中部 | 1700、1763 → 空；1800 → 葡萄牙；1825 → 巴西帝国 | |
| 巴塔哥尼亚 | 1800、1850 → 空；1885 → 阿根廷 | 正好对上 1878—1885 年征服 |
| 特木科（阿劳卡尼亚） | 1600、1800、1870 → 空；1890 → 智利 | 同上 |
| 大查科 | 1800 西班牙；1850 巴拉圭 | |
| 海地角 / 太子港 | 1750 新法兰西；1800 圣多明各；1805 海地帝国；1825 海地（全岛）；1850 第二帝国 | 好 |
| 哈瓦那 | **1900、1910 → 美国** | 古巴 1902 年独立后仍画美国，错；用 CShapes |
| 安托法加斯塔 | 1870、**1885 → 玻利维亚** | 1879 年起智利占领，错；用 CShapes |
| 塔克纳 | 1885 → 智利；1930 → 秘鲁 | 对 |
| 亚松森 | 1870 → 巴西帝国 | 1869—1876 年巴西占领，可取 |
| 巴拿马城 | 1903 → 哥伦比亚；1910 → 巴拿马 | |
| 斯坦利（福克兰） | 1800—2020 → 全空 | **福克兰从未画** |
| 卡宴 | 1700、1900、2020 → 全空 | **法属圭亚那从未画** |
| 努克 | 1500、1750 → 空；1900 → Greenland；2020 → Denmark | |

- **精度**：多边形由今天的行政区拼成。**1800 年以前和所有原住民政权一律 `certainty: approximate`**。

### 1.2 CShapes 2.0（ETH ICR，CC BY-NC-SA 4.0）

- 许可原文（icr.ethz.ch/data/cshapes，今天读）："… is licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License."；页面说 CShapes 2.0 "maps the borders and capitals of independent states and dependent territories from 1886 to 2019"。**核实：是**（数据本地实读）。
- **美洲单位**（实读；起止为 CShapes 日期）：

| 单位（GW） | 段（起 → 止） | 说明 |
|---|---|---|
| United States（2） | 1886-01-01 → 1959-01-02 → 1959-08-20 → 2019 | 阿拉斯加（3）1886—1959 单列；夏威夷（4）1898-07-06—1959 单列 |
| Canada（20） | 1886 → 1948-07-21 → 2019 | 1886 年起就是一整块（含北极群岛，点测伊卡卢伊特 1900 在内） |
| Newfoundland（21） | 1886 → 1948-07-21 | 含拉布拉多 |
| Mexico（70） | 1886 → 2019，一段 | |
| Guatemala、Honduras、El Salvador、Nicaragua、Costa Rica | 1886 → 2019，各一段 | 点测米斯基托海岸 1886—1960 都在尼加拉瓜（米斯基托保留地 1860—1894 没单列） |
| Belize（80） | 1886 → 1970 → 1981-09-20 → 2019 | 英属洪都拉斯 |
| Panama（95） | 1903-11-03 → 2019 | **运河区不单列**（点测巴尔博亚 1910、1980 都在巴拿马） |
| Cuba（40） | 1886 → 1898-12-09 → 1902-05-19 → 2019 | 1898—1902 美国军政府期另一段 |
| Haiti（41） | 1886 → 1915-07-04 → 1934-08-14 → 2019 | 美国占领期单成一段 |
| Dominican Republic（42）、Jamaica（51）、Trinidad and Tobago（52）、Barbados（53）、Bahamas（31） | 各自独立日分段 | |
| Puerto Rico（6） | 1886 → 1898-12-09 → 2019 | |
| Guadeloupe（65）、Martinique（66） | 1886 → 2019 | 法国海外省 |
| Guyana（110）、Surinam（115）、French Guyana（120）、Inini（1201，1930—1946） | | 法属圭亚那内陆 1930—1946 单列为伊尼尼 |
| Colombia（100） | 1886 → 1903-11-02 → 1922-03-23 → 2019 | 1922 = 与秘鲁的《萨洛蒙—洛萨诺条约》 |
| Venezuela（101）、Uruguay（165） | 一段 | |
| Ecuador（130）、Peru（135） | … → 1942-01-28 → 2019 | 1942-01-29 = 《里约议定书》 |
| Brazil（140）、Bolivia（145） | … → 1903-11-16 → 1909-07-08 → … | 1903 年阿克里（点测里奥布朗库 1900 玻利维亚、1905 巴西） |
| Paraguay（150）、Bolivia | … → 1938-07-20 → 2019 | 查科和约（点测查科北部 1936 玻利维亚、1940 巴拉圭） |
| Chile（155）、Argentina（160） | 1886 → 1899-03-23 → 1902-11-19 → 2019 | 1899 普纳德阿塔卡马、1902 巴塔哥尼亚仲裁 |

- **没有的**：格陵兰（丹麦单位只有本土）、**福克兰群岛**、百慕大、开曼、特克斯和凯科斯、荷属安的列斯 / 阿鲁巴 / 库拉索、丹属 / 美属维尔京群岛、背风与向风群岛诸殖民地，以及它们独立后的六个小国（安提瓜和巴布达、圣基茨和尼维斯、圣卢西亚、圣文森特、格林纳达、多米尼克）。点测这些地方所有日期都为空。
- **日期 / 立场陷阱**（实读）：
  - **塔克纳**：点测 1886、1920、1925 年都在秘鲁。1883 年《安孔条约》后塔克纳与阿里卡由智利管辖，1929 年《利马条约》塔克纳才归还秘鲁。K12、K13、K14 的塔克纳要从秘鲁改给智利（用 NE admin-1 的塔克纳大区边界切出，label 写明"智利管辖，1929 年归还秘鲁"）。**K14（1942）已在 1929 之后，不用改。**
  - **安托法加斯塔、塔拉帕卡**：1886 年起已在智利（对）。
  - **普纳德阿塔卡马**：1886 年在智利，1899 年起在阿根廷（对）。
  - 1886 年加拿大北极群岛整体画给加拿大：英国 1880 年把北极群岛权利移交加拿大，实际行政存在是 20 世纪初才有，label 写"宣称"。
  - 1886 年美国、加拿大的境内保留地不体现（国家一级数据），正文说明。

### 1.3 OpenHistoricalMap（CC0）

- 版权页原文（今天读）："Except where otherwise noted, OpenHistoricalMap data is dedicated to the public domain under a Creative Commons CC0 dedication."；例外："as noted in license=* tags on individual elements."。
- 实查：框内 admin_level 1–2 共 **2,170 条**关系；`license=*` 只有 `CC0-1.0`（57）和 `CC0`（14），**没有 BY-SA**。带 `source*` 标签 222 条。**核实：是。**
- **按日期过滤（admin_level 1–2，剔除框带进的西非、伊比利亚关系后的美洲部分，节选）**：

| 年 | 有效关系 | 美洲内容 | 观感 |
|---|---|---|---|
| 1000 | 19 | 奇穆、蒂瓦纳库（400—1200）、加州米沃克 / 奥隆尼各部、卡托巴、尤卡坦玛雅诸邦（Chactemal、Uxwitza…）、北欧人东 / 西定居点 | 无来源居多，只作第二来源 |
| 1450 / 1500 | 53 / 59 | 阿兹特克（1428—1465—1486—1521 三段，来源 Wikipedia）、特诺奇蒂特兰 / 特拉特洛尔科 / 特斯科科 / 特拉科潘、印加（1438—1533）及四个"苏尤"、库斯科、普雷佩查、尤卡坦十几个玛雅邦（cuchcabal）、伊察、贝奥图克 | 印加的四苏尤、尤卡坦诸邦是 Cliopatria 没有的细节；无来源 → 第二来源 |
| 1600 / 1700 | 45 / 79 | 新西班牙、秘鲁总督区、葡属巴西、新法兰西、英属各殖民地（弗吉尼亚 1607 起逐段、宾夕法尼亚、马萨诸塞、卡罗来纳…）、荷属苏里南 / 埃塞奎博 / 伯比斯、温达特联盟（1575—1651）、鲁珀特地 | 补殖民地内部单位 |
| 1763 / 1783 | 84 / 75 | 魁北克省、东 / 西佛罗里达、新斯科舍、**科曼奇里亚**、米斯基托王国、俄罗斯帝国、肖肖尼；1783 年美国、新格拉纳达 / 秘鲁 / 拉普拉塔总督区、委内瑞拉都督区 | 好 |
| 1800 / 1825 | 78 / 86 | 俄属美洲（1799—1867）、上 / 下加拿大、法属路易斯安那、西佛罗里达共和国（1810）；1825 年大哥伦比亚、墨西哥、玻利维亚、智利、秘鲁、巴拉圭、巴西帝国、中美洲联邦、海地、红河殖民地 | 好 |
| 1850 / 1867 | 85 / 76 | 阿根廷邦联、各国；**昌圣克鲁斯**（1849—1901）、米斯基托王国、哥伦比亚区、温哥华岛殖民地；1867 年加拿大自治领（1867-07-01 起）、英属哥伦比亚殖民地、阿普萨卢克 | 好 |
| 1900—1945 | 62–63 | 美国军政府下的古巴（1899—1902）、美国临时政府（1906—1909）、巴拿马（1903 起多段）、米斯基托保留地（到 1905）、各国 | 与 CShapes 对得上，补古巴占领期 |
| 1990 / 2025 | 70 / 69 | 各国与属地；格陵兰（来源 HDX 上的 LSIB 多边形）；**"Kongroneria"（1976 起）、"Goseria"、"Pulerid"（1995 起）** | 后三个是**虚构国名**（无来源、现实中不存在），**必须排除** |

- **关键关系（按名称检索）**：Republic of Texas（r2692792，1836-03-02—1845-12-28，CC0-1.0，来源纽伯里）；Comancheria（r2959811 1760—1769、r2959812 1770—1789、r2692912 1790—1860 CC0，来源 texashistory.unt.edu 上的地图）；Confederate States（10 段，1860-12-20—1865-05-05，CC0-1.0，来源维基百科各州条目——**只作第二来源**）；Russian America（r2851143，1799—1867-10-18）；Rupert's Land（3 段 1670—1870）；Dominion of Canada（8 段 1867—1931）；Gran Colombia（3 段 1821—1830）；Peru–Bolivian Confederation（1836—1839）；Dutch Brazil（1630—1654）；New Netherland（1630—1660）；New Sweden（1638—1655）；Mosquito Kingdom / Miskito Kingdom / Mosquito Reserve（1740—1905，其中一段来源是美国国会图书馆藏图）；Chan Santa Cruz（1849—1901，来源 Commons 图）；Itza Kingdom（1194—1697）；Wari（500—1000）；Tiahuanaco（400—1200）；Moche（100—700，来源"Thinkquest.org"）；Kingdom of Araucanía and Patagonia（1860—1862，法国人奥雷利·安托万的自封，**不画**）；Panama（1903 起 7 段）；Cuba 与美国占领（1899—1909 共 4 段）；Greenland（1953 起 3 段）。**没有**：福克兰、豪德诺索尼（1–2 级）、马普切、拉科塔、切罗基、运河区。
- **美国的 37 个版本**：1776-07-04 → 1783-09-03 → 1803-04-29 → 1819 … ，33 个来源写 "Newberry Library Atlas of Historical County Boundaries"。墨西哥 20 个版本（1824 起）、智利 24 个、秘鲁 14 个、阿根廷 13 个，都**没有 `source`**。
- 用途：美国各帧的法理疆域（纽伯里）；殖民地内部单位；1825—1867 年拉美各国（与 Cliopatria 互相核对）；科曼奇里亚、米斯基托、昌圣克鲁斯的面。**没有 `source` 的关系按 docs/27 规矩只作第二来源**；拉美各国 1825—1867 年两个来源都要用时，取与公有领域图（Shepherd 1926 "South America"、Codazzi 1890）更一致的那个，逐帧在 SOURCES-GEO.md 写明。

### 1.4 Natural Earth 5.1.x（公有领域）

- 条款原文（docs/85、docs/86 已读，今天未重开）："All versions of Natural Earth raster + vector map data found on this website are in the public domain …"；Admin-0："Natural Earth shows de facto boundaries by default according to who controls the territory, versus de jure."。**核实：许可是（沿用前两次读到的原文）/ 数据本地实读。**
- **美洲 admin-0 单位**（实读，节选）：35 个主权国家；丹麦的 Greenland（TYPE "Country"）；法国的圣皮埃尔和密克隆、圣马丁、圣巴泰勒米、克利珀顿岛（法属圭亚那、瓜德罗普、马提尼克并在 France 里）；荷兰的阿鲁巴、库拉索、荷属圣马丁；英国的百慕大、开曼、特克斯和凯科斯、英属维尔京、安圭拉、蒙特塞拉特、**Falkland Islands（TYPE "Disputed"，NAME_ZH "福克兰群岛"）**、南乔治亚和南桑威奇群岛；美国的波多黎各、美属维尔京、美国本土外小岛屿；**US Naval Base Guantanamo Bay（主权栏 "Cuba"，TYPE "Lease"，NOTE "U.S.A."）**；Brazilian Island、Southern Patagonian Ice Field、Bajo Nuevo Bank、Serranilla Bank（TYPE "Indeterminate"）。
- **争议区图层**（`ne_10m_admin_0_disputed_areas`，美洲 18 块，NOTE_BRK 原文）：

| 名称 | NOTE_BRK | 用法 |
|---|---|---|
| Falkland Is.（NAME_LONG "Falkland Islands / Malvinas"，NAME_ALT "Islas Malvinas"，1,445 顶点） | "Admin. by U.K.; Claimed by Argentina" | spec 决策 7：英国色 + 斜线层 + label |
| S. Georgia、S. Sandwich Is. | "Admin. by U.K.; Claimed by Argentina" | 同上 |
| West of Essequibo River（884 顶点，lon −61.40 至 −58.15） | "Admin. by Guyana; Claimed by Venezuela" | 圭亚那色 + 斜线层 |
| Belize（389 顶点，覆盖伯利兹全境） | （空） | 即危地马拉对伯利兹的主张；label 自写 |
| Sapodilla Cayes | "Admin. by Belize; Claimed by Honduras and Guatemala" | 只列一句 |
| Guantanamo Bay USNB | "Leased to U.S.A. by Cuba; Claimed by Cuba" | 美国色 + label |
| Navassa I. | "Admin. by U.S.A.; Claimed by Haiti" | 只列一句 |
| Bajo Nuevo Bank、Serranilla Bank | "Claimed by Colombia, Jamaica, Nicaragua and the United States" / "… Honduras, Nicaragua, and the United States" | 只列一句 |
| Bird Island | "Admin. by Venezuela; Claimed by multiple" | 只列一句 |
| Hans Island | "Admin. by Denmark; Claimed by Canada" | **过时**：2022 年加丹协议平分；label 与 SOURCES-GEO.md 写明 |
| Brazilian Island | "Claimed by Brazil and Uruguay" | 只列一句 |
| Corner of Artigas | "Admin. by Brazil; Claimed by Uruguay" | 只列一句 |
| Southern Patagonian Ice Field | "Claimed by Chile and Argentina; under survey" | 未定界段；只列一句 |
| Lawa Headwaters、Courantyne Headwaters | "Admin. by France / Guyana; Claimed by Suriname" | 只列一句 |
| Swains Island（萨摩亚） | — | 属大洋洲，不用 |

- `FCLASS_AR`、`FCLASS_GB`、`FCLASS_US` 等各国视角字段：福克兰在阿根廷视角是 "Unrecognized"、英国视角空；说明"各国官方地图画法不同"，不用任何一国视角版做底图（同 docs/86 §7）。

### 1.5 纽伯里《历史县界地图集》（AHCB）——美国历史州与领地

- 元数据原文（publications.newberry.org/ahcb/documents/US_HistStateTerr_Metadata1.htm，今天读）：标题 "U.S. Historical States and Territories"；"Free access/download and use under Attribution-NonCommercial-ShareAlike Creative Commons License"；覆盖 "from 1783 to 2000"（坐标范围字段写 1629-03-04 至 2000-12-31）；2011 年发布。
- OHM 导入项目页（wiki.openstreetmap.org，今天读）：称美国国会图书馆把它列为 "Creative Commons CC0 'No Rights Reserved' license"，同时承认 "The AHCB data is distributed with a CC BY-NC-SA 2.5 Deed"，并据与纽伯里的邮件认为 "CC0 is the governing license"。
- **核实：部分**（两种许可说法并存；国会图书馆原页没读到）。**结论**：无论按 CC0 还是 CC BY-NC-SA 2.5（2.5 允许以同要素的更高版本再许可），都能并进本主题的 NC-SA 4.0 一族；SOURCES.md 按 NC-SA 署名最稳妥。
- 用途：K8、K10、K11 美国的法理疆域（经 OHM 取，或直接下载纽伯里 shapefile，下载地址旧链接今天 404，施工时找国会图书馆版）。

### 1.6 USFS《Royce 印第安人割让土地》数字化（CC0）

- data.gov 原文（catalog.data.gov/dataset/tribal-lands-ceded-to-the-united-states-feature-layer，今天读）：标题 "Tribal Lands Ceded to the United States (Feature Layer)"；"[s]ixty-seven maps from Indian Land Cessions in the United States, compiled by Charles C. Royce" 被扫描、配准、数字化；许可 "https://creativecommons.org/publicdomain/zero/1.0"；"752 polygon features"（属性表 1,172 条）；首发 2015-07-01，更新 2022-08-29；免责："may not be used to determine title, ownership, legal descriptions or boundaries"；"Seven Cession Map IDs are missing spatial representation"。发布者 USFS 首席信息办公室 / 部落关系办公室。
- 底本：Royce 与 Thomas《Indian Land Cessions in the United States》（美国民族学局第 18 年报，1899），美国国会图书馆有目录（LCCN 13023487），美国政府作品，公有领域。
- **核实：许可是 / 数据未下载**（要素数、字段名未实看）。
- 用途（spec 决策 6）：对 K8 1783、K9 1828、K10 1848、K11 1867，把美国法理疆域减去"截至帧日期仍未割让"的部分（= 美国疆域 − 已割让块的并集，原十三州等 1784 年以前已由各州控制的土地按州界保留），留白并标注民族名；另做 `us-land-cessions` 叠加层（按条约年份逐块出现）。限制写进 SOURCES-GEO.md：①"割让"是法律行为，实际迁移常在之后；② 7 张图缺失；③ 只有美国本土 48 州；④ 有重叠割让（同一块地先后与几个民族签约）。

### 1.7 加拿大《Territorial Evolution》（自然资源部，Open Government Licence – Canada）

- open.canada.ca 原文（"Territorial Evolution, 1867 to 1999"，今天读）：许可 "Open Government Licence - Canada"；发布者 "Natural Resources Canada"；格式只有 JP2 和含 PDF / JPG 的 ZIP（**是图，不是矢量**）；发布 2010-12-31，修改 2022-03-14。同系列另有 1867、1870、1876、1880、1905、1920 等单年图和 "1667 to 1873"（第 4 版《加拿大地图集》，1974）。
- **核实：许可是 / 图面未看**。OGL-Canada 2.0 只要求署名，可以并进 NC-SA 一族（同 CC BY 的处理）。
- 用途：K11 1867（四省）、K12 1890（马尼托巴、西北地区）配准描摹或核对；10 章努纳武特用 NE admin-1（公有领域）即可。

### 1.8 其他数据集（结论：不用或只核对）

| 来源 | 证据 | 核实 | 结论 |
|---|---|---|---|
| **Native Land Digital**（native-land.ca） | Data Sovereignty Treaty（api-docs.native-land.ca，今天读）第 2 节禁止 "Store or distribute API data without explicit permission from Native Land Digital"，禁止商业用途；旧文档曾写 CC0，与新条款冲突；网站自称不代表法定边界 | 是 | **不用、不描**。SOURCES.md 可推荐读者去看 |
| historical-basemaps、Euratlas、GeaCron、Centennia、Chronas | docs/85 §1.6 | 是（前次） | 不用，理由同前 |
| 美国国家地图集 "Territorial Acquisitions" 图层 | 搜索摘要：国家地图集 GIS 数据为公有领域；当前下载链接没找到，只有存档页 | 部分 | 核对 K8—K11；人口普查局同名地图页（census.gov）为美国政府作品 |
| OHM 加州各部（米沃克、奥隆尼等）、尤卡坦玛雅诸邦、印加四苏尤 | 无 `source` 标签 | 是 | 只作第二来源，不进几何 |

---

## 2. 公有领域地图集（P 系列）

版权口径同 docs/85 §2：1930 年及以前在美国出版、作者去世超过 70 年的，美欧两边都过期；美国政府作品（CIA、国务院、人口普查局、民族学局）是公有领域。

| P# | 地图集 / 文件 | 扫描来源 · 尺寸 | 与本题相关的图 | 核实 | 用法 |
|---|---|---|---|---|---|
| P1 | **Shepherd, *Historical Atlas*（1926 年版；1911 年版同）** | IA `historicalatlas0000will`（元数据 date 1926，OCR 全文 1,066,976 字节）；Commons 有 `Territorial Expansion of the United States since 1803.jpg`（Public domain，1908×1432） | **读 OCR 目录核实**：The West Indies and Central America, 1492–1525（p. 105）；The Conquest of Mexico, 1519–1521（106）；The Age of Discovery 1340–1600（107–110）；The Conquest of Peru, 1531–1533（111）；The Spread of Colonization, 1600–1700（插图：Partition of Guiana and the West Indies）；Principal Seats of War 1740–1763（插图 West Indies、Canada）；Treaty Adjustments, 1713–1763（插图 Acadia and Newfoundland、Eastern North America）；The Struggle for Colonial Dominion, 1700–1763（插图 West Indies 1700–1763）；The Indians in the United States（188）；European Exploration and Settlement in the United States, 1513–1776；The British Colonies in North America, 1763–1775；The United States, 1783–1803；Territorial Expansion of the United States since 1803（插图 Alaska、Porto Rico 等）；Campaigns of the Mexican War, 1846–1847；The Organization of Territories in the United States since 1803（I–IV）；Slavery and Emancipation in the United States, 1777–1865；Seat of the Civil War；Canada and Newfoundland（插图：加拿大—阿拉斯加仲裁边界）；Mexico, Central America and the West Indies；**South America（插图 South America about 1790）**；The Panama Canal（插图 The Canal Zone） | 是（目录）/ 图面未看（除 Commons 那一张） | K3、K5、K6、K7、K8、K10、K12、K13 的第二来源；**K9 拉美各国与"约 1790 年南美"总督区界的唯一成套公有领域来源**；运河区可从插图配准 |
| P2 | **Codazzi 等《Atlas geográfico e histórico de la República de Colombia》（1890）** | Commons：`AGHRC (1890) - Carta XI - División política de Colombia, 1824.jpg`（Public domain，4293×3452）、`Gran Colombia map 2.png`（Public domain，1249×907） | 大哥伦比亚 1824 年政区 | 许可是 / 图面未看 | K9 大哥伦比亚的第二来源（作者 1859 年去世，1890 年出版） |
| P3 | **CIA / 国务院地图（NARA，DPLA 扫描）** | Commons，Public domain：`Panama Canal Zone - DPLA - 1fe5f1fd….jpg`（6828×5807）、`The Panama Canal (Isthmian Canal Studies 1947) - DPLA - bb425bd5….jpg`（6542×4859）、`Panama - DPLA - 136f2080….jpg`（3280×2564） | 运河区 | 许可是 / 图面未看 | K13—K16 运河区配准描摹（与 P1 插图互核） |
| P4 | 美国人口普查局 "Territorial Acquisitions" 地图；国家地图集同名图层 | census.gov 页面（搜索摘要）；Commons `U.S. Territorial Acquisitions.png` | 美国各次领土取得 | 部分 | K8—K11 核对 |
| P5 | Royce & Thomas 1899《Indian Land Cessions in the United States》原图 67 幅 | 美国国会图书馆（LCCN 13023487）；USFS 已数字化（§1.6） | 割让地 | 许可是（政府作品） | §1.6 的核对底本 |
| P6 | 加拿大《Territorial Evolution》系列 | §1.7 | | 许可是 | K11、K12 |
| P7 | Commons 上标 Public domain 的美墨战争图：`Mexican Cession in Mexican View.PNG`（"United States federal government"，1068×941）、`Mexican Cession 1846.png`（作者不明，1600×1059） | Commons API | 1848 年割让区 | 许可是 / 来历未核 | K10 只作核对（作者不明的不描） |

**没找到**：1828 年前后整个西属美洲独立初期各国边界的成套公有领域矢量；1860—1880 年代阿根廷"边疆线"（Zanja de Alsina 等）的公有领域地图（施工时可查 1870—1880 年代阿根廷政府出版的地图在 Commons 的扫描）；马普切独立地区（1883 年前）的公有领域边界图。

---

## 3. 排除的来源与 C 系列

### 3.1 排除

| 来源 | 证据 | 核实 | 结论 |
|---|---|---|---|
| Native Land Digital | §1.8 | 是 | 不用、不描、不放进 refs/ |
| 《Historical Atlas of Canada》（多伦多大学出版社，1987—1993） | 有版权的出版物（未查具体条款） | 否 | 不用，可引事实 |
| Lombardi《Latin American History: A Teaching Atlas》（1983）等现代拉美地图集 | 未查，显然在版权期 | 否 | 不用 |
| OHM 虚构国名（"Kongroneria" r2895069、"Goseria" r2895067、"Pulerid" r2895068） | 无来源，现实中不存在 | 是 | 关系集导出后按 id 排除；`ohm-export.ts` 的期望名称表不收它们 |
| OHM "Kingdom of Araucanía and Patagonia"（1860—1862） | 法国人自封，没有实际控制 | 是 | 不画；正文可一句 |

### 3.2 C 系列（Commons，只作并排核对，**不进几何**）

| C# | 文件 | 许可 · 尺寸 | 备注 |
|---|---|---|---|
| C1 | `Aztec Empire 1519 map-es.svg` / `-hu` / `-pt` / `-nah` | CC BY-SA 4.0 / 3.0 / CC BY 3.0 · 1898×1462 | 依据贡赋省名单；K3 核对 |
| C2 | `Expansion of the Inca Empire (1438-1533) (hy).svg`、`Spanish and inca empires by 1531.png` | CC BY-SA 4.0 | K3 核对 |
| C3 | `Comancheria.png`（CC0，1550×2640）、`Approximate map of Comancheria (borders in flux).png`（CC BY 4.0）、`Comancheria map-es.svg`（CC BY-SA 4.0） | | 与 OHM 科曼奇里亚互核；CC0 那张依据未读，仍只核对 |
| C4 | `Map of the Paraguayan War 1864-1870.png`（CC BY-SA 2.0，1882×1933）、`Territorial disputes in the Platine region in 1864.svg`（CC BY-SA 3.0） | | K11、K12 核对 |
| C5 | `Falkland Islands topographic map-en.svg`（CC BY-SA 3.0，Eric Gaba） | 2550×1990 | 海岸只用 NE |
| C6 | `Essequibo Islands-West Demerara in Guyana (+-claims).svg` 等（CC BY-SA 3.0，TUBS） | | 埃塞奎博主张线核对 |
| C7 | `Canada change 1906-00-00.png`、`Canada change 1999-04-01.png`（CC BY-SA 4.0，Golbez）、`Canada provinces evolution.gif`（CC BY 2.5） | 1800×1496 | K11—K17 加拿大省界核对 |

---

## 4. 关键帧建议（16 帧核心 + 2 帧可选）

列的含义同 docs/85、86：**精度**：**示意** = `certainty: approximate`；**中** = 公有领域图配准或多源拼合，美洲残差 ≤ 60 km；**好** = 逐日矢量数据集。

| K | 日期 | 对应章节 | 主源 | 核对 | 精度 | 风险与说明 |
|---|---|---|---|---|---|---|
| K0 | −0500 | 00、01 | Cliopatria：奥尔梅克、萨波特克 | — | 示意 | 低（数据少本身就是要讲的事） |
| K1 | 0600 | 01 | Cliopatria：玛雅城邦 555—849、特奥蒂瓦坎、萨波特克 510—601、韦拉克鲁斯 | OHM Mayan Empire（无来源） | 示意 | 低。南美只画点 |
| K2 | 1000 | 01 | Cliopatria：后古典玛雅、托尔特克、查科、奇穆、韦拉克鲁斯、北欧人定居点 1000—1002 | OHM 东 / 西定居点 | 示意 | 低 |
| K3 | 1519-01-01 | 02 | Cliopatria：三方同盟 1502—1520、印加 1497—1533、后古典玛雅、米却肯、豪德诺索尼、Kingdom of Spain（加勒比） | P1 West Indies and Central America 1492–1525；OHM 阿兹特克 1486—1521、印加；C1、C2 | 示意 | 低 |
| K4（可选） | 1550 | 03 | Cliopatria 1547—1551：西班牙、葡萄牙（巴西海岸）、印加残余、伊察 | P1 Conquest of Peru | 示意 | 低。删掉时 03 章只用 K5 |
| K5 | 1600 | 03 | Cliopatria 1600—1608：西班牙（**巴西按 europe-states K6 的拆法：含萨尔瓦多等点的单块归葡萄牙**）、瓜拉尼传教区、豪德诺索尼、伊察 | P1 Age of Discovery | 示意 | 中（西葡共主拆分） |
| K6 | 1700 | 04 | Cliopatria 1700—1701：西班牙、葡萄牙、英国、新法兰西、荷兰（苏里南）、豪德诺索尼 534k | OHM 1700 殖民地；P1 Spread of Colonization | 示意 | 低 |
| K7 | 1763-02-10 | 04 | Cliopatria 1763—1768 + OHM 魁北克省、东西佛罗里达、科曼奇里亚 1760—1769 | P1 Treaty Adjustments 1713–1763、Struggle for Colonial Dominion | 示意 | 中。葡萄牙 6,509k 是 1750 年条约线（宣称），内陆写 approximate + label |
| K8 | 1783-09-03 | 05 | OHM 美国 1783（纽伯里）− Royce 未割让地；Cliopatria 1783—1787 英国、西班牙、葡萄牙、豪德诺索尼残余（15k） | P1 The United States, 1783–1803；P4 | 示意–中 | **中**：Royce 不含 1784 年以前的州内土地，按州界保留；俄属美洲沿岸据点 Cliopatria 1800 才有，K8 不画 |
| K9 | 1828-08-28 | 05 | Cliopatria 1825—1835 段（墨西哥、中美洲联合省、大哥伦比亚、秘鲁、玻利维亚、拉普拉塔、巴拉圭、智利、巴西帝国、海地全岛）+ OHM（巴西帝国 1828-08-28 换段、乌拉圭、大哥伦比亚 1822—1830）；美国 − Royce；墨西哥 − OHM 科曼奇里亚 1790—1860；俄属美洲（OHM） | P1 South America、Mexico, Central America；P2 Codazzi 1824 | 中 | **高**：两源逐国比对；各国内陆（亚马孙、查科、巴塔哥尼亚、阿劳卡尼亚）照 Cliopatria 留白与否逐块定，与 K7 口径一致 |
| K10 | 1848-05-30 | 06 | OHM 美国（纽伯里，瓜达卢佩—伊达尔戈条约后）− Royce；OHM 墨西哥；Cliopatria 1846—1852 英国、俄国 | P1 Territorial Expansion since 1803、Campaigns of the Mexican War；P7 | 中 | 中。圣菲 1850 Cliopatria 为空，美国部分不用 Cliopatria |
| K11 | 1867-10-18 | 06 | OHM 加拿大自治领 1867-07-01 段、英属哥伦比亚殖民地、鲁珀特地（**宣称，不上色或 approximate**）；美国（含阿拉斯加）− Royce；墨西哥共和国；Cliopatria 南美 1866—1867 | P6 Territorial Evolution 1867；P1 Canada and Newfoundland | 中 | 中。鲁珀特地与西北领地：Cliopatria 1867 内陆留白，照留白 |
| K12 | 1890-01-01 | 07 | CShapes 1890 + OHM 米斯基托保留地（1860—1905）、昌圣克鲁斯（1849—1901）+ 格陵兰（Cliopatria）+ 福克兰（NE 几何，英国）+ 塔克纳改智利（NE admin-1 切） | P1 South America、Canada | 好 | 低。小安的列斯并进宗主国 holder |
| K13 | 1914-07-28 | 08 | ww1 K1 配方（CShapes 1914-07-28）+ 运河区（P3 / P1 配准）+ 塔克纳改智利 + 格陵兰、福克兰 | P1 Panama Canal | 好 | 低 |
| K14 | 1942-01-29 | 08 | CShapes 1942-01-29（秘厄新段、查科后、纽芬兰单列、伊尼尼单列——并给法国） + 运河区 + 格陵兰（丹麦整岛） | — | 好 | 低 |
| K15（可选） | 1966-11-30 | 09 | CShapes：牙买加、特立尼达、圭亚那、巴巴多斯独立 | — | 好 | 低 |
| K16 | 1983-09-19 | 09 | CShapes + NE（六个小国）+ 运河区（1979 年后为过渡期，label 改） | — | 好 | 低 |
| K17 | 2025-12-31 | 10 | NE 默认版 + 争议区斜线层（§7） | LSIB（美国国务院，CC0，法理口径，docs/86 §1.5） | 好 | 中（立场）：汉斯岛过时；埃塞奎博照 NE |

**数量**：K0—K3、K5—K14、K16、K17 共 16 帧，K4、K15 可选。若要再减，先删 K1（K0 与 K2 之间的变化可以用点讲）。
**残差预算**：美洲 60 km；P1 大陆图配准估计 20—40 km（1:15,000,000 级）；P3 运河区图应 < 2 km。

---

## 5. 许可策略（照 docs/85 方案 A）

规则（docs/next-batch.md §三）："同一份派生数据里不能同时混 CC BY-SA 和 CC BY-NC-SA"。

| 进几何的来源 | 许可 | 并入 NC-SA |
|---|---|---|
| CShapes 2.0 | CC BY-NC-SA 4.0 | 同许可 |
| Cliopatria v0.2.2 | CC BY 4.0 | 可以 |
| OHM（剔除虚构关系） | CC0（本区只见 CC0 标签） | 可以 |
| 纽伯里 AHCB | CC BY-NC-SA 2.5 或 CC0（§1.5） | 可以（2.5 → 4.0 同要素升级） |
| USFS Royce 割让地 | CC0 | 可以 |
| Natural Earth | PD | 可以 |
| 加拿大 Territorial Evolution | OGL-Canada（署名） | 可以 |
| Shepherd 1926、Codazzi 1890、CIA / 国务院 / 人口普查局 / 民族学局地图的配准描摹 | PD | 可以 |

**不进几何**：§3.2 全部 Commons CC 地图（含标 CC0 但依据不明的重绘图）；Native Land；OHM 无来源关系只作核对。`control.json` 是 **CC BY-NC-SA 4.0**，和 ww1、ww2、europe-states、三个亚洲主题同一族；SOURCES.md 署名：CShapes 作者、Seshat / Cliopatria、OHM contributors、Newberry Library、USDA Forest Service（Royce）、Natural Resources Canada（"Contains information licensed under the Open Government Licence – Canada"）。

---

## 6. 底图：世界还是区域

**建议世界底图**（`basemap: { maxZoom: 8 }`，同 europe-states）。

- **理由**：
  1. 区域图版 `bounds` 要求西 < 东（docs/06「区域底图」），**不能跨 180° 经线**：阿留申群岛从 −164° 一直到 172.9°E（阿图岛），俄属美洲 / 阿拉斯加帧会被切。世界底图下 `compose.ts` 已能切开跨反经线的环（ww2 太平洋帧）。
  2. 03、04 章的航线（帕洛斯—巴哈马）和中间航程从西非海岸出发，要看到大西洋两岸，并与 africa-states 互链。
  3. 东格陵兰到约 −11°；把图版东界放到 −10° 会把冰岛、爱尔兰西部、塞内加尔海岸框进图版，又不画它们，比世界底图更怪。
- **候选区域图版**（若 Gavin 坚持）：`bounds [-180, -57, -10, 84]`，丢阿图岛等近岛群岛，航线画成"从图版边缘进入"。Mercator 下北纬 84° 极度拉伸，加拿大北极群岛和格陵兰会占画面三分之一；可把北界收到 78°，但会切掉埃尔斯米尔岛北部（努纳武特）。
- **预算**：美洲海岸极长。`focus` 框建议：中美洲 [−106, 7, −77, 24]、加勒比 [−86, 9, −59, 27]、美国东部—大平原 [−105, 25, −66, 50]、安第斯 [−82, −40, −63, 5]、拉普拉塔 [−66, −40, −44, −17]、巴拿马 [−83, 7, −77, 10]；加拿大北极群岛、格陵兰、智利峡湾在框外走 `coarseKm` 15—25。`budgetMB` 2.5；全球海岸固定成本约 600 KB（geo-runbook）。帧没做全时用 `simplify --fine 1.5`。

---

## 7. 争议区与立场的处理

### 7.1 福克兰群岛（马尔维纳斯群岛）、南乔治亚和南桑威奇群岛

| 要素 | 来源 | 用法 |
|---|---|---|
| 群岛陆地 | NE admin-0 "Falkland Islands"（TYPE "Disputed"） | K12 起 holder = 英国（`british-empire` / `united-kingdom`），label 见 spec 决策 7 |
| 争议区多边形 | NE 争议区 "Falkland Is."、"S. Georgia"、"S. Sandwich Is."（"Admin. by U.K.; Claimed by Argentina"） | `claim-falklands-am` 等斜线层，09、10 章打开 |
| 1982-04-02—06-14 阿根廷控制 | 无数据集；不需要（不设帧） | 事件 + 拍 |
| 1833 年以前 | 无数据集（Cliopatria、CShapes、OHM 都没有） | K12 以前不画，正文写 1764—1833 年法、英、西、布宜诺斯艾利斯的先后存在 |

### 7.2 埃塞奎博

- NE "West of Essequibo River"（884 顶点）：圭亚那色 + `claim-essequibo-am` 斜线层，label "Guyana-administered; claimed by Venezuela"。
- 国际法院"1899 年 10 月 3 日仲裁裁决案（圭亚那诉委内瑞拉）"：搜索读到法院文件标题与要点——2025-05-01 命令重申 2023-12-01 的临时措施并要求委内瑞拉不得在争议区举行或筹备选举（ICJ 文件 `171-20250501-ord-01-00-en.pdf`，内容施工时读原文核对）；截至 2025 年底的案件状态写正文时再核。
- 历史帧：1899 年以前英委两国主张线（舒姆伯克线等）只写正文，不画（无公有领域矢量；C6 只核对）。

### 7.3 其他

- **伯利兹**：NE 争议区 "Belize" 覆盖全境（NOTE 为空），即危地马拉的主张；label 自写。
- **关塔那摩**：NE 单列 "US Naval Base Guantanamo Bay"（Lease），颜色 = 实际控制 → 美国。
- **巴拿马运河区**：任何数据集都不单列，用 P3 / P1 配准描摹（§4 K13—K16）。
- **塔克纳—阿里卡 1883—1929**：CShapes 陷阱（§1.2）。
- **加拿大北极群岛 1880—1930 年代**：宣称为主，label 写明；汉斯岛 2022 年分治（NE 过时）。
- **格陵兰**：丹麦王国内自治领土；CShapes 缺；K6—K12 用 Cliopatria 的沿岸殖民地，K13 起整岛（丹麦 1921 年宣布全岛主权，1933 年常设国际法院东格陵兰案判丹麦胜诉）；1941—1945 年美国驻军不设帧。
- **美国境内保留地、加拿大保留地**：国家一级数据不画，正文写；需要时用 Royce 叠加层表达"土地如何被割让"。
- **南极领土主张**（阿根廷、智利、英国重叠）：不在本主题范围，不画。

---

## 8. 没能核实的（施工前必须补）

1. 纽伯里 AHCB 的现行许可（国会图书馆页面）与下载地址（旧链接 404）；OHM 美国各版本与纽伯里原数据是否逐点一致。
2. USFS Royce 数据的实际字段（条约日期字段名、缺失的 7 张图对应哪些地区）和体积。
3. Shepherd 1926 美洲各图的图面、经纬网（只读了 OCR 目录，看过 Commons 一张）。
4. 1825—1867 年拉美各国：Cliopatria 与 OHM 两版的逐国差异（本次只做了点测）。
5. 加拿大 Territorial Evolution 各年图的分辨率与经纬网。
6. 阿根廷 1870 年代边疆线、马普切独立地区的公有领域地图。
7. NE 版本号（沿用 docs/86 的 5.1.x 判断，今天未重查 `VERSION`）。
8. 国际法院埃塞奎博案、伯利兹—危地马拉案截至 2025-12-31 的状态（只读到搜索摘要与文件标题）。
9. Perry-Castañeda、美国国会图书馆地图检索：本次没去（前两次调研被反爬拦），施工时手动查运河区、1848 年割让区的高分辨率政府图。

## 9. 本次读过的页面与数据（2026-12-11）

- 本地数据：`scripts/geo/europe-states/raw/cliopatria/cliopatria.geojson`（v0.2.2）、`cshapes-2.0.geojson`、`ne_10m_admin_0_countries.geojson`、`ne_10m_admin_0_disputed_areas.geojson`；`scripts/geo/europe-states/SOURCES-GEO.md`（殖民帧"宣称 vs 控制"的做法）
- OHM Overpass：框 [−60, −170, 84, −10] admin_level 1–2 全部关系标签（2,170 条）
- Cliopatria：GitHub `LICENSE.md`、releases API
- CShapes：https://icr.ethz.ch/data/cshapes/
- OHM：https://www.openhistoricalmap.org/copyright ；https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Projects/Newberry_Atlas_of_Historical_County_Boundaries_Import
- 纽伯里：https://publications.newberry.org/ahcb/documents/US_HistStateTerr_Metadata1.htm （旧下载页 publications.newberry.org/ahcbp/downloads/… 返回 404）
- USFS Royce：https://catalog.data.gov/dataset/tribal-lands-ceded-to-the-united-states-feature-layer
- 加拿大：https://open.canada.ca/data/en/dataset/cb568551-8893-11e0-a3fc-6cf049291510
- Native Land：https://api-docs.native-land.ca/data-sovereignty-treaty （terms-of-use 旧地址 404）
- Internet Archive：`historicalatlas0000will` 的 OCR 全文与元数据
- Commons API：阿兹特克、印加、科曼奇里亚、美墨割让区、大哥伦比亚、巴拉圭战争、福克兰、埃塞奎博、运河区、加拿大领土演变、Shepherd 美国扩张各图的许可与尺寸
- 搜索摘要（未直接打开原页）：国际法院埃塞奎博案 2025-05-01 命令（法院 PDF 标题与新闻摘要）；美国国家地图集 Territorial Acquisitions 图层；Royce 底本的国会图书馆目录
- 读过的仓库文件：CLAUDE.md、`.claude/skills/atlas-history-topic/` 全部 references、docs/85 spec 与附、docs/86 附、docs/88 spec、europe-states / central-asia-states 的 topic.yaml
