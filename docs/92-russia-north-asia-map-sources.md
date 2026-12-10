# 92 附 · 俄罗斯与北亚版图（约 800 → 2025）地图来源实查

2026-12-11 实查。供 `russia-north-asia-states`（docs/92-russia-north-asia-content-spec.md）施工用。体例照 docs/85 附（欧洲）和 docs/86 附（亚洲三区）。

**查法**：
- **Cliopatria v0.2.2**：读仓库里已下载的全量文件 `scripts/geo/europe-states/raw/cliopatria/cliopatria.geojson`（177,317,136 字节，13,246 条记录；同目录 zip 47,151,553 字节，与 docs/85、docs/86 附记的 v0.2.2 发布包同大小）。在会话 scratchpad 建索引（名称、起止年、类型、外框、面积），再对 42 个地点 × 18 个年份、以及阿拉斯加 / 高加索 / 远东 27 个地点 × 11 个年份做点落多边形测试（下文"点测"，纯 Python 射线法，剔除 `Type = RELATION` 的宗主 / 同盟记录）。
- **CShapes 2.0**：读仓库里 `scripts/geo/europe-states/raw/cshapes-2.0.geojson`（26,344,671 字节，710 个单位），列出区内全部单位的 GW 代码与起止日，并做点测（31 个地点 × 14 个日期）。
- **OpenHistoricalMap**：Overpass（`overpass-api.openhistoricalmap.org`）取框 [40°N, 20°E, 78°N, 180°E] 内全部 `boundary=administrative` 且 `admin_level` 1–2 的关系，只取标签：**877 条**；另按名称正则（occupied / Abkhaz / Ossetia / Transnistria / Donetsk / Luhansk / Bogd / Far Eastern / Tuva / Mongol / Russian America / Kazan / Crimea / Yakut / Buryat / Cossack …）跨所有 admin_level 再取一遍：**105 条**。查了每条的 `license=*` 标签。
- **Natural Earth**：读仓库里 `ne_10m_admin_0_countries.geojson`、`ne_10m_admin_0_disputed_areas.geojson`，点测并量面积（球面近似）。
- **乌克兰 2022–2025**：读乌克兰政府、内阁、OCHA / HDX、DeepStateMap 许可等页面（WebFetch / WebSearch；HDX 数据集页面直连返回 403，只读到镜像目录与搜索摘要，见 §8）。
- **公有领域地图集**：Commons API 读 `LicenseShortName`、作者、尺寸、来源（两次被限流 429，后一批只读到搜索列表里的许可，见"核实"一栏）；德州大学 PCL 的 Shepherd 索引页被 Anubis 反爬挡住，改从 Commons 上的 PCL 扫描读。
- 许可一律读页面原文（引号里是原文）。

**没有下载新的大数据集或扫描图**。临时文件只放在会话 scratchpad，仓库里只写了本文件和 spec。

"核实"一栏：**是** = 读到许可原文并实际看过数据或图面；**许可是** = 读到许可，数据或图没细看；**部分** = 只来自搜索摘要或站点挡住；**否** = 没查到。

---

## 0. 结论先说

1. **主干是 Cliopatria + OHM + CShapes + Natural Earth 四件套**，再加**一件新东西**：乌克兰政府的社区级《战事地区与临时被占领领土清单》× OCHA COD-AB 社区边界，用于 2022–2025。四件套各有用处：
   - **Cliopatria**（800–1885 主源）：哈扎尔、伏尔加保加尔、基辅罗斯（990 起统一一块，1056 起拆成十几个公国）、金帐汗国、莫斯科、喀山 / 阿斯特拉罕 / 克里米亚 / 西伯利亚汗国、诺盖、沙皇国（1547–1720）、俄罗斯帝国（1721–1916）、准噶尔、喀尔喀、伊玛目国、"Great Mongol State"（1912–1925，即博格达汗国）都有。**洞**：西伯利亚北部、远东、楚科奇 1600 年前全空；北高加索 1480–1800 年全空（只有阿布哈兹、格鲁吉亚诸小国）；**没有哥萨克盖特曼国**（只有扎波罗热 1662–1774、斯洛博达乌克兰 1670–1768）；**没有图瓦人民共和国**（1915–1991 年图瓦一直画在俄国 / 苏联里）；没有远东共和国（只有 1922–1923 的"临时阿穆尔政府"）；乌克兰 1918–1921 只有 1919 年一段"乌克兰人民共和国"；1992 年以后有"Chechen Republic 1992–2005"（18k km²）和把德涅斯特河沿岸叫作 "Russian-occupied territories" 的一条（立场性命名，不照抄 label）；2014 年起克里米亚画给俄罗斯，**没有顿巴斯、没有 2022 年后的占领区**。
   - **OHM**（CC0，逐日的关系，本区特别好）：莫斯科公国 / 大公国 / 沙皇国 / 俄罗斯帝国从 1263 年起按条约日期切成约 40 段；清朝按条约日期切段（1689、1691、1720、1755、1842、1858、1860-10-24、1860-11-14、1871）；**Russian America 1799–1867-10-18**、**Circassia 1427–1864-05-21**、**Outer Mongolia 1691–1911、1911–1924**（admin 4）、**Tuvan People's Republic 1921-08-14–1944-10-11**、**Far Eastern Republic 1920-04-06–1922-11-15**（admin 3）、1918–1922 年的乌克兰、白俄罗斯人民共和国、格鲁吉亚、阿塞拜疆、亚美尼亚、克里米亚人民共和国、南俄政府；苏联 1922–1991 按日期切约 25 段；蒙古人民共和国 1924-11-26–1992-02-12；Crimean Oblast 1945–1955 / 1955–1991。**没有** 2014 年以后的顿巴斯和 2022 年后的占领区、没有阿布哈兹 / 南奥塞梯 / 德涅斯特河沿岸的事实政权关系（只有苏联时期的阿布哈兹自治共和国）。877 条里只有 4 条带 `license=CC0-1.0` 标签，其余无 `license` 标签 → 按页面原文一律 CC0。
   - **CShapes 2.0**（1886–2019）：俄罗斯 / 苏联（GW 365）按日期切成 23 段；阿拉斯加单列（GW 3，1886–1959）；南库页岛单列（7351，1905-09-04–1945-08-13）；蒙古 1921-03-12 起；乌克兰 2014-03-17 起不含克里米亚（克里米亚归俄罗斯）。**陷阱**：南千岛四岛在所有日期都不在任何单位里（小岛被丢掉）；北千岛占守岛 1886–1945 画给了俄国（实际 1875–1945 属日本）；图瓦 1914-04-16 起并入俄国、1921–1944 不单列；外蒙古 1912–1921 算在中国里；1917–1921 年乌克兰、格鲁吉亚等新国家全部不单列；旅顺 / 中东铁路租借地不画；顿巴斯 2014–2019 仍是乌克兰。
   - **Natural Earth**（公有领域）：争议区图层里本区有 **Crimea（"Admin. by Russia; Claimed by Ukraine"，27,033 km²）、Kuril Is.（"Admin. by Russia; Claimed by Japan"，7 块，4,959 km²）、Abkhazia（8,622）、South Ossetia（4,458）、Transnistria（3,043）、Donetsk People's Republic（9,424）、Luhansk People's Republic（8,281）**。顿涅茨克 + 卢甘斯克合计约 17,700 km²，是 **2015 年明斯克二号后的控制线**，不是 2022 年后的范围。默认国家层把克里米亚和千岛四岛画给俄罗斯、顿巴斯画给乌克兰。
2. **乌克兰 2022–2025 有了可再发布的来源**（europe-states 当时没有找到）：乌克兰政府的社区级清单（内阁第 1364 号决议规定；部令第 309 号〔2022-12-22〕、第 376 号〔2025-02-28〕，2026-05-26 第 987 号替换），逐个社区（КАТОТТГ 代码）写"临时占领开始日期""临时占领结束日期"；乘以 OCHA COD-AB 的社区边界（来源 Kartographia，HDX 标的许可 CC BY-IGO）。精度 = 社区大小（几公里到几十公里），`certainty: approximate`。见 §7.1。
3. **公有领域地图集**：Shepherd《Historical Atlas》1911 / 1923 的 "The Growth of Russia in Europe 1300–1796"（p.138–139，Commons 1542×1919 与 1864×2300，PD）、"The Mongol Dominions 1300–1405"、"Growth of European and Japanese Dominions in Asia since 1801"（1622×1312，PD）；1914 年俄国移民管理局《亚洲俄罗斯地图集》（WDL 514，Commons PDF，2875×3750，PD）；CIA 1944 年千岛群岛图（DPLA，18080×12663，PD）；CIA 当代政区图（PD）。都只作配准核对或日期核对，**不需要描进几何**——几何有数据集。
4. **许可策略**：`control.json` 归 **CC BY-NC-SA 4.0 一族**（CShapes），并入 Cliopatria（CC BY 4.0）、OHM（CC0）、Natural Earth（PD）、COD-AB（CC BY-IGO）与乌克兰官方清单（官方文件，见 §5）。Commons 上的 CC BY-SA 地图、DeepStateMap、ISW 只作并排核对。
5. **底图：世界底图**，不用区域图版。原因是**反经线**：楚科奇在 180° 以东、阿拉斯加更东；`basemap.region` 的 bounds 被引擎夹在 ±180（`src/engines/time-scene/lib/region.ts`），`region-land.ts` 也一样（`Math.min(180, e + padDeg)`）。见 §6。
6. **帧数**：21 份几何 + 1 个保持帧（K0–K21），5 个可选帧。逐帧见 §4。
7. **最难的不在数据，在两处画法**：①俄国在西伯利亚、俄属美洲、高加索山地的"控制"只能示意（数据集要么空白、要么把宣称当控制：Cliopatria 1846 年以后把整个阿拉斯加画给俄国）；②乌克兰 2022–2025 只到社区精度，前线穿过的社区在清单里多半是"战事区"而不是"被占领"，所以画出来的占领区**比实际略小**（§7.1）。

---

## 1. 矢量数据集

### 1.1 Cliopatria v0.2.2（Seshat，CC BY 4.0）

- 许可原文（2026-12-11 读 GitHub `LICENSE.md`）："This data is licensed under a Creative Commons Attribution 4.0 International License."（后半句要求署名、链接许可、注明修改）。**核实：是**（数据本地实读）。
- 区内记录（外框中心落在 20–180°E、42–78°N 或阿拉斯加；按面积列前几个）：

| 年 | 记录数 | 主要政体（节选，面积 km²） | 观感 |
|---|---|---|---|
| 800 | 9 | 回鹘汗国（3,028k）、基马克—钦察（1,422k）、哈扎尔（748k）、乌古斯（450k）、第一保加利亚、阿瓦尔、叶尼塞吉尔吉斯、伏尔加保加尔（44k） | 东斯拉夫森林带空白；点测基辅、诺夫哥罗德 800 年无记录 |
| 1000 | 10 | 辽（1,924k）、基马克—钦察、**基辅罗斯（1,170k，990–1017 段）**、叶尼塞吉尔吉斯、乌古斯、伏尔加保加尔 | 罗斯统一一块 |
| 1200 | 21 | 钦察、诺夫哥罗德（542k）、罗斯托夫—苏兹达尔、切尔尼戈夫、斯摩棱斯克、加利奇、佩列亚斯拉夫、沃伦、基辅（78k）、图罗夫—平斯克、伏尔加保加尔 | 罗斯约 12 块，按决策 13 合并到 ≤6 |
| 1300 | 23 | **金帐汗国（4,934k）**、诺夫哥罗德、弗拉基米尔—苏兹达尔、斯摩棱斯克、加利奇—沃伦、明斯克、立陶宛、条顿骑士团；元朝在框外（点测伊尔库茨克、乌兰巴托 → Yuan） | 点测：基辅 1300 → 金帐汗国；莫斯科 → Grand Principality of Moscow |
| 1480 | 21 | 北元（4,550k）、**西伯利亚汗国（4,410k）**、莫斯科大公国（1,812k）、"House of Jagiellon"（1,054k，立陶宛）、诺盖、金帐汗国残部（551k，即大帐）、喀山、阿斯特拉罕、诺夫哥罗德（144k）、克里米亚 | 西伯利亚汗国 4,410k 显然把整个西西伯利亚森林带都算进去 → approximate |
| 1560 | 19 | 沙皇国（3,113k）、西伯利亚汗国、土默特、北元、哈萨克、立陶宛、瑞典、诺盖、克里米亚 | 点测喀山、阿斯特拉罕 → Tsardom |
| 1640 | 17 | **沙皇国（9,527k）**、喀尔喀、后金、哈萨克、瑞典、准噶尔、卡尔梅克、顿河哥萨克 | 点测诺里尔斯克、克拉斯诺亚尔斯克 1650 → Tsardom，雅库茨克 1650 无记录（1632 已建城）→ 沙皇国东界偏保守 |
| 1690 | 17 | 沙皇国（13,601k）、准噶尔、哈萨克、波兰—立陶宛、喀尔喀（622k）、卡尔梅克、扎波罗热、斯洛博达乌克兰 | 1700 点测：雅库茨克、鄂霍次克、阿纳德尔 → Tsardom；雅克萨（阿尔巴津）→ Qing |
| 1725 | 16 | 俄罗斯帝国（14,452k）、哈萨克、准噶尔、波兰—立陶宛、诺盖、卡尔梅克、克里米亚、伊梅列季、阿布哈兹公国 | |
| 1796 | 点测 | 俄罗斯帝国含克里米亚、明斯克、阿留申—科迪亚克（1788 起）；高加索北坡空白；清朝含蒙古、图瓦 | 帝国外框跨反经线，外框统计不落框，改用点测 |
| 1830 | 点测 | 伊玛目国（"Caucasian Imamate" 1828–1835 段，含格罗兹尼、达吉斯坦）；俄属美洲沿海（安克雷奇、科迪亚克、锡特卡）；费尔班克斯空白 | |
| 1860 | 点测 | **阿拉斯加全境 → Russian Empire**（1846 年前后起；费尔班克斯、伯特利、科策布全在）；符拉迪沃斯托克、哈巴罗夫斯克、北库页岛 → Russian Empire；南库页岛空白；北海道 → Tokugawa | 阿拉斯加内陆是宣称，不是控制（决策 9） |
| 1870 | 点测 | 阿拉斯加 → USA；南库页岛、国后岛 → Empire of Japan（1870–1876 段） | 库页岛 1855–1875 是共管，Cliopatria 画成南日北俄 |
| 1915 | 点测 | 乌尔格 → "Great Mongol State"（1912–1925）；**克孜勒（图瓦）→ Russian Empire**；哈尔滨 → 中华民国；旅顺 → 日本 | |
| 1925–1991 | 点测 | 苏联一整块（"Union of Soviet Socialist Republics" 1922–1991，26 段）；图瓦 1925、1940 → 苏联（**错**：图瓦人民共和国 1921–1944）；蒙古人民共和国 1926 起 | 没有加盟共和国 |
| 2000–2024 | 点测 | 格罗兹尼 2000 → "Chechen Republic"（1992–2005）；蒂拉斯波尔 → "Russian-occupied territories"（1992–2024）；辛菲罗波尔 2020 → Russian Federation；顿涅茨克 2020 → Ukraine；茨欣瓦利 → Georgia；苏呼米（海岸点）无记录 | 1992 年后的分离地区不全、命名有立场 → 不用，改 NE |

- **用法**：800–1856 年的帧以 Cliopatria 为主源（K0–K9 与 K10 的亚洲部分），按帧年份取对应段；1886 年以后只作核对。v0.2.2 的分段在本区很密（罗斯诸公国 3–20 年一段、沙皇国 35 段、俄罗斯帝国 66 段），帧日期可以自由选。
- **已知错与缺**（施工时不要照抄）：1400 年萨莱、阿斯特拉罕点测落在 "Timurid Empire"（帖木儿 1395 年的远征，不是统治）；1480 年基辅落在 "House of Jagiellon"（王朝 / 共主记录，按立陶宛画）；图瓦 1921–1944、盖特曼国、远东共和国缺；1846 年以后的阿拉斯加是宣称范围。

### 1.2 CShapes 2.0（ETH ICR，CC BY-NC-SA 4.0）

- 许可原文（2026-12-11 读 icr.ethz.ch/data/cshapes）："Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License"；覆盖 1886–2019（CShapes-Europe 从 1816）；页面写它"maps the borders and capitals of independent states and dependent territories"。**核实：是**。
- 区内单位（GW 代码，起止日）：Russia (Soviet Union) 365 共 23 段（1886-01-01 → 1905-09-03 → 1914-04-15 → 1917-12-04 → 1918-02-14 → 03-01 → 03-09 → 11-09 → 1920-01-31 → 08-31 → 10-26 → 1921-03-16 → 1940-03-10 → 05-31 → 06-26 → 1945-05-06 → 08-13 → 1991-08-23 → 08-30 → 09-04 → 10-25 → 11-29 → 12-19 → 2014-03-16 → 2019-12-30）；Alaska 3（1886–1959）；Southern Sakhalin Island 7351（1905-09-04–1945-08-13）；Mongolia 712（1921-03-12 起）；China 710（1912-12-31 起面积从 1,111 万降到 922 万 km²，外蒙古移出但不另列；1914-04-16 再减约 16.5 万 km² = 图瓦移给俄国）；Japan 740（1886–2019 面积不变 370,951 km²）；Ukraine 369（1991-12-26 起；2014-03-17 起面积从 597,503 降到 571,667 km²）；Belarus 370、Georgia 372、Armenia 371、Azerbaijan 373、Moldova 359；芬兰、波罗的海三国、波兰、罗马尼亚（比萨拉比亚 1918 起）。
- 点测要点（31 地 × 14 日）：图瓦 1913 → 中国，1915–2019 → 俄 / 苏；乌尔格 1919 → 中国，1922 起 → 蒙古；国后、择捉、色丹 → 任何日期都无单位；占守岛 1886–1945 → 俄（错）；南库页岛 1913–1939 → 7351；旅顺 1900 → 中国（租借地不画）；基辅 1919 → 俄；利沃夫 1919 → "Austria"、1922 → 波兰、1946 → 苏联；乌日霍罗德 1946 → 苏联；基希讷乌 1922 → 罗马尼亚、1941 → 苏联；维堡 1919 → 芬兰、1941 → 苏联；伊万哥罗德、佩恰尔维（帕塔洛沃）1919–1940 → 爱沙尼亚 / 拉脱维亚、1941 起 → 苏联 / 俄；黑瞎子岛 → 全部日期在俄（2004 年中俄划界后应有一半归中国，CShapes 没跟上）；辛菲罗波尔 2015 → 俄；顿涅茨克 2015、2019 → 乌克兰；苏呼米、茨欣瓦利、蒂拉斯波尔 → 格鲁吉亚 / 摩尔多瓦。
- **用法**：1886–2019 年各帧的国家底（K11、K12、K13、K14、K17、K18）；苏联内部（加盟共和国）CShapes 没有，用 1991-12 以后的各国单位回推（§4 K15）。**日期陷阱**：CShapes 在条约生效日才改，1945 年的帧用 1945-08-14 段（含南库页岛）但千岛要另补（NE / OHM）。

### 1.3 OpenHistoricalMap（CC0）

- 许可原文（2026-12-11 读 openhistoricalmap.org/copyright）："OpenHistoricalMap data is dedicated to the public domain under a Creative Commons CC0 dedication."；有版权的要素按 "license=* tags on individual elements"。**核实：是**（标签实读；几何未导出）。
- 877 条 admin_level 1–2 关系里与本区相关的（起—止，关系 id）：

| 政体 | 段（举例） | 用途 |
|---|---|---|
| Principality of Moscow / Grand Principality of Moscow | 1263–1389（2849503）、1389–1392、1392–1478、1478–1485（2890622）、1485–1521、1521–1537、1537–1547-01-16 | K3、K4 与 Cliopatria 互核 |
| Novgorod Republic | 1136–1478（2693549）等 | K2–K4 |
| Principality of Tver / Murom-Ryazan / Ryazan | 1246–1485 / 1129–1392 / 1392–1521 | K3–K4 |
| Khanate of Qazan / Astrakhan / Crimean Khanate / Nogai / Great Horde | 1438–1552-10-03 / 1502–1556 / 1441–1475、1475–1774（admin 3）、1774–1783-04-08 / 1440–1520、1520–1634 / 1450–1502 | K4–K5、K9 |
| Tsardom of Russia | 1547-01-16–1552、1552–1556、1556–1595-05-18、1595–1617-02-17、1617–1640、1640–1667-02-09、1667–1686、1686–1689-08-27、**1689-08-27–1699**、1699–1721-09-10 | K5–K7 |
| Russian Empire | 1721-11-01 起约 30 段：1724–1741、1743–1772、1783-04-19–1792、1795-10-24–1801、**1860-11-14–1864-05-21**、1864–1867、1867-10-18–1868、…、1914-04-17–1916-09-20 | K8–K11 |
| Qing | 1636–1644、1644–1689、1689–1691、1691–1720、1720–1755、1755–1842、1842–1858-05-28、1858–1860-10-24、1860-10-24–11-14、1860-11-14–1871、1871–1881 | K6–K10 |
| Russian America | **1799–1867-10-18**（2851143） | K9–K10（只作核对：它画的是 1825 年条约的整个阿拉斯加，见 §7.5） |
| Circassia | **1427–1864-05-21**（2965979） | K4–K10 的西北高加索 |
| Dzungar Khanate / Kazakh Khanate / Khalkha | 1634–1717、1717–1720、1720–1755 / 1465–1520、1520–1847 | K6–K8 |
| Outer Mongolia（admin 4） | 1691–1911-12-01（2957590）、**1911-12-01–1924-11-26**（2957591） | K11（博格达汗国） |
| 1917–1922 | Russian Republic 1917-09-14–11-07；RSFSR 1917-12-06 起 10 段；**Ukraine 1918-02-09–1919-01-22**（2694815）；Ukrainian SSR 1919-03-10–1922-12-30；**Belarusian People's Republic 1918-03-25–1919-04-28**；Crimean People's Republic 1917-12-13–1918-01-14；**Georgia 1918-05-26–1921**、Azerbaijan 1918-05-28–1920-04-28、Armenia 1918-05-28–1920-08-10；South Russian Government / Government of South Russia 1920；**Far Eastern Republic 1920-04-06–1922-11-15**（admin 3）；Transcaucasian SFSR 1922 | K11b |
| **Tuvan People's Republic** | **1921-08-14–1944-10-11**（2849759）；Tuvan AO 1944–1961 | K12、K13 |
| Soviet Union | 1922-12-30–1925-01-20（2800978）、1925–1926、1926–1939-10-06、…、**1940-08-06–1941-07-17**、1944-10-11–1945-08-01、1945-08-25–09-02、**1945-09-02–1946-01-30**、…、1960-02-21–1990-03-11、1991 年 8–12 月四段 | K12–K16 |
| Mongolian People's Republic / Mongolia | **1924-11-26–1992-02-12**（2942671）/ 1992-02-13 起 | K12–K21 |
| Empire of Japan / Japan | 1879–1895、…、1920–1925-01-20（含北库页岛占领，需导出核对）、1939–1945-06-22、1945-09-02 … 1977 起 | K12、K14 |
| Manchukuo | 1932–1945-08-17（2885965） | K13 |
| Crimean Oblast（admin 4） | 1945-06-30–1955-03-03、1955-03-03–1991-02-12 | K14 / K15（1954 年移交的边界） |
| Russia（今） | 1991-12-26–2004-10-14、2004–2014-03-18、2014-03-18–2018-08-12、2018-08-12 起 | 只核对（含克里米亚的是 2014 年后两段） |

- 跨所有 admin_level 的 105 条里还有：Yakutsk Oblast / Yakut ASSR、Buryat-Mongol ASSR、Chechen AO / Checheno-Ingush ASSR、Abkhaz ASSR（1931–1992）、各乌克兰州（基辅、赫尔松、扎波罗热、卢甘斯克、顿涅茨克）、Republic of Crimea（2014 起，俄方行政单位）。**没有**事实上的阿布哈兹 / 南奥塞梯 / 德涅斯特河沿岸、顿巴斯 2014、2022 年后的占领区。
- 许可标签：877 条中 4 条带 `license=CC0-1.0`（Mongol Empire 1162–1219 的几段、罗马帝国两段），**没有一条带 CC BY / CC BY-SA**。导出几何时（`ohm-export.ts`）再查成员 way 的标签。
- **用法**：K3–K10 与 Cliopatria 互核（同一边界两侧尽量取同一来源，geo-runbook「日期与拼接陷阱」）；K11 外蒙古、K12–K13 图瓦与蒙古人民共和国、K11b 1918 年各国、K15 克里米亚州界只能靠 OHM。

### 1.4 Natural Earth 5.1.x（公有领域）

- 许可原文（2026-12-11 读 naturalearthdata.com/about/terms-of-use）："All versions of Natural Earth raster + vector map data found on this website are in the public domain." **核实：是**。
- 仓库副本的争议区（`ne_10m_admin_0_disputed_areas`）本区要素：见 §0 第 1 条。属性原文：Crimea "Admin. by Russia; Claimed by Ukraine"（NOTE_ADM0 "Annexed by Rus."）；Kuril Is. "Admin. by Russia; Claimed by Japan"；Abkhazia / South Ossetia "Self admin.; Claimed by Georgia"（TYPE Breakaway）；Transnistria "Self admin.; Claimed by Moldova"；Donetsk / Luhansk People's Republic "Self admin.; Claimed by Ukraine"；另有 Baykonur（"Leased to Russia by Kazakhstan"，归 docs/88）。国家层点测：辛菲罗波尔、塞瓦斯托波尔 → Russia；国后、择捉、色丹 → Russia；齿舞（小岛）无要素；顿涅茨克、卢甘斯克、梅利托波尔 → Ukraine。
- **用法**：K17–K21 的分离地区与克里米亚、千岛的 `claim-southern-kurils-rna` 斜线面、2015 年顿巴斯（K19）、`ukraine-border-rna` 线；今天各国边界的细节核对。
- 注意：NE 的 DPR / LPR 是 2015 年控制线，**不能**拿来画 2022 年以后。

### 1.5 乌克兰 2022–2025：官方社区清单 × OCHA COD-AB（新来源）

- **清单**：内阁 2022-12-06 第 1364 号决议规定清单由（当时的）重新融合部批准，"territories for which the date of the end of hostilities or temporary occupation is not determined" 视为仍在战事或被占领（据 kmu.gov.ua 决议页搜索摘要，乌克兰语原文）。清单以部令发布：第 309 号（2022-12-22），后由第 376 号（2025-02-28）替换，2026-05-26 第 987 号（2026-06-05 生效）再替换（dn.gov.ua 2026 年新闻）。分"可能的战事区 / 进行中的战事区 / 临时被占领"三类，按社区（КАТОТТГ 代码）列出，**被占领一类有"临时占领开始日期""临时占领结束日期"两栏**（据 dls.gov.ua 上一份部令附件 PDF 的搜索摘要：如"Зеленодольська міська територіальна громада 24.02.2022"）；更新"at least twice a month, or whenever necessary"（decentralization.gov.ua）。**核实：部分**（清单正文、栏目名只读到摘要；zakon.rada.gov.ua 直连被拒）。
- **社区边界**：OCHA / HDX "Ukraine - Subnational Administrative Boundaries"（COD-AB，0–4 级，社区 = 3 级，1,769 个社区，来源 State Scientific Production Enterprise "Kartographia"），HDX 标的许可 "Creative Commons Attribution for Intergovernmental Organisations"（CC BY-IGO）（据 geo.btaa.org 目录与 data.amerigeoss.org 镜像；HDX 页直连 403）。**核实：部分**。
- **配方**（§7.1 详写）：某日 D 的被占领区 = 清单里"占领开始 ≤ D 且（无结束日期或结束 > D）"的全部社区，并上克里米亚（NE）与 2014 年起的顿巴斯社区；对历史日期要用**当时有效的那一版清单**或从现行版的开始 / 结束日期回推（现行版保留已结束占领社区的结束日期）。
- **许可**：乌克兰《版权和相关权利法》（2022 年新法）规定官方文件不是版权客体（**条款号需核实**）；COD-AB 为 CC BY-IGO（署名即可，与 NC-SA 族可合并）。

### 1.6 其他数据集（结论：不用或只核对）

| 数据集 | 许可（原文） | 结论 |
|---|---|---|
| DeepStateMap.live（及 GitHub 上的派生每日 GeoJSON） | 许可协议：可用于商业与非商业目的，条件是带 "a text reference, the DeepStateMap.live logo, or a direct link"；"The creation of identical objects that completely match the Objects is prohibited"；API 不得转发 | **只作并排核对**（K19b–K21），不描进几何：不是开放许可，派生 GeoJSON 的许可未查到 |
| ISW / CTP 乌克兰控制图 | 版权所有（未读到开放许可） | 只核对 |
| Wikipedia "Russo-Ukrainian War" 控制图模块 | CC BY-SA | 只核对 |
| historical-basemaps | GPL-3.0 | 不用（docs/85 已排除） |
| Euratlas、GeaCron | 商业 | 不用 |

---

## 2. 公有领域地图集（P 系列，配准核对 / 日期核对）

| P | 图 | 来源 | 尺寸 | 许可（页面） | 核实 | 用于 |
|---|---|---|---|---|---|---|
| P1 | Shepherd 1911 "The Growth of Russia in Europe, 1300–1796"（1:15,000,000，p.138–139） | Commons `Shepherd-c-138-139.jpg`（PCL 扫描） | 1542×1919 | Public domain | 是 | K3–K9 西半部 |
| P2 | Shepherd 1923 同图 | Commons `Russian growth 1300 1796.jpg`（PCL） | 1864×2300 | Public domain | 是 | 同上，分辨率更高 |
| P3 | Shepherd 1923 "The Mongol Dominions 1300–1405" | Commons `Mongol dominions.jpg` | 1683×1129 | Public domain | 许可是 | K3 |
| P4 | Shepherd 1923 "Growth of European and Japanese Dominions in Asia since 1801" | Commons `Japan euro growth 1800.jpg`（PCL） | 1622×1312 | Public domain | 是 | K10–K11 亚洲部分（黑龙江、库页岛、千岛、旅顺的年份标注） |
| P5 | 《Atlas of Asiatic Russia》（俄国移民管理局 1914，WDL 514） | Commons `Atlas of Asiatic Russia WDL514.pdf` | 2875×3750（页） | Public domain | 许可是 | K11；西伯利亚民族分布作细看补充（决策 8） |
| P6 | CIA "Kurile Islands"（1944-03-25 / 04-25 / 08-01，DPLA） | Commons `Kurile Islands - DPLA - …jpg` | 18080×12663 | Public domain | 许可是 | K14 千岛岛名与日本 1945 年前的行政 |
| P7 | CIA World Factbook 政区图（2021） | Commons `CIA World Map Political 2021.pdf` | 6300×3600 | Public domain | 许可是 | K21 核对 |
| P8 | Shepherd 1923 "C. 1796 Eastern Europe" | Commons `C. 1796 Eastern Europe.jpg` | 1406×1384 | Public domain | 许可是 | K9 |

PCL（maps.lib.utexas.edu）的 Shepherd 索引页本次被反爬挡住（Anubis），没有逐页清点 1923 版里俄国与西伯利亚相关的全部图；施工时从 Commons 的 PCL 镜像补。

## 3. 排除的来源与 C 系列（Commons CC 地图，只作核对）

### 3.1 排除
- 有版权的地图集：Martin Gilbert《Routledge Atlas of Russian History》、Magocsi《Historical Atlas of Central Europe》《Ukraine: A Historical Atlas》、Chew《An Atlas of Russian History》（1967，版权仍在）——只读不描。
- DeepStateMap、ISW（§1.6）。

### 3.2 C 系列（只作并排核对，**不进几何**）
- `Expansion of Russia.png`（Commons，7545×8561，**CC BY 4.0**，用户 BobHopeXIVRedux 2021，据 Shepherd "and numerous others" 重绘）：许可本身与 NC-SA 族兼容，但来源混杂、年份着色由作者判断，**只作核对**，不描。
- Commons 上各种 CC BY-SA 的金帐汗国、基辅罗斯、俄国扩张、苏联加盟共和国、俄乌战争控制图：只核对。

---

## 4. 关键帧建议（21 份几何 + 1 保持帧，5 个可选）

日期 = 这张图准确成立的日期；章节对齐见 spec §2。"示意" = `certainty: approximate`。

| K | t | 主源 · 核对 | 精度 | 风险 / 说明 |
|---|---|---|---|---|
| K0 | 0800 | Cliopatria（哈扎尔 778–813、伏尔加保加尔 682–1071、回鹘 793–839、东罗马 788–813）· P1 无此时段，只与 europe-states K2（814）互核 | 示意 | 东斯拉夫与西伯利亚空白（说明） |
| K1 | 1000 | Cliopatria（基辅罗斯 990–1017）· europe-states K3（1000）同源 | 示意 | 与 europe-states 同一几何，复用 |
| K2 | 1200 | Cliopatria（1188–1201 段，罗斯约 12 块 → 合并 ≤6） | 示意 | 预算紧时第一个删 |
| K3 | 1300 | Cliopatria（金帐 1294–1304）+ OHM（莫斯科 1263–1389、诺夫哥罗德、特维尔）· P1、P3 | 示意 | 金帐北界（森林带）示意 |
| K4 | 1480 | Cliopatria（1475–1481 段）+ OHM（Grand Principality 1478–1485、Qazan、Great Horde、Nogai）· P1 | 示意 | 西伯利亚汗国 4,410k 把整个西西伯利亚森林带都算进去；不裁：照数据画、示意、正文说明汗国实际控制的是额尔齐斯—托博尔河一带 |
| K5 | 1560 | Cliopatria（1556–1563）+ OHM（Tsardom 1556–1595）· P1 | 示意 | |
| K6 | 1640 | Cliopatria（沙皇国 9,527k）+ OHM（Tsardom 1617–1640 / 1640–1667）| 示意 | 俄国东界 = 要塞与河道，示意；雅库茨克 1650 年在 Cliopatria 外（偏保守，照数据） |
| K7 | 1690 | OHM（Tsardom 1689-08-27–1699、Qing 1689–1691）+ Cliopatria（扎波罗热、斯洛博达、喀尔喀）· P1 | 示意 | 盖特曼国没有数据：左岸乌克兰按 OHM / Cliopatria 画进俄国，label 注"盖特曼国（俄国宗主）"；**不另描** |
| K8 | 1725 | OHM（Russian Empire 1724–1741、Qing 1720–1755、Dzungar 1720–1755）+ Cliopatria | 示意 | 预算紧时第二个删 |
| K9 | 1796 | OHM（Russian Empire 1795-10-24–1801）+ Cliopatria（俄属美洲沿海 1788–1802 段）· P1、P2、P8 | 示意（亚洲、美洲） | 俄属美洲取 Cliopatria 沿海版（决策 9） |
| K10 | 1860 | OHM（Russian Empire 1860-11-14–1864、Qing 1860-11-14–1871、Circassia、Japan）+ Cliopatria（俄属美洲：**取 1840–1845 段的沿海范围**，日期差写进 label 与 SOURCES-GEO）· P4 | 示意（高加索山地、美洲） | 阿拉斯加用 1840 年代范围代 1860（宣称已扩大但控制没有） |
| K10b（建议做） | 1868 | OHM（Russian Empire 1867-10-18–1868、United States 1867-08-28–1889） | 示意 | 阿拉斯加交接；库页岛 1855–1875 共管，label 写明 |
| K11 | 1914-06-28 | CShapes（Russia 1914-04-16 段、Alaska、Southern Sakhalin、China、Japan）+ OHM（Outer Mongolia 1911–1924）+ NE 补千岛（日本）· P4、P5 | 确定 | 占守岛 CShapes 画给俄国，用 NE 小岛与 OHM 日本关系改正；图瓦 label "俄国保护地" |
| K11b（可选） | 1918-06-01 | OHM（Ukraine 1918-02-09–1919-01-22、BPR、Georgia、Azerbaijan、Armenia、RSFSR 1918-04-22–08-31、Finland）+ CShapes 1918-03-10 段 | 示意 | 德奥占领区界线粗；不做则 07 章靠事件点 |
| K12 | 1924-12-01 | CShapes（Russia 1921-03-17 段、Mongolia、Poland、Romania、Baltic、Finland）+ OHM（Soviet Union 1922–1925、Ukrainian SSR 前身、Tuvan PR、MPR、Japan 1920–1925 北库页岛） | 确定 | 加盟共和国界：1924 年时乌克兰、白俄罗斯 SSR 界与今天不同（白俄罗斯 1924、1926 两次扩大）——**OHM 没有 1922–1939 年的 SSR 关系**，只能画 RSFSR / 乌克兰 / 白俄罗斯 / 外高加索按 1939 年前**今天国界的近似**，label 注"加盟共和国界为近似"，或该帧只画苏联一整块（推荐后者，见 §7.4） |
| K13 | 1940-08-06 | OHM（Soviet Union 1940-08-06–1941-07-17、Manchukuo、Tuvan PR）+ CShapes 1940-06-27 段 | 确定 | 同上：SSR 界 1940 年 = 今天国界（乌克兰含加利西亚与北布科维纳、白俄罗斯含西白俄罗斯、摩尔达维亚新建、卡累利阿—芬兰新建），可用 CShapes 1991 后单位回推 + OHM 苏芬界 |
| K13b（可选） | 1942-11-08 | 复用 ww2 K7（1942-11-08），许可已清（ww2 SOURCES-GEO 2026-11-09） | 同 ww2 | 只复用欧亚部分 |
| K14 | 1945-09-02 | OHM（Soviet Union 1945-09-02–1946-01-30、Japan 1945-09-02–10-25）+ CShapes 1945-08-14 段 + NE 千岛 · P6 | 确定 | 色丹、齿舞 1945-09-01 至 05 才被占领，帧日期取 9 月 2 日差几天，label 注明；或帧挪到 1945-09-05 |
| K15 | 1955-01-01 | CShapes 1991-12 后各国单位回推为 SSR 界 + OHM Crimean Oblast 1955–1991 + OHM 苏芬界（1947–1956）· CIA 苏联政区图核对 | 确定 | SSR 界 1945–1991 小改动（1954 克里米亚、1956 卡累利阿降级）只做 1954 这一处 |
| K16 | 1988-12-31 | = K15 几何（保持帧） | 确定 | 不增加数据 |
| K17 | 1991-12-26 | CShapes（1991-12-20 起各单位）+ NE | 确定 | 分离地区从 1992 起，K17 本身不画（§7.3） |
| K17b（可选） | 1997-01-01 | Cliopatria "Chechen Republic"（1992–2005，18k km²）+ NE 争议区 | 示意 | 车臣边界来自 Cliopatria，与 OHM "Chechen Republic"（admin 4，1993 起）互核 |
| K18 | 2008-08-26 | CShapes（2008 段）+ NE 争议区（Abkhazia、South Ossetia、Transnistria）+ 中俄 2004 划界（NE 国界已含） | 确定（分离地区示意） | NE 的阿布哈兹 / 南奥塞梯范围是 2008 年战后的；1992–2008 年间（科多里峡谷上段、阿哈尔戈里）略有不同，只在正文说明 |
| K19 | 2015-02-18 | NE 争议区（Crimea、DPR、LPR）+ K18 · 官方清单 2014 年开始日期的社区核对 | 示意（顿巴斯） | NE 线与 2015-02 明斯克二号分界线的一致度要并排核对 |
| K19b（建议做） | 2022-03-25 | 官方清单 × COD-AB（§7.1）· DeepState / ISW 并排核对 | 示意 | 2022 年 3 月的数据在清单里是"已结束占领"的社区，开始 / 结束日期完整度要核 |
| K20 | 2022-11-12 | 同上 | 示意 | |
| K21 | 2025-12-31 | 同上（2025-12-31 有效版本）+ NE 其余 · P7 | 示意（乌克兰） | 截止版本：第 376 号令在 2025 年 12 月的最后一次修订 |

**预算**：世界底图 + 21 份几何。europe-states（世界底图、19 帧）是 2.9 MB，本主题俄罗斯北冰洋海岸线极长，预计超 2.5 MB：焦点框只放 spec §4.0 列的六处；框外 `coarseKm` 50、`islandsKm2.coarse` 1000（北冰洋诸岛只留大岛）；K1、K3 等与 europe-states 同源的帧共用拓扑；超 3.0 MB 先删 K2、K8，再删可选帧。

---

## 5. 许可策略（`control.json` 只属于一族）

- **方案（同 docs/85 方案 A）**：`control.json` 是 CShapes 2.0 的衍生数据，整体按 **CC BY-NC-SA 4.0** 提供（非商业、署名、同许可）。并入的其他来源都允许这样做：Cliopatria **CC BY 4.0**（署名 Seshat / Cliopatria，注明修改）、OHM **CC0**、Natural Earth **公有领域**、OCHA COD-AB **CC BY-IGO**（署名 OCHA / Kartographia）、乌克兰官方清单（官方文件，非版权客体；照样署名出处）。
- **不进几何**：Commons CC BY-SA 地图（同许可条款与 NC-SA 冲突）、DeepStateMap（自有协议禁止"完全相同的对象"）、ISW（版权）。只作并排核对图，核对图放 `scripts/geo/russia-north-asia-states/refs/`（不进 git）。
- 页面来源列表（`data/SOURCES.md` 的 `[G#]`）逐条写许可原文；`SOURCES-GEO.md` 写每帧的来源与方法。

## 6. 底图：世界还是区域

| | 世界底图（建议） | 区域图版 |
|---|---|---|
| 反经线 | 世界底图已处理（compose 在 ±180 切环、行军 `unwrapPathCentred`、ww2 太平洋先例） | `bounds` 被夹在 ±180（`regionMaxBounds`、`aspectBounds`、`region-land.ts` 的 `Math.min(180, …)`），楚科奇东半、阿拉斯加、白令海峡切掉 |
| 俄属美洲、阿拉斯加出售 | 看得见 | 看不见 |
| 数据量 | 世界海岸固定约 600 KB；预算见 §4 | 小 |
| 画面 | 图边有西欧、中国、日本、北美（照实画、不讲） | 干净 |

**结论：世界底图**，`basemap: { maxZoom: 8 }`；默认镜头 `[110, 60]` zoom 约 1.9（加里宁格勒 20°E 到阿拉斯加东南 130°W 共约 210° 经度，在 1920 px 舞台、zoom 1.9 时约 1,040 px）。镜头中心经度取 105–125，保证白令海峡在画面中部偏右而不是被切在两边。

## 7. 争议区与立场的处理

### 7.1 乌克兰被占领区（2014–2025）

- **数据**：K19 用 NE（Crimea + DPR + LPR，2015 控制线）；K19b、K20、K21 用官方清单 × COD-AB 社区：选清单"临时被占领"一类、按日期 D 过滤（开始 ≤ D，且无结束日期或结束 > D），按 КАТОТТГ 代码连接 COD-AB 3 级要素（字段名施工时查，通常 `ADM3_PCODE` 与清单代码有对照表），并上克里米亚（NE），union 后作为 `russia-occupied-ukraine` 一个 holder；与 `ukraine` 的分界就是社区边界，与 `russia` 的分界是 NE 国界（`ukraine-border-rna` 线在 12 章打开）。
- **精度与偏差**：社区面积从几十到上千 km²；**前线穿过的社区在清单里多列为"进行中的战事区"而非"被占领"**，所以画出的被占领区系统性偏小（最大偏差约一个社区宽度，10–40 km）；`SOURCES-GEO.md` 写明，K21 与 DeepState / ISW 的同日图并排核对，偏差写进 label 的"approximate"说明和 12 章细看①。
- **清单版本**：历史日期用现行版本保留的开始 / 结束日期回推；若某社区在 2022 年被占、后收复但现行版没有结束日期（数据缺口），以当时有效版本（第 309 号令的历次修订）为准。**这一步没有在本次实查里做**（清单全文没读到，§8）。
- **标注**（spec 决策 5）："Ukrainian territory occupied by Russia (annexation claimed in 2022 not recognised by most states, UN General Assembly resolution ES-11/4)"；ES-11/4 于 2022-10-12 以 143 票赞成、5 票反对、35 票弃权通过（UN Digital Library 记录 3990673、UN 新闻稿 GA/12458，据搜索摘要；europe-states 已引 68/262 与 ES-11/1 的原文）。

### 7.2 千岛群岛南部

- 1875–1945：日本（OHM Japan 关系；CShapes 缺南千岛、北千岛画错，§1.2）。1945-09 起：苏联 / 俄罗斯（NE 国家层）+ `datedLayers` `claim-southern-kurils-rna` 斜线面 = NE 争议区 "Kuril Is."（7 块，4,959 km²，属性 "Admin. by Russia; Claimed by Japan"）。齿舞群岛的小岛在 NE 10m 里可能不全（点测落空），label 照写"四岛"。
- 核对：P6 CIA 1944 千岛图（日本时期岛名与行政）。

### 7.3 阿布哈兹、南奥塞梯、德涅斯特河沿岸、车臣

- 几何：NE 争议区（2008 年后的范围）。时段：德涅斯特河沿岸 1992 起（K18 起出现；K17 是 1991-12-26，不画）；阿布哈兹 1993-09 起事实上控制（K18 起）、南奥塞梯 1992 起（K18 起）。1992–2008 年间的不同范围不画，正文说明。
- 承认状况（截至 2025-12-31）：俄罗斯 2008-08-26 承认阿布哈兹、南奥塞梯；其余承认的联合国成员国据搜索到的新闻（Meduza 2026-07-30 报道瑙鲁撤回承认后剩"俄罗斯、尼加拉瓜、委内瑞拉、叙利亚"四国；Jamestown 2025-06 写叙利亚新政府未撤回）→ 截至 2025 年底应为俄罗斯、尼加拉瓜、委内瑞拉、瑙鲁、叙利亚五国，**需核实**。德涅斯特河沿岸无联合国成员国承认。
- 车臣伊奇克里亚：只在可选帧 K17b；Cliopatria "Chechen Republic"（1992–2005）几何，OHM "Chechen Republic"（admin 4，1993 起）核对。

### 7.4 苏联加盟共和国、图瓦、蒙古

- SSR 界：1940 年以后 ≈ 今天各国国界（CShapes 1991-12 后单位回推）；1954 年克里米亚移交用 OHM Crimean Oblast 两段；1940–1956 卡累利阿—芬兰共和国**没有数据集**（OHM 未见），K15 画成 RSFSR 的一部分并在 label 注明，或不画内部界——建议 K15 照 1956 年后的界（K15 日期 1955 年差一年，写明）。**1922–1939 年的 SSR 界没有可用数据**（OHM 只有 Ukrainian SSR 1919–1922、TSFSR 1922），K12 建议苏联画成一整块，label 列加盟共和国名；spec 决策 10 的"分 SSR"从 K13（1940）起生效。
- 图瓦：OHM Tuvan People's Republic 1921-08-14–1944-10-11（K12、K13 单独 holder）；CShapes、Cliopatria 都没有。
- 蒙古：OHM Outer Mongolia 1911–1924（K11，博格达汗国）、MPR 1924–1992、Mongolia 1992 起；CShapes Mongolia 1921-03-12 起作核对。

### 7.5 俄属美洲

- Cliopatria：1788–1845 年各段只画阿留申、科迪亚克、库克湾、锡特卡沿海；1846 年前后起画整个阿拉斯加。OHM Russian America（1799–1867）画的是 1825 年条约的整个阿拉斯加。
- 建议（spec 决策 9）：K9 用 Cliopatria 1788–1802 段，K10 用 1840–1845 段的沿海范围（代 1860），label 写"沿海据点与岛屿；内陆不在俄国控制下"；OHM 与 1846 年后的 Cliopatria 只作"宣称范围"的说明，不画。罗斯堡（加利福尼亚，1812–1841）只作 `site-`。

## 8. 没能核实的（施工前必须补）

1. 乌克兰官方清单的**全文与栏目**（只读到搜索摘要：部令号、栏目"临时占领开始 / 结束日期"、社区级、更新频率）；2025-12-31 有效的版本号与修订日期；历次修订是否保留已结束占领的社区。zakon.rada.gov.ua 直连返回 405。
2. OCHA COD-AB 乌克兰的许可原文与版本（HDX 页 403；许可 CC BY-IGO 来自镜像目录与搜索摘要），社区代码与清单代码的对照。
3. 乌克兰版权法中"官方文件不是版权客体"的条款号（2022 年新法）。
4. 阿布哈兹、南奥塞梯截至 2025-12-31 的承认国名单（§7.3）。
5. Commons 上 P3、P5–P8 的作者、来源页细节（两次被 429 限流，只读到许可与尺寸）；PCL 的 Shepherd 1923 全目录（反爬）。
6. NE DPR / LPR 线与 2015-02 明斯克二号分界线的一致度（需与公开的 OSCE 地图并排看）。
7. OHM 各关系的几何质量（本次只读标签，未导出几何）；Japan 1920–1925 关系是否含北库页岛。
8. 1922–1939 年加盟共和国界的可再发布来源（没找到；暂按 §7.4 不分 SSR）。

## 9. 本次读过的页面与数据（2026-12-11）

- 本地数据：`scripts/geo/europe-states/raw/cliopatria/cliopatria.geojson`；`cshapes-2.0.geojson`；`ne_10m_admin_0_countries.geojson`；`ne_10m_admin_0_disputed_areas.geojson`。
- Overpass OHM：`overpass-api.openhistoricalmap.org/api/interpreter`（两次查询，877 + 105 条关系标签）。
- 许可页：github.com/Seshat-Global-History-Databank/cliopatria（LICENSE.md）；icr.ethz.ch/data/cshapes/；openhistoricalmap.org/copyright；naturalearthdata.com/about/terms-of-use/；deepstatemap.live/license-en.html。
- 乌克兰清单与边界：decentralization.gov.ua/en/news/19902；dn.gov.ua（2026 新清单新闻，搜索摘要）；kmu.gov.ua 第 1364 号决议页（搜索摘要）；dls.gov.ua 部令附件 PDF（搜索摘要）；oporaua.org（第 376 号令，搜索摘要）；geo.btaa.org 目录 d23f529f-31e4-4021-a65b-13987e5cfb42（COD-AB）；data.humdata.org（403）；zakon.rada.gov.ua（405）。
- 联合国：digitallibrary.un.org/record/3990673（ES-11/4，搜索摘要）；press.un.org GA/12458（搜索摘要）。
- 承认状况：meduza.io（2026-07-30）、jamestown.org（2025）搜索摘要。
- Commons API：Shepherd-c-138-139.jpg、Russian growth 1300 1796.jpg、Japan euro growth 1800.jpg、Expansion of Russia.png（元数据实读）；Mongol dominions.jpg、Atlas of Asiatic Russia WDL514.pdf、C. 1796 Eastern Europe.jpg、Kurile Islands - DPLA、CIA World Map Political 2021.pdf（搜索列表的许可与尺寸）。
- maps.lib.utexas.edu Shepherd 索引（Anubis 拦截，未读到）。
