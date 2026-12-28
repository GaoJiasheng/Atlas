# 100 · 抽水马桶和下水道 · 内容施工 spec（v1，待 Gavin 定稿）

SpaceScene / Model3DStage，paper 默认、cinema 可切。原型：`archetypes.md` §2 封闭设备。slug `flush-toilet`。

本主题要讲清楚的是：**按一下按钮，为什么几升水就能把马桶冲干净；冲完以后，为什么总有一汪水留在下面；水离开家以后又去了哪里。** 前两件事靠的是水箱里的浮子和两个阀门，以及一段弯管；第三件事靠重力：水沿楼里的立管落下，经地下污水管流到深隧道。水处理厂和新生水已在 `water` 第 05 章讲过，这里只接上去，不重讲。

范本：结构照 docs/82（组屋电梯）；试一试复用已有的 `sim.kind: "table"`，水位复用已有的 `fill` 绑定。本轮只出 spec。**正文、字幕、来源条目、parts.json 都等 Gavin 定稿后再写。** 编号：事实 F-#，来源 P#（施工时转成 S#），引擎项 E-FT#。凡没有打开原文核过的，一律写"待核"。

---

## 0. 决定与事实复核（2026-12-28 起草）

### 0.0 决策表（默认值；带 ★ 的在 §0.1 等 Gavin 拍板）

| # | 决定 |
|---|---|
| D-1 | 对象：**组屋厕所里一只连体水箱（close-coupled）、双冲水（dual-flush）、冲落式（wash-down）、横排水（P 弯）的坐式马桶**，加上它后面的楼内排水立管、通气管、检查井、污水管，直到深隧道的入口。通用设计研究，无品牌、无型号、无文字 ★ |
| D-2 | **必须讲对的六处**：① 浮子随水面升降，水到位时把进水阀关上；② 按钮提起的是水箱底的排水阀，冲水这一下靠水自己的重量，不用电（把自来水送上高楼另要水泵，细看写一句，待核）；③ 冲落式靠水的冲力把脏东西推过弯管的坎（weir），**不是**虹吸；④ 弯管里的水是每次冲水最后留下的新水，它挡住管道里的气味，水太少就挡不住；⑤ 立管里的水贴着管壁往下流，中间是空气，通气管让气压保持平衡，弯管里的水才不会被抽走；⑥ 新加坡的雨水和用过的水走两套分开的管道 |
| D-3 | 7 章 34 拍（§6.0）★ |
| D-4 | 分区 01–05 = 水箱 / 便盆与弯管 / 楼内管道 / 地下管道 / 水和空气（只有流）（§2） |
| D-5 | 模型布局：马桶与管径按真实尺寸；楼高、管长、隧道深度压缩，用两条"省略带"断开（`hdb-lift` 已用过这种画法）。`note` 写明 |
| D-6 | 水怎样画：水箱、便盆、弯管里的水是**有体积的真水位**（`fill`）；流动的水是沿固定路线走的**粒子**，不是流体模拟。细看里直说这一点（§4） |
| D-7 | 试一试：3 张卡，共用一个 `table` 模型：第 02 章全冲 / 半冲，第 04 章弯管有水 / 干了，第 06 章五次冲水一共用多少水（§8） |
| D-8 | **必需的引擎新工作：无**。施工前有 3 条夹具验证（§9）。JS 预算 473 KB 不动 |
| D-9 | 不画粪便、不画人、不画厕所使用场面。冲走的东西用**几片白纸**表示 ★ |
| D-10 | 用词：正文写"大小便"（urine and faeces），马桶写"抽水马桶 / 马桶"，水离开家以后写"用过的水"（used water，PUB 的叫法）★ |
| D-11 | 历史一章写事实、写工作本身。早年收集夜香的人叫"收集夜香的工人 / night soil workers"，不用外号，不写笑话 ★ |
| D-12 | 事实纪律：规格行 = DESIGN；PLATE 与试一试读数 = SIM，体积前后对得上（§1.3）；规范和标准的数字引原文 |

### 0.1 等 Gavin 决定的几项

| # | 问题 | 默认（建议） | 备选与理由 |
|---|---|---|---|
| ★1 | 建模哪一种马桶 | **冲落式 + 横排水** | 新加坡旧标准 SS 379 的适用范围写明本地陶瓷便盆为冲落式（P6）；PUB 建议用墙排水、P 弯，这样楼下单位的天花板上没有管子（P2）。虹吸式只在第 03 章用一张对照图讲。没有找到组屋现用型号的一手说明（待核），所以正文写"新加坡常见的一种"，不写"组屋都是" |
| ★2 | 冲水量 | **全冲 4.0 L、半冲 3.0 L** | 这是现行标准允许的上限（P3、P4）。三勾产品为全冲 ≤ 3.5 L、半冲 ≤ 2.5 L（P8），放细看。PUB 2025 年展板仍写 4.5 L（P9），是较早的数字，不采用（与 `water` 主题的处理一致） |
| ★3 | 污物怎样表示 | **几片白纸** | 备选：什么都不放，只看水。白纸能让人看见"被推过坎"的瞬间，又不难看 |
| ★4 | 夜香的历史写多少 | **第 07 章用 2 拍 + 一张木桶插图** | 备选：只留一条细看。建议保留：1987 年才结束，许多祖父母还记得，也说明现代厕所来得并不早 |
| ★5 | "不要冲"的清单里写不写卫生巾、尿片 | **写** | HDB 的保养页原文就举这两样（P21），平铺直叙即可 |
| ★6 | 章数 | **7 章** | 备选 6 章：把第 05、06 章合并。代价是立管、通气管、污水管、深隧道挤在一起 |

其余代定（不必逐条回）：标题 EN **"How a Flush Toilet Works"** / ZH **「抽水马桶和下水道」**，短标题 "Flush toilet" / 「抽水马桶」；subject `science`；蹲厕只在细看一句；插图 4 张（§12）；iPad 首页放入 `worlds.json` 的「拆开来看」一组。

### 0.2 已做的事实复核（都打开原文读过；来源全表见 §14）

| 项 | 结论 | 来源 |
|---|---|---|
| 冲水量 | 供 WC 用的水箱须有两档：全冲不超过 4.0 L，减量冲不超过 3.0 L（SS 636 修订 1，8.3.2 条）。SS 574-1:2024 的范围同此 | P3、P4 |
| 节水标签 | 双冲水箱两勾：全冲 > 3.5–4.0 L、减量 > 2.5–3.0 L；三勾：≤ 3.5 L、≤ 2.5 L。2019-04-01 起只准供应和安装两勾及以上 | P8 |
| 便盆类型 | SS 379:1996（2012 年撤销，由 SS 574 第 2 部分取代）覆盖"带整体弯管的冲落式"坐式、蹲式、挂墙式便盆 | P6 |
| 冲落式与虹吸式 | 冲落式：冲水时盆内水位升高，水越过弯管的坎，把脏东西带走，然后回到坎的高度。虹吸式：弯管里形成虹吸把水抽走，水位降到坎以下，要另外补水 | P17（专利背景部分，带推销口吻，只取机理） |
| 楼内管道 | 马桶的排水管 100 mm；"通气立管系统"主立管 150 mm、副立管 100 mm；第 2、3 层接到副立管；每 3 层设一道横向通气管；多层住宅不准用单立管 | P1 §4.3、表 7 |
| 为什么要通气 | 排水管不可满流，要留空气通道；通气管保持气压平衡，防止水封被虹吸抽走或被正压顶破 | P1 §4.3.1、§4.3.5；P2 |
| 立管里的水 | 水贴壁成一圈往下流，中间是空气；加速只在头一两层楼，之后速度大致不变 | P23（美国国家标准局 1961 年专论，稳定流试验） |
| 水封深度 | PUB：地漏水封至少 50 mm。英国 WC 的一项测试规定冲水后水封不少于 50 mm。**新加坡 WC 的数值在 SS 574-2 正文里，没有读到，待核** | P1 §4.3.11；P24 |
| 污水管 | 新建污水管内径至少 200 mm、覆土至少 1.5 m；直径 1.0 m 及以下按不超过半满设计，流速约 1.5 m/s；雨水不得进入 | P1 §3.2.1、§4.1 |
| 深隧道 | DTSS 全长 206 km，靠重力；第一期 2008 年完成。第二期生活用水隧道内径 3–6 m，深 35–55 m | P11、P12 |
| 不要冲什么 | HDB：不要把卫生巾、尿片这类固体丢进马桶。英国水业协会：排水管只为大小便、用过的水和厕纸而设；湿纸巾是堵塞的主要原因之一 | P21、P25 |
| 早期马桶 | Harington 1596 年写书介绍抽水马桶；Cumming 1775 年取得英国第一项专利，用 S 形弯管存水挡气味；Bramah 1778 年改进阀门 | P16 |
| 新加坡夜香 | 见 §1.2 F-27 至 F-32 | P9、P13–P15 |

**冲突与处理**：① 冲水量 4.0 L 对 4.5 L：用现行标准。② 大士再生水厂启用时间：2023 年新闻稿写 2026 年（P12），DTSS 网页写 2027 年起分阶段（P11）：**不写年份**，由 `water` 主题维护。

**没核到、默认不用**：每人每天冲几次；新加坡每年堵塞多少次（只见二手转述）；湿纸巾在新加坡堵塞物里占多少；78 名工人与 15,000 只桶（只见于不列来源的博客 P28）。

---

## 1. 主题与范围

### 1.1 读者与对象

读者是住在组屋的小学生，天天用马桶，但水箱盖和墙后面的管子没看过。认字量和语气按 P4–P6 写，低年级可以靠模型和听读跟上。

对象按水走的顺序：

1. **水箱**：角阀和软管把自来水送到水箱底；进水阀、浮子、排水阀、溢流管、两块按钮。
2. **便盆和弯管**：冲水圈、便盆、存水、弯管的坎、横排水口。
3. **楼里**：100 mm 排水支管、150 mm 主立管、100 mm 副立管（兼通气）、横向通气管、屋顶通气口。
4. **地下**：检查井、150 mm 排水管、污水管、竖井、深隧道。
5. **之后**：再生水厂和新生水，只用一拍加链接。

**不讲**：卫生间装修、智能马桶、真空厕所（飞机、火车只在细看一句，待核）、化粪池结构、水处理细节、疾病的可怕描写。

### 1.2 事实表

标记：TYPICAL = 来源给出的规定或典型值；DESIGN = 本设计研究取值，落在来源允许的范围内；待核 = 施工时补核，核不到就删。

| # | 事实 | 标记 | 来源 |
|---|---|---|---|
| F-1 | 水箱两档冲水，全冲 ≤ 4.0 L，减量 ≤ 3.0 L；本模型取 4.0 / 3.0 | TYPICAL / DESIGN | P3、P4 |
| F-2 | 整体尺寸：长 665、宽 365、高 780、盆沿高 400 mm；出水口中心离地 190 mm、外径 102 mm；水箱宽 315 mm | TYPICAL（一家厂商的一款 4/2.6 L 横排水连体马桶，读自图） | P19 |
| F-3 | 材料：陶瓷（vitreous china）；座圈塑料 | TYPICAL | P19、P20 |
| F-4 | 浮子高低决定水满到哪里；进水阀上的螺丝用来调水位；水位不应超过标线 | TYPICAL | P21 |
| F-5 | 水箱里有一根溢流管：万一进水阀关不住，多出来的水从管里流进便盆，不会漫到地上 | TYPICAL | P18、P19（内置溢流） |
| F-6 | 双冲排水阀：全冲时阀提得高，浮筒托住它，水快放完才落下；半冲时提得低，松手后很快落下 | TYPICAL（一种做法） | P18 |
| F-7 | 水一直流进便盆，常见原因是排水阀的胶垫坏了或夹了细渣 | TYPICAL | P21 |
| F-8 | 排水阀口 50 mm，放水约 2 L/s：全冲约 2 s，半冲约 1.5 s | DESIGN（小孔流量粗算 2.0–2.6 L/s）；待核 | S1 |
| F-9 | 进水 0.1 L/s，补满 4.0 L 要 40 s，3.0 L 要 30 s | DESIGN；待核 | S1 |
| F-10 | 弯管通道 75 mm；存水面与坎同高，离地 200 mm；水封 50 mm | DESIGN；水封待核 | S1、P1、P24 |
| F-11 | 冲落式：水位先升高，再退回到坎的高度 | TYPICAL | P17 |
| F-12 | 虹吸式：弯管灌满后像吸管一样把水抽走，盆里水位先降，再补水 | TYPICAL | P17 |
| F-13 | 水封不能被抽走或顶破，所以排水管不满流并设通气管 | TYPICAL | P1、P2 |
| F-14 | 很久不用的地漏或马桶，水会慢慢蒸发，气味就能进来 | 常识性说明；待核一条官方来源 | — |
| F-15 | 马桶排水管 100 mm，坡度 1:20–1:60；一根支管最多接 2 件，长不超过 2.5 m | TYPICAL | P1 表 7 |
| F-16 | 主立管 150 mm、副立管 100 mm，每 3 层一道横向通气管 | TYPICAL | P1 |
| F-17 | 第 2、3 层接副立管，不接主立管 | TYPICAL | P1 |
| F-18 | 通气立管一直通到楼的最高处 | TYPICAL | P2 |
| F-19 | 水贴着管壁流，落一两层楼后速度大致不变 | TYPICAL | P23 |
| F-20 | 屋里支管由住户保养，主排水管由市镇会保养 | TYPICAL | P22 |
| F-21 | 检查井设在转弯和汇合处，最浅 750 mm；排水管最小 150 mm；接入公共窨井的末段最小 200 mm | TYPICAL | P1 |
| F-22 | 公共污水管内径至少 200 mm；200 mm 管坡度 1:50；窨井间距不超过 120 m | TYPICAL | P1 |
| F-23 | 全国公共污水管约 3,700 km | TYPICAL | P9 |
| F-24 | 深隧道靠重力输水；没有它时，要靠遍布各处的泵站（超过 130 座） | TYPICAL | P11、P12 |
| F-25 | 雨水和用过的水是两套分开的系统 | TYPICAL | P1、P2 |
| F-26 | 冲厕占家庭用水约 18 %（2016/17 年调查） | TYPICAL，写明年份 | P10 |
| F-27 | 19 世纪，夜香由工人用桶收走，送到菜园和种植园当肥料，当时由华人承办的经营团体（原文 syndicates）组织 | TYPICAL | P13 |
| F-28 | 1889 年限制仍用木桶的工人的收集时间；1891 年禁用木桶；1913 年市政府开始接手，1923 年约覆盖 15 % | TYPICAL | P13 |
| F-29 | 1911 年采纳建污水系统的方案，在亚历山大路设处理设施 | TYPICAL | P13 |
| F-30 | 1984 年超过 90 % 的人口用上现代卫生设施，夜香桶开始逐步停用 | TYPICAL | P13 |
| F-31 | 1987 年，罗弄哈鲁士（Lorong Halus）最后一个夜香收集中心关闭 | TYPICAL | P9、P13 |
| F-32 | 1997 年，全国都用上现代卫生设施 | TYPICAL | P9、P13 |
| F-33 | 国家博物馆藏有一只 1900 年代的夜香桶 | TYPICAL；尺寸单位待核 | P14 |
| F-34 | Harington 1596；Cumming 1775；Bramah 1778 | TYPICAL | P16 |

### 1.3 模拟运行点（SIM，全部可由下面的参数重算）

**水箱**：内净 290 × 135 mm，每 1 L 对应水深 25.5 mm（忽略阀体占的体积，细看写明）。满水 6.0 L，水深 153 mm。
**便盆存水**：内壁轮廓（离地高 mm，半径 mm）= (75, 45)、(150, 60)、(200, 72)、(245, 90)、(270, 103)。静止水位 200 mm 时 1,340 ml；弯管上升段 552 ml；底部弯道约 400 ml。合计约 2.3 L，少于一次全冲的 4.0 L，所以一次冲水足以换掉它。

| 时刻 `moment` | 全冲：用时 s · 水箱 L · 水深 mm | 半冲：用时 s · 水箱 L · 水深 mm | 盆内水位（相对坎）mm · 盆 ml · 上升段 ml · 水封 mm | 进水阀 | 排水阀 |
|---|---|---|---|---|---|
| `ready` 等着 | 0 · 6.0 · 153 | 0 · 6.0 · 153 | 0 · 1,340 · 552 · 50 | 关 | 关 |
| `pouring` 冲下来 | 1 · 4.0 · 102 | 1 · 4.0 · 102 | +35 · 2,028 · 707 · 85 | 开 | 开 |
| `valve-shut` 排水阀刚关上 | 2 · 2.0 · 51 | 1.5 · 3.0 · 77 | +10 · 1,512 · 596 · 60 | 开 | 关 |
| `refilling` 补水 | 22 · 4.0 · 102 | 21.5 · 5.0 · 128 | 0 · 1,340 · 552 · 50 | 开 | 关 |
| `full-again` 又满了 | 42 · 6.0 · 153 | 31.5 · 6.0 · 153 | 0 · 1,340 · 552 · 50 | 关 | 关 |

- 冲水那一两秒里进水约 0.1–0.2 L，表里忽略，写进 S1 的说明。
- **弯管快干时**（`trap = low`）：只有 `ready` 一行不同：水位 −60 mm（离地 140 mm，低于弯管下沿 150 mm），盆 544 ml，上升段 287 ml，水封 0。冲一次以后与上表相同，水封又回来了。
- **五次冲水**：五次都用全冲 20 L，每把一次换成半冲就少 1 L，全用半冲是 15 L。"五次"是举例，不是统计。

### 1.4 课纲接口、分工与互链

| 课纲 | 对应 | 写法 |
|---|---|---|
| MOE 2023 小学科学 P5 Cycles in Matter and Water（Water），pp. 49–50：水的重要；把水当作有限的资源，负责地节约用水 | 第 02、06 章的半冲与省水 | 唯一写进 `moe` 的一条（页码沿用 docs/24 已核的，施工时复核） |
| 重力（P6 Interaction of Forces，pp. 63–66） | "水靠自己的重量往下流" | 只作链接，不写进 `moe` |
| 马桶、弯管水封、虹吸、污水管 | **小学课纲没有** | 正文不暗示要考 |

| 主题 · 章 | 那边已讲 | 这边怎么用 |
|---|---|---|
| `water` · `used-water-to-newater` | 污水管、深隧道、再生水厂、薄膜、反渗透、紫外线、新生水 | 第 06 章末拍用一句话接上并链接；不重讲工序、不重复数字 |
| `water` · `every-drop` | 每人每天用水量、刷牙和淋浴怎样省水 | 第 02 章细看链接；这边只讲冲厕 |
| `four-taps` · `new-taps` | 新生水成为第三个水龙头的经过 | 第 06 章细看链接 |
| `hdb-lift` · `whole-lift` | 同一座楼里另一条看不见的竖井 | 第 05 章细看："楼里还有什么是竖着走的" |
| `forces` · `gravity-and-weight` | 重力 | 第 02 章，冲水不用电的那一句 |
| `states-of-matter` · `liquids` | 液体的形状和水面 | 第 04 章，弯管两边水面一样高 |
| `volume` · `litres-and-cubic-centimetres` | 升和毫升 | 第 02 章细看，水箱里 1 L 有多深 |
| `digestive-system` · `large-intestine-chapter` | 粪便怎样形成 | 第 06 章细看，一处链接 |
| `singapore-land-use` · `crowded-city` | 旧市区的拥挤和共用厕所 | 第 07 章链接 |

反向链接由主会话在施工后决定，本轮不改别的主题。

### 1.5 口吻与敏感处

- 厕所是日常的事，平铺直叙；不搞笑，不用"臭臭""便便"，也不躲闪。需要时写"大小便 / urine and faeces"。
- 夜香工人：写他们做了什么（逐户收桶、送走；什么时辰、怎样换桶待核），写这份工作让城市保持清洁。不写"低贱""可怜"，不渲染气味，不用外号，不对任何族群下评语。不画人脸。
- 历史上的抽水马桶不写成"西方带来文明"：各地早有处理粪便的办法，新加坡的夜香也曾是肥料。
- "弯管干了会有气味"不写成危险警告；建议只写"久不用的厕所，冲一次水"。
- 不让读者去拆水箱。涉及修理一律写"请大人处理"（"ask an adult"）。
- 堵塞的后果写"水退不下去、可能倒流"，不配难看的画面。

---

## 2. 分区 01–05

| # | id | 名称 EN / ZH | 内容 |
|---|---|---|---|
| 01 | `cistern` | Cistern / 水箱 | 水箱、进水、浮子、排水阀、按钮 |
| 02 | `pan` | Pan and trap / 便盆和弯管 | 便盆、冲水圈、弯管、存水、座圈 |
| 03 | `block` | Pipes in the block / 楼里的管道 | 支管、立管、通气管、楼板 |
| 04 | `underground` | Under the ground / 地下 | 检查井、污水管、竖井、深隧道 |
| 05 | `water-air` | Water and air / 水和空气 | 只有流 |

---

## 3. 零件表

### 3.1 坐标与尺度

- 单位米，Y 向上。**马桶所在楼层的地面 y = 0**。马桶的对称面是 z = 0，盆在右（+X），水箱、出水口、墙和立管在左（−X）。沿 z = 0 剖开，正好看见水箱—便盆—弯管—立管一条线。
- 马桶：x −0.33…+0.335，宽 z ±0.18，盆沿 y 0.40，水箱顶 y 0.78。墙面 x −0.36，立管中心 x −0.65。
- 弯管：盆底通道下沿 y 0.075；下唇 y 0.150；坎 y 0.200；出水口中心 y 0.190、内径约 90 mm。
- **楼（压缩）**：所示楼层 y 0…2.8；省略带 y 3.2…3.7；屋面 y 4.6，通气口 y 5.6。向下：省略带 y −1.6…−1.0；2 楼地面 y −2.8；地面层 y −5.6。
- **地下（压缩）**：检查井 y −6.6…−5.6；排水管约 y −6.5，向左；公共污水管约 y −7.8；省略带 y −10.2…−9.6；深隧道内径 3 m（取范围下限），y −14.0…−11.0，x −8…−5。真实深度 35–55 m 只写在细看和 `note`。
- 模型半径约 10 m，而浮子只有几厘米。镜头最近距离会跟着预设缩短（`CameraRig` 的 `NEAR_SHARE`），`hdb-lift` 已有同类近景；R0 先验证（E-FT1）。
- `note`：EN "Generic design study · not a specific brand or block · building height, pipe lengths and tunnel depth shortened" / ZH「通用设计研究 · 不代表任何品牌或楼座 · 楼高、管长和隧道深度已缩短」。

### 3.2 零件（37 个 + 2 个 context）

坐标为起点，R2 按参考图调。"DESIGN"表示没有找到公开规格、由设计研究定。

| # | id 名称 | 组 | primitive（要点） | 尺寸与来源 | 材质 | explode |
|---|---|---|---|---|---|---|
| 01 | `cistern-body` 水箱 | cistern | 5 片 `bevelBox` 拼薄壁盒，`shell` | 外宽 315、高约 370 mm（P19）；内净 290 × 135（DESIGN） | enamel 白 | 0 |
| 02 | `cistern-lid` 水箱盖 | cistern | `bevelBox`，留按钮孔 | 随水箱 | enamel | +Y 0.30 |
| 03 | `flush-buttons` 全冲、半冲按钮 | cistern | 两块半圆 `extrude`，一大一小 | 直径约 45 mm，DESIGN | stainless | +Y 0.42 |
| 04 | `cistern-water` 水箱里的水 | cistern | `box` + `fill` | 0–6.0 L，盒高 0.20 m | membrane 蓝 | 0 |
| 05 | `stop-valve` 角阀 | cistern | `lathe` + 手轮 | 1/2 英寸（P21 图，名称随 HDB：ball valve）；尺寸 DESIGN | stainless | −X 0.15 |
| 06 | `inlet-hose` 进水软管 | cistern | `tube` | 外径约 14 mm，DESIGN | stainless | −X 0.15 |
| 07 | `fill-valve` 进水阀 | cistern | `lathe` 立柱 + 阀头 | 底部进水（P4、P19）；高 230 mm，DESIGN | plastic 白 | −Z 0.18 |
| 08 | `float` 浮子 | cistern | 套在立柱上的空心 `lathe` | 直径 60、高 55 mm，DESIGN；`offset` 跟水位 | plastic 蓝 | −Z 0.26 |
| 09 | `adjusting-screw` 水位调节螺丝 | cistern | `cylinder` | 见 P21 图 | brass | −Z 0.26 |
| 10 | `flush-valve` 排水阀 | cistern | `lathe` 阀体 + 阀盘 | 阀口 50 mm，DESIGN；提起 25 mm | plastic 白 | +Y 0.22 |
| 11 | `valve-seal` 阀的胶垫 | cistern | `torus` | 随阀盘 | rubber | +Y 0.16 |
| 12 | `overflow-tube` 溢流管 | cistern | 空心 `lathe` | 内径 25 mm，管口高于满水线 20 mm，DESIGN | plastic | +Y 0.22 |
| 13 | `coupling-seal` 水箱与便盆之间的胶圈 | cistern | `torus` | DESIGN | rubber | +Y 0.08 |
| 14 | `pan-body` 便盆外壳 | pan | 椭圆放样：`lathe` + `scale` 上半，底座 `extrude`，`shell` | 665 × 365 mm，盆沿 400 mm（P19） | enamel | 0 |
| 15 | `bowl` 便盆内壁 | pan | 环形截面 `lathe`；水面以下保持正圆 | 轮廓见 §1.3 | enamel | 0 |
| 16 | `rim-channel` 冲水圈 | pan | 空心 `sweep`，闭合 | 截面约 25 mm，DESIGN | enamel | +Y 0.10 |
| 17 | `flushway` 冲水通道 | pan | 空心 `sweep` | 从阀口到冲水圈，50 mm，DESIGN | enamel | 0 |
| 18 | `trapway` 弯管 | pan | 空心 `sweep` | 通道 75 mm，坎 y 0.200，DESIGN | enamel | 0 |
| 19 | `bowl-water` 便盆里的水 | pan | `lathe` + `fill` | 1,340 ml 静止，上限 3,004 ml | membrane 蓝 | 0 |
| 20 | `trap-water` 弯管上升段的水 | pan | 圆柱 `lathe` + `fill` | 半径 37.5 mm，552 ml 静止 | membrane 蓝 | 0 |
| 21 | `trap-bend-water` 弯道底部的水 | pan | `sweep` 实体，一直有水 | 约 400 ml | membrane 蓝 | 0 |
| 22 | `seat` 座圈和盖 | pan | 椭圆 `lathe` + 盖 | 随便盆 | plastic | +Y 0.55 |
| 23 | `paper` 几片纸 | pan | 3 片薄 `bevelBox`，`repeat` | 示意 | fabric 白 | 隐 |
| 24 | `outlet-connector` 出水接头 | pan | `lathe` + 胶圈 | 配 102 mm 外径（P19） | rubber | −X 0.12 |
| 25 | `discharge-pipe` 排水支管 | block | 空心 `sweep` | 100 mm（P1 表 7） | plastic 灰 | −X 0.20 |
| 26 | `main-stack` 主立管 | block | 空心 `lathe`，三段 | 150 mm（P1） | plastic 灰 | −X 0.60 |
| 27 | `secondary-stack` 副立管 | block | 同上 | 100 mm（P1） | plastic 浅灰 | −X 0.60、−Z 0.30 |
| 28 | `cross-vent` 横向通气管 | block | `sweep` | 至少 50 mm（P1）；取 75 mm，DESIGN | plastic 浅灰 | −Z 0.30 |
| 29 | `roof-vent` 屋顶通气口 | block | `lathe` + `grille` | 高出屋面 1 m，DESIGN | plastic | +Y 0.40 |
| 30 | `floor-slabs` 楼板和墙 | block | `bevelBox`，`shell` | 层高 2.8 m（沿用 `hdb-lift` 的 DESIGN） | enamel 混凝土灰 | 0 |
| 31 | `floor-trap` 地漏 | block | `lathe` + `grille` | 出口至少 100 mm、水封至少 50 mm（P1） | stainless | +Y 0.15 |
| 32 | `pan-second-floor` 2 楼的马桶 | block | 简化外形 | 接副立管（F-17） | enamel | 0 |
| 33 | `inspection-chamber` 检查井 | underground | 薄壁 `bevelBox` + 井盖 | 深至少 750 mm（P1）；取 1.0 m | enamel 混凝土灰 | +Z 0.40 |
| 34 | `drain-line` 屋外排水管 | underground | 空心 `sweep` | 150 mm（P1） | plastic 灰 | 0 |
| 35 | `public-sewer` 公共污水管 | underground | 空心 `sweep` | 200 mm（P1 下限） | enamel | 0 |
| 36 | `drop-shaft` 竖井 | underground | 空心 `lathe` | 0.45 m，示意，待核 | enamel 混凝土灰 | 0 |
| 37 | `deep-tunnel` 深隧道 | underground | 空心 `sweep` 一段 | 内径 3 m（P12） | enamel 混凝土灰 | 0 |
| C1 | `ground` 地面剖切 | context | `box` | — | enamel 土色 | 0 |
| C2 | `rain-drain` 雨水沟 | context | U 形 `sweep` | 与污水管不相连（F-25） | enamel | 0 |

**Tier-1（R2 必须一眼对）**：① 冲落式便盆剖面：陡壁、一小汪水、上翘再下弯的弯管；② 水箱里进水阀带浮子、中间排水阀带溢流管；③ 弯管两边水面等高，下唇在水面下 50 mm；④ 水平出水口接到墙后立管；⑤ 主、副两根立管和横向通气管；⑥ 雨水沟与污水管不相连。

### 3.3 summary / detail 要点

- 每个 summary 第一句写它做什么，例："Floats on the water and shuts the fill valve when the tank is full." / 「浮在水面上，水满时把进水阀关上。」
- `trap-bend-water`、`trap-water`、`bowl-water` 三件的 detail 都说明：真实的水是连在一起的一汪，模型分三件画。
- `main-stack` 写真实做法：水贴壁走；`deep-tunnel` 写真实深度；`paper` 写"代表厕纸"。
- `bowl` 写：真实便盆水面多为椭圆，模型把水面以下做成正圆，才能算准水量。

---

## 4. 流，以及水画得诚实到什么程度

| id | 组 | 路径 | 说明 |
|---|---|---|---|
| `inlet-water` | water-air | 角阀 → 软管 → 进水阀 → 水箱 | 进水阀开时可见 |
| `flush-water` | water-air | 水箱 → 排水阀 → 冲水通道 → 冲水圈 → 沿盆壁，5 条 `paths` | 排水阀开时可见 |
| `trap-over` | water-air | 便盆 → 弯道 → 越过坎 → 出水口 | 盆内水位高于坎时可见 |
| `stack-water` | water-air | 支管 → 主立管，6 条贴壁 `paths` → 检查井 | 中间留空，让人看见空气芯 |
| `sewer-water` | water-air | 检查井 → 污水管 → 竖井 → 深隧道 | 只走管底，半满以下 |
| `vent-air` | water-air | 屋顶 → 副立管 → 横向通气管 → 主立管 | 浅色，区别于水 |
| `drain-air` | water-air | 立管 → 支管 → 弯管坎前停住 | 水封在时可见 |
| `drain-air-in` | water-air | 立管 → 支管 → 弯管 → 便盆上方 | 只在水封为 0 时可见 |

**引擎能做的**：`fill` 按毫升算出水位，水箱少几升、盆里高几毫米都是真算出来的；静止水面是平的。
**引擎做不到、要写明的**：没有水花、漩涡、湍流；水量变化由"冲下来—关阀—补水"几个停顿点之间的过渡表现，不是连续模拟；粒子只表示方向和路线，数量不代表流量；一次只有一个剖切面；拆开（EXPLODED）时不显示流。第 01 章细看放一条 "How this model shows water" / 「模型怎样画水」，把这几句说给读者。

---

## 5. 动画与姿态

| 名称 | 做法 |
|---|---|
| 浮子升降 | bind `offset`：跟 `level-mm`（per 0.001，+Y），与水面同步 |
| 排水阀提起 | bind `offset`：跟 `valve-lift-mm`，阀盘、胶垫、溢流管一起升 25 mm |
| 按钮按下 | `poses`：`press-full`、`press-half`，按钮下移 6 mm |
| 水位 | `fill`：`cistern-water`（ease 1.2 s）、`bowl-water`、`trap-water`（ease 0.6 s） |
| 白纸 | `sequence`，不循环：落在水面 → 过弯管 → 出水口；只在第 03 章第 3 拍播 |
| 座圈掀起 | `poses`：`lid-up` |

RUN 只打开当前状态下的流。冲水的先后由节拍或试一试的 `moment` 控件推进，不自动播放。

---

## 6. 章节

### 6.0 总表

| # | id | 标题 EN / ZH | view | cutaway | 主角零件 | 镜头 | 拍 |
|---|---|---|---|---|---|---|---|
| 01 | `press-the-button` | A flush from start to finish / 按下按钮之后 | assembled | none | — | hero | 4 |
| 02 | `inside-the-cistern` | Inside the cistern / 水箱里面 | assembled | `middle` | float | cistern | 6 |
| 03 | `clearing-the-bowl` | How the bowl clears / 便盆怎样冲干净 | assembled | `middle` | trapway | pan | 5 |
| 04 | `water-in-the-bend` | The water that stays / 留在弯管里的水 | assembled | `middle` | trap-water | trap | 5 |
| 05 | `down-the-block` | Down the block / 顺着楼往下 | assembled | `middle` | main-stack | block | 5 |
| 06 | `under-the-street` | Under the street / 到了地下 | assembled | `middle` | public-sewer | ground | 5 |
| 07 | `before-the-flush-toilet` | Before the flush toilet / 有抽水马桶以前 | assembled | none | — | hero | 4 |

合计 **7 章 34 拍**。`middle` = 命名剖切 `views.cuts`，平面 z = 0，去掉 +Z 一半。第 01–04 章隐藏 03、04 两组（第 01 章末拍除外）；第 05、06 章显示全部。第 07 章以插图和正文为主，模型作对照。

下面的 summary 和字幕要点都是提纲，定稿后再写成正文。

### 6.1 第 01 章 `press-the-button`

- **summary**：Press the button and a few litres of water push everything out of the bowl. The water falls by its own weight; the flush itself needs no electricity. / 按下按钮，几升水就把便盆冲干净。水靠自己的重量落下去，冲水这一下不用电。
- **正文提纲**：① 看得见的部分：水箱、按钮、便盆、盆底那汪水。② 看不见的部分：水箱里的阀门，陶瓷里的弯管，墙后的管子。③ 一次冲水的顺序，后面几章各讲一段。④ 这是哪一种马桶（冲落式、横排水），别的样子也有。

| 拍 | state | 字幕要点 |
|---|---|---|
| 1 | hero；labels cistern-body, flush-buttons, pan-body, bowl-water | 上面是水箱，下面是便盆，盆底总有一汪水 |
| 2 | xray；labels fill-valve, flush-valve, trapway | 外壳变透明：水箱里有两个阀门，便盆后面藏着一段弯管 |
| 3 | sim `moment: pouring`；flow | 按下按钮，水从水箱落进便盆，再从弯管出去 |
| 4 | 显示 03、04 组；camera block | 出了马桶，水进入墙后的立管，一直往下到地下（模型缩短了楼高） |

- **细看**：`How this model shows water`；`Other kinds of toilet`（蹲厕、挂墙式、冲水阀直接供水，P6、P7）。
- **索引**：cistern-body, flush-buttons, pan-body, seat, bowl-water, trapway, fill-valve, flush-valve, main-stack
- **名词首现**：cistern、bowl、trap

### 6.2 第 02 章 `inside-the-cistern`（含试一试 1）

- **summary**：Two valves share the work. One lets water out when you press the button; the other lets water in, and a float shuts it when the tank is full. / 水箱里两个阀门分工：一个在你按按钮时放水，另一个负责进水，水满时由浮子把它关上。
- **正文提纲**：① 等着的时候：水箱里有 6 L 水，两个阀都关着（SIM）。② 按按钮：排水阀被提起，水落下去。③ 水面下降，浮子跟着下降，进水阀打开。④ 排水阀落回，水箱重新装水；浮子升到原位，进水阀关上。⑤ 大小两个按钮：全冲 4 L、半冲 3 L。⑥ 溢流管以防万一。

| 拍 | state | 字幕要点 |
|---|---|---|
| 1 | `ready`；labels cistern-water, fill-valve, float, flush-valve | 水箱装满了，两个阀门都关着 |
| 2 | `pouring`, `full`；pose press-full；labels flush-valve, valve-seal | 按钮把排水阀提起来，水从底下的口子落进便盆 |
| 3 | `valve-shut`；labels float, fill-valve, inlet-hose | 水面低了，浮子也低了，进水阀打开，新水进来 |
| 4 | `refilling` → `full-again`；labels float | 水面托着浮子往上升；升到原来的高度，进水阀关上 |
| 5 | `valve-shut`, `half`；labels flush-buttons, cistern-water | 半冲让排水阀早一点落下，水箱里多留 1 L |
| 6 | `ready`；labels overflow-tube, adjusting-screw | 万一进水关不住，多出来的水从溢流管流进便盆，不会流到地上 |

- **细看**：`Setting the water level`（螺丝，P21；请大人处理）；`When the water never stops`（胶垫，F-7）；`The ticks on the label`（两勾、三勾，P8）；`How deep is one litre`（25.5 mm，链接 `volume`）；`A round ball or a sliding cup`（HDB 页上两种浮子都有）。
- **索引**：cistern-body, cistern-lid, cistern-water, flush-buttons, fill-valve, float, adjusting-screw, flush-valve, valve-seal, overflow-tube, stop-valve, inlet-hose
- **名词首现**：float、valve、dual flush、overflow

### 6.3 第 03 章 `clearing-the-bowl`

- **summary**：The rushing water lifts the level in the bowl until it spills over a bump inside the bend, carrying the paper with it. / 冲下来的水让盆里的水面升高，越过弯管里的坎，把纸一起带走。
- **正文提纲**：① 水从盆沿下面的一圈流出来，先洗盆壁。② 水面升高，水越过坎。③ 水的冲力把纸推过去。④ 水停了，水面回到坎的高度。⑤ 另一种做法：虹吸式。

| 拍 | state | 字幕要点 |
|---|---|---|
| 1 | cutaway；labels rim-channel, bowl, trapway | 从正中切开：盆沿里有一圈水道，盆底连着弯管 |
| 2 | `pouring`；labels rim-channel, flushway | 水从盆沿下面流出来，沿着盆壁往下冲 |
| 3 | `pouring`；`paper` 播放；labels bowl-water, trapway | 水面升高 35 mm（模型里），水越过弯管的坎，把纸推过去 |
| 4 | `valve-shut`；labels bowl-water, outlet-connector | 水箱的水放完了，多出来的水继续越过坎流走 |
| 5 | `ready`；labels bowl-water, trap-water | 水面停在和坎一样高的地方，等下一次 |

- **细看**：`Wash-down and siphonic`（配 I-2：冲落式靠推，虹吸式靠抽；虹吸式水面大一些、弯管窄一些，P17；不评哪种好）；`Why the walls are steep`（待核）；`Why four litres is enough`（弯管和盆里约 2.3 L，4 L 足够换掉，SIM）。
- **索引**：bowl, rim-channel, flushway, trapway, bowl-water, trap-water, paper, outlet-connector
- **名词首现**：wash-down、weir、siphon

### 6.4 第 04 章 `water-in-the-bend`（含试一试 2）

- **summary**：A little clean water always stays in the bend. It fills the way through, so smells from the pipes cannot come up into the room. / 弯管里总留着一些干净的水。它把通道堵住，管道里的气味就上不来。
- **正文提纲**：① 冲完留下的是最后流进来的新水。② 弯管的下唇在水面以下 50 mm，空气过不去；这叫水封。③ 弯管两边的水面一样高（链接 `states-of-matter`）。④ 水太少，下唇露出来，气味就能过去；冲一次就好了。⑤ 地漏、洗手盆下面也有同样的弯。

| 拍 | state | 字幕要点 |
|---|---|---|
| 1 | camera trap；labels bowl-water, trap-bend-water, trap-water | 冲完以后，弯管里留着水，两边水面一样高 |
| 2 | flow drain-air；labels trapway, discharge-pipe | 管道那边的空气带着气味，走到水前就过不来了 |
| 3 | `trap: low`；flow drain-air-in | 很久不用，水会慢慢变少；水面低过弯管的下唇，气味就能进来 |
| 4 | `trap: low`, `pouring` → `full-again` | 冲一次水，弯管又满了 |
| 5 | camera 地漏；labels floor-trap | 厕所地面的地漏也靠一汪水挡住气味 |

- **细看**：`How deep is the seal`（PUB 地漏至少 50 mm，P1；马桶数值待核）；`An idea from 1775`（Cumming 的 S 形弯管，P16）；`A toilet nobody uses`（久不用就冲一次）。
- **索引**：bowl-water, trap-water, trap-bend-water, trapway, discharge-pipe, floor-trap
- **名词首现**：water seal、evaporate（链接 `water/the-water-cycle`）

### 6.5 第 05 章 `down-the-block`

- **summary**：Behind the wall, pipes from every floor join tall pipes that run the height of the block. Water slides down the inside walls and air moves in the middle. / 墙后面，每层楼的管子都接到贯通全楼的立管。水贴着管壁往下流，中间是空气。
- **正文提纲**：① 支管 100 mm，带一点坡度。② 主立管 150 mm，水贴壁走。③ 空气也要有路：副立管和通气管，否则弯管里的水会被抽走。④ 2、3 楼接到另一根立管。⑤ 谁来照顾：屋里的支管归住户，主管归市镇会。

| 拍 | state | 字幕要点 |
|---|---|---|
| 1 | camera pan-wide；labels discharge-pipe, main-stack, outlet-connector | 横着的支管接到墙后的立管，不必穿过楼下人家的天花板 |
| 2 | flow stack-water；labels main-stack | 水贴着管壁往下流，中间留着空气 |
| 3 | flow vent-air；labels secondary-stack, cross-vent, roof-vent | 屋顶的开口让空气进出，管里的气压保持平稳 |
| 4 | camera trap；labels trap-water, cross-vent | 气压平稳，弯管里的水就不会被抽走 |
| 5 | camera block-low；labels pan-second-floor, secondary-stack | 靠近地面的 2 楼接在副立管上 |

- **细看**：`Does it fall faster from a higher floor`（落一两层楼后速度大致不变，P23，写明是试验条件）；`Who looks after the pipes`（P22）；`Why the pipe is never full`（P1）；`Other things that run up and down`（链接 `hdb-lift`）。
- **索引**：discharge-pipe, outlet-connector, main-stack, secondary-stack, cross-vent, roof-vent, floor-slabs, pan-second-floor, trap-water
- **名词首现**：stack、vent pipe

### 6.6 第 06 章 `under-the-street`（含试一试 3）

- **summary**：Under the ground, the water flows downhill through bigger and bigger pipes to a deep tunnel, and on to a plant where it is cleaned. / 到了地下，水顺着越来越大的管子往低处流，进入深隧道，最后到再生水厂净化。
- **正文提纲**：① 检查井：管子转弯和汇合的地方，工人从这里清理。② 污水管约半满，靠坡度流动；雨水走另外的沟。③ 深隧道靠重力，从地下把水送到再生水厂。④ 接到 `water`：净化以后，一部分做成新生水。⑤ 不要冲什么：卫生巾、尿片、湿纸巾；油也不要倒。⑥ 选半冲能少用多少。

| 拍 | state | 字幕要点 |
|---|---|---|
| 1 | camera ground；labels inspection-chamber, drain-line | 立管到了地下，先进检查井；堵了就从这里清理 |
| 2 | flow sewer-water；labels public-sewer, rain-drain | 用过的水走污水管，雨水走另外的沟，两边不相连 |
| 3 | labels inspection-chamber, public-sewer | 厕纸遇水会散开；湿纸巾、卫生巾和尿片不会，会卡在管里，应该丢进垃圾桶 |
| 4 | camera deep；labels drop-shaft, deep-tunnel | 竖井把水送进深隧道，隧道向低处斜，水自己流到再生水厂 |
| 5 | `ready`，camera ground | 在那里净化后，一部分再做成新生水（链接 `water`） |

- **细看**：`Straight into the bin`（清单与来源：HDB、Water UK，后者标明是英国）；`Why Singapore built a deep tunnel`（泵站，P11、P12）；`From flush to NEWater`（链接 `water`、`four-taps`）；`Where it comes from`（链接 `digestive-system`）。
- **索引**：inspection-chamber, drain-line, public-sewer, rain-drain, drop-shaft, deep-tunnel
- **名词首现**：sewer、used water、inspection chamber

### 6.7 第 07 章 `before-the-flush-toilet`

- **summary**：Flush toilets with a water-filled bend were patented in 1775. In Singapore, buckets were still collected by hand until 1987. / 带存水弯管的抽水马桶 1775 年取得专利。在新加坡，人工收集夜香桶一直到 1987 年才结束。
- **正文提纲**：① 1596、1775、1778 三步（P16）。② 新加坡 19 世纪：桶，工人，菜园的肥料（P13）。③ 收集夜香的工作：逐户把桶收走（换桶的细节待核）；城市的清洁靠他们。④ 污水管慢慢铺开；1984 年超过九成人口用上现代卫生设施；1987 年最后一个收集中心关闭；1997 年遍及全国。⑤ 回到今天的马桶：水封还是 1775 年那个想法。

| 拍 | state | 字幕要点 |
|---|---|---|
| 1 | cutaway middle；labels trapway, trap-water | 用一弯水挡住气味，这个办法在 1775 年取得专利 |
| 2 | assembled；配 I-3 | 在新加坡，许多人家用桶；工人把桶收走，早年送到菜园当肥料 |
| 3 | camera ground；labels public-sewer | 污水管一段一段铺开；1987 年，最后一个夜香收集中心关闭 |
| 4 | hero | 到 1997 年，全国都用上了现代卫生设施 |

- **细看**：`Night soil`（词的来历待核；1889、1891 年的规定）；`A bucket in the museum`（Roots 藏品，P14）；`Ask someone older`（可以问家里的长辈）。
- **索引**：trapway, trap-water, public-sewer, pan-body
- **名词首现**：night soil、sanitation

### 6.8 名词表（候选 16，留 12–14）

cistern 水箱、bowl 便盆、float 浮子、valve 阀门、dual flush 双冲水、overflow 溢流管、trap 弯管（存水弯）、water seal 水封、weir 坎、wash-down 冲落式、siphon 虹吸、stack 立管、vent pipe 通气管、sewer 污水管、used water 用过的水、night soil 夜香。

---

## 7. HUD

- **规格行（≤ 4）**：Full flush 4.0 L · Half flush 3.0 L · Water seal 50 mm · Main stack 150 mm。前三项 DESIGN，末项引 P1。
- **PLATE（≤ 6）**：时刻（`moment`）、水箱水量 L、进水阀开 / 关、排水阀开 / 关、盆内水位（相对坎）mm、水封 mm。全部标 SIM。
- **右上卡**：stop-valve → fill-valve → flush-valve → bowl → trapway → main-stack → public-sewer。
- **镜头预设（≤ 6）**：`hero`、`cistern`、`pan`、`trap`、`block`、`ground`。拍里的 `pan-wide`、`block-low`、`deep` 写成拍内 `camera` 坐标，不占预设。
- 选中详情、本章索引、章节轴照全引擎 HUD 铁律，不新增面板。

---

## 8. 试一试（复用 `sim.kind: "table"`）

```jsonc
"controls": [
  { "id": "flush",  "kind": "choice", "default": "full",  "options": ["full", "half"] },
  { "id": "moment", "kind": "choice", "default": "ready", "options": ["ready", "pouring", "valve-shut", "refilling", "full-again"] },
  { "id": "trap",   "kind": "choice", "default": "filled", "options": ["filled", "low"] },
  { "id": "halves", "kind": "step",   "default": 0, "values": [0, 1, 2, 3, 4, 5] }
],
"table.experiments": {
  "one-flush":    { "keys": ["flush", "moment", "trap"], "rows": 20 },   // §1.3 全表；trap = low 只改 ready 两行
  "five-flushes": { "keys": ["halves"], "rows": 6 }                      // 20 − halves
}
```

（上面是示意，选项的双语名称施工时写全。）

**输出**：`seconds`、`cistern-ml`、`level-mm`、`valve-lift-mm`、`bowl-ml`、`leg-ml`、`rise-mm`、`seal-mm`、状态 `fill-valve-state`、`flush-valve-state`、`smell`、`five-litres`。26 行全部引 S1（设计研究）。
**绑定**：`cistern-ml` / `bowl-ml` / `leg-ml` → `fill`（per 1e-6）；`level-mm` → 浮子 `offset`；`valve-lift-mm` → 排水阀 `offset`；两个阀状态和 `smell` → 流的 `visible`。

| 卡 | 章 | 改什么 | 看什么 | 先猜后看 |
|---|---|---|---|---|
| 1 `Full or half` | 02 | `flush`，再推 `moment` | 用时、水箱水量、两个阀的状态 | 从全冲改成半冲，关阀时水箱里剩的水会多还是少 |
| 2 `When the bend runs low` | 04 | `trap`，再推 `moment` | 水封 mm、气味能不能过 | 水面低过下唇，再冲一次，气味还过得来吗 |
| 3 `Five flushes` | 06 | `halves` 0–5 | 五次一共多少升；`record.chart` 画小图 | 五次里有三次用半冲，能少用几升 |

卡片文字写明：数字来自这个模型；五次是举例。

---

## 9. 引擎：现有的够用

已查 `schema.ts`、`sim-schema.ts`、`table-schema.ts`、`lib/fill.ts` 和 docs/06。**必需的新工作：无**，space-scene 不加代码，JS 预算（473 KB，现余约 3 KB）不受影响。

| 编号 | 类型 | 施工前用临时夹具验证 | 不成立时的退路 |
|---|---|---|---|
| E-FT1 | 验证 | 模型半径约 10 m 时，`cistern`、`trap` 近景能推到 0.5 m 左右，不穿近裁剪面，投影不糊 | 把深隧道和竖井移出模型，第 06 章第 4 拍改用 I-4 插图；模型半径降到约 7 m |
| E-FT2 | 验证 | 三件相接的水（两件 `fill` + 一件静态 `sweep`）在剖面上颜色一致、无重面闪烁。静态 `membrane` 件没有水色剖面 | 把 `bowl-water` 与 `trap-water` 的底都做到弯道底，静态件只留中间一小段；或静态件改用不透明水色 |
| E-FT3 | 验证 | `bowl-water` 与 `trap-water` 缓动时水面同步（同一 ease，但体积不同，中途高度可能差几毫米） | 把两件的 ease 都调短，或在拍里直接切换 |

不要求、只记下：剖面里给静态液体加水色填充，会让 E-FT2 更干净，等别的主题也需要时再做。

---

## 10. 性能与建模预算

| 项 | 目标 | 本主题估计 | 说明 |
|---|---|---|---|
| 绘制调用，静止 | < 50 | 第 01–04 章约 30；第 05、06 章约 46 | 37 件，双材质约 6 件；投影只给便盆、水箱、楼板 |
| 绘制调用，运转 | < 60 | 约 52 | 同时最多 4–5 条流 |
| 三角形 | < 0.3 M | 约 0.12–0.18 M | 便盆与弯管 `lathe` 64 段、`sweep` 32 段；立管 32 段；隧道 48 段 |
| GLB | 0 | 0 | 全程序化 |
| parts.json | ≤ 120 KB | 约 70–90 KB | 26 行表、8 条流 |
| 首屏新依赖 | 0 | 0 | `table`、`fill` 已在 chunk 里 |

超了先合并 `valve-seal`、`coupling-seal`、`adjusting-screw`，再关楼板投影，再降段数。不删 Tier-1。

**建模顺序**：先做弯管剖面（最难、最要紧）→ 便盆 → 水箱机构 → 立管 → 地下。几何建议用生成脚本 `scripts/geo/flush-toilet/build-parts.mjs`，坎高、下唇、水位都从 §1.3 一组参数算出，避免手抄错位。

---

## 11. 参考图需求（`scripts/geo/flush-toilet/refs/`，不进 git，不当贴图）

| # | 要什么 | 用于 |
|---|---|---|
| R1 | 冲落式横排水便盆的剖面图，至少两家，能量出坎与下唇 | 弯管 Tier-1；也用来核 F-10 |
| R2 | P19 数据表的尺寸图（已读） | 外形 |
| R3 | 双冲排水阀的正视与剖面（P18 专利图） | 排水阀 |
| R4 | 立柱式进水阀照片；HDB 页面的水箱内部照片（P21，只看不用） | 进水阀、浮子 |
| R5 | PUB 规范里通气立管系统的图（P1） | 立管接法 |
| R6 | Roots 夜香桶藏品页（P14，只作形制依据） | I-3 |
| R7 | Cumming 1775 专利图（公有领域版本，待找） | 第 07 章细看 |

---

## 12. 插图需求（Codex 画，Claude 逐张验收）

通用规则照 docs/82 §12：19 世纪石墨铅笔科学图版，严格中性灰，透明 PNG，无文字、箭头、人物、品牌、阴影。另加：**不画粪便，不画污渍**。

| # | 文件 | 尺寸 | 用在 | 画什么 | 必须对的 | 方法 |
|---|---|---|---|---|---|---|
| I-1 | `flush-toilet.png` | 1024 × 1024 | 封面、第 01 章 | 连体水箱马桶从正中剖开 | 水箱里有进水阀、浮子、排水阀、溢流管；弯管两边水面等高；下唇在水面以下；横排水 | AI，以 R1、R2 为构图依据 |
| I-2 | `flush-toilet-two-kinds.png` | 1536 × 1152 | 第 03 章细看 | 冲落式与虹吸式剖面并排 | 冲落式弯管短而宽；虹吸式弯管长而窄、有下降段；两边水面与各自的坎同高 | **代码画**，几何断言水面 = 坎高 |
| I-3 | `flush-toilet-night-soil-bucket.png` | 1536 × 1152 | 第 07 章 | 一只带盖的旧式夜香桶，静物 | 形制照 R6；木质还是金属先按藏品页核实；桶干净、合盖 | AI；不描摹馆藏照片 |
| I-4 | `flush-toilet-deep-tunnel.png` | 1536 × 1152 | 第 06 章 | 楼、浅层污水管、竖井、深隧道的竖向示意 | 隧道远低于污水管；雨水沟不相连；有断裂线 | **代码画** |

另需 iPad 首页贴纸一枚（照 docs/94 的风格，主体为 I-1 的简化外形）。

---

## 13. 写法与用词

| 概念 | 用 | 不用 |
|---|---|---|
| toilet | 抽水马桶、马桶；flush toilet | 座便器、洁具、loo |
| cistern | 水箱 | 储水缸 |
| trap | 弯管（首现加"存水弯"） | 返水弯 |
| used water | 用过的水 | 废水、脏水、sewage（引规范名时除外） |
| sewer | 污水管 | 下水道（只用于标题和引入一句，再说明是哪种管） |
| faeces, urine | 大小便 | 俗称、儿语 |
| night soil | 夜香 | 粪桶佬一类称呼 |
| water reclamation plant | 再生水厂 | 污水厂 |

- 句子短，一句一事。不拟人（浮子不"知道"水满了），不用感叹号，标题不用问句。
- 数字先说人话再给值："大约三大瓶饮料的水（4 L）"这类比喻须先核对容量，拿不准就不写。
- 每拍字幕说模型上正在发生什么；凡是模型里的数，写"模型里"。

---

## 14. 来源计划（施工时转 S#，再抄准措辞）

设计研究本身为 S1（§1.3 的全部参数与算式）。

| P# | 来源 | 读到的内容 |
|---|---|---|
| P1 | PUB, *Code of Practice on Sewerage and Sanitary Works*, 3rd ed., Mar 2025 — https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practice-on-Sewerage-and-Sanitary-Works-3rd-Edition--Mar-2025.pdf | 管径、坡度、通气、检查井、污水管的规定；表 6、表 7（p. 20）；§3.2.1、§4.1、§4.3 |
| P2 | PUB, FAQ Used Water（2018-07-09 更新）— https://www.pub.gov.sg/-/media/PUB/PDF/Compliance/Used-Water/FAQ/Frequently_Asked_Questions-UsedWater.pdf | 雨水、用过的水两套系统；建议横排水 P 弯；通气管防止水封流失、通到楼顶 |
| P3 | SS 636:2018 修订 1（2019-08）— https://www.singaporestandardseshop.sg/Product/DownloadPdf/c201fc6a-3154-4023-897e-e0b3f8af86ae?Page=8 | 8.3.2：全冲 ≤ 4.0 L，减量 ≤ 3.0 L |
| P4 | SS 574-1:2024 简介 — https://www.singaporestandardseshop.sg/Product/SSPdtDetail/519b6d74-7c42-42a4-bb54-7315d870144a | 双冲水箱的范围：两档水量、侧面或底部进水。只读了范围 |
| P5 | SS 574-2:2024 简介 — https://www.singaporestandardseshop.sg/Product/SSPdtDetail/3dd5f11e-0be3-4634-a3d7-9d5589742de7 | 配这些水箱的便盆。只读了范围，没有写冲落式，也没有水封数值 |
| P6 | SS 379:1996（已撤销）— https://www.singaporestandardseshop.sg/Product/SSPdtDetail/6482e440-db30-4379-9b53-ac75ff216aea | 带整体弯管的冲落式便盆：坐式、蹲式、挂墙式；配不超过 4.5 L 的水箱 |
| P7 | PUB, Water Fittings — https://www.pub.gov.sg/Professionals/Requirements/Water-Supply-Services/Water-Fittings | 双冲水箱须测试并贴标签；冲水阀 ≤ 4.0 L |
| P8 | PUB, Water Efficiency Rating & Requirements（2021-12-01）— https://www.pub.gov.sg/-/media/PUB/PDF/Compliance/WaterSupplyServices/Water-Fittings/WELS_Requirement.pdf | 两勾、三勾的水量范围；2019-04-01 起只准两勾及以上 |
| P9 | PUB, *Our Water Story* 展板（2025）— https://www.pub.gov.sg/-/media/PUB/Public/Key-Initiatives/Our-Water-SG60/Resources/Exhibition-Panels/Exhibition-Panels---Our-Water-Story.pdf | 1987、1997 两个年份；污水管 3,700 km；全冲写 4.5 L（旧值，不用） |
| P10 | PUB, WELS 手册（2017，2018 修订）— https://www.pub.gov.sg/-/media/Images/Feature/Content-Pages/Resources/Publications/Pdfs/WELS_Brochure_English.pdf | 2016/17 年家庭用水：冲厕 18 % |
| P11 | PUB, DTSS — https://www.pub.gov.sg/Professionals/Requirements/Used-Water/DTSS | 206 km、重力输水、三座厂、2027 年起分阶段 |
| P12 | PUB 新闻稿 2023-08-21 — https://www.pub.gov.sg/Resources/News-Room/PressReleases/2023/08/PUB-completes-tunneling-works-for-second-phase-of-Deep-Tunnel-Sewerage-System | 生活用水隧道内径 3–6 m、深 35–55 m；过去需超过 130 座泵站 |
| P13 | NLB Infopedia, The sanitation system in Singapore — https://www.nlb.gov.sg/main/article-detail?cmsuuid=91bf0429-55df-4a1f-85e0-38633afaca21 | 夜香、1889、1891、1911、1984、1987、1997 |
| P14 | Roots, Night-soil bucket — https://www.roots.gov.sg/Collection-Landing/listing/1136548 | 国家博物馆藏品 2000-07343，1900 年代；44.0 × 28.7 × 20.5，页面未给单位 |
| P15 | BiblioAsia, The Modern Malayan Home — https://biblioasia.nlb.gov.sg/vol-14/issue-4/jan-mar-2019/modern-malayan-home/ | 1910 年前多用夜香桶；1987 年才停 |
| P16 | Science Museum, A flushing story — https://blog.sciencemuseum.org.uk/a-flushing-story/ | 1596、1775、1778 |
| P17 | US 8,316,475 B2（背景部分）— https://patents.google.com/patent/US8316475B2/en | 冲落式与虹吸式的水位变化 |
| P18 | US 6,785,913 B2 — https://patents.google.com/patent/US6785913B2/en | 双冲排水阀：空心阀杆兼溢流，浮筒，提起高度决定水量 |
| P19 | Armitage Shanks, Profile 21 数据表（2018-08-28）— https://cdn.shopify.com/s/files/1/2780/7696/files/S309201-data-sheet.pdf | F-2 的尺寸；4/2.6 L 按钮双冲；底部进水；内置溢流；陶瓷。没有写冲落式 |
| P20 | Armitage Shanks, Sandringham 21 数据表 — https://www.heatandplumb.com/media/armitage-shanks/datasheets/file-516965.pdf | 冲落式便盆，横排水，出口外径 102 mm、中心约 190 mm |
| P21 | HDB, Home Care Guide: Toilets — https://www.hdb.gov.sg/managing-my-home/renovation-and-maintenance/home-maintenance/home-care-guide/toilets | 浮子、调节螺丝、胶垫；不要丢卫生巾或尿片 |
| P22 | HDB, Home Care Guide: Pipes — https://www.hdb.gov.sg/managing-my-home/renovation-and-maintenance/home-maintenance/home-care-guide/pipes | 支管归住户，主管归市镇会 |
| P23 | Wyly & Eaton, NBS Monograph 31（1961）— https://nvlpubs.nist.gov/nistpubs/Legacy/MONO/nbsmonograph31.pdf | 水贴壁、空气在中间；一两层楼内接近终速 |
| P24 | WRAS 测试规程 5011.6 — https://www.wrasapprovals.co.uk/downloads/regulations/5011.6.pdf | 冲水后水封不少于 50 mm（英国） |
| P25 | Water UK, Blockages factsheet（2023）— https://www.water.org.uk/sites/default/files/2023-05/Factsheet_UnflushablesNEW.pdf | 湿纸巾、卫生用品、油脂造成堵塞；只写英国 |
| P26 | Malay Mail 2024-07-08 — https://www.malaymail.com/news/singapore/2024/07/08/owners-of-singapores-new-hdb-flats-hate-eco-friendly-toilet-bowls-dump-them-as-soon-as-they-move-in/143041 | 新组屋马桶的变化；没有写冲水方式。可不用 |
| P27 | MOE, Primary Science Syllabus 2023 — https://www.moe.gov.sg/api/media/ba3562d3-5b31-4459-8693-45cde7b97273/Primary-Science-Syllabus-2023_May24.pdf | 本轮未重读，页码沿用 docs/24 |

P1–P26 都在本轮打开读过（P4、P5 只有简介页，P17 只读背景部分）。**只作线索，不引用**：P28 Remember Singapore 博客 — https://remembersingapore.org/2020/07/07/singapore-night-soil-bucket-system/ （没有列来源）。

**待核清单**：
1. 新加坡 WC 便盆的水封深度（SS 574-2 正文，付费）。
2. 组屋现用马桶是否都是冲落式。
3. 放水约 2 L/s、进水 0.1 L/s 的实测或厂商数字。
4. 弯管通道 75 mm、坎高 200 mm（找一张带尺寸的剖面）。
5. 湿纸巾：找一条 PUB 或 NEA 的说法。
6. 弯管久置蒸发：找一条官方来源。
7. 夜香桶藏品的尺寸单位与材质；"夜香 / night soil"的来历。
8. 竖井直径与做法（P1 的跌水井规定不等于深隧道竖井）。
9. 虹吸式在新加坡有多常见（不写比例）。
10. 厕纸遇水散开、检查井用来清理堵塞：都是常识，仍各找一条来源再写进正文。
11. 高层组屋的自来水要靠水泵或屋顶水箱供水：找一条 PUB 或 HDB 来源。

---

## 15. 施工顺序与验收

1. Gavin 定 §0.1。
2. E-FT1 至 E-FT3 夹具验证，结论写进 §17。
3. 收 R1–R6；先补待核 1、3、4，因为它们决定几何和表。
4. 脚手架：`pnpm tsx scripts/new-topic.ts flush-toilet --engine space-scene --subject science`。
5. 几何两轮并排（Tier-1）→ 材质 → 流、绑定。
6. 来源、名词表、零件文字 → **第 07 章样章先给 Gavin**（夜香的写法要先定调）→ 其余章。
7. 34 拍、3 张试一试卡。
8. 插图 4 张与贴纸。
9. HUD、镜头、iPad 横竖屏、事实审计。

**验收清单**

- [ ] `pnpm check`、`pnpm validate`、`pnpm test`、`pnpm build`、`pnpm e2e` 全绿；`pnpm shoot flush-toilet --beats --layout --keys` 逐张看过，两套主题、桌面、iPad 横竖屏、390 宽。
- [ ] D-2 的六处在正文、字幕、零件说明里一致。
- [ ] 单测从 §1.3 参数重算 26 行：水箱升数与水深、盆与上升段的毫升数（±1 个末位）；冲走的 = 4.0 或 3.0 L。
- [ ] 静止时便盆与弯管两边水面等高（±1 mm）；下唇在水面下 50 mm；`trap: low` 时露出。
- [ ] 浮子始终浮在水面；进水阀只在水不满时开。
- [ ] 剖面上三件水看不出接缝；流不穿过陶瓷。
- [ ] 雨水沟与污水管在模型和文字里都不相连。
- [ ] 每个数字有来源或标 SIM；待核项全部核过或删掉；英国数字写明英国。
- [ ] 不重复 `water` 第 05、07 章；§1.4 的链接都有效。
- [ ] 无粪便、无人物、无品牌、无文字贴图；历史一章的用词经 Gavin 看过。
- [ ] 静止 < 50、运转 < 60 次绘制；三角形 < 0.3 M；space-scene JS 不超过 473 KB 且本主题不加引擎代码。

---

## 16. 已知风险

| 风险 | 处理 |
|---|---|
| 弯管剖面画错就全错 | 先做它；两张以上参考剖面对照；坎高、下唇由参数生成 |
| 冲水看起来像"几张静止图" | 水位有缓动，流和白纸补上动感；字幕把先后说清楚；不假装是流体模拟 |
| 真实水面多为椭圆 | 细看写明；水面以上的盆壁仍做椭圆 |
| 模型从几厘米到二十米 | E-FT1；退路是去掉深隧道，用插图 |
| 与 `water` 重复 | 只留一拍和链接 |
| 题材被当成笑话 | 口吻照 §1.5；样章先审 |
| 冲落式的本地证据是旧标准 | 写"常见的一种"；待核 2 |

---

## 17. 施工记录

**2026-12-28，分支 `claude/flush-toilet`，状态 `draft`。** 实建 7 章 34 拍（4、6、5、5、5、5、4），41 件可选零件加 2 件陪衬，9 条流，26 行试一试表，名词 14 条，来源 27 条，3 张试一试卡。没有下载任何文件。

**夹具验证**

| 编号 | 结论 |
|---|---|
| E-FT1 | 成立。整座模型在场时，弯管和水箱的近景清楚，不穿近裁剪面 |
| E-FT2 | 引擎不用改，数据要调：静态的弯道水没有水色剖面，比两件 `fill` 的水浅；把静态水片的颜色调深后，两套主题下看不出明显接缝 |
| E-FT3 | 基本成立。冲水上升时两边水面最多差 4 mm，停下后一样高；切到“快干了”的 0.6 秒里最多差约 12 mm，停下后一样高 |

**引擎**：试过现有图元，没有一种能做出“水面以下是正圆、盆沿是椭圆、后壁陡前壁缓”的便盆，所以给 `sweep` 加了两个可选项：`section.flat` 可以逐点给值；`level: true` 让每个截面都水平。改在 `schema.ts`、`lib/sweep.ts`、`stages/model3d/organic.ts`，约 100 字节，进共用包（不是按需加载），本页 JS 425 KB，预算 473 KB。因为 `flat` 的类型变宽，`scripts/geo/frog-and-chicken/specimens.ts` 改用每站的 `flat`，生成结果不变。单测在 `organic.test.ts`。

**和规格不同的地方**

- 横向通气管：规格写 75 mm，PUB 规范原文是和副立管同样粗细，画成 100 mm。
- 水量按做出来的形状重算：静止时便盆 1,294 mL、弯管另一边 296 mL（规格写 1,340 和 552）。全冲 4.0 L、半冲 3.0 L、水封 50 mm 不变。
- 多了一个读数“流进管道的水”：水箱放出的水，减去便盆和弯管比原来多存的水；静下来以后正好是 4.0 或 3.0 L，单测逐行验算。
- 按钮分成 `full-button`、`half-button` 两件；多了 `valve-housing`、`seat-cover`；弯管上唇下的一薄层水是陪衬件 `trap-lip-water`，水封没了就不画。
- 前四章不画马桶盖，好看见里面。
- 流分成四组（干净的水、管道里用过的水、管道里的空气、有气味的空气），图例才分得清；所有流都用 `flat`，深色主题里的橙色在白瓷上才看得出来。
- 第 07 章第 2 拍还没有夜香桶的插图，画面是今天的马桶。

**没有写的**：厕纸遇水散开；检查井“用来清理”；盆壁为什么陡；“夜香”的来历；馆藏桶的尺寸（原页没有单位）；湿纸巾在新加坡堵塞里的占比；竖井直径；新加坡对马桶水封的规定（付费标准）；低楼层另接一根管的原因（只写规定本身）；虹吸式马桶在各地有多常见。

**插图的位置**（文件到了以后由主会话接上）：I-1 封面和第 01 章正文开头；I-2 第 03 章细看《冲落式和虹吸式》；I-3 第 07 章正文第 2 段之后（桶是镀锌铁做的）；I-4 第 06 章正文第 4 段之后。
