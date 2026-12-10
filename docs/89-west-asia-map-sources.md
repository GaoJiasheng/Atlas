# 89 附 · 西亚（安纳托利亚、黎凡特、两河、阿拉伯半岛、伊朗、南高加索）版图地图来源实查

2026-12-11 实查。供 `docs/89-west-asia-content-spec.md`（slug `west-asia-states`，约前 900—2025）施工用。体例照 docs/85 附（欧洲）和 docs/86 附（亚洲三区）。

**查法**：
- **Cliopatria v0.2.2**：读仓库里 europe-states 已下载的全量文件 `scripts/geo/europe-states/raw/cliopatria/cliopatria.geojson`（177,317,136 字节；zip 47,151,553 字节）。在会话 scratchpad 建索引：凡有顶点落在西亚框 **[25°E, 11°N, 63.5°E, 44.5°N]** 的记录共 **3,421 条**（全库 13,246 条）。按 58 个样本年份列出"框内顶点占比 > 30%"的政体，再对 23 个城市 × 26 个年份做点落多边形测试（下文"点测"）。
- **CShapes 2.0**：读 `scripts/geo/europe-states/raw/cshapes-2.0.geojson`（26,344,671 字节），列出质心落在框内的全部单位与起止日期，并对 30 个地点 × 18 个日期点测。
- **OpenHistoricalMap**：Overpass（`overpass-api.openhistoricalmap.org`）取框内全部 `boundary=administrative` 关系的标签：admin_level 1–2 **1,019** 条、admin_level 3–4 **462** 条；再按名称查争议区、被占区、保护国，并读出关键关系的全部标签。
- **Natural Earth**：读 europe-states 已下载的 `ne_10m_admin_0_countries.geojson`（13,287,234 字节）、`ne_10m_admin_0_disputed_areas.geojson`（701,323 字节）、`ne_10m_admin_1_states_provinces.geojson`（40,726,851 字节）做点测与属性清点。
- 许可一律读页面原文（引号里是原文，均 2026-12-11 读）。
- **没有下载新的大数据集或扫描图**；临时文件只在会话 scratchpad，仓库里只写了本文件。

"核实"一栏：**是** = 读到许可原文，并实际看过数据或图面；**许可是** = 读到许可，数据或图没细看；**部分** = 只来自搜索摘要，或站点打不开；**否** = 没查到。

---

## 0. 结论先说

1. **主干照旧是 Cliopatria + CShapes + OHM + Natural Earth 四件套**，同一许可族（CC BY-NC-SA 4.0），西亚全时段够用：
   - **1886 年以前（Cliopatria）**：两河、黎凡特、安纳托利亚、伊朗、也门几乎逐世纪都有，分段很密（前 900 年起每 25–100 年一段，1000 年后多为 3–10 年一段），所以帧日期基本可以自由选。**洞**：阿拉伯半岛内陆（利雅得 1744 年以前只有阿拉伯哈里发时期有颜色；麦加在 117、300、600 年都是空白）、南高加索 1600 年左右（格鲁吉亚诸国 1579–1611 年缺段）、叙利亚沙漠。这些"空白"在阅读说明与背景章写明"空白 ≠ 无人"。
   - **1886–2019（CShapes）**：奥斯曼、伊朗、委任统治各单位、1948–1967 年的 **"West Bank"（6631）与 "Gaza"（6511）** 都有，1949 年停火线可以直接从数据集取。**洞**：阿拉伯内陆 1886–1932 全空（汉志、内志、沙马尔没有单位），科威特 1961 年前、巴林 1971 年前、亚丁 1937 年前没有单列，南高加索 1918–1921 三个共和国没有——**全部可以用 OHM 补**。
   - **OHM**：本区覆盖比亚洲三区好得多：1914–1950 年的科威特、巴林、卡塔尔、休战诸国、亚丁保护国、阿西尔、汉志、内志、叙利亚各邦（阿勒颇、大马士革、阿拉维、德鲁兹）、1920 年的格鲁吉亚 / 亚美尼亚 / 阿塞拜疆，以及 **1967 年后的被占区**（西岸 1967–1994 与 1994 起、戈兰 1967–1981、西奈 1967–1982、以色列控制的南黎巴嫩 1982–2000、加沙 2005 起）、**北塞浦路斯（1974-09-01 起）**、**阿尔察赫（1994–2020）**、纳戈尔诺—卡拉巴赫自治州（1923–1991）、哈塔伊省（1939-07-07 起）、两个中立区。许可只见 CC0（2 条带 `license=CC0-1.0`，其余无 license 标签 = 默认 CC0）。
   - **Natural Earth 争议区图层**（本区 19 个多边形）：以色列 / 西岸 / 加沙 / 东耶路撒冷 / 戈兰 / 联合国隔离区（UNDOF）/ 谢巴农场 / 拉特伦与耶路撒冷"无人区" / 斯科普斯山 / 北塞浦路斯 / 塞浦路斯缓冲区 / 阿布哈兹 / 南奥塞梯 / 阿尔察赫 / 阿布穆萨岛 / 蒂朗与塞纳菲尔岛，每块写 "Admin. by X; Claimed by Y"。**足够画 claim 面图层**（docs/88 的 `claim-*-ca` 先例）。
2. **立场陷阱比亚洲三区多**（§7）：CShapes 1967-06-09 起把西岸、加沙、戈兰、西奈全部画进 "Israel"（一直到 2019 年，连 1974 年后归还叙利亚的库奈特拉镇也在内）；CShapes 把哈塔伊 1886 年起一直画进土耳其（1939 年才归土耳其）；CShapes 1992 年后卡拉巴赫按法理画进阿塞拜疆、不单列北塞浦路斯；NE 把 "Palestine" 的 `SOVEREIGNT` 写成 Israel、把阿尔察赫画成 2020 年停火后的范围。**全部用 OHM / 旧段几何 / NE 争议面纠正，并在 label 写明**。
3. **当代控制区**（叙利亚各方 2011–2025、"伊斯兰国" 2014–2019、也门各方 2014–2025、加沙"黄线" 2025）**没有可再发布的数据**：ISW、Liveuamap 有版权；Cliopatria 2014–2024 的 "Syrian Mujahideen" 一块把阿勒颇点测到 2024 年，明显错（阿勒颇 2016 年底起归政府）。**不画面，写 label 和正文**（同欧洲主题处理 2022 年后的乌克兰被占区）。
4. **奥斯陆 A / B / C 区**：唯一现成的矢量是 HDX 上 OCHA 发布的 "State of Palestine - Oslo Agreement in the West Bank"（来源：巴勒斯坦计划部，2004 年，SHP 1,695,159 字节），**许可 "Other"**，指向的条款页已失效。**暂不进几何**；spec 决策 2 采用 label 写比例的简化。
5. **公有领域地图集**：Shepherd《Historical Atlas》1911（IA 全文 OCR 实读目录）有本区近乎每个时代的图：Assyrian Empire 750–625 B.C.、Oriental Empires about 600 B.C.、Persian Empire about 500 B.C.、Roman Empire、East Roman Empire 486 / 526–600、Califate in 750、Byzantine Empire and Califate about 814、**Asia Minor and the States of the Crusaders in Syria about 1140**、Byzantine Empire 1265–1355、Mongol Dominions 1300–1405、Ottoman Empire 1451–1481 / 1481–1683，1926 版另有 Dismemberment of the Ottoman Empire。**作所有 1800 年以前帧的第二来源**。Perry-Castañeda（PCL）今天被 Anubis 反爬页拦住；Commons API 今天返回 429（并行调研太多），美国政府（CIA / 国务院）近东地图的许可与尺寸**本次没能核实**（§8）。
6. **底图：区域图版** `bounds [22, 11, 64, 45]`（§6）。没有反经线问题。
7. **帧数**：21 帧核心 + 1 可选（§4）。

---

## 1. 矢量数据集

### 1.1 Cliopatria v0.2.2（Seshat，CC BY 4.0）

- 许可原文（GitHub `LICENSE.md`）："This data is licensed under a Creative Commons Attribution 4.0 International License, which permits use, sharing, adaptation, distribution and reproduction in any medium or format, as long as you give appropriate credit to the original author(s) and the source, provide a link to the Creative Commons license, and indicate if changes were made."。最新发布 **v0.2.2，2026-11-25**（GitHub releases API）。仓库页原文："distributed as a single data file, `cliopatria.geojson`"，覆盖 "3400 BCE to 2024 CE"，"over 1600 political entities"，"approximately 14K records"。**核实：是**（数据本地实读）。
- 按年份（框内顶点 > 30% 的 POLITY，面积 km²，节选）：

| 年 | 记录数 | 主要政体（节选） | 观感 |
|---|---|---|---|
| −900 | 14 | 新亚述（251k）、巴比伦尼亚、埃兰、塔巴尔、弗里吉亚、新赫梯诸国、腓尼基、以色列王国、犹大王国、非利士 | 好；起点可放 −900 |
| −671 | 7 | **新亚述（−675…−651，1,401k，最大）**、吕底亚、赛伯伊、哈德拉毛、埃兰 | 好；乌拉尔图这段无记录 |
| −600 | 9 | 米底（2,244k）、新巴比伦（703k）、吕底亚、乌拉尔图、赛伯伊、哈德拉毛 | 好 |
| −500 | 5 | **阿契美尼德（5,553k；−480…−451 最大 5,622k）**、希腊城邦、赛伯伊、哈德拉毛 | 好 |
| −300 / −200 | 13 / 18 | 塞琉古（−301…−292 最大 2,976k）、托勒密、亚美尼亚、阿特罗帕特内、科尔基斯、本都、卡帕多西亚、加拉太、帕加马、比提尼亚、帕提亚、米奈、卡塔班 | 好 |
| −60 / 1 | 21 / 19 | 帕提亚、罗马、亚美尼亚、纳巴泰、犹地亚、奥斯若恩、高加索伊比利亚 / 阿尔巴尼亚、拉齐卡、科马基尼、希木叶尔 | 好 |
| 117 | 10 | **罗马（117…126，5,263k）**、帕提亚、希木叶尔、哈德拉毛 | 点测巴格达、巴士拉 117 年都在罗马里（图拉真 116–117 年，次年放弃），label 写 |
| 300 / 400 / 500 | 12 / 13 / 12 | 萨珊、罗马 / 东罗马、莱赫米、亚美尼亚、希木叶尔、高加索伊比利亚 | 好 |
| 600 / 630 | 8 / 9 | 萨珊（623–625 最大 4,998k，含也门）、东罗马、加萨尼、莱赫米、哈扎尔 | 好；**汉志空白**（麦加点测为空） |
| 650 / 700 / 750 | 9 / 8 / 11 | 正统哈里发（647–655，7,090k）、倭马亚（732–740 最大 9,878k）、阿拔斯（750 起）、东罗马、塞浦路斯"共管" | 好 |
| 800 / 900 / 1000 | 8 / 17 / 16 | 阿拔斯（778–782 最大 8,150k）；900 年图伦、萨曼、齐亚德、卡尔马特、巴格拉季昂亚美尼亚、希尔万；1000 年法蒂玛、白益、哈姆丹、伽色尼、东罗马、伊比利亚、瓦斯普拉坎 | 好 |
| 1100 / 1150 / 1190 / 1240 | 18 / 19 / 20 / 21 | 大塞尔柱（1085–1093 最大 4,144k）、鲁姆、达尼什曼德、**耶路撒冷王国（1099 起 10 段，1139–1168 最大 54k）**、安条克、埃德萨、的黎波里、赞吉、阿尤布（1192–1201 最大 2,034k）、格鲁吉亚（1126–1138 最大 197k）、奇里乞亚、特拉布宗、拉苏勒、纳卜哈尼 | 好 |
| 1260 / 1300 / 1350 | 16 / 14 / 30 | 1256–1293 年伊朗—两河在 "Mongol Empire" 记录里（点测 1260 年巴格达、大不里士）；**"Ilkhanate" 只有 1294–1343 四段**；马穆鲁克（1516–1518 最大 1,854k）；1350 年札剌亦儿、卡尔特、萨尔巴达尔、穆扎法尔、楚潘、奥斯曼、诸贝伊国 | 1350 年实体 30，若做帧需合并 |
| 1400 / 1405 / 1450 / 1500 | 24 / 23 / 21 / 23 | 帖木儿（1402–1406 最大 5,139k）、黑羊、白羊、奥斯曼、卡拉曼等贝伊国、格鲁吉亚、特拉布宗、塞浦路斯、拉苏勒 / 塔希尔 | 好 |
| 1514 / 1520 / 1550 | 20 / 15 / 13 | 萨法维（1512–1515 最大 2,846k）、奥斯曼、贾布尔、希尔万、卡特利、卡赫季、伊梅列季、明格列利亚、阿布哈兹公国、古里亚；**葡萄牙**（点测亚丁 1517、马斯喀特 1520、科威特 1534 都在 "Kingdom of Portugal"——据点画成大块，label 写"沿海据点"） | 好 |
| 1600 / 1639 / 1683 / 1700 | 5 / 14 / 15 / 15 | 奥斯曼（1595–1599 最大 4,256k；点测 1600 年大不里士、第比利斯、巴库都在奥斯曼里，即 1585–1603 年占领，正确）、萨法维、卡西姆（也门）、亚鲁巴（阿曼）、巴尼哈立德、卡尔梅克、格鲁吉亚诸国 | **1600 年南高加索格鲁吉亚诸国缺段**（1579–1611），帧选 1639 |
| 1730 / 1750 / 1800 | 18 / 20 / 16 | 霍塔克（1727–1733）、阿夫沙尔、赞德、恺加、德拉伊耶（1744 起，1811 年最大 2,281k）、阿曼、科威特（1757 起）、"Khanates of the Caucasus"（合并记录）、卡特利—卡赫季 | 好 |
| 1830 / 1835 / 1850 | 16 / 15 / 15 | **穆罕默德·阿里王朝**（1834–1839 最大 2,315k；点测 1835 年耶路撒冷、大马士革、阿勒颇、麦加都在里面，正确）、内志、也门伊玛目国、休战诸国、卡塔尔、巴林、"高加索伊玛目国"、俄国（第比利斯、埃里温、巴库） | 好；可选帧 1835 来源充足 |
| 1880 / 1900 / 1914 | 13 / 15 / 13 | 奥斯曼、恺加、内志、沙马尔、阿曼、休战诸国、科威特、卡塔尔、巴林、英属（塞浦路斯、亚丁） | 1886 年以后改用 CShapes + OHM |
| 1920 / 1945 | 18 / 16 | 汉志、第三沙特国、沙马尔、阿西尔、法国委任统治、英国（巴勒斯坦记在 "British Africa"、伊拉克记在 "British Colonial Empire"）；1945 年点测大不里士在 "Union of Soviet Socialist Republics"（苏联占领伊朗北部，正确） | 宗主国记录合并，不如 CShapes |
| 2005–2024 | 27–30 | 现代各国；"Turkish Republic of Northern Cyprus"（1976–2024）；**"Syrian Mujahideen"（2014–2024，68k）把阿勒颇点测到 2024 年** | 不用（年份粗、立场与事实有误） |

- **点测要点**：伊斯坦布尔 (28.97, 41.01)、特拉布宗 (39.72, 41.0) 落在 Cliopatria 海岸简化后的缝里（博斯普鲁斯两岸是两块），改测内陆点 (28.7, 41.1)、(39.6, 40.9) 后正常（117 罗马、600 东罗马、1300 特拉布宗帝国、1600 奥斯曼）。**施工时 compose 后必须用 `coast.gapKm` 把海峡两岸补回给最近 holder**。
- **精度**：多边形由今天的行政区拼成（省级），**1800 年以前一律 `certainty: approximate`**。

### 1.2 CShapes 2.0（ETH ICR，CC BY-NC-SA 4.0）

- 许可原文（icr.ethz.ch/data/cshapes）："… is licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License."；覆盖 "from 1886 to 2019"，"independent states and dependent territories"；格式 CSV、GeoJSON、Shapefile、SQL、R 包。**核实：是**（数据本地实读）。
- **本区单位**（质心在框内，起止为 CShapes 日期，节选）：

| 单位（GW 码） | 起止 | 备注 |
|---|---|---|
| Turkey (Ottoman Empire)（640） | 1886-01-01 → 1912-10 → 1913 → 1914-11-02 → 1918-03-02 → 1918-10-29 → 1920-04-25 → 1923-10-13 → 2019 | 1920-04-25 到 1923-10-12 一段即"色佛尔—洛桑之间"；**哈塔伊 1886 年起一直在内**（陷阱） |
| Iran (Persia)（630） | 1886 → 2019 | 一段到底 |
| Russia (Soviet Union)（365） | — | 南高加索 1886–1991 都在里面；**1918–1921 三个共和国不单列**；点测第比利斯 1940-06-01 为空（苏联段在那天换段，缝） |
| Georgia（372）/ Armenia（371）/ Azerbaijan（373） | 1991-09-05 / 1991-12-25 起 | 阿布哈兹、南奥塞梯、卡拉巴赫不单列 |
| Egypt（651） | 1886 起 7 段 | 西奈 1967-06-09 至 1979-05-24 不在 Egypt 段里 |
| Palestine（665） | 1920-04-25 → 1920-12-22 → 1923-09-27 → 1948-05-12 | 委任统治 |
| Jordan（663）、Syria（652）、Lebanon（660）、Iraq（645） | 1920-04-25 起，多段 | Syria 1967-06-09 起缺戈兰 |
| Israel（666） | 1948-05-13 → 1967-06-08 → 1979-05-24 → 2019 | **1967-06-09 起含西岸、加沙、戈兰、西奈；1979 年后仍含西岸、加沙、戈兰**（陷阱） |
| West Bank（6631）/ Gaza（6511） | 1948-05-13 → 1967-06-08 | **1949 年停火线的直接来源** |
| Saudi Arabia（670） | 1932-09-22 → 1934 → 2000 → 2019 | 1932 年前汉志、内志都无 |
| Yemen (Arab Republic)（678） | 1918-10-29 → 1934 → 1990-05-21 → 2000 → 2019 | 1990 年起为统一的也门 |
| Yemen, People's Republic（680） | 1967-11-29 → 1990-05-20 | |
| Aden（681）/ East Aden Protectorate（6812）/ Federation of South Arabia（6801） | 1937-03-31 → 1962 / 1962 → 1967 | **1937 年前亚丁空白** |
| Oman（698） | 1886 → 1990 → 2019 | 马斯喀特与阿曼一块 |
| United Arab Emirates（696） | 1892-03-07 → 1913 → 1971 → 2019 | 休战诸国 1892 起 |
| Qatar（694） | 1916-11-02 起 | 点测多哈 (51.53, 25.29) 一直为空：点落在海岸简化缝里，施工时看几何 |
| Kuwait（690） | **1961-06-18 起** | 1899–1961 英国保护期无；1886–1914 点测在奥斯曼里 |
| Bahrain（692） | **1971-08-14 起** | |
| Cyprus（352） | 1914-11-04 → 1960 → 2019 | 北塞浦路斯不单列 |

- **点测汇总**（节选）：麦加 1886–1914 在奥斯曼里、1920–1931 为空、1932 起沙特；利雅得、哈伊勒 1886–1931 为空；亚丁 1886–1936 为空；库奈特拉 1967 起一直在 Israel 里（1974 年隔离协议后实为叙利亚 / 联合国隔离区，陷阱）；斯捷潘纳克特 1992 起在 Azerbaijan 里；凯里尼亚 1974 后仍在 Cyprus 里；卡尔斯 1920 起在土耳其里（1920 年 10 月才取，段日期是 1920-04-25，差半年，label 写）。
- **日期陷阱**：同 docs/85、86——CShapes 在条约签署日改边界；1942 等战时占领不体现；1990-08 伊拉克占领科威特不体现（正确地不画，按事件写）。

### 1.3 OpenHistoricalMap（CC0）

- 版权页原文："Except where otherwise noted, OpenHistoricalMap data is dedicated to the public domain under a Creative Commons CC0 dedication"；"The OpenHistoricalMap database incorporates some individual map features under copyright … as noted in `license=*` tags"。**核实：是**（标签实读）。
- 本区 admin_level 1–2 共 1,019 条：`license=*` 只有 2 条且都是 `CC0-1.0`；带 `source*` 标签的 184 条，出现最多的是维基百科条目或插图链接（拜占庭 37、阿拔斯插图 10、马穆鲁克插图 9、Age_of_Caliphs.png 4 等——**这些按 docs/27 规矩只算第二来源**）、Natural Earth（25）、Shepherd 1911 "Mongol Dominions 1300–1405"（3）、Hammond 1917 地图集（5）、《塞夫勒条约》插图（3）、van de Mieroop《A History of the Ancient Near East》（3，有版权的书：只能作为史实依据，几何来源不明）。
- **按日期过滤**（admin_level 1–2，节选）：

| 年 | 关系数 | 内容 | 观感 |
|---|---|---|---|
| −700 / −500 / −300 | 1 / 0 / 0 | 只有埃兰 | 古代不能用 |
| 1 / 500 / 700 / 1000 | 3–4 | 罗马、帕提亚、本都；东罗马；倭马亚；阿拔斯、法蒂玛 | 很少 |
| 1100 / 1200 / 1300 / 1400 | 9 / 10 / 10 / 9 | 塞尔柱、埃德萨伯国、耶路撒冷王国、安条克、的黎波里、塞浦路斯王国、伊儿汗国、马穆鲁克、特拉布宗、霍尔木兹王国 | 十字军国家可作核对 |
| 1500 / 1600 / 1700 / 1800 | 12–15 | 奥斯曼、威尼斯（塞浦路斯）、阿曼帝国、卡特利—卡赫季、恺加、拉赫季苏丹国、豪沙比苏丹国 | 中等 |
| 1880 / 1914 | 22 / 34 | 亚丁保护国、阿拉维酋长国、塞浦路斯保护国、巴林保护国、马斯喀特与阿曼、休战诸国、**科威特保护国**、**阿西尔酋长国** | **补 CShapes 1914 帧的洞** |
| 1920 / 1925 / 1930 | 55 / 41 / 38 | **亚美尼亚、阿塞拜疆、格鲁吉亚（1920）**、汉志王国、内志苏丹国、外约旦、巴勒斯坦委任统治、委任统治伊拉克、阿勒颇国、大马士革国、大黎巴嫩国、阿拉维国、苏韦达 / 德鲁兹山、叙利亚联邦、卡塔尔保护国 | **1923 帧的好来源** |
| 1946 / 1950 | 41 / 34 | 亚丁殖民地与保护国、也门王国、沙特、外约旦 → 约旦、以色列、**全巴勒斯坦政府（1950）** | 好 |
| 1970 / 1990 | 36 / 35 | 南 / 北也门、阿拉伯联合共和国、休战诸国、亚克罗提利与德凯利亚、**以色列管辖的加沙**（1990） | 好 |
| 2000–2020 | 38–43 | 现代各国、"Palestine" | 与 NE 对照 |

- **admin_level 3–4 中与争议相关的关系**（全部读了标签；均无 `license` 标签 = CC0）：

| 关系 | 名称 | 起止 | source 标签 |
|---|---|---|---|
| r2734972 / r2734973 | West Bank | 1967-06-10 → 1994-05-04 / 1994-05-04 起 | 无 |
| r2734970 | Golan Heights | 1967-06-10 → 1981-12-14（note："Millitary Administration in the Golan Heights; not sure how to represent that"） | 无 |
| r2742225 | Sinai | 1967-06-10 → 1982-04-25 | 无 |
| r2744261 / r2744262 | Jerusalem District | 1967-06-10 起 / 1953 → 1967-06-10 | 无 |
| r2855299 | Israeli occupation of Gaza | 1956-11-03 → 1957-03 | 无 |
| r2734967 | Gaza Strip | 2005-09-12 起 | 无 |
| r2863761 / r2863760 | Israeli occupation of Southern Lebanon | 1982-06-06 → 1994-11-16 / → 2000-05-25 | 无 |
| r2801348 | Northern Cyprus | 1974-09-01 起 | 无 |
| r2748559 | Nagorno-Karabakh Autonomous Oblast | 1923 → 1991（年精度） | 无 |
| r2748556 | Republic of Artsakh（admin 3） | 1994 → 2020（年精度） | 无 |
| r2957464 / r2957463 / r2957460 | Abkhazia SSR / Abkhaz ASSR | 1921 → 1992-07-23 | 无 |
| r2979634 | Hatay Province | 1939-07-07 起 | 无 |
| r2849400 / r2849421 | 沙特—伊拉克 / 沙特—科威特中立区 | 1922-12-02 → 1982-07-30 / 1970-01-18 | `source:start_date` = 乌凯尔议定书 |
| r2840192 | Sheikhdom of Kuwait | 1752 → 1961-06-19 | 有 |
| r2921514 / r2848224 | Aden Settlement / Aden Province | 1856 → 1932 → 1937 | 无 |

- **没有**：伊拉克库尔德斯坦地区（任何级别都没有）、奥斯陆 A/B/C 区、"伊斯兰国"控制区、马哈巴德共和国、1947 年分治方案线。**核实：是。**
- 用途：补 CShapes 缺的单位（保护国、阿拉伯内陆、1918–1921 南高加索、叙利亚各邦）和 1967 年后的被占区切分。年精度、无 source 的关系（阿尔察赫、北塞浦路斯）用 NE 几何核对，写 approximate。

### 1.4 Natural Earth 5.1.x（公有领域）

- 条款原文（naturalearthdata.com/about/terms-of-use）："All versions of Natural Earth raster + vector map data found on this website are in the public domain."；争议区下载页原文："Disputed areas and breakaway regions From Kashmir to the Elemi Triangle, Northern Cyprus to Western Sahara"，版本 5.1.1（zip 210.17 KB），"Natural Earth shows de facto boundaries by default according to who controls the territory, versus de jure."。**核实：是。**
- **争议区图层，本区全部多边形**（`BRK_NAME` · `NOTE_BRK` · 顶点数）：Israel（"Unrecognized"，428）· Gaza（27）· West Bank（207）· East Jerusalem "Admin. By Israel; Claimed by Palestine"（77）· No Man's Land (Fort Latrun)（50）· No Man's Land (Jerusalem)（25）· Mount Scopus（19）· Golan Heights "Admin. By Israel; Claimed by Syria"（102）· UNDOF Zone "UN Patrolled Zone in Syria"（105）· Shebaa Farms "Admin. By Israel; Claimed by Lebanon"（12）· N. Cyprus "Self admin.; Claimed by Cyprus"（202）· Cyprus U.N. Buffer Zone（222）· Abkhazia / South Ossetia "Self admin.; Claimed by Georgia"（153 / 131）· Artsakh "Self admin.; Claimed by Azer."（232）· Abu Musa I. "Admin. by Iran; Claimed by UAE"（14）· Tiran and Sanafir Is. "Admin. by Egypt; Claimed by Saudi Arabia"（46）；图版边缘还有 Halayib、Bir Tawil、Doumera（非洲，不用）。
- **点测**：东耶路撒冷 → 国家层 Israel + 争议层 East Jerusalem；拉姆安拉、加沙 → 国家层 "Palestine"（`SOVEREIGNT` = Israel，**只用几何不用此属性**）；库奈特拉 → Syria + UNDOF；马吉达勒沙姆斯 → Israel + Golan；凯里尼亚 → Northern Cyprus；**斯捷潘纳克特、舒沙在 Artsakh 面内，凯尔巴贾尔、阿格达姆、拉钦不在**——即 NE 的 Artsakh 面是 2020 年 11 月停火后的范围（含当时已被阿塞拜疆取回的舒沙，近似），**不能代表 1994–2020**；**大小通布岛不在任何面里**（NE 10m 没画这两个小岛，只作地名点）；埃尔比勒 → Iraq（无单列）；哈塔伊 → Turkey。
- **一级行政区**：伊拉克的 `region` 字段把 Dihok、Arbil、As-Sulaymaniyah 三省标 "Kurdistan"（哈拉布贾省 2014 年才设，NE 未单列）——**库尔德斯坦地区轮廓的来源**（近似：实际控制线与省界不一致，2014–2017 年还越过省界）。阿塞拜疆按区（rayon）细分，含 Kəlbəcər、Laçın、Qubadlı、Zəngilan、Cəbrayıl、Füzuli、Ağdam、Xocalı、Şuşa、Xocavənd、Stepanakert——**可作 1994 年停火线的核对**（阿格达姆、菲祖利两区只被部分占领，用整区会多画）。

### 1.5 美国国务院 LSIB

- 沿用 docs/86 附 §1.5 的核实（data.gov，CC0，"They do not necessarily reflect de facto limits of control."，版本 11.4，2025-02-24）。**核实：许可是（docs/86 读过）/ 数据未看。** 用途：今天帧的法理口径核对（例如美国 2019 年承认戈兰后 LSIB 怎么编码，施工时下载看）。

### 1.6 HDX "State of Palestine - Oslo Agreement in the West Bank"

- HDX API 实读：`license_id` = `hdx-other`，`license_title` = "Other"，`license_other` = "See this [terms of use](https://data.humdata.org/about/license/legacy_hrinfo). This does not replace any terms of use information provided with the dataset."；`dataset_source` = "Palestinian Authority, Ministry of Planning (PA MOP)"；组织 OCHA oPt；`dataset_date` 2004；文件 `OsloAgreement.zip`（SHP，1,695,159 字节）；说明 "Oslo Agreement categorized into A,B,C and includes East Jerusalem and No Man's Land."。条款链接今天重定向到 HDX 的通用"关于"页，**读不到条款**。**核实：部分。**
- 结论：**不进几何**；施工前若 Gavin 要分画 A/B/C，先发邮件问 OCHA oPt 许可，或改用 OCHA 2019 年人道地图集（"reproduction and/or use of this material is only permitted with express reference to 'United Nations OCHA oPt' as the source"，据搜索摘要，未读原页）的许可再评估。

### 1.7 其他（结论：不用或只核对）

沿用 docs/85 §1.6、docs/86 §1.6：historical-basemaps（GPL-3.0）、Euratlas、Centennia、GeaCron、Running Reality、Chronas 不用。本区另外的：

| 来源 | 证据 | 结论 |
|---|---|---|
| ISW / Critical Threats 叙利亚、伊拉克控制区图；Liveuamap | 有版权（同 docs/85 对乌克兰的结论） | 不用，正文可引其文字结论 |
| 联合国制图科地图（以巴、塞浦路斯、戈兰） | 联合国出版物，版权归联合国 | 只作核对，不描 |
| OSM 的现代边界与被占区 | ODbL 1.0（与 CC BY-NC-SA 不能在同一派生文件里混） | 不进 control.json |
| B'Tselem、Peace Now 定居点地图 | 有版权 | 只引文字 |
| ww1 主题的 `armenian-deportation-routes` 路线 | ww1 SOURCES.md 已记来源 | 复用（路线，不是控制区） |

---

## 2. 公有领域地图集（P 系列）

版权口径同 docs/85 §2：1930 年及以前在美国出版、作者去世超过 70 年的，美欧两边都过期；美国政府作品是公有领域。

| P# | 地图集 / 文件 | 扫描来源 | 与本题相关的图 | 核实 | 用法 |
|---|---|---|---|---|---|
| P1 | **Shepherd, *Historical Atlas*（Holt, 1911）** | Internet Archive `historicalatlas00shep_0`，全文 OCR `…_djvu.txt`（1,214,534 字节）实读 | 目录中本区的图（OCR 原文）："The Assyrian Empire and the Re[gion about the Eastern Mediterranean]"、"Reference Map of Ancient Palestine"、"Palestine under the later Kings (953—722 B.C.)"、"The Oriental Empires about 600 B. C."、"The Persian Empire about 500 B. C."、"Reference Map of Asia Minor"、"Provinces of the Roman Empire"、"The Roman Empire about 395"、"East Roman Empire in 486"、"East Roman Empire, 526—600"、"The Califate in 750"、"The Carolingian and Byzantine Empires and the Califate about [814]"、"**Asia Minor and the States of the Crusaders in Syria, about 1140**"（插图 Palestine、Plan of Jerusalem）、"The Byzantine Empire, 1265—1355"、"The Byzantine Empire and the Ottoman Turks in 1355"、"The Mongol Dominions, 1300—[1405]"、"The Ottoman Empire, 1451—1481"、"The Ottoman Empire, 1481—[1683]"、"Napoleon's Campaign in Egypt"、"Dismemberment of the Ottoman [Empire]" | 是（目录）/ 图面未看 | **K0–K12 的第二来源**；Cliopatria 示意帧逐帧并排核对 |
| P2 | **Shepherd 1926 版** | IA `historicalatlas0000will`（docs/85、86 读过目录） | 同上，另有 "Dismemberment of the Ottoman Empire 1683–1923" 更新到 1923 | 许可是（docs/86）| K13–K15 核对 |
| P3 | Perry-Castañeda Library 的 Shepherd 单图扫描 | maps.lib.utexas.edu/maps/historical/shepherd/ | 同 P1 | **否**：今天返回 Anubis 反爬页（"Making sure you're not a bot!"） | 施工时用浏览器手动查（docs/86 §8 同一问题） |
| P4 | 美国政府（CIA / 国务院 / 陆军地图局）近东地图：以色列与被占区、黎巴嫩、伊拉克民族分布、高加索、也门、海湾 | Commons（DPLA 扫描）、PCL | 1950–2000 年代 | **否**：Commons API 今天返回 429（Too Many Requests），PCL 被拦 | K16–K20 的核对候选；施工时补查许可与尺寸 |
| P5 | 美国国务院 Office of the Geographer《International Boundary Study》各期（如沙特—也门、伊拉克—科威特、以色列停火线） | 公有领域（美国政府作品） | 1960–80 年代的边界走向文字与附图 | 否（本次没查） | 文字核对 |

**没找到**：1947 年联合国分治方案的公有领域矢量或扫描（联合国大会 181 号决议附图版权归联合国，只核对）；1991–2003 年伊拉克北部"绿线"（库尔德控制线）的公有领域地图；1994 年卡拉巴赫停火线的公有领域地图。

---

## 3. 排除的来源与 C 系列（Commons CC 地图，只作核对）

### 3.1 排除

| 来源 | 证据 | 核实 | 结论 |
|---|---|---|---|
| ISW、Liveuamap、Carter Center 叙利亚 / 也门控制区 | 版权声明（docs/85 §1.6 同类） | 部分 | 不用 |
| HDX 奥斯陆分区（§1.6） | "License: Other"，条款打不开 | 部分 | 暂不用 |
| 联合国制图科地图 | 联合国版权 | 部分 | 只核对 |
| OSM | ODbL | 是（docs/24、docs/85） | 不进 control.json |
| Cliopatria 2005 年后的现代记录 | §1.1：年份粗，"Syrian Mujahideen" 有误 | 是 | 1886 年后一律不用 Cliopatria |

### 3.2 C 系列（Commons，只作并排核对，**不进几何**）

本次 Commons API 被限流（429），**没有逐张读许可与尺寸**。施工时按 docs/86 §3.2 的格式补：亚述 / 阿契美尼德 / 塞琉古 / 萨珊 / 倭马亚 / 阿拔斯 / 塞尔柱 / 十字军国家 / 马穆鲁克 / 伊儿汗国 / 萨法维 / 奥斯曼各期的 Commons 地图（多为 CC BY-SA，部分 CC0 但依据有版权书籍），以及 OHM 关系 `source:url` 引用的 `Age_of_Caliphs.png`、阿拔斯与马穆鲁克插图、`Treaty of Sèvres` 插图、`Map Greece expansion 1832-1947`。**一律只核对。**

---

## 4. 关键帧建议（21 帧核心 + 1 可选，与 spec §4.2 对齐）

**精度**：**示意** = `certainty: approximate`；**中** = 多源拼接或配准，残差 ≤ 60 km；**好** = 逐日矢量数据集。**风险**：低 / 中 / 高。

| K | 日期 | 主源 | 核对 | 精度 | 风险与说明 |
|---|---|---|---|---|---|
| K0 | −0671 | Cliopatria −675…−651：新亚述（1,401k）、吕底亚、赛伯伊、哈德拉毛、埃兰 | P1 Assyrian Empire 750–625 | 示意 | 中：乌拉尔图此段无记录（label 写"乌拉尔图，范围不详"作地名点）；高加索、阿拉伯内陆空白 |
| K1 | −0500 | Cliopatria −500…−481：阿契美尼德 5,553k | P1 Persian Empire about 500 B.C. | 示意 | 低 |
| K2 | −0200 | Cliopatria −202…−198 等 18 个政体 | P1 Alexander / Oriental 系列 | 示意 | 低 |
| K3 | 0117 | Cliopatria 117…126：罗马 5,263k、帕提亚、希木叶尔 | P1 Roman Empire | 示意 | 中：罗马含巴格达、巴士拉（不到一年），label 写 |
| K4 | 0600 | Cliopatria 592…601：萨珊 3,344k、东罗马 2,534k、加萨尼、莱赫米 | P1 East Roman Empire 526–600 | 示意 | 低；汉志空白 |
| K5 | 0800 | Cliopatria 800…813：阿拔斯 7,890k、东罗马、格鲁吉亚、塞浦路斯共管 | P1 Califate in 750 / about 814 | 示意 | 低 |
| K6 | 1000 | Cliopatria 990…1014：法蒂玛、白益、哈姆丹、东罗马、伽色尼、齐亚德、巴格拉季昂亚美尼亚、伊比利亚、希尔万、瓦斯普拉坎 | — | 示意 | 低；**压帧时第一个删** |
| K7 | 1100 | Cliopatria 1099…1110：大塞尔柱 3,045k、鲁姆、达尼什曼德、耶路撒冷、安条克、埃德萨、法蒂玛、格鲁吉亚、奇里乞亚 | OHM 1100；P1 Crusaders about 1140 | 示意 | 低 |
| K8 | 1190 | Cliopatria 1188…1191：阿尤布 1,830k、鲁姆、大塞尔柱、赞吉、格鲁吉亚、东罗马、奇里乞亚、十字军残余 | P1 同上 | 示意 | 中：耶路撒冷王国此段仅 3k km² |
| K9 | 1300 | Cliopatria 1294…1304：伊儿汗国 3,942k、马穆鲁克、拉苏勒、东罗马、特拉布宗、奇里乞亚、塞浦路斯 | P1 Mongol Dominions；OHM 1300 | 示意 | 低 |
| K10 | 1405 | Cliopatria 1402…1406：帖木儿 5,139k、马穆鲁克、奥斯曼、贝伊国、格鲁吉亚、特拉布宗、热那亚据点、塞浦路斯、拉苏勒 | P1 同上 | 示意 | 低；23 个政体，贝伊国合并 |
| K11 | 1520 | Cliopatria 1519…1520：萨法维、奥斯曼、贾布尔、希尔万、格鲁吉亚五国；葡萄牙据点 | P1 Ottoman 1481–1683 | 示意 | 低；葡萄牙据点画成大块，label "沿海据点" |
| K12 | 1639 | Cliopatria 1636…1639：奥斯曼 3,381k、萨法维 2,811k、卡西姆、亚鲁巴、格鲁吉亚诸国、卡尔梅克 | P1 同上 | 示意 | 低 |
| K13 | 1800 | Cliopatria 1800…1802：奥斯曼、恺加、德拉伊耶、卡西姆、阿曼、科威特、格鲁吉亚诸国 | OHM 1800；P2 Dismemberment | 示意 | 低 |
| K14 | 1914-06-28 | CShapes（奥斯曼、伊朗、俄国、休战诸国、阿曼、卡塔尔前身无、塞浦路斯归英国前的奥斯曼段） + OHM（科威特保护国、巴林保护国、亚丁 Settlement 与保护国、阿西尔、卡塔尔保护国）+ Cliopatria 1913…1915（第三沙特国、沙马尔、阿曼伊玛目国） | P2；ww1 K1 同源 | 中 | **中**：三源拼接，阿拉伯内陆用 Cliopatria（示意）；CShapes 1914 把科威特画进奥斯曼，用 OHM 覆盖并 `difference` |
| K15 | 1923-07-24 | CShapes 1920-04-25 段与 1923 段（按 runbook 的 `at` 取洛桑后的土耳其）+ OHM 1923（汉志、内志、外约旦、叙利亚各邦、大黎巴嫩、科威特、巴林、卡塔尔、阿西尔）| P2 Dismemberment | 中–好 | **中**：哈塔伊陷阱（§7）；外高加索 1922-12-30 起是外高加索联邦（OHM r2698094，admin 3） |
| K16 | 1949-07-20 | CShapes 1949（Israel 1948 段、West Bank、Gaza、Jordan、Syria、Lebanon、Saudi Arabia、Yemen、Aden）+ OHM（科威特、巴林、卡塔尔、休战诸国、中立区、全巴勒斯坦政府作 label） | P4（未核实） | 好 | 低；停火线 = CShapes 单位边界 |
| K17 | 1967-06-11 | CShapes 1967-06-09 段 + 用 CShapes 1948–1967 的 West Bank / Gaza 几何、OHM Golan / Sinai / Jerusalem District 把 Israel 段切开 | NE 争议面 | 好 | **中**：CShapes 立场陷阱；切开后 holder：西岸、加沙 → `palestinian-territory`；戈兰、西奈 → `israel` + label；东耶路撒冷 → `israel` + claim 层 |
| K18 | 1990-05-22 | CShapes 1990-05-22 段（统一也门）+ OHM（北塞浦路斯、南黎巴嫩地带 1985 段、West Bank 1967–1994、以色列管辖的加沙）| NE | 好 | 低 |
| K19 | 1994-05-12 | CShapes 1994（南高加索三国）+ NE（阿布哈兹、南奥塞梯 breakaway 面）+ OHM r2748556 阿尔察赫 1994–2020 + NE 一级行政区（库尔德三省，示意）| NE 阿塞拜疆区界（核对阿尔察赫外缘） | 中 | **中**：阿尔察赫与库尔德地区都是示意；阿布哈兹、南奥塞梯用今天的 NE 线（1993–2008 实际控制更小，label 写，同 europe-states K18） |
| K19b（可选） | 2021-01-01 | CShapes 2019 + NE Artsakh 面（2020 停火后）+ OHM Gaza Strip 2005 起 | — | 好 | 低 |
| K20 | 2025-12-31 | NE 默认版 + 争议区图层（东耶路撒冷、戈兰、UNDOF、谢巴、阿布穆萨作 claim 层；西岸、加沙 → `palestinian-territory`；北塞浦路斯、阿布哈兹、南奥塞梯 → 各自 holder）；卡拉巴赫按 NE 国家层归阿塞拜疆（2023 年后正确）；库尔德轮廓层 | CShapes 2019；LSIB | 好 | 中：叙利亚、也门、加沙"黄线"不画面（label） |

**数量**：K0–K20 共 21 帧核心；K19b 可选。若要压到 20 帧，删 K6；若要压到 18 帧，再删 K2（02 章改用 K1 → K3 之间的淡化，塞琉古只作 label）和 K12（07 章 1639 年祖哈布改成事件）。

---

## 5. 许可策略（照 docs/85 方案 A）

规则（docs/next-batch.md §三）："**同一份派生数据里不能同时混 CC BY-SA 和 CC BY-NC-SA**"。

| 进几何的来源 | 许可 | 并入 NC-SA |
|---|---|---|
| CShapes 2.0 | CC BY-NC-SA 4.0 | 同许可 |
| Cliopatria v0.2.2 | CC BY 4.0 | 可以（署名） |
| OHM | CC0（本区只见 CC0 标签） | 可以 |
| Natural Earth（国家、争议区、一级行政区、陆地、河流） | 公有领域 | 可以 |
| LSIB（若用） | CC0 | 可以 |
| Shepherd 1911 / 1926、美国政府地图的配准描摹（若做） | 公有领域 | 可以 |

**不进几何**：Commons CC 地图（含 OHM `source:url` 指向的维基插图）；HDX 奥斯陆分区（许可不明）；OSM（ODbL）；ISW / Liveuamap / 联合国制图科。`control.json`、`datedLayers` 的 claim 面与绿线、`west-asia-states-region`、`west-asia-states-rivers` 都属 **CC BY-NC-SA 4.0** 一族（陆地、河流本身是 NE 公有领域）。署名照 docs/85 §5：CShapes（Schvitz 等）、Cliopatria（Seshat Global History Databank）、"© OpenHistoricalMap contributors (CC0)"（礼节性）、Natural Earth。

---

## 6. 底图：区域图版

- **建议** `basemap.region`：`bounds [22, 11, 64, 45]`，`maxBounds [20, 9, 66, 47]`。
  - 西：22°E 露出爱琴海与色雷斯（奥斯曼在欧洲的部分、1453 年君士坦丁堡、加里波利）、尼罗河三角洲东半（马穆鲁克、穆罕默德·阿里、苏伊士）；
  - 东：64°E 到伊朗东缘（赫拉特在 62.2°E，梅尔夫 61.8°E），帖木儿、萨珊东部箭头从这里出图版；
  - 南：11°N 含亚丁湾、索科特拉北缘（12.5°N）；
  - 北：45°N 到大高加索北麓与黑海北岸南部（北高加索照画俄罗斯，不展开）。
- 陆地：`pnpm tsx scripts/geo/lib/region-land.ts --topic west-asia-states` 从 NE 1:10m 裁切；本区海岸长（红海、波斯湾、爱琴海诸岛），先跑一遍看体积，超过缺省 200 KB 时把 `minIslandKm2` 调到 10（爱琴海小岛很多）。
- 焦点框（`pipeline.focus`）：黎凡特 [33, 29, 37.5, 34]（耶路撒冷、加沙、戈兰要放大到 zoom 8–9）；南高加索 [40, 38.3, 50.5, 43.6]；海湾 [47, 23, 57, 30.5]；塞浦路斯 [32, 34.5, 34.7, 35.8]。
- **反经线**：无。
- **耶路撒冷尺度**：东耶路撒冷、拉特伦无人区、斯科普斯山在 NE 10m 里只有几十个顶点；zoom 9 下误差约 0.5–1 km，SOURCES-GEO.md 写明，章节镜头不超过 zoom 9。

---

## 7. 争议区与立场的处理（数据来源）

### 7.1 以色列、西岸、加沙、东耶路撒冷、戈兰、西奈、南黎巴嫩

| 要素 | 时段 | 来源 | 用法（spec 决策 2） |
|---|---|---|---|
| 委任统治巴勒斯坦 | 1920–1948 | CShapes 665 | holder `mandatory-palestine` |
| 以色列（停火线内） | 1948– | CShapes 666 1948–1967 段 | holder `israel` |
| 西岸（约旦管辖） | 1948–1967 | CShapes 6631 | holder `jordan`，label "约旦管辖，1950 年兼并，只有少数国家承认" |
| 加沙（埃及管辖） | 1948–1967 | CShapes 6511；OHM r2855299（1956–1957 以色列占领） | holder `egypt`，label "埃及管辖；名义上的全巴勒斯坦政府" |
| 绿线 | 1949– | CShapes 6631 / 6511 的边界（取与 666 相邻的边） | `datedLayers` line |
| 西岸、加沙（被占） | 1967–2025 | CShapes 1948–1967 的 6631 / 6511 几何（减去东耶路撒冷）；核对 OHM r2734972 / r2734973 / r2734967、NE West Bank / Gaza 面 | holder `palestinian-territory`，label 按时段写 |
| 东耶路撒冷 | 1967– | NE East Jerusalem 面 + 无人区 + 斯科普斯山；OHM Jerusalem District 核对 | `israel` + claim 层 |
| 戈兰 | 1967– | OHM r2734970（1967–1981）；NE Golan 面（今天）；UNDOF 面（1974 起） | `israel` + claim 层；label 写 1981 兼并、安理会 497、美国 2019 |
| 西奈 | 1967–1982 | CShapes Egypt 1967 段与 1979 段之差；OHM r2742225 | `israel`，label "以色列占领（埃及领土）" |
| 南黎巴嫩地带 | 1982 / 1985–2000 | OHM r2863761 / r2863760 | `israel` + label "以色列控制的地带" |
| 谢巴农场 | 2000– | NE Shebaa 面 | claim 层 |
| 奥斯陆 A / B / C | 1995– | （HDX，不用） | 只写 label |

**CShapes 立场陷阱**：1967-06-09 起 Israel 段含西岸、加沙、戈兰（1979 年前还含西奈），且库奈特拉一直在内。施工时一律用上表切开，SOURCES-GEO.md 写"CShapes 按实际控制把被占区并入以色列；本主题按 spec 决策 2 拆开"。

### 7.2 塞浦路斯

CShapes 不单列北塞浦路斯；用 NE N. Cyprus 面 ∩ CShapes Cyprus（europe-states K18 / K19 同一做法，SOURCES-GEO.md 第 179、185 行），缓冲区留给塞浦路斯；OHM r2801348（1974-09-01 起）核对。holder 与 label 与 europe-states 逐字一致。

### 7.3 南高加索

- 1918–1921：OHM 1920 年的 Armenia / Azerbaijan / Georgia 关系（admin 2）；CShapes 无。
- 苏联时期：南高加索三个加盟共和国 + 阿布哈兹、纳希切万、南奥塞梯自治单位：OHM admin 3–4（外高加索联邦 1922–1936、纳希切万 ASSR 1936–1990、阿布哈兹 ASSR 1931–1992、NKAO 1923–1991）。
- 阿布哈兹、南奥塞梯 1992–2025：NE breakaway 面 ∩ CShapes Georgia（同 europe-states）；label 与 europe-states 一致（"仅俄罗斯等少数国家承认"）。
- 卡拉巴赫：1994–2020 OHM r2748556（年精度、无 source）+ NE 阿塞拜疆区界核对；2020–2023 NE Artsakh 面；2023 年 9 月后并入阿塞拜疆。**NE 的 Artsakh 面不能用于 1994–2020**（§1.4 点测）。

### 7.4 伊拉克库尔德斯坦

NE 一级行政区 Dihok + Arbil + As-Sulaymaniyah（`region` = "Kurdistan"）的并集，`certainty: approximate`；1994 帧作 holder，2025 帧作轮廓层（spec 决策 9）。没有 1991–2003 "绿线"或 2014–2017 控制范围的可再发布数据。

### 7.5 哈塔伊（亚历山大勒塔）

CShapes 把它从 1886 年起一直画进土耳其。1920–1938 年应属法国委任统治叙利亚（1938 年"哈塔伊国"，1939-07 并入土耳其）。用 OHM r2979634（Hatay Province，1939-07-07 起）的几何从 K15 的土耳其减去、并给叙利亚委任统治，label "亚历山大勒塔区（法国委任统治叙利亚；1939 年归土耳其）"。

### 7.6 海湾的岛屿与中立区

- 阿布穆萨：NE 面，claim 层（"伊朗管辖；阿联酋主张"）；大小通布岛：NE 无几何，只作地名点 + 正文。
- 蒂朗与塞纳菲尔：NE 面写 "Admin. by Egypt; Claimed by Saudi Arabia"，但埃及 2016 年协议、2017 年批准移交沙特——**NE 已过时**，2025 帧不画 claim，正文一句（来源施工时补）。
- 中立区：OHM r2849421（沙特—科威特，1922–1970）、r2849400（沙特—伊拉克，1922–1982），K15–K18 作 holder 或 claim 层。

### 7.7 不画面的当代控制区

叙利亚（2011–2025 各方、2024 年 12 月后以色列在缓冲区）、"伊斯兰国"（2014–2019）、也门（胡塞 / 政府 / 南方过渡委员会；2025 年 12 月南方过渡委员会占领哈德拉毛与马赫拉，2026 年 1 月被政府军收回——在截止日之后的部分不写）、加沙"黄线"（2025-10 停火时以色列控制约 53%，据 Al Jazeera 2025-10-09 / 10-23 地图报道；施工时换 OCHA 数字）、伊拉克 2014–2017 的库尔德控制范围。全部写 label 与正文。

---

## 8. 没能核实的（施工前必须补）

1. Commons 上 C 系列与 P4（CIA / 国务院 / DPLA）近东地图的许可与尺寸：本次 API 被限流（429）。
2. Shepherd 1911 / 1926 各图的图面与经纬网（只读了 OCR 目录）；PCL 单图扫描（被反爬拦）。
3. HDX 奥斯陆分区的真实许可条款（链接失效）；OCHA oPt 人道地图集的复制条件（只见搜索摘要）。
4. LSIB 对戈兰、东耶路撒冷、北塞浦路斯、阿布哈兹的编码（下载 LSIB.gpkg 看 RANK / STATUS）。
5. 1947 年分治方案线、1991–2003 年库尔德"绿线"、1994 年卡拉巴赫停火线的公有领域来源。
6. Cliopatria 逐帧清点（照 silk-road 的 `inventory.ts`）：特别是 K0 乌拉尔图缺段、K3 罗马的美索不达米亚、K8 十字军残余、K11 葡萄牙"大块"、K13 格鲁吉亚诸国合并。
7. CShapes 卡塔尔几何（点测多哈为空）与 1940 年苏联段的缝。
8. OHM 阿尔察赫（r2748556）、北塞浦路斯（r2801348）几何与 NE 的差异（导出后 `check.ts --work` 并排看）。

## 9. 本次读过的页面与数据（2026-12-11）

- 本地数据：`scripts/geo/europe-states/raw/cliopatria/cliopatria.geojson`（v0.2.2）、`cshapes-2.0.geojson`、`ne_10m_admin_0_countries.geojson`、`ne_10m_admin_0_disputed_areas.geojson`、`ne_10m_admin_1_states_provinces.geojson`；`src/content/topics/europe-states/data/control.json`（末帧西亚要素的 holder / label）、`scripts/geo/europe-states/SOURCES-GEO.md`、`src/content/topics/central-asia-states/topic.yaml`（claim 层先例）
- Cliopatria：GitHub 仓库页、`LICENSE.md`、releases API（v0.2.2，2026-11-25）
- CShapes：https://icr.ethz.ch/data/cshapes/
- OHM：https://www.openhistoricalmap.org/copyright ；Overpass（admin_level 1–2 / 3–4，框 [11, 25, 44.5, 63.5]；按名称与 id 查关系标签）
- Natural Earth：https://www.naturalearthdata.com/about/terms-of-use/ ；10m Admin 0 – Breakaway, Disputed Areas 下载页
- HDX：`package_show` API（数据集 d3a843df-a640-4e9d-b867-8ca974c2aa74）；legacy_hrinfo 条款链接（重定向到通用页）
- Internet Archive：`historicalatlas00shep_0` 全文 OCR
- 打不开 / 被拦：maps.lib.utexas.edu（Anubis 反爬页）；Commons API（429）
- 搜索摘要（未直接打开原页）：巴勒斯坦国承认数（Al Jazeera 2025-09-23、Wikipedia、Anadolu）；联合国 ST/CS/SER.A/29 及增编（联合国数字图书馆记录）；土耳其外交部 1915 年立场页；国际种族灭绝学者协会决议与承认国家数；也门南方过渡委员会 2025 年 12 月；加沙"黄线"
- 读过的仓库文件：CLAUDE.md；skill `atlas-history-topic` 的 SKILL.md、spec-template、writing-rules、data-cookbook、build-order、geo-runbook；docs/85 附、docs/86 附、docs/85、docs/88、docs/11（亚美尼亚措辞）
