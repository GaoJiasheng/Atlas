# 84 附 · 中国 1916–1949 地图来源实查（spec §5、§9 第 1 步）

2026-12-06 实查。查法：Commons API 读 `LicenseShortName` / 作者 / 描述 / 尺寸（必要时读 wikitext 原文），对关键图下载 1000–1400 px 缩略图**亲眼看图例和日期**；OHM 用 Overpass（`overpass-api.openhistoricalmap.org`）查 [18–54°N, 73–135°E] 内全部 `boundary` 关系；CShapes 直接读仓库里已有的 `scripts/geo/ww2/raw/cshapes-2.0.geojson`；其余读网页原文。没有下载大文件，没有写入仓库别处。

"核实"一栏的含义：**是** = 我读到了许可原文并亲眼看过图面；**许可是 / 图未看** = 许可读到了但图没看；**部分** = 只来自搜索摘要或站点打不开；**否** = 没查到。

---

## 0. 结论先说

1. **1945-08 → 1947-07 这一段有极好的公有领域来源**，比 spec 预想的好得多：美国国务院地图处 1946–47 年的机密地图（NARA 解密，Commons 上有 6000–8000 px 扫描，带经纬网）逐期画了中共控制区：
   - `China Communist Controlled Areas, 1945-1947`（地图号 10745，1947-08）：**六个分图**，日期正好是 1945-08-15、1946-01-15、1946-08-01、1946-11-11、1947-01-15、1947-07-01，范围华北 + 东北（约 29–53°N、104–136°E），1946-01-15 分图还画了"苏联占领"的东北。
   - `North China Areas of Politico-Military Control`（10048，1946-02，状态截至 1945-11-15 → 1946-01-01），以及 1946-08-01、1946-11-11、1947-08-15 的华北大比例尺版和 1946-08-01 的东北版。
   - 1949 年末有 CIA 地图处 `Communist China 14 December 1949`（11460）。
   所以 **K15–K17、K20 可以做成"真实地图配准描摹"的标准帧**，K16 改到 1946-08-01、K17 改到 1947-07-01 就能和原图日期完全对上。
2. **1937–1945 的中共根据地是最大缺口**。整个抗战期间，我只找到一张同时画"日占区"和"中共根据地"的公有领域地图：西点军校（USMA）《China 1900–1949》第 5 图"Situation at the End of World War II"（示意级，斜线块），以及国务院 10745 的 1945-08-15 分图（只画中共控制区，画得更细）。**1938–1944 任何一年都没有找到有出处、可配准的根据地地图**。建议 K12 只画陕甘宁边区一块（有一张 CC BY-SA 的 Commons 图）+ 其余根据地用"示意"点位 / 文字，不画面。
3. **军阀时期（K1–K7）没有任何开放的"派系控制区"多边形数据集，也没有带出处的高精度地图**。Commons 上一组法文地图（Elryck，CC BY-SA 4.0，4000 px，每两年一张，按省上色）覆盖 1911–1930，但都是 "Own work"，**没写依据**。可行的做法和春秋战国一样："真实省界多边形 + 文献记载的省份归属，按省整块上色"，Commons 图只作并排核对。省界本身有两个开放来源（§1.4）。
4. **建议从 20 帧减到 18 帧**：K10（1937-12）不单独画面（找不到 1937 年 12 月的占领范围图，沿用 K9 版图 + 推进箭头）；K11（1938-10）和 K12 合并为一帧（USMA 1940 年占领图是 1939–1944 的稳定前线，用来代表 1938-10 不诚实）；K14 从 1944-12 改到 1945-08-15（找不到 1944 年末的占领范围图）；K15 改到 1946-01-15。K18、K19 有 CIA 报告里的黑白附图，**扫描质量待查**，列为"有条件保留"。见 §6。

---

## 1. 数据集（矢量）

### 1.1 CShapes 2.0

- 页面：https://icr.ethz.ch/data/cshapes/ ；许可原文："licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License"。**核实：是。**
  - 注意：`scripts/geo/ww2/sources.json` 写的是 CC BY-NC-SA 4.0（正确），而 `docs/09` 第 151 行写的是 "CC BY 4.0"（**错**），建议顺手改。NC 条款对 App Store 免费 App 是否适用，二战主题已经在用，这里不再展开，但要让 Gavin 知道。
- 本地文件实读（GW 版），与本主题相关的单位：

| gwcode | 名称 | 起 → 止（CShapes 日期） | 说明 |
|---|---|---|---|
| 710 | China | 1914-04-17 → 1921-03-12 → 1945-08-14 → 1947-08-14 → 1949-12-07 → 1950-10-01 | 1921-03-13 起外蒙古单列；**1921–1945 一个多边形不变：没有满洲国** |
| 712 | Mongolia | 1921-03-13 → 2019 | 1911–1921 归在 China 里 |
| 711 | Tibet | 1914-07-03 → 1950-09-30 | 单列 |
| 713 | Taiwan | 1895-04-17 → 1945-08-13；1949-12-08 → 2019 | 1945-08 至 1949-12 归在 China 里，1949-12-08 起单列（正好可作 K20 的两岸分开） |
| 730 / 731 / 732 | Korea / 北 / 南 | 1910–1945；1945-08-15 起分南北 | |
| 740 | Japan | 1886–2019 | |
| 7351 | Southern Sakhalin | 1905–1945 | |
| — | Manchukuo、Tuva、关东州、香港、澳门、广州湾、青岛 | **没有** | GW 体系不收傀儡国和小租借地 |

- **用途**：K1–K20 的外围国界（日本、朝鲜、台湾 1895–1945、蒙古、苏联、缅甸、法属印度支那）、K20 的台湾单列。**不能**提供满洲国、汪政权、任何军阀或中共区域。

### 1.2 OpenHistoricalMap

Overpass 实查（2026-12-06，CC0）：[18–54°N, 73–135°E] 内存续期与 1916–1949 相交的 `boundary` 关系 617 条，绝大部分是苏联、英法殖民帝国的国家级关系。与本主题相关的全部列出：

| OHM 关系 | 名称 | 起止 | `source` 标签 |
|---|---|---|---|
| 2694664 / 2957589 / 2889460 / 2694471 / 2948950 / 2948949 / 2694469 | China 中國（国家级，7 段） | 1912-01-01 → 1924-11-26 → 1930-09-30 → 1935 → 1938-07-03 → 1939-04-09 → 1945-10-25 → 1949-10-01 | 无 |
| 2694466 / 2694468 | 中华人民共和国 / 中華民國 | 1949-10-01 → 1950-05-01 | 无 |
| **2885965** | **Manchukuo 滿洲國** | 1932 → 1945-08-17 | 无 |
| 2885955–2885963 | 满洲国的龙江、兴安（各分省）、黑河、三江、滨江省 | 1932/1934/1939 → 1937/1939/1943/1945 | 无（只有 9 个省，不全） |
| 2957591 / 2942671 | 外蒙古 / 蒙古人民共和国 | 1911-12-01 → 1924-11-26 → 1992 | 无 |
| 2849759 | 图瓦人民共和国 | 1921-08-14 → 1944-10-11 | 无 |
| 2828810 | Tibet 西藏 | 1912 → 1951-05-23 | 有：一张 1912 年《国家地理》中国地图（Commons） |
| 2889837 | 关东州 | 1905 → 1945-09-02 | 无 |
| 2971055 | 日占胶州湾（青岛） | 1914-11-07 → 1922-12-10 | 无 |
| 2889933 | 广州湾 | 1898 → 1945-08-18 | 无 |
| 2694575 / 2694574 / 2694460 | 英属香港 / 日占香港 / 英属香港 | 1898 → 1941-12-24；1941-12-25 → 1945-08-29；1945-08-30 → 1997 | 无 |
| 2694462 | 葡属澳门 | 1887 → 1999 | 无 |
| 2942414 / 2942409 | 浙江省 / 福建省 | 1912 → 1949 / 1934 | 无（**民国省级只有这两个**） |
| 2694558 | Taiwan（省） | 1945 → 1967 | 无 |

- **结论**：OHM **没有**任何军阀派系、北伐、日占区、汪政权、蒙疆、中共苏区 / 根据地 / 解放区的边界；民国省界只有 2 个省。**核实：是。**
- 可用的只有：满洲国外框（2885965）、关东州、青岛、广州湾、香港、澳门、图瓦、外蒙古这些"小而稳定"的单位。它们都没有 `source`，按 docs/27 的规矩，只能作为"与配准结果对照"的第二来源，或者在 SOURCES-GEO.md 里写明"OHM 贡献者数据，未注明依据"后使用。满洲国更稳妥的做法是**用省界拼**（1932：辽宁 + 吉林 + 黑龙江；1933-03 起加热河），与 OHM 外框互相核对。

### 1.3 CHGIS

沿用 docs/27 §3.1 的结论（EULA 禁止网上再分发；1911 年省界面数据存在但不能进发布数据）。**不进发布数据，只本地核对。**

### 1.4 民国省界的开放替代（这是 K1–K9 的几何基础）

| 来源 | 内容 | 许可 | 核实 | 用法 |
|---|---|---|---|---|
| **Virtual Shanghai / ENP-China "Provinces in Republican China (boundaries)"**（Christian Henriot 作者，Pierre-Henri Dubois 制图）<br>https://www.virtualshanghai.net/Data/Tables?ID=198 ；地图集 https://www.virtualshanghai.net/Maps/Collection?ID=2210 | 民国省界五个时期：1912–1921、1922–1928、1928–1945、1945–1946、1947–1949；`.gpkg`，另有 `_Orig` 的 `.shp` 包；文件名 `Provinces_ROC.zip`、`Prov_1928_1945.zip` 等 | 搜索摘要写 "Creative Commons License CC0 1.0 Universal"，版权方 ENP-China（ERC grant 788476） | **部分**：站点今天 `ECONNREFUSED`，curl 也连不上；以上全部来自搜索引擎摘要。**边界是从什么底图描的，没看到**（摘要里只有 "Geonames (source)"） | **首选省界底图**。施工前必须：打开页面抄许可原文、下载、看它的依据；如果依据是谭图或 CHGIS 派生，要重新评估 |
| **OSS R&A No. 3448 "Greater China"**（1944-08-03）<br>`File:Map of Greater China - NARA - 140696114.jpg`（14488×11136） | 全国省界（含热河、察哈尔、绥远、宁夏、青海、西康）、省会；山东 / 江苏间标了"Before 1938 / Since 1938"的黄河 | Public domain（美国政府作品，NARA） | **是**（看过图） | 省界的**公有领域备选**和 Henriot 数据的独立核对；没有经纬网，用省会和海岸控制点配准；也可作黄河 1938 改道的佐证（spec §8 G3） |
| **国务院地图处 10743 "China Administrative Divisions"**（1947-08）<br>`File:China Administrative Divisions - DPLA - 423936b7600ef26654ccf4aa810a08ab.jpg`（8772×7715） | 1947 年 35 省（东北九省）省界、省会，有经纬网，底图与 10745 同源 | Public domain（NARA；"No Copyright - United States"） | **是** | K16–K19 的省界；与 10745 共用控制点 |
| CIA "China Administrative Areas"（1948）<br>`File:China Administrative Areas - DPLA - 22a656e8833daa9fbe4263d11fb6d22f.jpg`（6960×5985） | 1948 年行政区 | Public domain | 许可是 / 图未看 | 备用 |
| MCGD Republican China Dataset（Henriot，Zenodo 5721459） | 1931 年县治**点** 1977 个（依据臧励龢《中国古今地名大辞典》1931） | CC BY 4.0 | 是 | 不是面；可作配准控制点和事件坐标 |
| Stanford "Provincial Boundaries: China, 1953"；Berkeley 1949–2014 | 1949 年以后 | 仅限本校 / 版权 | 是（搜索摘要） | 不用 |
| Natural Earth 10m admin-1 | 今天的省界 | 公有领域 | — | **不能**代替民国省界（热河、察哈尔、绥远、西康等都没有）；只用海岸、河流 |

---

## 2. 公有领域美国政府地图（P 系列）

全部是 Commons 上 `Public domain`（PD-USGov 或 NARA "No Copyright - United States"）。**USMA 的地图**要单独说明：West Point 网页（https://dhc.westpoint.edu/atlases/）原文是 "The maps were created by USMA's Department of History and are in most cases digital versions of maps in the atlases printed by the United States Defense Printing Agency" 和 "For permission to reprint these maps, please contact …"，**页面上没有明写公有领域**；Commons 用 `PD-USGov-Military-Army`，二战主题已经按"美国政府作品"在用（`pd-china-1940`、`png-china-1945`）。这里照同样口径，但在 SOURCES-GEO.md 里写明这一点。

| P# | 文件（Commons 原名） | 作者 · 尺寸 | 图面实际内容（亲眼看） | 核实 | 配准可行性 |
|---|---|---|---|---|---|
| P1 | `Chinese warlords 1925.jpg`；矢量重绘 `Map of major Chinese warlord coalitions 1925.svg` | USMA《China 1900–1949》图 1 · 1117×856 | "Warlords, 1925"：几大军阀联盟用粉色**圈**示意（不标派系名），国民党及同盟（两广）蓝色 | 是 | 底图规整（省界、铁路、河流），可配准；但联盟圈是示意级、不分派系 → **只作核对** |
| P2 | `Chinese civil war map 02.jpg`；矢量 `GuerraCivilChina19281937.svg` | USMA 图 2 · 1141×870 | "Nationalist China, 1928–1937"：国民党直辖（蓝块，苏皖浙鲁豫一带）、半自治大军阀（标 ZHANG、FENG、YAN、LI），未标区"有争议或小军阀" | 是 | 同上；一个时间段而非日期 → K6/K7 核对 |
| P3 | `The Long March 1934 - 1935.PNG` / `Chinese civil war map 03.jpg` | USMA 图 3 | 长征路线 | 许可是 / 图未看 | 行军路线描摹（movements） |
| P4 | `Japanese Occupation 1940.PNG`（二战主题已有原始栅格 `pd-china-1940`） | USMA 图 4 · 889×687 | 日占区（红）1940 | 是 | **已在二战管线里配准过**，可直接复用控制点 |
| P5 | `Situation at the End of World War Two.PNG`（二战主题 `png-china-1945`） | USMA 图 5 · 888×687 | 日占区（实红）+ **中共根据地（红斜线块）**，战争结束时 | 是 | 已配准；根据地是示意级斜线块 |
| P6 | `Second Sino-Japanese War WW2.png` | USMA WWII Asia "China, 1941" · 776×600 | 1941 日控区 | 是 | 与 P4 几乎同图，核对用 |
| P7 | `Major Japanese drives in 1937.jpg` | 署名 CMH，来源链接是 westpoint.edu "ww2 asia map 37" · 1260×970 | 1937 年 7 月前已被占领土 + 1937 年主要推进方向 | 许可是 / 图未看清 | 推进箭头（movements）；**不是 1937-12 的占领范围** |
| P8 | `Chaing Kai-shek's Strategy 1947.PNG`；`Communist Offensives September through November 1948.PNG`；`Communist Offensives November 1948 - January 1949.PNG`；`Communist Offensives April - October 1949.PNG` | USMA 图 6–9 · 约 889×687 | **只有箭头、集团军符号、李宗仁防线**（1949-02–04），**没有控制区面** | 是 | 行军 / 主攻方向描摹；K19 可取"李宗仁长江防线"作参照 |
| P9 | **`China Communist Controlled Areas, 1945-1947 - DPLA - fcf9e57e32bee59c1519defdd8d46e43.jpg`** | 图面署 "Department of State, Map Division 10745 August 1947"（Commons 把作者写成 CIA，是 NARA 的保管单位）· **8268×6888** · NARA ID 159081626 | 六分图：**15 AUG. 1945 / 15 JAN. 1946 / 1 AUG. 1946 / 11 NOV. 1946 / 15 JAN. 1947 / 1 JULY 1947**；红色 = 中共控制区；1946-01-15 图另画"OCCUPIED BY U.S.S.R."（东北）；有经纬网（104°–136°E，约 29°–53°N）、省界、铁路；右下插图含海南 | **是** | **很好**：每个分图有 4°经纬网，二次多项式配准即可；分图约 1300 px 宽（原图），描摹精度估计 10–20 km。南界只到长江下游一带，华南（东江、琼崖、湘赣边等游击区）只在海南插图里有 |
| P10 | **`North China Areas of Politico-Military Control - DPLA - 38139702ef980d427886291c13766ab8.jpg`** | "Department of State, Division of Map Intelligence and Cartography, 10048 February 1946" · 7788×7294 | "NOVEMBER 15, 1945 – JANUARY 1, 1946"：中共控制区 / 控制未定区 / 非中共控制区（"中央政府、'地方政权'、伪军、日军、美军"）三类，加两个月内易手的城镇；图注写明"部分基于无法核实的声明" | **是** | 很好：2° 经纬网，范围 109–126°E、31–42°N |
| P11 | `North China Areas of Politico-Military Control, August 1, 1946 - DPLA - 55ee2dccb421f94c6b1329ea19f83362.jpg`（7788×7644）；`Northeast China- Areas of Politico.Military Control, August 1, 1946 - DPLA - a512c77f1f63a793712231e8ca58afa9.jpg`（6408×6307）；`North China Areas of Politico-Military Control, November 11,1946 - DPLA - e977d9d65d3528b84f7dd844404ddf68.jpg`（7836×8681）；`North China Areas of Politico-military Control, 15 August 1947 - DPLA - 1e624ff873a62c9c3c18bc0f50c38da0.jpg`（6060×6616） | 同系列（Commons 署 CIA / NARA） | P10 的后续各期 | 许可是 / 图未逐张看（同系列，标题日期读到） | 同 P10；用来细化 P9 对应分图 |
| P12 | **`Communist China 14 December 1949 - DPLA - 96c46fc755f7c2c9d8637659fe17a37f.jpg`** | "11460 Map Division, CIA, 12-49"，CIA Reproduction · 3720×3334 | 中共控制区（粉）、"Line of Communist advance, 12 Oct. 1949"、进军箭头、滇桂边"亲共游击区"；未控制：西藏、西康、川西、海南、台湾 | **是** | 好：5° 经纬网，全国尺度 |
| P13 | CIA ORE 77-48《Chinese Communist Capabilities for Control of All China》（1948-12-10）附图 "CHINA COMMUNIST-CONTROLLED AREAS 17 NOVEMBER 1948"；我读到的副本：https://www.generalstaff.org/WW3/Docs/CIA/ORE-77-48_10-DEC-1948_Bin-3.pdf （第 4 页，"DECLASSIFIED Authority NND 947003"）；CIA Reading Room 另有 CIA-RDP78-01617A003300210001-1 | CIA（ORE） | 全国图，比例尺 1:16,400,000，5° 经纬网；**黑白扫描，图例四五类符号在 80 dpi 下读不出**，控制区像是用浅色 / 网点区分，华北有若干斜线块 | **部分**：图存在、日期对；**能否分辨控制区待高分辨率核读** | 如果找到清楚的扫描（CIA Reading Room 原件、或 NARA 国务院地图处同期彩色原图），K18 可用；否则降级 |
| P14 | CIA ORE 45-49《Probable Developments in China》（1949-06-16）附图 "China Communist-Controlled Areas, 23 May 1949"（据搜索摘要：标出 1949-04-20 的控制区和 04-20 → 05-23 新增）；CIA Reading Room print/61791（CIA-RDP86B00269R000300040003-1） | CIA | — | **部分**：只来自搜索摘要，CIA 阅览室今天拒绝脚本访问，**图没看到** | 若属实，**正好是 K19（1949-04-23）**；施工前必须亲眼核 |
| P15 | `Map of China with War Areas - NARA - 140696126.jpg` | OSS R&A，Map No. 5625.2，"WAR AREAS 23 JUNE 1945" · 13248×17447 | 国民政府**战区**（第 1–10 战区、各方面军）界线，**不是**日占区 | 是 | 不作控制区；可作章节 08–09 细看的参考 |
| P16 | `Japanese Ichigo Plan - April 1944.jpg`；`Ichigo plan.jpg` | CMH（Romanus & Sunderland《Stilwell's Command Problems》"ICHIGO Plan"；《China Defensive》CMH Pub 72-38） · 643×739 | 一号作战计划箭头 | 许可是 / 图未看 | 行军箭头 |
| P17 | `China situation Oct1944.jpg` | CMH《Time Runs Out in CBI》"Situation in China, October 1944"（hyperwar 目录核对过图名） · 475×550 | 中国军队集团（蓝圈）、日军各军（红）、盟军机场；**没有占领区面** | 是 | 不能做 K14 的面；只作核对 |
| P18 | `Situation after Battle of Xuzhou, 1938.png` | 驻日美军总部 Japanese Monograph JM-179《Central China Operations Record 1937–1941》 · 816×519 | 徐州会战后日中双方部署 | 许可是 / 图未看 | 章节 07 的节拍核对 |
| P19 | `Map of Manchukuo in 1935.jpg` | 南满洲铁道株式会社 / 满洲文化协会 1935 · 18515×25956 | 满洲国全图 | Commons 标 PD（日本团体作品 1935 年发表，日本已过保护期）；美国状态**没有再核** | 满洲国外框和省界的核对 |
| P20 | Leavenworth Paper No. 7（Glantz《August Storm》1983，美国陆军 CSI） | — | 苏军 1945-08 满洲战役 | **否**：只在 `Manchuria Operation map-en.svg`（SilverStar54，CC BY-SA 4.0）的描述里看到"Based on David Glantz's maps in Levenworth Paper No 7"，原件没查 | 苏军推进箭头 |

没能访问：Perry-Castañeda 图书馆（maps.lib.utexas.edu，被 Anubis 反爬拦截）；Library of Congress 地图检索（Cloudflare 质询）；West Point 旧版图集页（403）。这三处可能还有 1937–1944 的公有领域图，施工时用浏览器手动查。

---

## 3. Commons 上的 CC 地图（C 系列）

| C# | 文件 | 作者 · 许可 · 尺寸 | 描述 / 依据（原文要点） | 核实 | 用途 |
|---|---|---|---|---|---|
| C1 | `Chine 1911-1916.png` | Elryck · CC BY-SA 4.0 · 4000×4000 | "Carte des évènements en chine … de 1911 à 1916"；source = own，**无依据** | 许可是 / 图未看 | K1 核对 |
| C2 | `Chine de 1917 à 1920.png`（另有 `-zh` 版） | Elryck · CC BY-SA 4.0 · 3500×3500 | 图题 "La Chine en 1920 : La guerre Anhui-Zhili"；按省上色：皖、直、奉、晋、滇、川、旧桂、粤、黔、马家、新疆各系；标外蒙、图瓦、西藏、租界；**无依据** | 是（看过图） | **K2 的省份归属核对**（按省整块，与 §6 做法一致） |
| C3 | `Chine 1921-1922.png`、`Chine 1923-1924.png`、`Chine 1925-1926.png`、`Chine 1927-1928.png`、`Chine 1929-1930.png` | Elryck · CC BY-SA 4.0 · 4000×4000 | 各两年一张，wikitext 只有 `{{own}}`，**无依据** | 许可是（读了 wikitext）/ 图未逐张看 | K3–K7 核对 |
| C4 | `护国战争.svg` | Rowanwindwhistler，Buernia 译 · CC BY-SA 3.0 | 1915–16 各省反袁独立 | 许可是 | K1（1916-06 南方独立各省）核对 |
| C5 | `TerritoriosDeLaCamarilladeAnhui1917.svg` | 由 P1 衍生 · CC BY-SA 3.0 | 1917 年中皖系控制省份 | 许可是 | K1–K2 核对 |
| C6 | `Map of Northern Expedition.png` | SY · CC BY-SA 4.0 · 922×1192 | 北伐示意，own work，**无依据** | 许可是 | K4–K6 核对、北伐路线 |
| C7 | `Northern Expedition 1926–28.svg` | Goran tek-en · CC BY-SA 4.0 | 由 C3 `Chine 1925-1926.png` 衍生，信息来自 alchetron.com | 许可是 | 不作依据（来源是内容农场） |
| C8 | `The situation during the First Northern Expedition.png` | DankMorocco · CC BY-SA 4.0 · 2026-07 上传 | "(Simplified)"，own work | 许可是 | 不用 |
| C9 | `Central Plains War.png` | SY · CC BY-SA 4.0 · 1128×798 | 中原大战形势，own work | 许可是 | K7 核对 |
| C10 | `Republic of China edcp location map May 1930.svg` | Lilauid · CC BY-SA 4.0 | 1930-05 北平国民政府（黄）/ 南京国民政府（蓝），省级 | 许可是 | K7 前夜的省份归属核对 |
| C11 | `China Soviet Zones.png` | SY · CC BY-SA 3.0 · 1274×899 | "Areas controlled by Communists during 1929–1935"，虚线圈示意，**汇总了 7 年，无依据** | 是（看过图） | K7 中央苏区的**示意**范围（虚线 + 图例"示意"）；正文写明是 1929–35 的汇总 |
| C12 | `Map of the Northeast Jiangxi Soviet.png` | SilverStar54 · CC BY-SA 4.0 · 2988×2040 | 闽浙赣苏区核心区 + 部分 / 一度控制的县；依据 Benton 1992《Mountain Fires》、Kim 1974《The Politics of Chinese Communism》 | 许可是 | 有出处的县级图，但只有一个苏区；作为细看 |
| C13 | **`China before the Xi'an Incident.svg`** | SilverStar54 · CC BY-SA 4.0 · 512×690 | 1936-12 华东：中共 / 中央 / 半自治亲中央 / 东北军西北军及盟友 / 日本；省界底图来自 `China, administrative divisions - en - colored (1936).svg`；冀东依据 `Map of East Hebei Autonomous Council.svg`；控制程度依据 Li Huayin 2020、Esherick 2022（pp. 137, 139, 162）、Pantsov 2023、Ch'en 1991 等，**逐条注页码** | 是（读了 wikitext） | **K9 主源**（同类图里出处写得最好的一张）；但它的省界底图本身是 Commons 图（Milenioscuro，CC BY-SA 4.0，"Chinese point of view"），配准残差要单独报 |
| C14 | `Map of East Hebei Autonomous Council.svg` | Ericmetro · CC BY-SA 3.0 | 冀东防共自治政府 | 许可是 | K9 |
| C15 | `Map of Reformed, Provisional Gov of ROC and Mengjiang (1937-1940) - en.svg` | Ericmetro · **CC0** · 217×277 | 维新、临时政府与蒙疆的名义辖区，"based on [1]" | 许可是 | 汪政权 / 蒙疆**名义辖区**的标注（不是实际占领） |
| C16 | `Map of Shaan-Gan-Ning.svg` | Ericmetro · CC BY-SA 3.0 · 415×441 | "Shaan-Gan-Ning Border Region, 1937-1949"；边界依据 `Zhonghua Minguo Quhua Fanti.svg` | 许可是 | **K12 唯一可画面的中共根据地**；注意它把 1937–1949 当成一个范围 |
| C17 | `Operation Ichi-Go.svg` | Ai6z83xl3g · CC BY-SA 3.0 · 1119×857 | 一号作战示意图，底图与 USMA 图同尺寸 | 许可是 | 箭头核对 |
| C18 | `Japanese Occupation of China 1940.svg` | 由 `Japanese Occupation - Map.jpg`（USMA）经西语版译回 · CC BY-SA 3.0 | 同 P4 | 许可是 | 不需要（直接用 P4） |
| C19 | `Theaters of Chinese National Revolutionary Army.png` | SY · CC BY-SA 4.0 · 2480×3508 | 1938 末–1940 初各战区 | 许可是 | 细看 |
| C20 | `Three Campaigns of Chinese Civil War.png`、`Pingjin Campaign.png`、`Hainan Island Campaign.png` | SY · CC BY-SA 4.0 | 三大战役等示意，own work | 许可是 | 箭头核对 |
| C21 | `Manchuria Operation map-en.svg` | SilverStar54（衍生自 Tazadeperla）· CC BY-SA 4.0 | 依据 Glantz《Leavenworth Paper No 7》 | 许可是 | K15 苏军推进核对 |
| C22 | `ROC Retreat to Taiwan.svg`；`Map of The ROC government’s retreat route zh-hant.svg` | SilverStar54 / Lilauid · CC BY-SA 4.0 | 国民政府迁都路线 | 许可是 | movements |
| C23 | `Battle of Xuzhou 1938.jpg` | みや東亞 · CC BY 3.0 · 769×1025 | "戦史叢書「支那事変陸軍作戦2」付表"的重绘 | 许可是 | **不用**：底本是日本防卫厅《战史丛书》（有版权），Commons 上的许可只覆盖重绘者的部分 |
| C24 | `Japanese zones of control.png`、`Japanese claimed zones.png` | 迪士尼 / 美国战时新闻处《Why We Fight》1944 截图 · PD | "点与线"示意（看过图） | 是 | 只作科普插图参考，**不配准**（无比例尺、宣传片动画） |
| C25 | `Fourth encirclement campaign against the Jiangxi Soviet.jpg` | Thehistorianisaac · CC0 | 遵义会议纪念馆展板照片 | 许可是 | **不用**：照片作者的 CC0 不覆盖展板地图本身的版权 |
| C26 | `NRA Military Regions in August 1937.JPG` | Slb nsk · CC BY-SA 3.0 | 抗战纪念馆展板照片 | 许可是 | 不用（同上） |

---

## 4. 逐帧表

"配准"一栏：**好** = 有经纬网或规整底图，残差预计 ≤ 25 km；**中** = 需用城市 / 海岸控制点，预计 25–60 km；**差** = 示意图。"建议"：保留 / 合并 / 删 / 有条件保留。

### K1 · 1916-06-06（袁世凯去世）

| 来源 | 许可 | 核实 | 配准 | 说明 |
|---|---|---|---|---|
| Henriot 1912–1921 省界（§1.4） | CC0（待抄原文） | 部分 | 好 | 几何底图 |
| OSS 3448 省界（1944） | PD | 是 | 中 | 备选 / 核对；1916 时热河、察哈尔、绥远还是特别区，要按 Henriot 的分期处理 |
| C1、C4、C5 | CC BY-SA | 许可是 | 中 | 省份归属核对 |
| CShapes China 1914–1921（含外蒙古） | CC BY-NC-SA 4.0 | 是 | 好 | 外框 |

**建议：保留。**做法 = 真实省界 + 文献记载的各省归属（北京政府 / 护国军诸省 / 西藏、外蒙古实际自治），按省整块上色；省内分裂（四川、湖南）用"多方 / 争夺"类 + 斜线，正文说明。

### K2 · 1920-07-19（直皖战后）

同 K1 底图；C2（就是"1920 直皖战争"图）作省份归属核对；P1 不适用（1925）。**建议：保留。**

### K3 · 1924-11-03（第二次直奉战后）

Henriot 1922–1928 省界；C3 `Chine 1923-1924.png`；P1（1925 联盟圈）作邻近日期核对。**建议：保留。**

### K4 · 1926-07-01（北伐出发前）

C3 `Chine 1925-1926.png`、P1、C6。国民政府只有两广（湘南唐生智刚倒向），按省归属清楚。**建议：保留。**

### K5 · 1927-04-12（四一二）

C3 `Chine 1927-1928.png`、C6。长江以南多省按省归国民革命军；武汉 / 南京分裂不分色（同一 entity，正文交代）。**建议：保留。**

### K6 · 1928-12-29（东北易帜）

C3 `Chine 1927-1928.png`、P2（1928–37 KMT 直辖 + 冯、阎、李、张）。**建议：保留**；按 P2 把"直辖"与"名义归附"分两种深浅（引擎已有按 entity 上色，需要两个 entity 或 `nominal` 标志，见 §5）。

### K7 · 1930-11-04（中原大战后 + 中央苏区）

C3 `Chine 1929-1930.png`、C9、C10、P2；中央苏区只有 C11（示意）、C12（闽浙赣，有出处）。**建议：保留**；苏区用虚线 + "示意"图例，正文写明 C11 是 1929–35 汇总。

### K8 · 1932-03-01（满洲国）

省界拼合（辽宁 + 吉林 + 黑龙江）+ OHM 2885965 外框核对 + P19 核对；日本、朝鲜、台湾、关东州来自 CShapes / OHM。CShapes **没有**满洲国。**建议：保留。**

### K9 · 1936-12-12（西安事变）

**C13 主源**（出处最完整），C14 冀东，C15 蒙疆前身；P2 核对。**建议：保留。**

### K10 · 1937-12-13（南京陷落）

| 来源 | 说明 |
|---|---|
| P7 `Major Japanese drives in 1937.jpg` | 只有 1937 年 7 月前的占领 + 推进箭头 |
| C15 | 临时政府名义辖区（1937-12-14 成立），不是占领范围 |

**没有找到画了 1937 年 12 月日军实际占领范围的可用地图。**建议：**删除单独的面帧**——沿用 K9 版图（加上 P7 的 1937 年 7 月前已占地区），用推进箭头（平津、平汉、津浦、淞沪—南京）和城市陷落事件来讲，不画占领面。

### K11 · 1938-10-27（武汉、广州陷落）

P4（1940）的前线代表的是 1939–1944 的稳定线（期间还有南昌 1939-03、南宁 1939-11 等变化），拿来标 1938-10-27 不诚实；P18（JM-179 徐州会战后）只覆盖华中。**建议：合并到 K12**，把 K12 的日期改成 1940 年内（见 §6），章节 07 用箭头 + 事件。

### K12 · 1941-01-14（皖南事变）

| 来源 | 说明 |
|---|---|
| P4 / P6 | 日占区（1940 / 1941），**二战管线已配准** |
| C15 | 汪政权 / 蒙疆的名义辖区 |
| C16 | 陕甘宁边区（唯一可画面的根据地） |
| — | 晋察冀、晋绥、晋冀鲁豫、山东、苏北、皖中等根据地：**没有可配准的 1940–41 年来源** |

**建议：保留，日期改为 1940-12-31 前后或保持 1941-01-14 但写明"日占区据 1940 年图"**。中共只画陕甘宁（C16）；其余根据地用点位 + 名称标注（"敌后根据地，范围随扫荡变化，图上不画边界"），这是诚实的做法。

### K13 · 1942-06-01（缅甸失守）

二战主题已有的缅甸帧（`pd-burma-1942`）+ P4。中国境内与 K12 几乎相同（浙赣会战 1942-05–09 期间）。**建议：保留**（复用二战数据，成本低）。

### K14 · 1944-12-10（一号作战后）

| 来源 | 说明 |
|---|---|
| P17 Situation in China, Oct 1944 | 只有部队，没有占领面 |
| P16 ICHIGO Plan | 计划箭头 |
| P5 USMA 战争结束时 | 日占区含湘桂走廊，但这是 1945-08；1945 年 5–7 月日军已从柳州、桂林、南宁一带后撤，1945 年春又占了老河口、芷江方向的一部分 |

**没有找到 1944 年 12 月的占领范围图。**建议：**改期为 1945-08-15**，用 P5（日占区 + 根据地示意）+ P9 第一分图（1945-08-15 中共控制区，比 P5 细得多）；一号作战用 P16 箭头 + 事件讲。这样 K14 变成"投降时"，原 K15 往后挪（下一条）。

### K15 · 1945-09-09（受降）→ 建议改 1946-01-15

| 来源 | 说明 |
|---|---|
| P9 第二分图 15 JAN. 1946 | 中共控制区 + **苏联占领东北** |
| P10（1945-11-15 → 1946-01-01，华北） | 中共 / 未定 / 非中共三类 + 易手城镇，最细 |
| C21 | 苏军 1945-08 推进 |

**建议：保留，改期 1946-01-15**（P9 分图日期；1946-01-10 停战令是现成的事件）。若 Gavin 要保留"受降日"，可用 P10（截至 1945-11-15），日期改 1945-11-15。

### K16 · 1946-06-26（内战开始）→ 建议改 1946-08-01

P9 第三分图（1 AUG. 1946）+ P11 华北、东北 1946-08-01 大比例尺两张。**建议：保留，改期 1946-08-01**（离 06-26 五周，原图日期可直接对上）。

### K17 · 1947-06-30

P9 第六分图 **1 JULY 1947**（几乎同日）+ P11 华北 1947-08-15 核对。**建议：保留，改期 1947-07-01。**

### K18 · 1948-11-02（辽沈后）

P13 ORE 77-48 "17 November 1948"（扫描差）；P8（箭头）。**建议：有条件保留，改期 1948-11-17**：施工第一步取得清楚的 P13 扫描（CIA Reading Room 原 PDF，或在 NARA 找国务院地图处同期彩图）；读不出控制区就把 K18 删掉，辽沈用箭头 + 事件。

### K19 · 1949-04-23（渡江）

P14 ORE 45-49 "23 May 1949"（含 04-20 控制区，**未亲见**）；P8 李宗仁防线；P12 的"12 Oct. 1949 前进线"。**建议：有条件保留，改期 1949-04-20**（若 P14 证实）。不成立的话，退一步用 P12 的 1949-10-12 前进线做一帧 1949-10-12（中华人民共和国成立后不久），K19 删掉。

### K20 · 1949-12-10（政府迁台北）

**P12 CIA 11460（14 December 1949）** + CShapes（Taiwan 1949-12-08 起单列）。**建议：保留，改期 1949-12-14 或保持 12-10**（四天差别，写明据 12-14 图）。

---

## 5. 最难的缺口

1. **1937–1945 中共根据地**：唯一有日期、可配准的是 P9 的 1945-08-15 分图和 P5（示意）。1938–1944 的根据地范围在中文史料里有很多地图（军事科学院《中国抗日战争史地图集》、各省党史地图），但都是有版权的出版物，不能描。日本方面的"治安区 / 准治安区 / 未治安区"图（华北方面军 1941–42）在《战史丛书》里，同样有版权；美国陆军 Japanese Monographs（JM-178/179/180 等，公有领域）可能有附图，**这次没查到具体图版**，值得施工时翻 hyperwar 的 JM 目录（https://www.ibiblio.org/hyperwar/Japan/Monos/ ）。在找到之前：K12 只画陕甘宁，其余写成点位。
2. **日占区的逐年变化**：只有 1940（P4）、1941（P6）、1945（P5）三张，都是 USMA 示意级。1937-12、1938-10、1944-12 都没有。
3. **内战前线 1948-11 → 1949-04**：只有 CIA 报告里的黑白附图（P13 已见，质量差；P14 未见）。USMA 图 7–9 只有箭头。
4. **华南**：P9、P10、P11 都只画到长江下游，华南的东江纵队、琼崖纵队等不在图上（P9 海南插图除外）。正文交代即可。
5. **军阀时期的"按省归属"**：Elryck 系列图没有出处，USMA 图是示意圈，所以 K1–K7 的派系归属要逐省从文献取（来源表 [S#] 逐省一条），Commons 图只作核对。精度是"省级"，省内割据（四川防区制、河南、湖南）只能用"争夺"斜线。
6. **Henriot 省界数据的可用性**：今天连不上网站，许可和依据都只来自搜索摘要。如果它不可用，退回 OSS 3448（1944，PD）+ 国务院 10743（1947，PD）自己描省界，1916–1928 的特别区和后来新设省份要按文献调整，工作量增加。

---

## 6. 推荐的最终关键帧（18 帧，其中 2 帧有条件）

| 新 K | 日期 | 内容 | 主源 | 精度 |
|---|---|---|---|---|
| K1 | 1916-06-06 | 北京政府与护国诸省（按省） | Henriot 省界 + 文献；C1/C4/C5 核对 | 省级 |
| K2 | 1920-07-19 | 直皖战后（按省） | 同上；C2 | 省级 |
| K3 | 1924-11-03 | 第二次直奉战后（按省） | 同上；C3、P1 | 省级 |
| K4 | 1926-07-01 | 北伐前 | 同上；C3、P1、C6 | 省级 |
| K5 | 1927-04-12 | 长江以南归国民革命军 | 同上；C3、C6 | 省级 |
| K6 | 1928-12-29 | 东北易帜（直辖 / 名义归附） | 同上；P2 | 省级 |
| K7 | 1930-11-04 | 中原大战后 + 苏区（示意） | 同上；C9、C10、P2；C11 示意 | 省级 + 示意 |
| K8 | 1932-03-01 | 满洲国 | 省界拼合；OHM 2885965、P19 核对；CShapes | 省级 |
| K9 | 1936-12-12 | 西安事变前夜 | C13 主源；C14、C15 | 中 |
| — | （原 K10） | 删面帧：沿用 K9 + 1937 推进箭头 | P7 | — |
| K10′ | 1940-12-31（或 1941-01-14，写明据 1940 图） | 日占区 / 国府 / 陕甘宁 + 其他根据地点位（原 K11+K12 合并） | P4、P6（二战已配准）；C15、C16 | 示意（日占） |
| K11′ | 1942-06-01 | 缅甸失守 | 复用二战帧；P4 | 示意 |
| K12′ | 1945-08-15 | 投降时：日占区、中共控制区、苏军进入东北（原 K14 改期） | P5 + P9 分图 1；C21 箭头 | 中（中共区为好） |
| K13′ | 1946-01-15 | 停战令时；苏联占领东北（原 K15 改期） | P9 分图 2；P10 | 好 |
| K14′ | 1946-08-01 | 内战全面爆发（原 K16 改期） | P9 分图 3；P11 两张 | 好 |
| K15′ | 1947-07-01 | 战略反攻前（原 K17） | P9 分图 6；P11 1947-08-15 | 好 |
| K16′ | 1948-11-17 | 辽沈后（**有条件**） | P13（需清楚扫描） | 待定 |
| K17′ | 1949-04-20 | 渡江前（**有条件**） | P14（需亲见） | 待定 |
| K18′ | 1949-12-14 | 两岸分治 | P12；CShapes Taiwan | 好 |

章节表（spec §2）需要相应调整：01–05 不变；06 用 K9 版图 + 箭头；07–08 共用 K10′；09 用 K11′、K12′ 前一拍讲一号作战（箭头）；10 的 `t` 移到 1946-01-13 前后（停战令），用 K12′、K13′；11 用 K14′、K15′；12 用 K16′–K18′。若 K16′/K17′ 不成立，12 章只剩 K18′（+ P12 的 1949-10-12 前进线），三大战役和渡江全部用箭头 + 事件。

---

## 7. 没能核实的（施工前必须补）

1. Henriot / Virtual Shanghai 省界：许可原文、下载、边界依据（站点今天连不上）。
2. P14（ORE 45-49 附图）是否存在、日期和图例；P13 的清楚扫描。
3. USMA 地图的版权：West Point 页面没有明写公有领域（"For permission to reprint … contact"），与二战主题现有口径一致地按美国政府作品处理，但在来源账里写明。
4. P11 四张（1946-08-01 华北 / 东北、1946-11-11、1947-08-15）只读了标题，没逐张看图例。
5. P19（满铁 1935）在美国的版权状态没有单独核。
6. Perry-Castañeda、Library of Congress、West Point 旧站被拦截，可能还有 1937–1944 的公有领域图没看到。
7. CShapes 许可：docs/09 写成 CC BY 4.0，实际 CC BY-NC-SA 4.0，需要修正并让 Gavin 确认 NC 对本 App 的影响。

## 8. 许可义务（预估）

- 公有领域（P 系列、OSS、国务院、CIA、CMH、USMA）：无署名义务，仍逐条记来源。
- CC BY-SA（C2、C3、C9–C14、C16、C21 等）只要有任何一张被**描摹**进几何（预计 K7 示意苏区、K9、K10′ 的陕甘宁），衍生的 `control.json` 就要按 **CC BY-SA 4.0** 提供，和春秋战国一样在 `data/SOURCES.md` 写明；只作"核对"的图不产生衍生义务，但仍列出。
- CShapes：CC BY-NC-SA 4.0（同二战主题）。
- CC0：OHM、C15、Henriot（若证实）。
