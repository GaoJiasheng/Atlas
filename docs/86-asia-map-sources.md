# 86 附 · 亚洲三区（东南亚 / 南亚 / 中亚）版图地图来源实查

2026-12-07 实查。供三个历史主题写 spec 和施工用：东南亚（docs/86-southeast-asia-content-spec.md，约 100–2025）、南亚（docs/87-south-asia-content-spec.md，约前 500–2025；它在本次调研后半段才出现，§4.2 已按它的 K0–K21 对齐）、中亚（docs/88-central-asia-content-spec.md，约前 500–2025）。体例照 docs/85 附（欧洲）和 docs/84 附（中国）。

**查法**：
- **Cliopatria v0.2.2**：直接读仓库里 europe-states 已下载的全量文件 `scripts/geo/europe-states/raw/cliopatria/cliopatria.geojson`（177 MB，13,246 条记录；zip 47,151,553 字节，与 docs/85 记的 v0.2.2 发布包同大小）。在 scratchpad 里建了索引：每条记录落在三个区域框内的顶点比例、面积、起止年；再对约 80 个"城市 × 年份"做点落多边形测试（下文简称"点测"）。区域框：东南亚 [92°E, 11°S, 141°E, 28.5°N]；南亚 [60°E, 5°N, 98°E, 37.5°N]；中亚 [46°E, 34°N, 92°E, 56°N]。
- **CShapes 2.0**：读仓库里 `scripts/geo/ww2/raw/cshapes-2.0.geojson`，列出三个区域框内全部单位，并做点测（9 个日期 × 22 个地点）。
- **OpenHistoricalMap**：Overpass（`overpass-api.openhistoricalmap.org`）取三个区域框内全部 `boundary=administrative` 关系，只取标签：admin_level 1–2 共 1197（东南亚）/ 942（南亚）/ 480（中亚）条；另取南亚、中亚的 admin_level 3–4（266 / 310 条），查土邦和苏联加盟共和国。再按样本年份过滤"当天有效"的关系。
- **Natural Earth**：读仓库里 europe-states 已下载的 `ne_10m_admin_0_countries.geojson`、`ne_10m_admin_0_disputed_areas.geojson` 做点测；边界线层 `ne_10m_admin_0_boundary_lines_land` 从 NE 官方 GitHub 流式读取（只取属性和端点，没有存盘）；POV 视角版用 HEAD 取大小。
- 许可一律读页面原文（引号里是原文）。Commons 用 API 读 `LicenseShortName`、作者、尺寸；Internet Archive 用 `advancedsearch`、`metadata` 和 OCR 全文。

**没有下载新的大数据集或扫描图**。临时文件只放在会话 scratchpad，仓库里只写了本文件。

"核实"一栏：**是** = 读到许可原文，并实际看过数据或图面；**许可是** = 读到许可，但数据或图没细看；**部分** = 只来自搜索摘要，或者站点打不开；**否** = 没查到。

---

## 0. 结论先说

1. **主干还是 Cliopatria + CShapes + OHM + Natural Earth 四件套**，和欧洲主题同一族（CC BY-NC-SA 4.0），三个区域都够用，但各有一段明显的洞：
   - **东南亚**：Cliopatria 从 1 世纪起有记录（扶南 51 年起、骠国 84 年起），大陆部分逐世纪都有；海岛部分 7 世纪以前几乎全空，菲律宾 1500 年以前只有零星港口。1886 年以后 CShapes 很好（海峡殖民地、马来联邦 / 属邦、砂拉越、北婆罗洲、文莱、葡属帝汶都单列），但**北婆罗洲三块 1888 年才出现**。
   - **南亚**：Cliopatria 从孔雀王朝（前 318 年起）到莫卧儿、马拉塔都齐，而且逐年分段很密。**但 1859–1946 年英属印度是一整块**：土邦不单列（海德拉巴、克什米尔只在 1947 年那一段出现），CShapes 也一样，连缅甸都算在"India"里到 1937 年。土邦要另描（§2 的 1909 年《印度帝国地名辞典》政区图）。
   - **中亚**：草原帝国（突厥、回鹘、喀喇汗、察合台、准噶尔、哈萨克）都有；**洞在三处**：阿古柏政权（Yettishar）完全没有；1868–1917 年布哈拉、希瓦被 Cliopatria 并进俄罗斯帝国；苏联时期 Cliopatria 和 CShapes 都只有"苏联"一块，加盟共和国要靠 OHM（1936-12-05 以后五国齐全，1924–1936 只有一半）。
2. **公有领域地图集比欧洲少，但南亚有两套很好的**：
   - **Joppen《Historical Atlas of India》（Longmans 1907，Justus Perthes 印）**：Commons 上有 250 BCE、2 世纪、350 CE、1022、1398、1525、1605、1700、1751、1795、1848 各年份的图，2000–3800 px，全部 "Public domain"。正好对上南亚几乎每一帧。
   - **《印度帝国地名辞典》第 26 卷地图集（Imperial Gazetteer of India, Atlas, 1909）**：Commons 上有 1765 / 1805、1837 / 1857 两张历史政区图（约 5100 px）和 1909 年政区图（4918 px），PD。
   - 东南亚、中亚只能靠 **Shepherd 1911 / 1926** 的几张亚洲图（"Portuguese Colonial Dominions in India and the Malay Archipelago 1498–1580"、"The Mongol Dominions 1300–1405"、"India 1700–1792"、"The Growth of European and Japanese Dominions in Asia since 1801" 等）和 20 世纪美国政府地图（CIA / 国务院，DPLA 扫描，3000–12000 px）。
3. **排除**：Schwartzberg《A Historical Atlas of South Asia》（DSAL 在线版明写"不得以任何形式复制"）、Bregel《An Historical Atlas of Central Asia》（Brill 2003，付费受限）、Cribb《Historical Atlas of Indonesia》（著作权归作者，配套网站今天 522 打不开）、以及 docs/85 已排除的 Euratlas、GeaCron、historical-basemaps（GPL）等。
4. **许可策略照欧洲方案 A**：`control.json` 归 **CC BY-NC-SA 4.0 一族**。Commons 上的 CC BY-SA 地图（各种孔雀、笈多、满者伯夷、帖木儿、准噶尔、突厥地图）一律只作并排核对。**ww2 的亚洲帧已经可以复用**：ww2 账本（`scripts/geo/ww2/SOURCES-GEO.md`，2026-11-09）写明 "Every runtime control/route file now uses only compatible sources"，K 帧全部 NC-SA，docs/86 spec 担心的"ww2 卡在 BY-SA 混用"已经解决。
5. **底图：三个主题都建议用区域图版**（`basemap.region`），不用世界底图。理由和欧洲相反：这三个主题没有"跨洋航线到美洲"的章节，殖民宗主国只需要在 label 里出现名字。见 §6。
6. **帧数**：东南亚 18 帧（删 docs/86 的 K15 1946，再删 K1、K10，或保留为 20 帧）；南亚 19–21 帧（docs/87 的 K0–K21，K14 可选，建议删 K0、K12）；中亚 19 帧（删 docs/88 的 K6 1100、K20 2000，K1、K21 可选）。逐帧见 §4。
7. **最难的不在数据，在立场**：
   - **克什米尔**：Natural Earth 默认版按实际控制分（印控 / 巴控 / 中控 + 单列的"锡亚琴冰川"），另有 4 段 "Line of control (please verify)" 线和"Admin. by … ; Claimed by …"的争议区多边形，**足够画"实际控制 + 斜线 + 各方主张写在文字里"**。
   - **实控线（LAC）**：没有任何开放数据单独画 LAC。NE 里中印之间的分界就是按实际控制画的，属性标成 "Disputed (please verify)"，可以当 LAC 的近似线，但要在图注写明。
   - **CShapes 有几处立场 / 年代陷阱**：阿克赛钦从 1947 年起就画给中国、锡亚琴冰川画给巴基斯坦、达旺 1938 年起画给印度、果阿和本地治里从不单列，见 §7。
   - **南海**：NE 只有西沙、南沙、黄岩岛的小块陆地（争议区图层），没有任何海域面。建议照 docs/86 spec 决策：**不画面、不画线**，岛礁只作地名点。

---

## 1. 矢量数据集

### 1.1 Cliopatria v0.2.2（Seshat，CC BY 4.0）

- 许可原文（docs/85 当天读过）："This data is licensed under a Creative Commons Attribution 4.0 International License …"。**核实：是**（数据本地实读）。
- 版本：v0.2.2（2026-11-25）。silk-road 用的是 v0.2.1，ancient-civilisations 的室利佛逝 / 吴哥 / 满者伯夷也是按 v0.2.1 清点的。**v0.2.2 对这几条改了分段**：室利佛逝 1202–1284 与 1285–1293 合成一段 1202–1293；吴哥 1375–1474 拆成 "Khmer Empire" 1375–1439 + "Cambodia" 1440 起；满者伯夷 1402–1474 拆成 1402–1406 / 1407–1458 / 1459–1474。**复用 ancient-civilisations 的帧时要重新清点。**
- 记录按"帧年份"分段，但三区的分段远比欧洲密（很多政体是 2–10 年一段），所以帧日期基本可以自由选。

**东南亚**（按年份取质心落在区域框内的记录，括号里是面积 km²）：

| 年 | 记录数 | 主要政体（节选） | 观感 |
|---|---|---|---|
| 1 | 0 | — | 全空；汉朝交趾郡在 "Han Dynasty" 记录里（点测河内 150 年 → Han Dynasty） |
| 150 | 2 | 扶南（245k）、骠国（116k） | 海岛全空 |
| 550 | 6 | 扶南、骠国、占婆（72k）、前李朝（"Early Lý Dynasty"，点测河内）、多罗磨（17k）、南齐 | |
| 800 | 13 | 室利佛逝（537k）、水真腊、陆真腊、骠国、占婆、马打兰（59k）、南诏、诃梨朋阇耶、罗斛、巽他、加卢；"Khmer Empire" 首条只有 5k | 大陆和苏门答腊 / 爪哇齐 |
| 1000 | 14 | 室利佛逝、吴哥（397k）、大理、大越（"Đại Việt"，970 年起）、占婆、罗斛、骠国、蒲甘（44k）、马打兰、巴厘 | |
| 1200 | 13 | 吴哥（830k）、室利佛逝、蒲甘（439k）、大理、大越、占婆（123k）、谏义里、巽他、吉打、南宋 | 吴哥 830k 与占婆 123k 是否重叠，施工清点时查 |
| 1300 | 18 | 吴哥、满者伯夷（406k）、素可泰、掸邦、敏象、"Malaya"、大越、占婆、勃固、兰纳、须文达那—巴赛 | |
| 1400 | 21 | 满者伯夷（1000k）、澜沧、阿瑜陀耶、掸邦、吴哥（240k）、阿瓦、大越、占婆、文莱、新加坡拉（"Kingdom of Singapura"）、汤都 | |
| 1500 | 25 | 阿瑜陀耶、澜沧、柬埔寨、马六甲（267k）、后黎朝、阿瓦、满者伯夷余部（86k）、若开、勃固、巨港、文莱、宿务、汤都、苏禄、淡目 | |
| 1600 | 27 | 阿瑜陀耶、东吁、澜沧、柔佛、文莱、马京达瑙、郑主、阮主、万丹、亚齐、马打兰、望加锡（"Gowa"）、北大年；西班牙菲律宾在 "Spanish Empire" 里（点测马尼拉 1600 → Spanish Empire） | 好 |
| 1700–1850 | 30–38 | 荷兰东印度公司 / 荷属东印度、贡榜、曼谷王朝、西山 / 阮朝、万象 / 琅勃拉邦 / 占巴塞、柔佛—廖内、马来诸邦、砂拉越（1850 起） | 好；小苏丹国很多，要按 docs/86 决策 12 合并 |
| 1886–1945 | 4–19 | 荷属东印度、法属印度支那、暹罗；**英属缅甸算在 "British Raj" 里，海峡殖民地和马来诸邦算在 "British Colonial Empire" 里，美属菲律宾算在 "United States of America" 里**；1942–1945 年大部分归 "Empire of Japan"（1943 年 7.0M km²） | 殖民时期不如 CShapes |
| 1945 以后 | 7–13 | 各独立国家，但**年份粗**："Malaysia" 1963 起、"Republic of Singapore" 1967 起（实际 1965）、"East Timor" 2006 起（实际 2002）；点测帝力 2002 年 → 印尼 | 1886 年以后不用 Cliopatria |

- **样本政体（题目指定）**：室利佛逝 674–1293（7 段，最大 537k）；满者伯夷 1294–1518（9 段，1363–1401 最大 1,000k）；吴哥 "Khmer Empire" 800–1439（15 段，1206–1219 最大 953k）；蒲甘 850–1293（8 段）；大越 970 年起（点测河内：1410 年归 "Ming Dynasty"，即明朝占领期，正确）；阿瑜陀耶 1352–1768（24 段，1572–1587 缺段，对应 1569 年被东吁攻破后的附庸期）。
- **docs/86 spec K7 的担心不成立**：spec 说"古文明实查发现 Cliopatria 的马六甲苏丹国画在柔佛南部"。v0.2.2 里 1402–1458 那条（1,382 km²）质心 102.2°E、2.1°N，就在马六甲城；点测马六甲 1450、1500 年都落在 "Sultanate of Malacca" 里。1512–1528 年那条同名记录才在柔佛—廖内，那是 1511 年以后流亡的宫廷，名字沿用而已。
- **小问题**：点测巴达维亚 1650 年落在 "Sultanate of Banten"（荷兰据点太小，没画进去）；巴厘 1900 年还是 "Balinese Kingdom"（荷兰 1906–08 年才征服，正确）。

**南亚**：

| 年 | 主要政体（节选） | 观感 |
|---|---|---|
| −260 / −250 | 孔雀帝国（3,817k / 3,946k）、羯陵伽（−260 年还在）、阿努拉德普勒、早期潘地亚 / 朱罗 / 哲罗 | 好；孔雀的最大疆域在史学上有争议，见 §7 |
| 1 / 150 | 百乘、印度—斯基泰、印度—帕提亚、印度—希腊；150 年贵霜（2,267k）、西方总督（617k） | 好 |
| 400 | 笈多（1,990k）+ "笈多—伐迦陀迦同盟"关系记录、西方总督、寄多罗、伐迦陀迦、迦丹巴 | 好 |
| 640 | 戒日王（965k）、遮娄其、吐蕃（1,894k）、迦尔戈陀、跋罗婆 | 好 |
| 1000 / 1030 | 伽色尼（2,994k）、西遮娄其、朱罗（522k）、波罗、昌德拉、帕拉马拉、乔汉 | **点测德里 1000 年是空的**（托马拉王朝没有记录） |
| 1236 / 1335 | 德里苏丹国（"(Delhi Sultanate)" 总记录 + 各王朝分记录），1333–1343 最大 2,450k | 好；1352 年后缩到 436k |
| 1400 / 1500 | 维查耶纳伽尔、巴赫曼尼、孟加拉苏丹国、江布尔、克什米尔苏丹国、洛迪王朝、德干五苏丹 | 好 |
| 1550–1707 | 莫卧儿（1700 年 3,760k）、苏尔王朝、比贾布尔、戈尔康达、迈索尔、葡属据点 | 好 |
| 1750 / 1765 / 1800 | 马拉塔（1,171k）、莫卧儿残余、海德拉巴、阿瓦德、孟加拉纳瓦布、卡纳蒂克、迈索尔、杜兰尼、英国东印度公司（1765 年 393k → 1800 年 961k）、锡克 | 好，逐 1–3 年一段 |
| 1820–1857 | 东印度公司、锡克帝国、塔尔普尔、尼泊尔、不丹、"Kashmir and Jammu"（1846 起） | 好 |
| 1859–1946 | **"British Raj" 一整块**（含缅甸到 1937 年，1943–44 年缅甸归日本）、尼泊尔、不丹、阿富汗 | **土邦不单列**：海德拉巴 1799–1946 无记录，"Kashmir and Jammu" 1885–1946 无记录；点测本地治里 1900 年在 British Raj 里（法属据点没画） |
| 1947 | 印度、巴基斯坦、"British Raj" 残余（748k）、海德拉巴、克什米尔 | 好 |
| 1971 / 1972 | 巴基斯坦仍含东巴（"People's Republic of Bangladesh" 1973 年起） | 年份粗，1947 年以后用 CShapes |

- 样本政体：孔雀 −318 至 −171（6 段）；笈多 324–554（12 段）；朱罗 850–1259（27 段，1028–1033 最大 522k）；德里苏丹国 1210–1528；维查耶纳伽尔 1344–1571（13 段）；莫卧儿 1529–1858（51 段）；马拉塔 1677–1819（27 段，1772–1774 最大 1,278k）。

**中亚**：

| 年 | 主要政体（节选） | 观感 |
|---|---|---|
| −500 | 只有阿契美尼德（点测撒马尔罕 → Achaemenid）；萨卡各部没有记录（"Scythia" 只在黑海北岸，−650 至 −551） | 草原全空 |
| −200 | 希腊—巴克特里亚、帕提亚、匈奴（5,619k）、月氏（−404 至 29）；乌孙 −170 年才开始 | 没有康居 |
| 150 | 贵霜（点测撒马尔罕、喀什都在贵霜里）、帕提亚、乌孙（小）、鲜卑、东汉西域都护（117–601 一条） | |
| 600 | 西突厥（3,860k）、东突厥、萨珊、突厥沙希、吐谷浑 | 好 |
| 751 | 阿拔斯（点测撒马尔罕）、唐（点测喀什）、吐蕃、回鹘（750 起）；突骑施止于 749 年；**葛逻禄没有记录** | |
| 950 | 萨曼（3,060k）、喀喇汗、高昌回鹘、于阗（点测喀什）、乌古斯、基马克—钦察 | 好 |
| 1100 | 东喀喇汗、塞尔柱、伽色尼、高昌；**西喀喇汗只到 1084 年**，1085–1211 年河中是空的 | 不能做帧 |
| 1215 | 花剌子模（3,516k）、西辽（点测喀什）、古尔（止于 1209） | 好 |
| 1300 / 1405 | 察合台、金帐、伊儿、元；帖木儿 1402–1406 最大 5,139k；东察合台在 1462 年以前就叫 "Chagatai Khanate"，1463 年起叫 "Moghulistan" | 好 |
| 1600 | 布哈拉汗国（337k）、希瓦、哈萨克汗国（2,652k）、东 / 西蒙兀儿斯坦（即叶尔羌一带）、萨法维、莫卧儿、俄国、诺盖 | **点测撒马尔罕 1600 年落在哈萨克汗国里**（1598 年哈萨克短暂占领后，记录一直延到 1608 年），要核 |
| 1720 / 1760 | 准噶尔（1718–1720 最大 2,694k）、哈萨克、布哈拉、希瓦、浩罕（1709 起）、卡尔梅克；1760 年清朝（点测喀什、阿拉木图） | 好 |
| 1840 | 浩罕（484k）、希瓦（848k）、布哈拉、哈萨克汗国（止于 1847）、阿富汗、锡克 | **docs/88 说"1815 / 1871 帧之间无帧"不对**：这几条都是 1822–1847、1822–1855 这样的分段，1840 年可以直接取 |
| 1871 | 俄罗斯帝国（**点测塔什干、布哈拉都在俄国里**：布哈拉 1868–1917 被并进俄国，只有 1918–1919 年单列）、希瓦（1868–1872）、浩罕（到 1876）、伊犁归俄（1871 年俄占，正确）；**喀什 1871 年是空的：没有阿古柏政权** | 缺 |
| 1926 / 1945 | 苏联一整块；新疆在 "Kuomintang" / "Republic of China" 里；"East Turkestan Republic" 1945–1949（274k，点测伊宁） | 加盟共和国没有 |
| 1992 起 | 五国；阿富汗 2000–2005 年分 "Taliban"（560k）和 "Afghanistan"（83k，即联合阵线）两块 | 年份粗（"Taliban" 一直延到 2005） |

- 样本政体：贵霜 30–237（12 段）；突厥 555–586，东 / 西突厥 587–660；萨曼 886–999；喀喇汗 850–1138；花剌子模 1094–1235；帖木儿 1375–1528；布哈拉汗国 1516–1787、布哈拉埃米尔国 1788–1867 + 1918–1919；希瓦 1512–1872 + 1918–1919；浩罕 1709–1876；准噶尔 1609–1756（1619–1635 缺段）。
- **精度**：同欧洲，多边形由今天的行政区拼成，草原上一块就是一个州。**1800 年以前一律 `certainty: approximate`**。

### 1.2 CShapes 2.0（ETH ICR，CC BY-NC-SA 4.0）

- 许可原文（docs/85 当天读过）："CShapes by Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch is licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License."。**核实：是**（数据本地实读）。
- **三区的殖民单位**（题目逐个问的）：

| 单位 | CShapes 里有没有 | 起止（CShapes 日期） |
|---|---|---|
| 英属印度 | 有，"India"（750），**含缅甸**，**不含任何土邦的单列** | 1886-01-01 → 1893 → 1898 → 1914 → 1931 → 1937-04-01 → 1947-08-15（分段是边界调整） |
| 土邦 | **没有**（海德拉巴、迈索尔、克什米尔等都在 India 里）；只有 1947-08-15 至 1949-01-04 的 "Jammu and Kashmir"（7506）与 "Kashmir (North, Azad)"（7708）两块 | — |
| 缅甸 | 1937-04-01 起单列 | 1937 → 2019 |
| 锡兰、尼泊尔、不丹 | 有 | 1886 起 |
| 果阿、本地治里等葡 / 法据点 | **没有**（点测果阿、本地治里 1886–1950 都在 India 里） | — |
| 锡金 | **没有**（一直在 India 里） | — |
| 法属印度支那 | 拆成三块："Vietnam (Annam/Cochin China/Tonkin)"（815）、"Cambodia"（811）、"Laos"（812，1893-10-03 起） | 1886 起 |
| 荷属东印度 | "Indonesia"（850），1949-12-28 起另有 "West Irian"（851）到 1969-09-16 | 1886 起 |
| 海峡殖民地 | 有（827） | 1886-01-01 → 1946-03-31 |
| 马来诸邦 | 有：Perak、Selangore、Pahang（1886–1896）→ "Federated Malay States"（821，1896-07-01 起）；"Unfederated Malay States"（822，1886 起，1909 年加上暹罗割让的四邦） | → 1946 |
| 砂拉越、北婆罗洲、文莱 | 有，但**1888 年才开始**（北婆罗洲 1888-05-12、砂拉越 1888-06-14、文莱 1888-09-17）；点测古晋、斯里巴加湾 1886 年是空的 | |
| 菲律宾 | 有（840），1886 起（西属）→ 1898-12-11（美属）→ 1946-07-04（独立） | |
| 葡属帝汶 | 有，"East Timor"（860） | 1886 → 1976；2002-05-20 起再出现 |
| 俄属突厥斯坦 | **没有**，在 "Russia (Soviet Union)"（365）里 | — |
| 布哈拉、希瓦 | **有**："Bokhara"（7020）、"Khiva"（7030） | 1886-01-01 → 1920 |
| 阿富汗 | 有（700） | 1886 起，1888、1893（杜兰德线）、1919 各一段 |
| 新疆、西藏、外蒙古 | 新疆在 China 里；"Tibet"（711）1913–1950；外蒙古 1921 起 | |

- **对东南亚非常好用**：1886–2019 的每一次殖民调整（1893、1904、1907、1909 暹罗割地）和独立都有。
- **日期陷阱**（实读）：
  - 越南南北分开在 **1954-05-01**，不是日内瓦协定的 1954-07-21；老挝的新段也从 1954-05-01 起。
  - 马来亚在 1946-04-01 到 1957-08-31 就用 "Malaysia"（820）这个代码（马来亚联邦 / 联合邦时期），名字要在 label 里改。
  - 西伊里安 1963-05-01 起已由印尼管辖，CShapes 仍单列到 1969-09-16（"自由选择法"之后）。
  - 1942 年 CShapes 照旧是战前法理状态（日占不体现）。
- 立场陷阱见 §7。

### 1.3 OpenHistoricalMap（CC0）

- 版权页原文（docs/85 读过）："Except where otherwise noted, OpenHistoricalMap data is dedicated to the public domain under a Creative Commons CC0 dedication …"。
- 实查（2026-12-07）：三区 admin_level 1–2 共 2,619 条，`license=*` 只出现 `CC0-1.0`（8 条），**没有 BY-SA**。带 `source*` 标签的：东南亚 63 / 南亚 99 / 中亚 54 条。`source` 里出现最多的是 Shepherd 1923 "India, 1700–1792"（Commons 扫描，37 + 33 条）、Joppen 1907（13 + 13 条）、mapwarper 上配准的老地图、Wikipedia 插图（这类只算第二来源）。**核实：是。**
- 按日期过滤的结果（admin_level 1–2，节选）：

| 区域 | 年 | 关系数 | 内容 | 观感 |
|---|---|---|---|---|
| 东南亚 | 1000 / 1300 | 2 / 12 | 占婆、大瞿越；素可泰、兰纳、罗斛、新加坡拉、蒂多雷 | 1600 年以前很零散 |
| 东南亚 | 1600 / 1700 / 1800 | 25 / 28 / 30 | 西属菲律宾、葡属东印度、马京达瑙、苏禄、文莱、马辰、阮主、郑主 | 补小单位 |
| 东南亚 | 1900 / 1914 | 43 | 海峡殖民地、马来联邦、柔佛等各保护国、北婆罗洲、砂拉越、文莱、印度支那联邦、美属菲律宾、葡属帝汶 | 与 CShapes 对得上 |
| 东南亚 | 1942 / 1945 | 46 / 48 | **日占马来亚、日占缅甸、日占婆罗洲、日占安达曼—尼科巴、日占葡属帝汶**、菲律宾行政委员会；1945 年英国军政府、越南帝国、印尼 | **1942 帧的好来源**；但没有"日占荷属东印度"关系 |
| 南亚 | 1500 / 1600 | 21 | 德干诸苏丹国、维查耶纳伽尔、古吉拉特、马尔瓦、克什米尔 | 中等 |
| 南亚 | 1765 / 1800 | 28 / 31 | 马拉塔、莫卧儿、阿瓦德、卡纳蒂克、迈索尔、锡克、法属 / 葡属印度 | 多数 `source` = Shepherd 1923 |
| 南亚（3–4 级） | 1909 | 54 条有效，其中 22 个土邦 | 海德拉巴（1903–1947，有 source）、克什米尔（1846–1947）、巴罗达、瓜廖尔、特拉凡哥尔、拉杰普塔纳专区、各省 | **土邦只有一部分**（印度当时有 500 多个） |
| 南亚 | 1947 / 1950 | 37 / 27 | 印巴自治领、海德拉巴、克什米尔、罕萨、那加尔、卡拉特、法属 / 葡属印度 | 补 CShapes 缺的单位 |
| 中亚 | 1300 以前 | 1–4 | 阿拔斯、塞尔柱、花剌子模、蒙古 | 基本不能用 |
| 中亚 | 1600–1868 | 9–16 | 布哈拉、希瓦、浩罕、哈萨克、准噶尔、"Turkmen tribes" | 中等 |
| 中亚（3–4 级） | 1867–1991 | — | "Russian Turkestan" 5 段（1867–1917）、布哈拉埃米尔国（1873–1920）、希瓦汗国（1873–1920）、花剌子模 / 布哈拉人民苏维埃共和国（1920–1924）、突厥斯坦自治共和国（1920–1924）、哈萨克自治共和国（1925–1936）、土库曼 SSR（1924 起）、塔吉克 SSR（1929 起）、**乌兹别克 / 吉尔吉斯 / 哈萨克 / 塔吉克 / 土库曼五个 SSR 全部从 1936-12-05 起** | **1924–1936 年缺乌兹别克 SSR 和卡拉吉尔吉斯自治州**；**新疆、两个"东突厥斯坦"、阿古柏政权一条都没有** |

- 用途：补 CShapes 缺的小单位（葡属 / 法属印度、锡金待查、北婆罗洲 1886–1888、日占区、马来诸保护国、苏联加盟共和国、布哈拉 / 希瓦）。没有 `source` 的关系按 docs/27 规矩只作第二来源。

### 1.4 Natural Earth 5.1.x（公有领域）

- 条款原文（docs/85 读过）："All versions of Natural Earth raster + vector map data found on this website are in the public domain …"；Admin-0 页面原文："Natural Earth shows de facto boundaries by default according to who controls the territory, versus de jure."。**核实：是。**
- 边界线页面原文："Limited attributes in terms of type of boundary: disputed, treaty, and median lines."；`ne_10m_admin_0_boundary_lines_land.zip` 1011.91 KB，版本 5.1.0。GitHub 上 `VERSION` 写 "5.2.0-pre"。
- **视角版**（naciscdn HEAD，均 2022-05-13）：`_ind` 4,922,443 字节、`_pak` 4,909,706、`_chn` 4,904,124、`_vnm` 4,912,972、`_idn` 4,904,851、`_twn` 4,911,822、`_iso` 4,893,552、`_tlc` 5,008,524；`_bgd`、`_npl` 返回 403。
- **默认版点测**（本地 `ne_10m_admin_0_countries`）：斯利那加、列城 → India；吉尔吉特、穆扎法拉巴德 → Pakistan；阿克赛钦、沙克斯甘 → China；达旺 → India；锡亚琴 → 单列的 "Siachen Glacier"；卡拉帕尼 → India；永兴岛（西沙）→ China。
- **争议区图层**（`ne_10m_admin_0_disputed_areas`，99 个多边形，本区 32 个）：每块写明 "Admin. by India; Claimed by Pakistan"、"Admin. by China; Claimed by India"、"Admin. by China; Ceded to China by Pakistan; Claimed by India"（沙克斯甘）、"Admin. by India; Claimed by China"（阿鲁纳恰尔，分 4 块）、"Admin. by India; Claimed by Nepal"（卡拉帕尼）、"Admin. by Bhutan; Claimed by China"、"Siachen Glacier: Claimed by Pakistan and India"、"Paracel Is.: Admin. by China; Claimed by Vietnam and Taiwan"、"Spratly Is.: Claimed by China, Taiwan, Malaysia, the Philippines, and Brunei"、"Scarborough Reef"。每块另有 `FCLASS_IN / PK / CN / VN …` 各国视角下的类别。
- **边界线图层**（本区非普通国界的段，实读）：
  - "Line of control (please verify)"，NAME = "Line of control"，India / Pakistan，**4 段，共 212 个顶点**，从 74.3°E 32.8°N 到 77.05°E 35.11°N（NJ9842 一带）。
  - "Indeterminant frontier"：锡亚琴冰川与巴基斯坦、与印度之间各一段（3 个顶点，就是 NJ9842 以北的直线）。
  - "Disputed (please verify)"：China / India 5 段（阿克赛钦西缘到喜马偕尔、北阿坎德一线，以及东段阿鲁纳恰尔北缘 228 个顶点）；Bhutan / China 2 段。
  - "Indefinite (please verify)"：Pakistan / China（沙克斯甘一段）、锡亚琴 / China。
  - **没有一段叫 LAC**。NE 的中印分界是按实际控制画的，所以这几段 "Disputed" 线就是 LAC 的近似，精度为 1:10m 级（几公里）。
- `ne_10m_admin_0_boundary_lines_maritime_indicator_chn.zip`（13.25 KB）是中国视角的海上断续线，**不用**。

### 1.5 美国国务院 LSIB（Large Scale International Boundaries）

- data.gov 页面原文：许可链接 `https://creativecommons.org/publicdomain/zero/1.0/`；"They do not necessarily reflect de facto limits of control."；"The contents of this dataset reflect U.S. Government policy on international boundary alignment"；版本 11.4（2025-02-24）。文件 `LSIB.zip`、`LSIB.gpkg`。
- **核实：许可是 / 数据未看**（没下载，克什米尔、中印段怎么编码不知道）。
- 用途：今天帧的**第二来源**（美国政府的法理口径），和 NE 的实际控制口径对照；不进几何（它刻意不画实际控制）。

### 1.6 其他数据集（结论：不用或只核对）

沿用 docs/85 §1.6 的结论：historical-basemaps（GPL-3.0）、Euratlas、Centennia、GeaCron、Running Reality、Chronas 都不用，理由相同，不再重复。三区另外的：

| 来源 | 证据 | 结论 |
|---|---|---|
| singapore-1819-1965 主题已有的"出版地图重建"（`border-fms-1896`、`border-johor-1896`、`border-kedah-1896`、`border-siam-1896`、`border-sarawak-1896` 等，依据 G23 皇家亚洲学会海峡分会马来半岛图、G34 Stanford 1903 北婆罗洲图） | `scripts/geo/singapore-1819-1965/sources.json`，许可写 "Public domain historical map t…" | **可复用**：东南亚 K11、K12 的马来诸邦和砂拉越，补 CShapes 1886–1888 的洞 |
| ancient-civilisations 的室利佛逝 / 吴哥 / 满者伯夷"曼荼罗层" | `scripts/geo/ancient-civilisations/INVENTORY.md`：Cliopatria v0.2.1，"Drawn as dated layers, every record unchanged" | 写法可借（曼荼罗政体画势力范围、不画控制区），但要按 v0.2.2 重新清点（§1.1） |
| ww2 的亚洲帧（G8 缅甸 1942、G9 荷属东印度 1941–42、G21 缅甸 1944–45，USMA 公有领域） | ww2 账本：K 帧 "no BY-SA"，输出 CC BY-NC-SA 4.0 | **可复用**，同一族 |

---

## 2. 公有领域地图集（P 系列）

**版权口径**同 docs/85 §2：1930 年及以前在美国出版、作者去世超过 70 年的，美欧两边都过期；美国政府作品（CIA、国务院、USMA、AMS）是公有领域。**注意**：Internet Archive 上 `imperialgazettee26unse` 这一册虽然元数据写 1907，OCR 首页是 "NEW (REVISED) EDITION … 1931"。1931 年出版物在美国 2027-01-01 才进入公有领域，所以**取 1909 年版的扫描**（Commons 那几张），不要用 IA 这一册。

| P# | 地图集 / 文件 | 扫描来源 · 尺寸 | 与本题相关的图 | 核实 | 用法 |
|---|---|---|---|---|---|
| P1 | **Joppen, *Historical Atlas of India*（Longmans, 1907；Justus Perthes 印）** | Commons，全部 "Public domain"：`India in 250 BCE Joppen.jpg`（2670×3830）、`Joppen 1907 India in the 2nd Century A.D.jpg`（2621×3736）、`India in 350 CE Joppen.jpg`（2630×3845）、`India in 1022 Joppen.jpg`（2571×3840）、`India in 1398 Joppen.jpg`（2043×2877）、`India in 1525 Joppen Hi Def.jpg`（2027×2878）、`India in1605 Joppen Hi Def.jpg`（2048×2898）、`India in 1700 Joppen.jpg`（1259×1820）、`Joppen map-India in 1751 published 1907 by Longmans.jpg`（1840×2784）、`India in 1795 Joppen High Def.jpg`（2065×2909）、`India in 1848 Joppen.jpg`（2026×2913）；另有 `North Western India, 326 BCE`、`Charles Joppen, Ashoka Empire.jpg`（2574×3464）、`Early Maratha History-Joppen.jpg` | 南亚 K1、K2、K3、K5、K7、K8、K9、K10、K11、K12（1795 / 1848 夹住） | 许可是（API 读了许可和尺寸）/ 图面未逐张看 | **南亚最重要的第二来源**，几乎每帧一张；有经纬网的话可配准描摹。Shepherd 1926 的参考书目里就有它 |
| P2 | **Imperial Gazetteer of India, vol. XXVI Atlas（Bartholomew, 1909）** | Commons，PD：`Political maps of India in the years 1765 and 1805 …`（5142×4088）、`Political maps of India in the years 1837 and 1857 …`（5133×4192）、`Map of the political divisions of British India …`（4918×4197）、`Map of the North-West Frontier Province and Jammu & Kashmir …`（4934×4036）、`Map of Nepal and part of Tibet …`（5054×4016）、`Map of Balochistan …`（5070×4187）；DSAL 另有 1907–09 各卷的分省图（1:6,000,000，页面无许可文字） | 1909 年 OCR 序言原文："The four historical sketch-maps— showing the relative extent of British, Muham[madan] … 1765 (the year of the Diwani grant), in 1805 (after Lord Wellesley), in 1837 … 1857 (the Mutiny)" | 许可是 / 版次待核（Commons 文件说明没读） | 南亚 K11–K13 的第二来源；**1909 年政区图是描土邦的唯一好来源**（K13–K15） |
| P3 | **Shepherd, *Historical Atlas*（1911；1926 年版）** | IA `historicalatlas00shep_0`（1911，400 ppi）、`historicalatlas0000will`（1926，360 ppi），同 docs/85；Commons 分类 210 个文件，亚洲图只有小图（`C. 1700-1792 India.jpg` 896×1312） | 读 1926 OCR 目录核实：The Oriental Empires about 600 B.C.；The Persian Empire about 500 B.C.；Alexander 的帝国；The Califate in 750；**The Mongol Dominions, 1300–1405**；Medieval Commerce (Asia)；**The Portuguese Colonial Dominions in India and the Malay Archipelago, 1498–1580**；The Establishment of Dutch Power in the Malay Archipelago, 1602–1641（插图）；**India, 1700–1792**；Treaty Adjustments 1801–1812（插图 India）；**The Growth of European and Japanese Dominions in Asia since 1801** | 是（目录）/ 图面未看 | 东南亚 K8、K9、K11、K13；中亚 K0、K8、K9、K14、K15；南亚 K10、K11（OHM 已在用 India 1700–1792） |
| P4 | **CIA / 国务院地图（NARA，DPLA 扫描）** | Commons，PD：`Indochina Boundaries - DPLA - 1db0…jpg`（6176×7905，1946）；CIA NIE-5《Indochina: Current Situation》附图 6 张（3000–6700 px，1951-01-05）；`Economic Regions, USSR - Central Asiatic Region - DPLA`（12029×8266，1946）；`Union of Soviet Socialist Republics (USSR) - DPLA`（5271×4047，1949）；`USSR Ethno-Linguistic Groups in Sinkiang - DPLA`（3007×3352，1950）；`Pakistan - DPLA`（2556×3272）；**`Kashmir Region - DPLA - fc52…jpg`（2554×3274）、`The Disputed Area of Kashmir - DPLA - de66…jpg`（2554×3280）、`Kashmir region 2004.jpg`（1579×1567）、`Chinese claim lines in Ladakh - map by CIA.png`（931×1100）** | 20 世纪 | 许可是 / 图面未看 | 东南亚 K16；中亚 K17、K18（1936 年后的加盟共和国界）；**南亚今天帧的克什米尔核对** |
| P5 | USMA / CMH 二战地图 | 已在 ww2 管线里配准（G8、G9、G21） | 东南亚 1942 | 是（ww2 账本） | 东南亚 K14 直接复用 |
| P6 | 美国陆军地图局 AMS 1:250,000 / 1:1,000,000 各图幅 | Perry-Castañeda（maps.lib.utexas.edu）；singapore 主题已用过两幅（G11、G12） | 1950 年代东南亚、南亚 | 部分（PCL 今天没去，docs/84、85 两次都被反爬拦） | 1950–60 年代边界细节的备用 |

**没找到**：1946–1949 年印尼共和国控制区（范穆克线 / 林芽椰蒂、伦维尔协定线）的公有领域地图；1924–1936 年苏联中亚加盟共和国界的公有领域地图；阿古柏政权（1865–1877）的地图（Shepherd 1926 参考书目里的 Krausse《Russia in Asia》1899 可能有，没查）；1990 年代末塔利班 / 联合阵线控制区的美国政府地图。

---

## 3. 排除的来源与 C 系列（Commons CC 地图，只作核对）

### 3.1 排除

| 来源 | 证据（原文） | 核实 | 结论 |
|---|---|---|---|
| **Schwartzberg, *A Historical Atlas of South Asia*（DSAL 在线版，second impression）** | https://dsal.uchicago.edu/reference/schwartzberg/ ："Copyright © 1978 by the Regents of the University of Minnesota, assigned 1988 to Joseph E. Schwartzberg, additional material copyright © 1992 by Joseph E. Schwartzberg. No part of this atlas may be stored, transmitted, retransmitted, lent, or reproduced in any form or medium without the prior written permission of Joseph E. Schwartzberg." | 是 | **不用、不描、不放进 refs/**。可以在 SOURCES.md 作为"史实依据"引用页码（只引事实，不用图） |
| **Bregel, *An Historical Atlas of Central Asia*（Brill, 2003, Handbook of Oriental Studies 8/9）** | 搜索摘要：图书馆记录 "Access limited to authorized users"，书评标价 $149.00 | 部分 | **不用**（有版权、付费），可引事实 |
| **Cribb, *Historical Atlas of Indonesia*（Curzon 2000）/ *Digital Atlas of Indonesian History*（NIAS 2010）** | 搜索摘要：著作权人 Robert Cribb；配套网站 indonesianhistory.info 今天返回 Cloudflare 522 | 部分 | **不用** |
| Hall《A History of South-East Asia》、Pluvier《Historical Atlas of South-East Asia》（Brill 1995） | 没查（作者 1979 年后去世 / 1995 年出版，显然仍在版权期） | 否 | 不用，可引事实 |
| NE 中国视角海上线 `maritime_indicator_chn` | §1.4 | 是 | 不用 |

### 3.2 C 系列（Commons，只作并排核对，**不进几何**）

| C# | 文件 | 许可 · 作者 · 尺寸 | 备注 |
|---|---|---|---|
| C1 | `Maurya Empire map of possible boundaries.png` | CC BY-SA 4.0 · 2324×2151 | 画了孔雀疆域的不同学术说法，南亚 K1 的核对首选（依据未读） |
| C2 | `Maurya Empire Map c.250 (smith).jpg`、`Maurya Empire Map (Smith 2005).png` | CC0 · JingJongPascal | 依据 Smith（有版权的书），CC0 只覆盖重绘者那部分；只核对 |
| C3 | `Gupta empire map.png`（CC BY-SA 3.0，1729×2087）、`Map of the Gupta Empire circa 420 CE.png`（CC0，3196×1840） | | 南亚 K3 核对 |
| C4 | `Map of the Maratha Empire 1760.svg`（CC0）、`States of the Maratha Confederacy at peak 1760.png`（CC BY-SA 4.0） | | 南亚 K11 核对 |
| C5 | `Srivijaya Empire.svg`（CC BY-SA 3.0，Gunawan Kartapranata）、`Map of Majapahit Empire.png`（CC BY-SA 4.0）、`Map of the Subordinate Kingdom of Majapahit.png`（CC BY-SA 4.0，3264×2155） | | 东南亚 K2–K6 核对；满者伯夷"属国"范围来自《爪哇史颂》的名单，本身是主张不是控制 |
| C6 | `Map-of-southeast-asia 1400 CE.png`（CC0，Javierfv1212）及其 BY-SA 各语种版 | 791×1114 | 东南亚 K6 核对 |
| C7 | `Map of the Timurid Empire.png`（CC0）/ `(1400)`（CC BY-SA 4.0）、`Map of the Dzungar Khanate, in 1717.png`（CC BY-SA 4.0）、`Empire of the Göktürks.png`（CC BY 3.0，3946×2816）、`Gokturk empire.png`（CC BY-SA 4.0） | | 中亚 K3、K9、K11 核对 |

---

## 4. 关键帧建议

列的含义同 docs/85：**精度**：**示意** = `certainty: approximate`，分界画虚线；**中** = 公有领域图配准描摹，亚洲残差 ≤ 60 km；**好** = 逐日矢量数据集。**风险**：低 / 中 / 高。

### 4.1 东南亚（对齐 docs/86 spec §4.2；建议 18 帧）

| K | 日期 | 主源 | 核对 | 精度 | 风险与说明 |
|---|---|---|---|---|---|
| K0 | 0150 | Cliopatria：扶南、骠国、"Han Dynasty"（交趾等郡，点测河内 150 → Han） | P3 无对应图 | 示意 | 中。海岛全空，阅读说明写"空白不是无人"。**spec 的"待查本区 1–3 世纪有无记录"**：有，但只有这三块 |
| K1 | 0550 | Cliopatria：扶南、骠国、占婆、前李朝、多罗磨；真腊 555 年起 | C6 | 示意 | 中。堕罗钵底不在 Cliopatria（罗斛 638 年起），不画 |
| K2 | 0800 | Cliopatria：室利佛逝、水 / 陆真腊、占婆、马打兰、南诏、骠国、唐（安南） | C5；ancient-civilisations 同源 | 示意 | 低–中。室利佛逝按曼荼罗势力范围画（同 ancient-civilisations） |
| K3 | 1000 | Cliopatria（14 条） | C5 | 示意 | 低 |
| K4 | 1200 | Cliopatria（13 条）；占婆 1203–1220 属吴哥写 label | — | 示意 | 中。先查吴哥 830k 与占婆的记录有没有重叠 |
| K5 | 1300 | Cliopatria（18 条）；元在东北缘 | P3 Mongol Dominions 1300–1405 | 示意 | 低 |
| K6 | 1400 | Cliopatria（21 条，含新加坡拉） | C6 | 示意 | 低 |
| K7 | 1500 | Cliopatria（25 条）；马六甲用 1459–1511 记录（§1.1，位置正确） | P3 Portuguese Dominions 1498–1580 | 示意 | 低 |
| K8 | 1600 | Cliopatria（27 条）+ OHM 西属菲律宾、葡属东印度 | P3 同上 | 示意 | 中。巴达维亚等荷兰据点 Cliopatria 画不出来（太小），用事件点 |
| K9 | 1700 | Cliopatria（30 条）+ OHM | P3 Dutch Power 1602–1641 | 示意 | 低 |
| K10 | 1820 | Cliopatria 1820–1821 段（34 条左右；1819 新加坡在 "British Colonial Empire" 里） | — | 示意 | 低。spec 想找的 Crawfurd 1820 年代地图没查 |
| K11 | 1870 | Cliopatria（法属交趾支那、英属缅甸在 "British Raj"、砂拉越、亚齐、巴厘）+ OHM + singapore 主题的 1896 年马来诸邦重建（往前用要核 1870 年的差别） | P3 Growth of European Dominions in Asia since 1801 | 中 | 中 |
| K12 | 1886（建议改 **1888-12-31**） | CShapes 2.0 | P2 缅甸分图（1909）；OHM 1886–1888 北婆罗洲、砂拉越、文莱 | 好 | 中。**CShapes 的北婆罗洲三块 1888 年才有**：要么帧放 1888 年底，要么 1886 年用 OHM + singapore 主题重建补上 |
| K13 | 1910 | CShapes 2.0（1909-03-10 以后） | P3 Asia since 1801 | 好 | 低 |
| K14 | 1942（建议 1942-05-20 前后） | CShapes 1942 作底 + **复用 ww2 G8、G9**（USMA，已配准）+ OHM 日占马来亚 / 缅甸 / 婆罗洲 / 帝汶关系 | ww2 K 帧 | 示意–中 | 中。ww2 许可已干净（§0-4）。日占荷属东印度没有 OHM 关系，用 G9 |
| ~~K15~~ | ~~1946~~ | — | — | — | **建议删**：没有找到 1946–48 年印尼共和国控制区、越盟控制区的公有领域地图。改用事件 + 文字；CIA NIE-5（1951，P4）有六张附图，若图面画了越盟控制区，可以做一帧"可选 1951"，施工时先看图 |
| K16 | 1954-07-21 | CShapes 2.0 | P4 Indochina 1946 边界图；NE | 好 | 低。**CShapes 在 1954-05-01 就分了南北越**，label 写"据 7 月日内瓦协定"，或帧日期写 1954-07-21 并说明 |
| K17 | 1965-08-09 | CShapes 2.0 | NE | 好 | 低。西伊里安 CShapes 单列到 1969，label 写"1963 年起由印尼管辖" |
| K18 | 1976-07-17 | CShapes 2.0（印尼含东帝汶） | — | 好 | 中（立场）：东帝汶写"印尼占领，联合国不承认吞并" |
| K19 | 2002-05-20 | CShapes 2.0 | NE | 好 | 低 |
| K20 | 2025-12-31 | NE 默认版 | CShapes 2019；LSIB | 好 | 中。南海见 §7 |

**数量**：K0–K14、K16–K20 共 20 帧；若要压到 18，优先删 K1（与 K0 / K2 重叠多）和 K10（1820 年和 1870 年差别主要在马来半岛和缅甸南部，可以并进 K11 的叙述）。

### 4.2 南亚（对齐 docs/87 spec §4.2；建议 19 帧）

docs/87 在本文件写到一半时出现，下表按它的 K0–K21 逐帧回答（它标 ★ 的问题在"风险与说明"里给结论）。

| K | 日期 | 主源 | 核对 | 精度 | 风险与说明 |
|---|---|---|---|---|---|
| K0 | −0500 | Cliopatria："Magadha - Haryanka Dynasty" −500…−481（33k）、"(Mahajanapadas)" 总记录（94k）；阿契美尼德在西北 | P3 Persian Empire about 500 B.C.（西北缘） | 示意 | **中**：十六雄国的单条记录只有 4–5 千 km²（等于一个点），−500 年总共不到 10 万 km²，恒河平原以外全空。Joppen 没有这一年。Schwartzberg 不能用（§3.1） |
| K1 | −0250 | Cliopatria Maurya −256…−226（3,946k） | **P1 Joppen 250 BCE、Ashoka Empire**；C1、C2；法敕地点表（文献） | 示意 | **中–高**（疆域学术争议，见 C1）。**★ 羯陵伽冲突不存在**：Kalinga 记录是 −318…−292、−291…−257 两段，然后断开，−225…−189 是另一段（孔雀衰落后的复兴，即摩诃弥祇婆诃那王朝那一时期）；−250 年羯陵伽已在孔雀里 |
| K2 | 0150 | Cliopatria：贵霜 127…153、百乘、西方总督 | **P1 2nd Century A.D.** | 示意 | 低 |
| K3 | 0400 | Cliopatria：笈多 387…409 + 笈多—伐迦陀迦同盟记录（画斜线） | **P1 350 CE**；C3 | 示意 | 低 |
| K4 | 0640 | Cliopatria：戒日王 612…655、遮娄其、跋罗婆、迦尔戈陀、吐蕃 | — | 示意 | 中。**Shepherd 没有 "India about 640"**（1926 目录里没有），也没有其他同期公有领域图，只能单源 |
| K5 | 1030 | Cliopatria：朱罗 1028…1033（522k）、伽色尼、西遮娄其、波罗 | **P1 1022** | 示意 | 中。德里一带空白（托马拉无记录）；马尔代夫是否在朱罗记录里，清点时查 |
| K6 | 1330 | Cliopatria "(Delhi Sultanate)" 1326…1332（2,447k） | — | 示意 | 低。**IGI 1909 没有 14 世纪图**（它的四张历史图是 1765、1805、1837、1857），spec 的核对栏要改 |
| K7 | 1398 | Cliopatria 1395…1401 各记录 + OHM（古吉拉特、马尔瓦、坎德什、克什米尔苏丹国） | **P1 1398**（同年） | 示意 | 低 |
| K8 | 1525 | Cliopatria + OHM 葡属印度（1510 年起逐段） | **P1 1525**（同年） | 示意 | 低 |
| K9 | 1605 | Cliopatria Mughal 1600…1611 | **P1 1605**（同年） | 示意 | 低 |
| K10 | 1707 | Cliopatria Mughal 1706…1708 | P1 1700；P3 India 1700–1792 | 示意 | 中。**★ 证实**：Cliopatria 马拉塔 1687…1690 之后断到 1718…1720，1707 年没有马拉塔；用 P1 `Early Maratha History` 或 OHM "Maratha Confederacy"（1700 年有效，`source` 多为 Shepherd 1923）补 |
| K11 | 1761 | Cliopatria Maratha 1757…1761（1,017k）、海德拉巴、阿瓦德、孟加拉纳瓦布、杜兰尼、迈索尔 | P1 1751；**P2 1765**；C4 | 示意–中 | 低 |
| K12 | 1818 | Cliopatria EIC 1815…1819（1,749k） | P2 1805 / 1837 之间；P1 1795 / 1848 之间 | 中 | 中。**★ 附属土邦与直辖确实没分开**（Cliopatria、OHM 都只有零星土邦）；同 K13 处理 |
| K13 | 1857 | Cliopatria EIC 1857…1858 | **P2 1857**（同年，图上直辖与土邦分色） | 中 | **中–高（工作量）**：土邦按 P2 配准描摹成"土邦"一类 + 十来个大邦单列（海德拉巴、迈索尔、克什米尔用 OHM r2923306 / r2922316 核对） |
| K14（可选） | 1886-01-01 | CShapes 2.0 第一天 | P2 1909 | 好 | **★ 已核：CShapes 不分土邦**，India 一整块且含缅甸（到 1937-03-31）。土邦沿用 K13 / K15 的描摹 |
| K15 | 1937-04-01 | CShapes 1937-04-01 段（缅甸单列）+ 土邦按 **P2 `Map of the political divisions of British India`（1909，4918 px）** 描摹 | OHM 22 个土邦关系 | 中 | 中。1909–1947 土邦边界变化小，但俾路支诸邦、东部各邦有合并，逐块核 |
| K16 | 1947-08-17 | CShapes 1947-08-15 段（拉德克利夫线）+ **OHM**："Princely State of Hyderabad"（2 级，1947-08-15…1950-01-25）、"Princely State of Jammu and Kashmir"（2 级，1947-08-15…10-26）、"Khanate of Kalat"（2 级，1947-08-15…1948-03-27）、法属印度、葡属印度 | Cliopatria 1947（海德拉巴、克什米尔单列）；P4 | 好 | **中（立场）**：CShapes 当天就把克什米尔按 1949 年停火线切开、阿克赛钦给了中国，**这一帧克什米尔要用 OHM 的整块土邦覆盖**，见 §7.1。朱纳格特 OHM 没查到，要补 |
| K17 | 1949-01-01 | CShapes 1949-01-05 段（克什米尔按停火线分给印巴）+ OHM "Jammu and Kashmir"（1949-01-01 起）、"Azad Jammu and Kashmir"（1947-10-24 起） | 停火线：1949 卡拉奇协定附图（**没找到公有领域扫描**）；P4 CIA 克什米尔图 | 好 | 中。CShapes 日期差 4 天，label 写明 |
| K18 | 1962-11-21 | CShapes（阿克赛钦已归中国、达旺归印度）+ OHM 葡属印度到 1961-12-19、法属印度到 1954-11-01 | P4 `Chinese claim lines in Ladakh`（CIA，中方 1956 / 1960 年主张线）；NE 今天的中印 "Disputed" 线 | 中 | **高**：1962 年停火后的实际控制线没有开放数据；**唯一能用的是 NE 今天的中印分界**（就是今天的 LAC 近似），label 写"今天的实控线，1962 年停火后的位置与之大体相当，局部（如班公湖、加勒万一带）不同"。做不到这一步就把这一帧改为文字 + 事件 |
| K19 | 1971-12-17 | CShapes 1971-12-16 段 | — | 好 | 低。**★ 证实** Cliopatria 孟加拉国 1973 年起，不用 |
| K20 | 1975-05-16 | CShapes + **OHM "Kingdom of Sikkim"（4 级，1642…1975-05-16）** 或 NE admin-1 的 "Sikkim" 多边形（今天的邦界，公有领域）从印度切出 1947–1975 的锡金 | — | 好 | 低。**CShapes 没有锡金**，锡金在此前各帧都要这样切出来 |
| K21 | 2025-12-31 | NE 默认版 + 争议区多边形 + LoC 线（§7.1） | LSIB；P4 克什米尔三张 | 好 | **高（立场）** |

**数量**：K0–K13、K15–K21 共 21 帧（K14 可选）。若要压到 19 帧，优先删 K0（数据最弱）和 K12（夹在 K11、K13 之间，变化可以用事件讲）。

### 4.3 中亚（对齐 docs/88 spec §4.2；建议 19 帧）

| K | 日期 | 主源 | 核对 | 精度 | 风险与说明 |
|---|---|---|---|---|---|
| K0 | −0500 | Cliopatria：阿契美尼德 | P3 Persian Empire about 500 B.C. | 示意 | 中。萨卡各部无记录，草原空白；萨卡写成文字和地名点 |
| K1（可选） | −0200 | Cliopatria：希腊—巴克特里亚、帕提亚、匈奴、月氏 | — | 示意 | 中。乌孙 −170 才开始、康居没有；帧放 **−0170** 可以多一个乌孙 |
| K2 | 0150 | Cliopatria：贵霜、帕提亚、乌孙、鲜卑、东汉西域都护 | silk-road 同期帧 | 示意 | 低 |
| K3 | 0600 | Cliopatria：东 / 西突厥、萨珊、突厥沙希、吐谷浑 | C7 | 示意 | 低。粟特城邦没有单独记录，在西突厥里，label 写 |
| K4 | 0751 | Cliopatria：阿拔斯、唐、吐蕃、回鹘 | silk-road 怛罗斯帧 | 示意 | 中。葛逻禄没有记录 |
| K5 | 0950 | Cliopatria：萨曼、喀喇汗、高昌、于阗、乌古斯、基马克—钦察 | — | 示意 | 低 |
| ~~K6~~ | ~~1100~~ | — | — | — | **删**：西喀喇汗只到 1084 年，1085–1211 年河中空白 |
| K7 | 1215 | Cliopatria：花剌子模 1210–1215、西辽 | — | 示意 | 低 |
| K8 | 1300 | Cliopatria：察合台、金帐、伊儿、元 | P3 Mongol Dominions 1300–1405 | 示意 | 低 |
| K9 | 1405 | Cliopatria：帖木儿 1402–1406、察合台（东部）、金帐 | P3 同上；C7 | 示意 | 低 |
| K10 | 1600 | Cliopatria：布哈拉、希瓦、哈萨克、东 / 西蒙兀儿斯坦、萨法维、莫卧儿、俄国、诺盖 | OHM 1600 | 示意 | **中**：撒马尔罕被画进哈萨克汗国（§1.1），按 1598 年后的史实核；可以把帧挪到 **1595**（布哈拉的阿卜杜拉汗二世末年，避开这段） |
| K11 | 1720 | Cliopatria 1718–1720：准噶尔最大、哈萨克、布哈拉、希瓦、浩罕、卡尔梅克 | C7；OHM | 示意 | 低 |
| K12 | 1760 | Cliopatria：清、哈萨克、浩罕、布哈拉、希瓦、杜兰尼、俄国 | — | 示意 | 低 |
| K13 | 1840 | Cliopatria 1822–1847 各段：浩罕、希瓦、布哈拉、哈萨克汗国、阿富汗、锡克 | P1 1848（南缘）；OHM 1850 | 示意 | 低。**spec 说"来源最弱、可删"不对**，Cliopatria 有逐段记录 |
| K14 | 1871（建议改 **1873-08-12**） | Cliopatria（俄国、希瓦、浩罕）+ **OHM 布哈拉埃米尔国（3 级，1873 起）、希瓦（3 级，1873 起）、Russian Turkestan（1873 段）** | P3 Asia since 1801 | 示意–中 | **高**：**阿古柏政权在 Cliopatria、OHM 都没有**（点测喀什 1871 为空）；Cliopatria 把布哈拉并进了俄国。帧改到希瓦条约日，布哈拉、希瓦用 OHM 单列为保护国；阿古柏政权要么从公有领域图（P3 或 Krausse 1899）配准描摹，要么只画清朝新疆外框 + 斜线 + 文字 |
| K15 | 1914-06-28 | CShapes 2.0（**"Bokhara"、"Khiva" 单列到 1920**）+ ww1 K1 同源 | P2 NWFP & Kashmir 1909 | 好 | 低 |
| K16 | 1926（建议改 **1937-01-01**） | CShapes 苏联外框 + OHM 五个 SSR（1936-12-05 起齐） | P4 USSR 1949、Central Asiatic Region 1946 | 好 | **高（1926 年版）**：OHM 1924–1936 缺乌兹别克 SSR 和卡拉吉尔吉斯自治州。三条路：① 帧挪到 1937，1924 年民族划界改用文字 + 事件；② 保留 1926，用"苏联中亚减去哈萨克自治共和国、土库曼 SSR"得到乌兹别克（含塔吉克、吉尔吉斯）一块（compose 的 `difference`，几何全来自数据集），label 写明；③ 找 1924–36 年的公有领域苏联地图配准（没找到）。**建议 ①** |
| K17 | 1945 | OHM 五个 SSR + CShapes + **Cliopatria "East Turkestan Republic" 1945–1949**（伊犁、塔城、阿山三区） | P4 Sinkiang 1950（民族分布图，不是控制图） | 示意（三区）/ 好（其余） | 中。三区边界只有 Cliopatria 一个来源，写 approximate |
| K18 | 1950 | CShapes + OHM SSR | P4 USSR 1949 | 好 | 低 |
| K19 | 1992 | CShapes 1991 段 | NE | 好 | 低 |
| ~~K20~~ | ~~2000~~ | — | — | — | **建议删**：只有 Cliopatria 2000–2005 一段"Taliban / Afghanistan"二分，没有逐条出处，也没找到美国政府或联合国的公有领域控制图。改用事件 + 文字 |
| K21（可选） | 2002 | CShapes | — | 好 | 低。与 K19 只差阿富汗政府，章节可以共用 K19 |
| K22 | 2025-12-31 | NE 默认版 | LSIB；CShapes 2019 | 好 | 中。NE 5.1.x 是 2022 年数据，**2023 吉乌划界、2025 吉塔划界都不在里面**；要么照 NE 画并在已知差距写明，要么找条约附图（多半有版权）只作文字 |

**数量**：K0、K2–K5、K7–K19、K22 共 19 帧，K1、K21 可选。

---

## 5. 许可策略（照 docs/85 方案 A）

规则（docs/next-batch.md §三）原文："**同一份派生数据里不能同时混 CC BY-SA 和 CC BY-NC-SA**"。

| 进几何的来源 | 许可 | 并入 NC-SA |
|---|---|---|
| CShapes 2.0 | CC BY-NC-SA 4.0 | 同许可 |
| Cliopatria v0.2.2 | CC BY 4.0 | 可以 |
| OHM | CC0（本次三区只见 CC0 标签） | 可以 |
| Natural Earth | PD | 可以 |
| LSIB（若用） | CC0（data.gov） | 可以 |
| Joppen 1907、IGI 1909、Shepherd 1911/1926、USMA / CIA / 国务院 / AMS 地图的配准描摹 | PD | 可以 |
| ww2 的 USMA 帧、singapore-1819-1965 的马来诸邦重建 | 已在 NC-SA 账本里 | 可以 |

**不进几何**：§3.2 全部 Commons CC 地图（含 CC0 但依据是有版权书籍的重绘图，C2、C3 那几张：CC0 只是重绘者放弃权利，底本的表达仍有版权，稳妥起见也只核对）；Schwartzberg、Bregel、Cribb、Pluvier；NE 中国海上线。

三个主题的 `control.json` 都是 **CC BY-NC-SA 4.0**，和 ww1、ww2、europe-states 同一族。署名照 docs/85 §5。若 Gavin 以后要去掉 NC，同 docs/85 方案 B，代价主要落在 1886 年以后（东南亚、南亚的殖民帧全靠 CShapes）。

---

## 6. 底图：区域图版还是世界底图

**建议三个主题都用区域图版**（`basemap.region`，docs/06「区域底图」，范本 china-1911-1949）。

- **理由**：
  - 三个主题都没有"跨大洋到美洲 / 非洲"的帧。殖民宗主国（荷、英、法、西、葡、美、俄）只在 label 和名词表里出现，不需要画出本土。
  - 区域图版不加载世界陆地和今天的国界，读者看到的只有这个地区，和春秋战国、中国 1911–1949 一致。
  - 欧洲主题用世界底图是因为它有大西洋航线和海外殖民地章节，这里没有。
- **图版范围**（建议，施工时按章节镜头微调）：

| 主题 | `bounds` [w, s, e, n] | 说明 | 陆地 |
|---|---|---|---|
| 东南亚 | [90, −12, 142, 29] | 含安达曼、缅甸北部、云南南缘、台湾南端、新几内亚西半、帝汶 | NE 10m 裁切；本区小岛极多，`region-land.ts` 缺省 200 KB 可能不够，先跑一遍看体积，必要时把 `minIslandKm2` 调到 10 |
| 南亚 | [58, 4, 100, 38] | 含阿富汗东部、西藏南部、缅甸西部、马尔代夫北部、斯里兰卡 | NE 10m |
| 中亚 | [44, 24, 100, 56] | 含里海、伊朗北部、阿富汗、新疆、蒙古西部、哈萨克北部；南缘到德里（S 系列的德里苏丹国要露一点） | NE 10m；草原上海岸少，体积小 |

- **预算**：三个主题都写 `plannedKeyframes` 18–19、`budgetMB: 2.5`。1800 年以前的帧多边形粗（州级拼块），体积主要在殖民帧（东南亚 K11–K13 的马来诸邦、南亚 K13–K15 的土邦）。
- **古今海岸**：湄公河三角洲、伊洛瓦底江三角洲、恒河—布拉马普特拉三角洲、咸海（1960 年以后干涸）的古今差别只在阅读说明写一句；**咸海例外**：中亚 K19、K22 的咸海用今天的 NE 湖面会和 1950 帧的叙述冲突，建议湖泊层不画咸海或用 1960 年代的湖面（需要公有领域来源，P4 的 1946 / 1949 CIA 图可以描），在 spec 里让 Gavin 选。

---

## 7. 争议区与立场的处理

### 7.1 克什米尔、阿克赛钦、阿鲁纳恰尔（南亚 K16–K21，中亚 K18–K22 南缘）

**数据**（全部 NE，公有领域）：

| 要素 | 来源 | 用法 |
|---|---|---|
| 实际控制区 | `ne_10m_admin_0_countries`（默认版，de facto）：印控、巴控、中控各归各国，锡亚琴单列 | 控制区填色照实际控制 |
| 争议区多边形 | `ne_10m_admin_0_disputed_areas`：每块带 "Admin. by X; Claimed by Y" | 画斜线 + label 写"由 X 管辖，Y 主张" |
| 控制线（LoC） | `ne_10m_admin_0_boundary_lines_land` 中 FEATURECLA = "Line of control (please verify)" 的 4 段（212 个顶点） | 画成和国界不同的虚线，图例"1972 年西姆拉协定的控制线" |
| 实控线（LAC） | 同一图层中 India / China 的 "Disputed (please verify)" 5 段 | 画同样的虚线，图例写"实际控制线（近似，据 Natural Earth）"。**没有任何开放数据单独标注 LAC** |
| 锡亚琴 | NE 把它单列为 "Siachen Glacier: Claimed by Pakistan and India"，两侧是 "Indeterminant frontier" 直线 | **1984 年起印度实际控制**，NE 没有体现，label 写明；不建议改几何 |
| 各国视角 | `_ind`、`_pak`、`_chn` 版（各约 4.9 MB，未下载） | 不用于成品，只在 SOURCES-GEO.md 说明"各国官方地图的画法不同" |
| 核对 | LSIB（美国政府法理口径）；CIA `Kashmir Region`、`The Disputed Area of Kashmir`、`Kashmir region 2004`、`Chinese claim lines in Ladakh`（1962 年前后中方主张线） | 并排图右侧 |

**历史帧的陷阱（CShapes 实测，必须在 label 或 SOURCES-GEO.md 写明）**：
- **阿克赛钦**：CShapes 从 1947-08-15 起就画给中国。实际上中国在 1950 年代才建立控制（新藏公路 1957 年建成），1947 年时那里谁也没有有效管辖。南亚 K16（1947）建议把阿克赛钦单独切出来（用 NE 争议区多边形做 `difference`），画成"未定 / 无有效管辖"斜线。
- **克什米尔 1947-08-15**：CShapes 当天就按 1949 年停火线分成两块，其实 1947-08-15 克什米尔土邦尚未加入任何一方（1947-10-26 才签加入书）。南亚 K16 应画**整个土邦一块**（OHM r2922316 "Princely State of Jammu and Kashmir" 1846–1947，或 Cliopatria 1947 的 "Kashmir and Jammu"），label 写"尚未决定归属"。
- **锡亚琴**：CShapes 1949 年以后一直画给巴基斯坦（停火线北端以北本来没有划线），1984 年以后与事实不符。
- **达旺 / 阿鲁纳恰尔**：CShapes 1914–1937 画给西藏，1938 年起画给印度（按麦克马洪线）。印度在达旺建立管辖是 1951 年。1947 帧要写明。
- **点测汇总**（CShapes）：1886–1914 克什米尔全境（含阿克赛钦、沙克斯甘）都在 India 里，这是英国的地图主张，不是控制；画 1909 帧时 label 写"英属印度地图所示边界"。

**写法**：图上只画实际控制 + 斜线 + 两条控制线；各方主张写在文字里，三方（印、巴、中）各一句，用词同 docs/86 spec §1.1 的中立口径；不用任何一国视角版做底图。

### 7.2 南海（东南亚 K16–K20）

- NE 只有岛礁的小块陆地：西沙（"Admin. by China; Claimed by Vietnam and Taiwan"）、南沙（单列，"Claimed by China, Taiwan, Malaysia, the Philippines, and Brunei"）、黄岩岛。**没有任何海域面或海上线**（中国视角的断续线只在 `_chn` 海上指示线里，不用）。
- 建议：照 docs/86 spec 决策，**不画面、不画线**，岛礁只作地名点；"2016 年仲裁"作事件，正文写各方立场。

### 7.3 其他

- **东帝汶 1976–1999**：CShapes 1976-07-17 起并入印尼；label 写"印尼占领，联合国不承认"。
- **西伊里安 1963–1969**：见 §1.2。
- **2021 年以后的阿富汗**：NE 只画国界，没有政权问题；holder 用"塔利班当局"，按 docs/88 spec 决策 8。
- **缅甸 2021 年以后的实际控制**：没有开放数据，不画，写文字（同欧洲主题处理乌克兰被占区的办法）。

---

## 8. 没能核实的（施工前必须补）

1. Joppen、IGI 1909 各图的图面、经纬网、Commons 说明里写的版次（只读了许可和尺寸）。
2. Shepherd 1926 亚洲各图的图面（只读了 OCR 目录）。
3. CIA NIE-5（1951）六张印度支那附图有没有画越盟控制区（决定东南亚要不要加"可选 1951"帧）。
4. 阿古柏政权、1924–1936 苏联中亚边界、1946–1949 印尼共和国控制区的公有领域地图（Krausse 1899《Russia in Asia》、荷兰政府出版物的版权状态）。
5. LSIB 里克什米尔、中印段的编码（下载 LSIB.gpkg 看 RANK / STATUS）。
6. NE `_ind / _pak / _chn` 三个视角版的实际差别（只 HEAD 了大小）。
7. Cliopatria 三区逐帧清点（照 silk-road 的 `inventory.ts`），特别是：吴哥 1188–1205 与占婆是否重叠；撒马尔罕 1600 年归属；1945 年 "Empire of Japan" 记录覆盖哪些地方。
8. OHM：锡金（1947–1975）有没有关系；南亚土邦关系的 `source`。
9. Perry-Castañeda（AMS 图幅）、Library of Congress 地图检索：本次没去，前两次调研都被反爬拦截，施工时用浏览器手动查。
10. indonesianhistory.info（Cribb）恢复后读许可。

## 9. 本次读过的页面与数据（2026-12-07）

- 本地数据：`scripts/geo/europe-states/raw/cliopatria/cliopatria.geojson`（v0.2.2）、`scripts/geo/ww2/raw/cshapes-2.0.geojson`、`scripts/geo/europe-states/raw/ne_10m_admin_0_countries.geojson` 与 `ne_10m_admin_0_disputed_areas.geojson`；`scripts/geo/ww2/SOURCES-GEO.md`、`scripts/geo/singapore-1819-1965/sources.json`、`scripts/geo/ancient-civilisations/INVENTORY.md`
- OHM Overpass：三区 admin_level 1–2 与 3–4 的关系标签（见文首）；名称检索（乌兹别克、吉尔吉斯、突厥斯坦、新疆等）
- Natural Earth：10m admin-0 boundary lines 下载页；GitHub `geojson/ne_10m_admin_0_boundary_lines_land.geojson`（流式读属性）与 `VERSION`；naciscdn 视角版 HEAD
- LSIB：https://catalog.data.gov/dataset/large-scale-international-boundaries
- DSAL：https://dsal.uchicago.edu/reference/schwartzberg/ （版权声明）、https://dsal.uchicago.edu/maps/gazetteer/ （分省图目录）
- Internet Archive：advancedsearch（Imperial Gazetteer）、`imperialgazettee26unse` 的 metadata 与 OCR、`historicalatlas0000will` 的 OCR 目录
- Commons API：Shepherd 分类（210 个文件）、Joppen、Imperial Gazetteer、CIA / DPLA（克什米尔、印度支那、苏联、新疆、巴基斯坦）、孔雀 / 笈多 / 满者伯夷 / 室利佛逝 / 帖木儿 / 准噶尔 / 突厥 / 马拉塔 / 东南亚 1400 各图的许可与尺寸
- 搜索摘要（未直接打开原页）：Cribb 两本地图集、Bregel 地图集、LSIB 下载方式
- 打不开：indonesianhistory.info（Cloudflare 522）
- 读过的仓库文件：CLAUDE.md、docs/84 附、docs/85 附、geo-runbook、docs/86-southeast-asia-content-spec.md、docs/87-south-asia-content-spec.md（后半段才出现）、docs/88-central-asia-content-spec.md
