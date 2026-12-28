# 08 · Technical Plate：Atlas 的视觉与交互语言

来源：项目级 skill `.claude/skills/industrial-3d-showcase/`（沙虫 / 燃气轮机 / CDU 三个项目提炼的"技术图版"方法论）。本文是它在 Atlas 上的**适配层**：skill 讲"怎么做一个单页 Three.js 展示"，本文讲"Atlas 的两个引擎、共享部件和内容数据怎么按同一套语言打磨"。冲突时以本文为准，本文没写的按 skill 的 `references/master-spec.md`。

## 0. 适配原则

| skill 的假设 | Atlas 的现实 | 适配 |
|---|---|---|
| 单文件 HTML，三方库走 CDN，字体走 Google Fonts | Astro 静态站，禁止运行时外部请求（docs/02） | 字体用 `@fontsource` 自托管；three 走 npm；一切资源本地 |
| 每个主体手写一页 | 内容是数据，引擎复用 | 视觉语言进 token 与引擎，内容作者只填数据 |
| 单一主体、4K60 | 两个引擎、小学生、Web + 未来 iPad | 目标 1080p60，4K 不出布局错误；触控优先级高于快捷键 |
| 纸底是唯一合法底色 | Gavin 要两套主题 | **paper 是标准实现**；cinema 改为"dark plate"：同一套排版语法、克制的功能色、暗部不蓝不紫、glow 降到微弱 |
| 全程序化建模，禁 glTF | SpaceScene 数据里有 `primitive` 和 `mesh` 两种 | 程序化优先；`mesh` 只给确实画不出来的复杂有机体（人体器官）；引擎提供更丰富的程序化零件（见 §4） |
| 课程无关 | 测验 | HUD 里保留章节轨、信息面板、测验卡，只是按技术图版排版 |

## 1. 视觉语法（两套主题共用）

**纸与墨**（paper）：底 `#E9E4D8`，面板 ivory ≤ .92 不透明，墨 graphite `#2A2824`，次级 `#555047`，弱化 `#857D70`，hairline `rgba(42,40,36,.3)`。雾色 = 底色，3D 舞台与地图都"印在纸上"。可选极淡纸纹（multiply，≤ .35）。

**dark plate**（cinema）：底暖深灰 `#1F2124`（不是蓝黑），墨 `#E7E5DF`，次级 `#B9B4A8`，hairline `rgba(231,229,223,.28)`。功能色与 paper 同名同义、略提亮。glow 只给箭头头部与脉冲，强度 ≤ .35。禁止霓虹、扫描线、RGB。

**功能色**（每种只表达一个含义，低饱和）：

| 含义 | paper | 用在 |
|---|---|---|
| 冷 / 一次侧 / 同盟 | steel blue `#4F7F8C` | FLOW 冷流、TimeScene 同盟阵营 |
| 热 / 燃烧 / 轴心 | burnt orange → oxide red `#B8602E` | FLOW 热流、轴心阵营 |
| 二次回路 / 中立 | muted teal `#5E8C86` / warm grey `#8A8378` | 第二条流、中立 |
| 强调 | signal orange `#CC6328` | 选中、高亮、当前章节 |
| X-RAY | cyan `#3A9AA0` | 透视态 |
| 剖切面 | ochre `#B8973C` + 45° 剖面线 | CUTAWAY 切口 |
| 力的箭头（docs/30 F3） | 重力 slate `#295568`、摩擦力 umber `#744518`、弹簧的弹力 olive `#576A2F`、推力或拉力 plum `#8C5E86`（磁力沿用 `--pole-n`） | SpaceScene `force-vectors`，平涂不发光；token `--f-gravity / --f-friction / --f-elastic / --f-push`，cinema 提亮；四色与 `--pole-n`、`--signal` 在三种色觉缺陷模拟下两两 ΔE ≥ 9，纸底对比 ≥ 3:1；KEY 里色块旁总写名称 |
| 能量形式（docs/31 E-EN3） | 光能 mustard `#A37808`、电能 blue `#2970C2`、动能 teal-green `#236E5A`、声能 purple `#634783`、热能 red-orange `#B44225`、势能 olive-brown `#7D6D43`（cinema 提亮：`#ECCD66` `#4D8DD7` `#58C4A3` `#BD9DDA` `#EC8A5C` `#8C6D3C`） | 能量流粒子、能量链卡的带、能量条；token `--en-*`；一种颜色 = 一种形式，全主题唯一；六色在正常视觉与三种色觉缺陷模拟下两两 ΔE*ab ≥ 10，对底色 ≥ 3:1（`energy-colors.test.ts`）；名称总与颜色一起出现 |
| 血与气体（docs/40 E-HL4） | 含氧多的血 red `#C8222D`、含氧少的血 wine `#5C151B`、氧气 green `#1A8F63`、二氧化碳 warm grey `#5E554E`、空气 blue-grey `#5F7A8C`（cinema 提亮：`#FF5A5F` `#82242D` `#46C48F` `#8A786A` `#8FA9BB`） | 心肺主题的血流、气流与小球；token `--blood-rich / --blood-poor / --oxygen / --carbon-dioxide / --air`；两种血都是红（色相差 ≤ 20°、不偏紫不偏蓝）、明度差 L* ≥ 20（灰度可分），与 `--muscle-1/2/3` ΔE ≥ 15；氧气与 `--xray` 分开；二氧化碳与空气、`--neutral` 分开；空气对底色 ≥ 3:1（`blood-gas-tokens.test.ts`）；`plant` 主题的氧气仍用 `--xray`（以后统一） |
| 幼苗（docs/41 E-S1） | 有光的幼苗 leaf green `#6B8E3A`、暗处长出的幼苗 pale yellow `#E4DBA2`（cinema 提亮：`#86AB52` `#EBE2A6`） | 萌发测试里的种子与幼苗；token `--seedling / --seedling-pale`；淡黄是试一试 `tint` 的目标色（暗柜里那杯）；两者明度差 L* ≥ 20（灰度可分），淡黄 L* ≥ 80、彩度 20–40、与 `--bone`、`--food` 分开（`seedling-token.test.ts`） |
| 脑的分区与化学信号（docs/75 E-BN1） | 额叶 brick `#A34A37`、顶叶 ochre `#C6A251`、颞叶 green `#8BBC85`、枕叶 violet `#8D84D1`、小脑 teal `#4ABEC1`、脑干 warm grey `#82756A`；突触化学信号 magenta `#C23E8A`（cinema 提亮：`#C1634F` `#E3BD6A` `#A6D89F` `#A99EED` `#6ADADD` `#9C8E83`；`#E060A8`） | 脑与神经主题：分区色只在讲分区的章用拍的 `highlight.custom` 打开，其余章中性组织色；旁边总有引线标注；token `--brain-*`、`--chemical-signal`；六个分区色在正常视觉与三种色觉缺陷模拟下两两 ΔE*ab ≥ 10、都与 `--en-electrical` ≥ 15；化学信号与电信号 ≥ 20、纸底 ≥ 3:1（`brain-tokens.test.ts`） |

**字体**：标题与 HUD `IBM Plex Sans Condensed`，数字 `IBM Plex Mono`，正文（信息面板里给孩子读的段落）保留衬线以示区分；中文回退 `PingFang SC / Noto Sans CJK SC`，不自托管中文字体。小号大写 + 宽字距（.08–.16em）只用于 HUD 标签，孩子读的正文不大写。**HUD 最小字号 10 px、状态行 / 键位提示 ≥ 10.5 px（1080p，k = 1）**，面向小学生的笔记本屏，不为"技术图版味"再往下压（token 见 docs/06「HUD 缩放与响应式」）。

**禁止**：三方库默认灰塑料材质、随机堆细节、大面积黑底、霓虹、lens flare、游戏式六边形 HUD、厚重卡片阴影、圆角大于 2px 的 HUD 元素（孩子读的面板允许 6px）。

**独立成立**：按 `H` 隐藏 HUD 后，舞台画面要能当作品集封面。

## 2. HUD 布局契约（SceneHost）

```text
┌ 顶栏：◇ ATLAS · {学科} [01][02]…[NN]   VIEW [WORLD 1][EUROPE 5]… [▶ PRESENT 演示]   LOOK ▾ EN ▾ ┐
│       左：品牌 + 章节号码芯片（BG = 背景章）　中：VIEW 组 + 橙色 PRESENT　右：只有 LOOK / 语言    │
│       状态行：ATL-WW2-07 · {VIEW} · {RUNNING|PAUSED} · {MODE 50}              快捷键提示         │
├ 左：章节轨（编号 01–NN）                                           │
│ 左上贴画布：标题 / 副标题 EN+中文 / 规格 dl（4–8 行，mono 数字，来源芯片）            │
│ 左列底部：PLATE 图版块（次级读数：立面缩略图 + 状态小行 + 当前选中 + perf；可收起）     │
│ 右上：一张示意 SVG 卡（引擎决定：过程链 / 时间条 / 剖面 / 电路图）随状态高亮，可原地展开；标题右端 › 收成舞台右缘 44 px 竖页签 │
│ 右上卡下：控制面板 LAYERS / TOOLS / KEY（模式开关都在这里；顶栏只多一个 PRESENT）     │
│ 舞台中央：地图或 3D；两列引线标注                                                     │
│ 右：阅读面板（章头 → 节拍行 → 试一试 → 选中对象 → 正文 → 本章索引 → 测验；可收成 44 px 竖条，宿主级）│
├ 底（SpaceScene）：一条章节轴 [⌄] · 每章一段 + 每拍一刻度 · 右端 `05 · 2/8`；⌄ 收成44px标题条，留名称与章号 │
├ 底（TimeScene）：一条底部条 [▾] · 分段时间轴 · 状态串；泳道可展开（同一语法，PRESENT 在顶栏，这里没有）│
└ 安静小字 perf：SpaceScene 在 PLATE 块末行；TimeScene 右下 FEATURES · ZOOM                ┘
```

- DOC-ID 规则：`ATL-{TOPIC 大写去连字符前 6}-{章节序号 2 位}`，如 `ATL-SAMPLE-02`；它在**状态行最前面**（顶栏里不再有），手机上隐藏。
- **顶栏三段**（`core/Hud.tsx TopBar`）：左 = 品牌 `◇ ATLAS · {学科}` + **章节号码芯片** `01 … NN`（背景章 `BG`；带 `data-chapter="<id>"`，当前章 `.on` 实心、`aria-current="step"`；点击 = 章节轨的同一动作 `goToChapter`，← → 不变）；中 = **VIEW 组**（地理 / 模型视角预设、ORBIT、REF.，数字键）加它右端的 **`▶ PRESENT 演示`**（signal 橙实心，整个 HUD 唯一的实心橙按钮，`data-mode="presentation"`、`aria-pressed`，开关 `presentation` 模式 = 键 P；控制面板 TOOLS 里仍保留同一行）；右 = 只看舞台 Z、操作说明 ?、LOOK ▾ 和语言 ▾。三段用 grid：外侧两列 `minmax(max-content, 1fr)`，放得下时左右等宽，VIEW 组落在顶栏正中；放不下时各按内容宽度，中段略偏。< 1180 px 宽或触屏中段独占第二行居中；< 760（手机）芯片和 VIEW / PRESENT 都隐藏，章节走已有的章节轨小方块行（桌面顶栏芯片是它的桌面版）。VIEW 组**只放视角**：SpaceScene 不再有章节预设（章节就是顶栏芯片），数字键 1 = ORBIT。
- **全引擎 HUD 铁律**（Gavin 2026-10-11，所有引擎、所有主题，新主题不用再写进自己的 spec）：
  - **a · 底部是章节轴**：每个引擎底部都有章节轴（`core/axis/ChapterAxis.tsx`；TimeScene 的分段时间轴、MathScene 的步骤条是同一族，后续统一到这个组件）：章 = 等宽段（章号 + 短标题，背景章 `BG`），拍 = 段里的刻度（没写拍的章一个刻度），当前章亮、当前拍实心；点段 = 那一章第一拍，点刻度 = 那一拍，键 `,` / `.` 上一拍 / 下一拍（跨章）；不自动播放。拍在演示之外应用 = 演示里同一套舞台状态，但不进演示、没有字幕卡：字幕写进阅读面板的节拍行；URL 带 `b`（本章第几拍，从 1 起）；P 从当前拍开始。
  - **b · 底部没有别的条**：次级读数（结构 / 状态 / 选中 / perf）放在左列底部一个紧凑的 PLATE / 图版块里（可收起、手机隐藏），不另开底部面板。
  - **c · 选中对象的详情在阅读面板章头正下方**：读者点了什么，不用滚动就能看到；什么都没选就什么都不放。
  - **d · 阅读面板顺序** = 章头（n/N、章名、summary）→ 节拍行（‹ ›）→ **试一试卡片**（有 `state.sim.try` 的章；2026-10-14 补，docs/22 §0.1-2、docs/23 §0.1-2）→ 选中对象 / 当前动作卡 → 正文 → 本章索引 → 测验。试一试卡片：改变 / 不变 / 观察三行芯片、控件（≥ 44 px）、观察量大号读数（SIM）、可选的先猜后看与数据表；手机在底部抽屉里同样可用，< 1024 px 时右上的电路图卡收进它里面。
  - **e · 章节提到的每个对象都要能从阅读面板的索引里点到**（`state.index`：零件或动作），不能只藏在某一拍或另一张卡里。
- **章节轴折叠**（SpaceScene；MathScene 的三面板仍用同一个状态）：轴左端 ⌄（`.atlas-axis__fold`，44 px 宽、`aria-expanded`）把整条收成44px标题条（`.atlas-axis[data-folded]`，留「Chapters and beats / 章节与节拍」与章号、chevron），再点展开；状态是 HUD store 的 `panelsOpen`，按标签页存 `sessionStorage['atlas:panels']`，不进 URL，粘住。轴浮在舞台底部，舞台不缩（`--stage-inset` 只给 MathScene 的面板条用）。
- **底部面板整组收起**（MathScene 的 panel01–03；SpaceScene 已不用面板）：条**上缘左对齐**一个 hairline 小页签（`.atlas-panels__fold`，24 px 高、≥ 44 px 宽，坐在上边框上，`aria-expanded`；展开时 chevron 朝**下**，点它收起；收起后页签留在横条上缘、chevron 朝**上**）把三块一起收成一条至少44px的横条（`.atlas-panels__bar`，只显示三个面板的编号和标题，点它或页签展开）；状态在 HUD store 的 `panelsOpen`，按标签页存 `sessionStorage['atlas:panels']`（默认展开，**不进 URL**，粘住：换章不会展开；`__atlas.state().panels` / `setPanels`）。**舞台随之重排**：舞台（和引线 svg）的底边 = 面板条的顶边（`BottomPanels` 量出来写到 `.atlas-scene` 的 `--stage-inset`），收起后 3D 画布变高；HUD 隐藏（H / 演示）时舞台仍占满整张。阅读面板的 44 px 竖条是宿主级的，各引擎一样。LAYERS / TOOLS 控制面板自带关闭按钮，不跟这个走。
- **右上卡可收成竖页签**（两个引擎的 `card` 槽：SpaceScene 零件链 / TimeScene 参与卡）：卡片标题行**右端**一个 chevron 朝**右**的折叠钮（`.atlas-card__fold`，`aria-expanded`，≥ 44 px 命中区；TimeScene 参与卡自己的「展开全部行」切换是另一个控件，保留）。收起后卡片 `display: none`（引擎仍挂载在里面），舞台右缘出现一条 44 px 竖页签（`.atlas-card__tab`，`data-hud-panel="card-tab"`，章名竖排、chevron 朝**左**，点它恢复）；下面的 LAYERS / TOOLS 控制面板自然上移补位；引线标注与地图标牌把页签当障碍、把收起的卡片丢掉。状态在 HUD store 的 `cardOpen`，按标签页存 `sessionStorage['atlas:card']`（默认展开，不进 URL，粘住；`__atlas.state().card` / `setCard`）；`.atlas-scene[data-card="open|collapsed"]`。默认状态由空间求解器决定，手机上读者手动打开后也必须真的显示卡片。
- 阅读面板收起后的竖条：章号在中线上方、竖排章名**垂直居中**、chevron 在章名下方，三者水平居中。
- 所有 HUD 块带 `data-hud-panel`，缩放系数 `--k = clamp(min(W/1920, H/1080), .6, 1.6)`，各角以所在角为 transform-origin。
- 响应式：≥1440 完整；1080 完整略小；720 PLATE 块去掉立面缩略图只留状态行（MathScene 的三面板压缩成一行标签页）；VIEW 组放不下就折行（< 1180 px 宽独占第二行）；< 1024 阅读面板是底部抽屉；< 760 宽（手机）保留舞台 + 章节轨折叠 + 章节轴（只剩章号，没有刻度；拍用阅读面板的节拍行 ‹ › 翻）+ 底部抽屉，隐藏右上卡、PLATE 块与三面板。任何尺寸不重叠、不横向溢出。
- 现有 ChapterRail / InfoPanel / QuizCard / Counter 保留职责，按上面的排版重做皮肤（hairline、编号、芯片）。

### HUD room（docs/67，所有引擎）

- **舞台保底**：按实际 CSS 尺寸求解，左列（或页签）和阅读栏（或竖条）之间、顶栏以下、章节轴以上的主带宽 ≥ 视口50%、高 ≥ 60%。不够时依次：图例收标题行 → 右上卡收竖页签 → 左列隐藏元数据 → 左列收竖页签 → 阅读栏变窄（最窄340px，正文不缩）。横屏从不自动关闭阅读栏。1920×1080 可容纳时保持展开。手动选择优先，按标签页 sessionStorage 粘住，自动默认不持久化；旋转、分屏、窗口缩放实时重算。
- **左列三档**：open 显示全部；compact 留标题与章节轨、隐藏副标题/元数据/可视化说明；collapsed 把标题、章节轨和 PLATE 一起藏起，在 `.atlas-hud__left` 留主题名称的竖页签。所有收起入口用同一 hairline strip/tab 语法，名称 + 指向展开方向的 chevron，真实尺寸 ≥44×44，键盘可达、Enter/Space 可开，`aria-expanded` 正确；不能只留发丝线、无字点或 hover 才出现的控件。安全区、顶栏和章节轴都要让开。
- **图例与读数**：共享 KEY、LAYERS、TOOLS 标题行可折叠，保留引擎关闭钮；引擎私有图例、dated-layer、geology、reconstruction-age、equation 等由 phase 2 接同一 store。内容隐藏后不再当标注障碍，留下的页签仍算障碍。PLATE 折叠统一归宿主 store。
- **只看舞台 Z**：顶栏按钮和键共用 store；收起所有面板，保留各名称页签供单独打开，再按恢复此前折叠集合。与 H 的整套 HUD 隐藏是两个独立动作。
- **操作说明 ?**：顶栏右组 ≥44px 按钮，ESC 关闭；第一次访问仅在 localStorage 可读写时自动弹一次（`atlas:guide-seen`），点关闭或操作舞台就收起，演示/截图/e2e 不自动弹。hairline 小卡按引擎列真实鼠标、触控板、触屏手势；触屏优先触屏行，快捷键从注册表生成。中文给 P4–P6 孩子读，两套主题共用 token。
- **竖屏抽屉**：宽<1024 的抽屉继续使用；高>宽且宽<1100 也用抽屉，含1024×1366。抽屉布局里舞台是抽屉以上的页面：右上卡和图例（不是阅读栏）是舞台的右界，按同一顺序先收图例、再收卡；高度占比按抽屉以上算。手机（< 760）的左列是标题 + 章节方块行，不自动收起，PLATE 仍隐藏；唯一例外：矮屏手机（高 ≤ 760）上 MathScene 小测托盘停靠、小测还没答完期间，章节方块行和顶栏状态行自动藏起（托盘自己写着是小测）、标题保留并收成一行（PLATE 行放不下就截断），舞台实测接手腾出的高度；小测答完（答对、最后一次答错或点「给我看」；托盘里用不上的键盘随之收起）或托盘离开（离开小测拍、进入演示）即恢复（标题一行到托盘离开为止），舞台重新实测，模型放不下就缩小（≥0.75）或整个不画、不压到托盘下；缩小前先换紧凑排法（× 的等行折成并排的组、列头一行 H 百；分盘把各位叠放、盘子换行；托盘里的步进器和分/换按钮并排），换章仍走底部章节轴；右上卡收成可点开的竖页签。**模型保底**：手机（宽 < 760）上数字键盘开着会让模型舞台矮于180px时，小测以键盘收起打开（答案格旁留一个 `123` 键），点答案格或 `123` 才升起，键盘末格 ⌄ 收回，舞台高度随之让给模型（`tray/keypad-fold.ts`）。触屏 `--k` 下限1（文字不缩小），点击区始终至少44px。`freeStage` 是所有引擎可读的舞台内实测空矩形，phase 2 沿已有地图/模型取景机制接入，读者拖过后不强制重取景。

### 触屏顶栏与 App 配色（docs/95，2026-12-28）

- **触屏**（`(pointer: coarse)`）顶栏一行 60 px：返回、主题名、视角 ▾、演示、更多 ▾；上面 §2 说的芯片、VIEW 组、LOOK / 语言是鼠标版。两种形态写在同一份标记里，由 CSS 选一种，所以没有水合闪动，鼠标版逐像素不变。细则（44 px、12 px、竖屏左列、不显示的读数）在 docs/67 §2-7。菜单一律用 `widgets/Dropdown.tsx`（`variant="touch"`），动作与按钮、键共用 store。
- **`--here`** = 读者现在在哪里：当前章、当前拍、播放头、节拍行编号。默认等于 `--signal`；写新的「当前位置」标记用它，不直接用 `--signal`。地图、模型、链接、数据里的橙色仍是 `--signal`，永远不跟着换。
- **只在 iPad App 里**（`capacitor:`）顶栏、「下一章」和 `--here` 用主题所在世界（`src/play/worlds.json`）的颜色，返回、药丸按钮和翻章按钮是圆角。颜色 token 在 `src/theme/play-tokens.css`，规则在 `src/play/topic.css`，由 `src/play/WorldHead.astro` 在首帧之前挂上。网站不加载、不发布这些文件（都在 `/play/` 下）。不在任何世界里的主题保持素色。新世界要配齐 `-pill`、`-mark`、`-mark-dark`，对比度由 `tests/ipad-topic.test.ts` 把关（≥ 4.5:1）。没有动画和装饰。

## 3. 交互契约

- 镜头预设：SpaceScene 放 `ORBIT`（慢速转台）、`REF.` 和 parts.json 的命名视角（换章走顶栏章节芯片、章节轨和 ← →，章节镜头不占预设）；TimeScene 只放地理预设（`WORLD`、`WHOLE AREA` 和主题的 `presets.json`），换章走章节轨、顶栏芯片、底部条的段和 ← →（换章落在本章第一拍，不自动跑）；数字键 `1–N` 切预设，1.4–1.8 s easeInOut，球坐标插值不穿模；拖拽即 `FREE CAMERA`，点预设平滑收回。
- 模式键（按引擎）：

| 键 | SpaceScene | TimeScene |
|---|---|---|
| X | X-RAY（.3 s） | — |
| E | EXPLODED（2 s） | — |
| C | CUTAWAY 滑块（连续） | — |
| F | FLOW（= run，.6 s 淡入） | 行军箭头层 |
| R | REFERENCE（正侧 / 正前，拉直，2 s，再按恢复） | 版图对照（当前 vs 上一关键帧并排） |
| L | 标注开关 | 标签开关 |
| SPACE | 运转暂停 | 演示中：下一拍 |
| P | PRESENTATION（同右列的节拍规则） | PRESENTATION：用户翻页的节拍（点字幕卡 / → / SPACE 下一拍，← 上一拍，点节拍点跳转，不自动前进；点舞台不翻页） |
| H | 隐藏 HUD | 同左 |
| ?（Shift + /） | 操作说明开关；ESC 先关闭说明 | 同左 |
| Z | 只看舞台，再按恢复面板 | 同左 |
| ← → | 章节（落在第一拍） | 章节 |
| , . | 上一拍 / 下一拍（演示之外，跨章；章节轴） | — |
| ESC | 退出 focus / REFERENCE | 退出演示 / REFERENCE / 展开的参与卡 / 选中 |

- 按钮与键共用同一个 store 字段；按钮 `.on` 由 state 推导。模式按钮在控制面板里（LAYERS / TOOLS，每行右侧写键位字母），注册表是唯一状态来源。输入框聚焦时不响应快捷键。无意义的组合显式禁用并在状态行说明。
- 触控：所有按钮 ≥ 44px；SpaceScene 单指旋转、双指平移/缩放；TimeScene 单指平移、捏合缩放；MathScene 按模型提供点按/拖动操作，不宣称有全局镜头手势。
- 演示里的镜头（两个引擎）：换拍时系统接管镜头飞过去，飞行中舞台不接受输入；拍落定（镜头到位、字幕淡入）后读者可以拖动 / 缩放地图、旋转 / 缩放模型，点舞台不翻页也不改选中；下一拍从读者留下的位置再飞。字幕卡只在自己的区域接收输入，右上角 ⌄ 把它收成 24 px 一条，下一拍自动展开。

## 4. 模型规则（SpaceScene）

- 每个零件有功能理由（数据里的 `summary` 必须说它干什么）；禁止"为了复杂"的零件。
- 引擎提供的程序化零件（在 `primitive.kind` 基础上扩展）：`bevelBox`（真实截面 + 倒角）、`tube`（沿路径、统一弯曲半径）、`flange`（带螺栓圆）、`fins`（散热鳍片阵列）、`vessel`（圆柱 + 封头）；`repeat: {count, axis, spacing | radius}` 生成 `InstancedMesh`。
- 材质族：`casing`（拉丝铝）、`steel`（机加工钢）、`powder`（粉末涂层黑框架）、`stainless`（管路，轴向拉丝）、`copper`、`rubber`、`plastic`（哑光，非默认灰）、`glass`。程序化 canvas 纹理给 roughness 变化与拉丝方向。
- 生物 / 有机形体（docs/06「生物与有机形体」，docs/14 §8）：`sweep`（沿平滑路径放样的变径管：圆 / 扁 / U 截面、壁厚、环节沟、圆帽）、`wing`（薄膜 + 两面墨色翅脉细线，可扇形折叠）、任意 primitive 的 `scale`（椭球、扁壳）、`bilateral` 零件（只建一侧，引擎镜像另一侧；镜像件可选、可标注，不另编号）、动画 `pivot`（绕关节转）与 `sequence` 关键帧、`poses`（章 / 拍缓动到姿态，默认 0.8 s）。生物材质族：`chitin`（半光泽、按物种 tint）、`membrane`（半透明双面、不写深度、不填剖面）、`tissue`（哑光、微弱自发光仿透光）、`muscle`（纤维法线）、`trachea`（白、环纹法线）、`nerve`（淡黄）、`eye`（深色高光 + 六边形小眼法线）。软组织用低饱和的粉、赭、乳黄，不用"血腥红"；两套主题都要读得出。
- 系统分层的读法：章 / 拍 `ghost`（组以 .12 淡显、不可点、不标注）与 LAYERS 行末 `⊙` 单显，让一个系统在身体轮廓里被看见；命名剖切面 `views.cuts`（矢状 / 横切）在状态行写名字。比例尺与 PLATE 块立面的读数按 `units` 用实长（放大 40 倍的昆虫写 `10 MM`，不写 `U`）。
- 灯光：1 大柔 key（暖中性）+ 弱 fill + 半球/RoomEnvironment + 1 中性 rim，ACES Filmic。只有大件投影，地面接触阴影。
- CUTAWAY：保留 40–55% 外壳，切口 ochre + 剖面线（背面着色法，见 `perf-lessons.md` §9）。
- 性能：draw calls < 100（上限 150），三角形 ≤ 1.5 M，pixelRatio `min(dpr, 3840/W, 2)`，渲染循环零分配，`frameloop="demand"` 非运转时不渲。

### MathScene 语法（分数主题，docs/15 §4）

- 舞台是 SVG 线稿，不是 3D：纸面底、1 px 墨色发丝线、正投影的条 / 圆 / 数轴 / 分数墙 / 模型图，尺寸线与标注沿用技术图版的标尺语法（`1 WHOLE`、刻度、花括号）。无阴影、无渐变、无卡通。
- 颜色只表示**谁的**，从不表示对错：孩子的标记（涂的份、数轴上的标记、写下的数）= signal（橙）；题目给的量 = cold（青灰）；加上的第二个量 = hot（赭）；减去的量 = 墨色斜线（划掉）；"看答案"的正确状态 = 墨色虚线。**不用红 / 绿判对错**：反馈只用一句话加符号（✓ / i / ○）和边线粗细，对和错的反馈面板同一套底色。
- cinema（dark plate）是同一语法的暗底变体：孩子的标记与给定量的明度差保持可分辨（signal 在暗底上更亮，cold 不变暗到与底融合），斜线与虚线在暗底上用浅墨。
- 键盘与读屏：每个部分、数轴标记、切线光标都是可聚焦控件（涂色 = `button` + `aria-pressed`，标记 = `slider`），分数在文字里读成"three quarters / 四分之三"，图片选项带文字描述；所有操作都不依赖拖动或 hover。
- 方格（面积与周长，docs/21 §3）：格线是墨色发丝线（paper 上 ink 18 %，cinema 上 ink 24 %，每 5 格略重）；铺上的单位正方形 = signal 填色、格与格之间留发丝缝（面）；走过 / 描过的边 = signal 粗线 + 计数（线）——面和线在灰度下也分得开；给定图形 cold 轮廓、比较的第二个 hot、外框和看答案墨色虚线、拿走的角墨色斜线；尺寸线照标尺语法（延长线、两端箭头、数居中，未知写 signal 的 ?）；只标边长的图右下角固定 "Not drawn to scale / 未按比例画"。

## 5. 地图规则（TimeScene）

- **数据真实性（硬规则）**：控制区、国界、前线、行军路线必须来自真实地理数据：优先公开数据集（CShapes 2.0、Natural Earth、OpenHistoricalMap 导出、UMN Historical National Boundaries），其次把真实出版地图或维基共享资源的矢量 / 位图地图配准（控制点 + 投影换算）后描摹。每个关键帧在主题的 `data/SOURCES.md` 记录来源 URL、许可、方法和残差。禁止用几何图形或随手画的多边形代替版图。示例主题的方块多边形只允许存在于 `sample-*`。

- 底图是"印在纸上的工程图"：陆地纸色、海洋极淡、国界 hairline、控制区用低饱和阵营色 + 可选 45° 斜线填充（fill-pattern，canvas 生成），不用大色块糊满。
- 箭头是工程流线：细线 + 小箭头头，流动用虚线步进，不发光（dark plate 允许微弱）。
- 标签：引线标注语法（标签 → 短横 → 折线 → 空心圆锚点），两列对齐、贴近锚点（面向地图的边靠向锚点，引线很少超过舞台宽 35 %），近景减量，遮挡/出屏淡出。**领土名称**（键 N）是地图上的主文字：博物馆说明牌式（EN 大写宽字距 + 中文在下，无框，纸色淡光晕），写 `t` 时谁占着这块，按屏幕面积分三档、避让引线标注和 HUD，随关键帧交叉淡化（同 holder 换名在 50 % 处换字）。
- 边界：控制区沿底图海岸裁剪，海岸只有底图一条线；控制边只画不同 holder 之间的内陆分界；今天的内陆国界（`borders`）默认关，章节不列它。
- 右上卡：参战 / 控制面积随时间的条带图（SVG），当前 `t` 一条竖线。
- 底部只有一条：泳道开关 + **分段时间轴**（和演示进度条同一语法：每章等宽一段，段左界写章号和起始年月 `1941-12`，不画年 / 月刻度；段里每个演示拍一个空心小圆刻度，按拍的时间排、彼此至少 10 px，当前章的段 signal、当前拍实心；关键帧小菱形坐在轨上；点段 = 那一章的第一拍，点刻度 = 那一拍，悬停刻度出日期和字幕开头；播放头可拖，连续时间不换章；手机只画段）+ 状态串（参战方数、进行中战斗数、活跃箭头数、控制区关键帧过渡；数据统计，不标 SIM）；三条泳道（关键帧 / 行动 / 事件）默认收起，横坐标与分段时间轴一致。本章一句话概述在阅读面板头部。
- 右上卡可以原地展开成全部实体的列表，点一行 = 在地图上加粗这个实体的控制区边线 + 在阅读面板里出详情。
- PRESENTATION 是用户翻页的节拍：每章 `state.beats`（缺省一章一拍），每拍飞镜头、缓动时间、再淡入大号衬线字幕；落定后地图可以拖动、缩放，点舞台不翻页（见 §3；翻页只有字幕卡上点一下 / → / 空格 / 进度条，字幕卡 ⌄ 收成一条）；可选自动播放和浏览器语音（先读章号、章名）；HUD 只留标题块、章节行、字幕和节拍点；ESC / P 回到进入前的场景。拍同时是底部时间轴的结构（每拍一个刻度），所以写拍就是写这一章在时间轴上的几个停靠点。

## 6. 事实纪律（内容进来后生效）

- 引擎数据 schema 增加 `source?: { tag: 'fact' | 'ref' | 'reconstruction' | 'simulated'; label?: Bilingual; url?: string }`，事件、零件、规格行都可带。
- HUD 芯片：`FACT` / `REF.` / `RECON.` / `SIM`，1px 框、小号大写、中文。
- 每个主题 `data/SOURCES.md`：每条数字一条来源 URL；来源冲突列出来，不偷偷选。
- 伤亡、人口等数字：用 Counter（一个图标代表 N 人）可视化，同时给出带来源的精确值，不做隐藏。
- 页脚一行双语声明：`Independent educational visualization · not an official publication / 独立教学可视化 · 非官方发布`。

## 7. 测试 API 与 QA

核心暴露 `window.__atlas`（镜像 skill 的 `__showcase` 契约，供 `scripts/shoot.ts` 驱动）：

```ts
{ ready: Promise<boolean>,
  chapters(): string[], goToChapter(id, {instant}),
  presets(): string[], setPreset(id, {instant}),
  modes(): string[], setMode(id, on, {instant}), keymap(): {key,type,name}[],
  setPaused(on), setHud(on), setTheme('paper'|'cinema'), setLocale?: never /* 换 URL */,
  state(): SceneSnapshot & {hud, paused}, stats(): {calls?, triangles?, fps?, buffer, pixelRatio, gpu?} }
```

`pnpm shoot <topic> [--locale en|zh|all] [--theme paper|cinema|all] [--size 3840x2160] [--suffix _4k] [--shots file.json] [--keys] [--layout] [--perf] [--json out.json] [names…]`：每章 + 每模式 + 额外预设 + `hero-clean` 截图到 `shots/<topic>/<locale>-<theme>/`，收集 console error / 外部请求，`--keys` 核对键与按钮同步，`--layout` 在 3840 / 2560 / 1920 / 1280 / 900 / 390 宽度检查 `data-hud-panel` 重叠与溢出（与 e2e 共用 `tests-e2e/hud-layout.ts`），`--perf` 打印渲染计数。退出码非 0 即失败。用法细节见 docs/06 「QA：pnpm shoot」；e2e 冒烟继续用 Playwright。

## 8. 打磨轮次（Atlas 版）

按顺序执行，每轮有范围栅栏，每轮末尾：截图 → 和 skill 示例的视觉标准并排看 → 列差异 → 直接修 → 再截图 → 确认不回归 → 提交。

| 轮 | 范围 | 完成标准 |
|---|---|---|
| P1 设计语言 | tokens、字体、SceneHost 布局、widgets 皮肤、`__atlas` API、H / 数字键 / 状态行 | 两套主题下示例主题的 HUD 像技术图版；`--layout` 六个尺寸通过 |
| P2 SpaceScene | 材质族、灯光、剖切面、引线标注、模式键、ORBIT / REFERENCE、程序化零件扩展、perf 读数、右上卡与底部章节轴 / 左列 PLATE 块 | 关 HUD 的 HERO 能当封面；draw calls < 100；`--keys` 通过 |
| P3 TimeScene | 纸面底图、斜线填充、工程流线、引线标注、标尺时间轴、右上条带卡、三面板 | 同上；两主题 |
| P4 QA 与审计 | `shoot.ts`、e2e 更新、文档与截图刷新、删 TODO / 死代码、Lighthouse | 全部门槛绿；docs/06 与 08 对齐实现 |
| P5 内容期（每个主题） | skill `rounds.md` 的 R2（几何比例）→ R4（原理动画）→ R9（事实审计）按主题跑 | 主题 `status: published` 前必须过 |

**给施工方的一句话**：做任何视觉或引擎改动前，先读本文件和 `.claude/skills/industrial-3d-showcase/references/master-spec.md`，再读 `docs/06-dev-guide.md`。做完用 `pnpm shoot` 截图自证，不要只交报告。

## 9. 首页：扉页与图版目录

> 这一节只管**网站**。iPad App 的入口是另一套设计（八个彩色世界，docs/94），不受本文件的纸色、单一 signal 橙和字体约束；两边互不借用样式。App 里的主题页仍按本文件。

首页是一本**插图图集的扉页和目录**，同一套技术图版语法：纸、石墨、hairline、唯一的 signal 橙、IBM Plex Condensed 小号大写 + 衬线标题。实现：`src/pages/[locale]/index.astro`、`src/components/home/`、`src/lib/home.ts`（纯函数，有单测），样式在 `src/styles/global.css` 的 Home 段；数据字段与插图管线见 docs/06「年级、索引页与偏好」。

**插图**：每个主题一幅透明底石墨铅笔素描（19 世纪科学 / 工程图版：轮廓线 + 排线 + 点描，只有灰，没有纸、底、框、字、投影），`scripts/illustrate.ts` 处理成 800 / 1600 px webp。paper 上 `mix-blend-mode: multiply`，白色填充吃进纸色，像直接画在纸上；dark plate 上 `invert(1) hue-rotate(180deg)` + `screen` + 不透明度 .86，读作石板上的粉笔。图片盒子用 `width/height` + `aspect-ratio: 1` 预留，不产生布局位移；alt = 主题标题。历史主题的插图画器物（罗盘与地图、飞机），不画任何一方的旗帜、国徽、机徽。

**1 · 扉页（hero）**：左栏 = 小号大写引子（`AN ILLUSTRATED ATLAS —— 5 PLATES`）、衬线大标题、另一种语言的标题（中文不用斜体）、导语、一句衬线斜体题记（左侧 signal 细线）、`BROWSE THE PLATES ↓`。右栏 = 最多五幅精选插图的**构图**：

- 槽位系统 `FRONT_LAYOUTS`：1–5 幅各有一套设计好的排法（1000 宽的坐标盒，`wide` 高 800、`narrow` 高 800）。最大一幅占宽 55 %，其余 29–32 %，略有重叠，±3° 旋转，各自 z 序。手机用 `narrow`，只放前两幅。
- 每幅一条**引线标签**：`EN 小号大写 · 中文`，下面一条 hairline 下划线；引线从下划线的外端起，先沿下划线方向往外一小段，再直线到画上的空心圆。锚点按插图的覆盖掩码吸到最近的有墨格；标签放在构图的上、下两条带里，构建时按估算宽度排开（`relaxLabels`），从下方往上爬的引线自动加长外伸段，不穿过标签字。
- 动效：载入时插图淡入上升，间隔 120 ms；引线用 `stroke-dashoffset` 画出，空心圆和标签随后淡入；`prefers-reduced-motion` 直接显示终态。悬停或聚焦一幅画：画上浮 4 px，它的标签、引线、圆变 signal 橙，其余略淡。整幅画是链接（标签也能点，但不进 Tab 顺序和读屏，避免重复）。
- 只在扉页后面铺一层淡网格（32 px，径向渐隐）；纸纹是全页的 `.atlas-grain`（paper 才有）。

**2 · 学科行**：六类固定学科 + 「全部」，每格 = 28 px hairline 线描图标（烧瓶、圆规与直尺、沙漏、地球仪、叶上甲虫、穿孔卡；1.25 描边、圆头）+ 名称 + mono 计数，兼作筛选（`aria-pressed`，选中 = 墨色实心）。没有已发布主题的格子用**点线**边框 + 点线图标画“即将推出”，不是只把字变灰。手机上整行横向滚动、按格吸附。

**3 · 图版卡**：一张卡 = 一幅“图版”：插图占卡宽 38 %（手机放在上方），`PLATE 03` signal 橙 mono + 学科 / 类型标签（中性 hairline），衬线标题，副标题，mono 统计行（数据算出，如 `11 章 · 78 个事件 · 12 幅地图`），hairline 边框 + 四角外侧的定位角标。整张卡是一个链接（≥ 44 px）；悬停 / 聚焦：插图上浮 3 px，标题下出现引线式下划线（从左画出，末端一个 signal 空心圆）。没有插图的主题画点线占位框 + 学科图标，新主题永远不会“破图”。

**4 · 可扩展**：主题 ≤ 9 个是一个两栏栅格（奇数时末尾补一张点线的“更多图版正在绘制”卡，列出即将推出的学科）；超过 9 个自动按学科分节（节标题 = 图标 + 学科 + 计数），学科格既筛选也滚到那一节。扉页永远最多五幅，由 `featured` 名次决定。

**5 · 页脚与藏书票**：一行声明（独立教学可视化 · 非官方发布）+ 一枚 72 px 的圆形墨印（双圈、环绕文字 `ATLAS · 会动的课本 · EST. 2026`、中间小地球），signal 橙 70 %，旋转 −8°，SVG 滤镜做出不均匀的印泥。

**QA**：`docs/screenshots/index/{en,zh,dark,phone-390}.png`（1600×900，手机 390×844）；e2e 覆盖扉页五幅、学科图标与点线格、图版卡与统计行、加载失败退回占位框、手机两幅构图与横滑学科行。

## 10. 实现状态（P4 收口）

| 轮 | 提交 | 做了什么 | 没做 / 遗留 |
|---|---|---|---|
| 准备 | `e6c8fcb` `f882209` | 自托管 IBM Plex Sans Condensed / Mono；安装 skill、本适配文档、CLAUDE.md | — |
| P1 设计语言 | `6ef934a` | 技术图版 token（paper / dark plate）、自托管字体、SceneHost HUD 布局契约、`controls` 注册表、`window.__atlas`、H / 数字键 / 状态行、六尺寸 HUD e2e | — |
| P2 SpaceScene | `e8c3a44` | 材质族与程序化贴图、产品灯光、剖面线剖切面、引线标注、ORBIT / REFERENCE、程序化零件（bevelBox / tube / flange / fins / vessel、实例化）、零件链路卡与三面板、perf 读数 | 无 FXAA（靠 pixelRatio 与分辨率调节）；无 THERMAL 模式；无 SpaceScene PRESENTATION；X-RAY 没有"外壳 / 内核"标记（所有零件同为 .15 透明，不能只透外壳）；dark plate 下 `powder` 粉末涂层读起来偏中灰 |
| P3 TimeScene | `19797d1` | 纸面底图、斜线填充、经纬网、工程流线、引线标注、标尺时间轴、参与 / 面积条带卡、三面板、REFERENCE、PRESENTATION、跨 180° 经线环修复 | REFERENCE 用叠加（虚线边界）而非分屏对照；地图主题整页 JS 约 391 KB gz，超过 docs/02 的 300 KB 预算（MapLibre 本体 ~270 KB），待产品层决定 |
| P4 QA 与审计 | `c6134d1` | `pnpm shoot`（`scripts/shoot.ts`）；HUD 字号刻度上调（最小 10 px / 状态行 ≥ 10.5 px）；手机顶栏 `SceneMode.phone`；SpaceScene 引线标注避让模型、窄带只标选中；删未用 i18n 键与死导出；docs/06 对齐代码；截图收拢到 `docs/screenshots/<topic>/` | 未跑 Lighthouse（不新增依赖）；`simulation` 仍是后期占位引擎；软件 GL 下 fps 数字不代表真机，4K60 未在真 GPU 上验证 |
| P5 内容期 | — | — | 未开始（等 Gavin 定稿内容） |
| 版面轮（主题页） | 未提交 | 顶栏 VIEW 只放地理预设并折行、去掉 MODE 组；模式进控制面板（LAYERS / TOOLS）；阅读面板可收成 44 px 竖条（sessionStorage）、头部带 summary；TimeScene 底部合成一条（播放 · 标尺 · 状态串 · 可展开泳道），时间轴最小间距混合映射；参与卡可展开、行可点（地图加粗 + 实体详情）；PRESENTATION 改成用户翻页的节拍（ww2 第 07、11 章各四拍） | SpaceScene 保留章节镜头预设和三面板；节拍 `audio` 只预留，没有音频文件 |
| 章节轴轮（SpaceScene） | 未提交 | 三块底部面板去掉：章节轴（core/axis，段 = 章、刻度 = 拍，点刻度在演示之外应用这一拍，`,` / `.`，URL `b`，P 从当前拍开始，⌄ 收成发丝线）；左列底部 PLATE 块（立面缩略图 + RUN / FLOW / ANIM / VIEW / EXPLODE + 模拟读数 + 当前选中 + perf）；阅读面板顺序 章头 → 节拍行 → 选中对象 → 正文 → 本章索引（`state.index`：零件或按器械分组的动作 + 示例训练课）；§2「全引擎 HUD 铁律」 | TimeScene 时间轴、MathScene 步骤条尚未换成 core 章节轴组件（同一语法，待统一）；MathScene 仍有三面板 |

E-AF5（docs/45）：航空力的语义色 `--f-lift`（升力）、`--f-drag`（阻力）、`--f-thrust`（推力），paper/cinema 都定义；KEY 名称与世界方向箭头共同支持灰度辨认。翼型的迎角曲线与 Cp 图复用阅读面板试一试卡，底部仍只有章节轴。
