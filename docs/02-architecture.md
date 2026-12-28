# 02 · 技术架构

## 技术栈

| 层 | 选型 | 为什么 |
|---|---|---|
| 站点框架 | Astro 5，`output: 'static'` | 内容型站点最合适；content collections + zod 做内容校验；只给交互部分加载 JS |
| 交互岛 | React 19 + TypeScript | 引擎用 React 写，Astro 以 `client:visible` 挂载 |
| 包管理 | pnpm（本机 9.15） | 已装 |
| 样式 | Tailwind 4 + CSS 变量 token | 主题切换靠 token，不靠类名 |
| 地图 | MapLibre GL JS | 开源，矢量渲染，样式完全可控 |
| 3D | three.js + @react-three/fiber + @react-three/drei | 空间拆解引擎 |
| 图表/几何 | d3-geo, d3-scale, d3-interpolate | 投影、插值、关键帧过渡 |
| 动画 | framer-motion（UI）、three 自带 AnimationMixer（3D） | 一期不引 GSAP |
| 状态 | zustand | 每个 Scene 一个 store，状态可序列化到 URL |
| 校验 | zod + 自写脚本 | 构建前检查双语完整、引用的 geo/model 文件存在 |
| 测试 | vitest（数据层）+ Playwright（关键交互截图） | 截图回归对动画类项目最有用 |
| 部署 | Cloudflare Pages | 静态，零成本 |

二期候选：deck.gl（大量动态箭头）、geo-morpher（GeoJSON 变形，板块漂移用）、matter.js（物理模拟）。

### 底图策略

不用外部瓦片服务。陆地、海洋、湖泊、河流用 Natural Earth 50m 的 GeoJSON/TopoJSON 自带，MapLibre 作为 GeoJSON source 渲染。好处：

- 样式随主题 token 变（纸色主题是米黄陆地、浅蓝海；电影主题是深灰陆地、黑海）
- 离线可用，iPad 封装后不依赖网络
- 没有 API key、没有配额

历史国界用 UMN Historical National Boundaries（1914/1939/1945）加手工关键帧多边形。OpenHistoricalMap 作为二期可选增强，不作为依赖。

## 目录结构

```
atlas/
  docs/                         # 本套文档
  src/
    pages/[locale]/             # /en/... /zh/...
      index.astro               # 首页：扉页（精选插图构图）+ 六类入口（按类筛选）+ 图版目录（docs/08 §9）
      topics/[slug].astro       # 主题页：挂 Scene 岛 + MDX 正文
    content/
      config.ts                 # collections + zod schema
      topics/<slug>/
        topic.yaml              # 元信息（分类、规划标签、形态、主题色、状态、首页插图与精选；年级为可选规划字段）
        chapters/<nn>-<id>.mdx  # 章节正文，frontmatter 里是章节状态定义
        data/*.json             # 引擎数据（关键帧、事件、箭头、零件清单）
    engines/
      core/                     # Scene 契约、chapter 驱动、URL 状态、i18n hook
      time-scene/               # 时间演化引擎
        stages/geo/             # MapLibre 舞台
        stages/diagram/         # SVG 关键帧舞台
        timeline/               # 章节节点 + 细拖条
      space-scene/              # 空间拆解引擎
        stages/model3d/         # R3F 舞台
        stages/layer2d/         # SVG 分层舞台
        explorer/               # 选中/隔离/透视/爆炸/运转 控制
      widgets/                  # InfoPanel Legend ControlPanel QuizCard Counter
    i18n/
      ui.en.json ui.zh.json     # 界面文案
      index.ts                  # t() + locale 路由
    theme/
      tokens.css                # :root[data-theme=paper|cinema]
      map-style.ts              # 由 token 生成 MapLibre style
    lib/                        # geo 工具、时间工具、url 状态
  public/
    geo/                        # natural-earth-50m.topojson, borders-1939.geojson ...
    models/                     # *.glb
    img/
    illustrations/              # 首页铅笔插图 <stem>.webp + @2x（scripts/illustrate.ts）
    fonts/
  scripts/
    validate-content.ts         # 双语完整性、引用存在性、schema
    build-geo.ts                # 从 Natural Earth 原始数据生成精简 TopoJSON
  tests/
  astro.config.mjs
  package.json
```

## 内容模型

### topic.yaml

```yaml
id: ww2
title: { en: "World War II", zh: "第二次世界大战" }
subtitle: { en: "How the world went to war, 1939–1945", zh: "1939–1945，世界如何走向战争" }
subject: history                 # 固定六类：science | math | history | geography | biology | computer（索引页的主入口，按此顺序）
tags: [singapore]                # 可选。kebab-case 规划标签（如 beyond-syllabus），站点不渲染
levels: [P4, P5]                 # 可选。适用年级，仅作内容规划元数据，站点不展示、不筛选
moe:                             # 对齐 MOE 大纲的锚点，自由文本
  - "SS P4: The End of World War II"
  - "SS P5: The Fall of Singapore; Life Under Japanese Rule"
mode: time                       # time | space | both
engine: time-scene
stage: geo
theme: cinema                    # 该主题偏好的主题，可被用户全局设置覆盖
sensitivity: open                # open | guarded，可选元数据，不影响显示
status: draft                    # draft | ready | published（索引页只列 published，其余用 URL 进入）
blocLabels:                      # 可选，TimeScene：按主题改三个阵营和“已退出战争”的显示名（axis / allied / neutral / out），缺省用全站 time.bloc.*
  axis: { en: "Central Powers", zh: "同盟国" }
  allied: { en: "Allies (Entente)", zh: "协约国" }
cover: ./cover.jpg
```

### 章节 chapter（MDX frontmatter）

章节是故事节点。时间轴上的节点、3D 场景里的"步骤"都是同一个结构。

```yaml
id: fall-of-singapore
order: 6
title: { en: "The Fall of Singapore", zh: "新加坡沦陷" }
level: P4                        # 可选。本章最低适用年级，仅作内容规划元数据，站点不展示
sensitive: false
state:                           # 引擎进入本章时要达到的状态（引擎各自解释）
  time: "1942-02-15"
  camera: { center: [103.8, 1.35], zoom: 7.5, pitch: 30 }
  layers: [control, movements, battles]
  highlight: [kota-bharu, johor-crossing, bukit-timah]
  theme: cinema
  summary: { en: "…", zh: "…" }  # 可选（TimeScene）：阅读面板标题下的一句话概述，也是默认演示字幕
quiz:
  - q: { en: "Which direction did the Japanese army come from?", zh: "日军是从哪个方向打过来的？" }
    options: [{ en: "From the sea in the south", zh: "从南边海上" }, { en: "Down the Malay Peninsula from the north", zh: "从北边沿马来半岛南下" }]
    answer: 1
```

MDX 正文用 `<Lang en>…</Lang><Lang zh>…</Lang>` 或双栏 frontmatter 字段，构建时按 locale 取。

### 引擎数据 data/*.json

每个引擎定义自己的 zod schema（见 03）。共同约束：

- 所有展示文本是 `{ en, zh }`
- 所有 id 是 kebab-case，全主题内唯一
- 日期用 ISO 字符串，支持 `1942`、`1942-02`、`1942-02-15` 三种精度；地质时间用 `{ ma: 200 }`（百万年前）
- 数字的来源：主题可带 `data/sources.json`（`{ sources: [{ id: "S1", text: { en, zh }, url?, note? }] }`，所有引擎共用 `src/content/schema/sources.ts`）；事件的 `sources: ["S1"]` 和正文 `<Num s="S1">约 70,000</Num>` 引用它，`pnpm validate` 检查编号都存在；`scripts/sources-md.ts` 把它渲染进 `data/SOURCES.md`
- 正文除 `<Lang>` 外还可用 `<More title={{ en, zh }}>`（细看折叠块）、`<Num s>`（带来源角标的数字）、`<FlyTo preset>`（镜头跳到 `presets.json` 的预设，TimeScene），免 import；写法见 docs/06

## 国际化

- 路由前缀 `/en/` `/zh/`，Astro 内置 i18n，默认 en
- 界面文案走 `ui.<locale>.json`
- 内容文案走 `{ en, zh }` 字段，`t(field)` 取当前语言，缺中文时回退英文并在构建时报警
- 语言切换保留当前 Scene 状态（URL 其它参数不变）
- 中文字体：思源宋体/黑体子集化，英文：一款衬线标题 + 一款无衬线正文

## 主题

两套主题同时支持，用 `data-theme` 切换，token 在 `theme/tokens.css`：

| token | paper（默认） | cinema |
|---|---|---|
| bg | 米黄 #F4ECD8 | 近黑 #0E1116 |
| ink | 深棕 #2B2117 | 浅灰 #E6E6E6 |
| land / water | 纸色 / 淡青 | 深灰 / 黑蓝 |
| accent-axis / allied / neutral | 砖红 / 靛蓝 / 灰褐 | 橙红 / 青蓝 / 灰 |
| glow | 无 | 有（箭头、脉冲） |

- 站点默认 paper；主题可在 `topic.yaml` 里声明偏好（二战用 cinema），用户全局开关可强制
- MapLibre style 由 token 生成，不手写两套
- 3D 舞台的环境光、背景也读 token

建议：先按"paper 为站点基调、cinema 为战争类主题偏好"做，两套都要能跑通。

## URL 状态

```
/en/topics/ww2/?ch=fall-of-singapore&t=1942-02-10&layers=control,battles&cam=103.8,1.35,7.5
/en/topics/aircon/?part=compressor&view=xray&run=1
```

Scene store 的可序列化部分双向绑定到 query string，用 `history.replaceState` 不刷新页面。

## 年龄与敏感内容

- 年级（`topic.yaml` 的 `levels`、章节 `level`、零件 `level`）是**内容规划元数据**，全部可选，站点不渲染、不据此折叠或筛选；所有章节始终可进入
- 所有内容照实显示；`sensitive`（章节、事件）和 `sensitivity`（主题）只是可选元数据，不隐藏、不柔化、不加标记
- 伤亡数字一律用"一个图标代表 N 人"的可视化，不出现血腥图片

## iPad 封装准备（一期就遵守）

一期不做 App，但以下约束从第一天起生效，二期用 Capacitor 把 `dist/` 原样包进去即可：

1. 纯静态输出，无 SSR、无 API 路由、无 Node 运行时代码进客户端
2. `base` 可配置，资源路径相对
3. 所有交互用 Pointer Events，可点目标 ≥ 44px，关键操作不依赖 hover
4. 底图、模型、字体全部本地资源，无运行时外部请求（Wikipedia 图片等外链一期不接）
   - **唯一例外：讲解音频**（Gavin 2026-11-22 定）。预生成的讲解音频，网站和 App 都从同一个地址按需下载：网站与页面同域（Cloudflare Pages，不算外部请求）；App 从网上取，取到后缓存，取不到就退回系统朗读（Web Speech）。App 其余一切保持离线可用；不收集数据、不带身份或追踪参数，只读静态文件。音频地址用自有域名，不用 r2.dev 这类服务商默认域名。上线前同步更新 App Review 备注（现写"运行时不发网络请求"）。
   - 定稿方案（2026-11-22，细节见 docs/06「语音」与 `scripts/audio/README.md`）：edge-tts 生成 MP3（24 kHz 单声道 48 kbps），EN `en-GB-SoniaNeural` −10 %，ZH `zh-CN-XiaoxiaoNeural` −8 %；文件名是"格式 + 声音 + 语速 + 朗读文本"的哈希，改了字幕就自然换名、旧文件作废。音频放在不进 git 的 `audio/`，只在部署时由 `scripts/audio/stage.ts` 拼进上传目录 `dist-pages/`，**永不进 `dist/`**，所以 `npx cap sync ios` 拷进 App 的包里没有音频。网站同域取 `/narration/...`；App 从 `https://atlas.gavin.pub/narration/...` 取（App 的 CSP `connect-src` 只多这一个源），取到的存 IndexedDB，离线或缺文件就系统朗读。每个主题一个小索引 `/narration/<slug>.json` 列出已有的片段，部署时重写，App 也从网站取，所以补生成音频只需重新部署网站、不用重新出包。published 主题约 6,500 个片段（约 300 MB），加站点约 1,054 个文件，在 Cloudflare Pages 每次部署 20,000 个文件的上限之内。
5. PWA：manifest + service worker 预缓存，离线能打开已访问主题
6. 性能预算：单主题首屏 JS ≤ 300 KB gz；地图类主题（MapLibre 本身约 275 KB gz）放宽到 ≤ 480 KB gz（Gavin 2026-10-29 定；原 400 KB，MapLibre 加宿主外壳已约 415 KB）；GeoJSON ≤ 2 MB，glb ≤ 10 MB。SpaceScene 目前按棘轮守在 ≤ 473 KB gz、TimeScene ≤ 446 KB gz（`scripts/js-budget.ts`，`tests/js-budget.test.ts`；2026-11-02 拆分后 442–530 KB；同日合入 HUD room 宿主（自动收起求解器、操作说明、取景测量）后 sample-space 538.6 KB、地图类 480.2 KB，经主会话同意各上调一次到 539 / 481 KB；2026-11-03 第二轮拆分后 445.6–507.6 KB，上限降到 509；2026-11-12 起按实际加载计数，见下），目标仍是 300 KB，每次拆分后下调上限、不再上调
   - 首屏 JS 检查：先 `pnpm build`，再 `pnpm tsx scripts/js-budget.ts --check`；从 dist 按页面入口、所选引擎/舞台及主题数据需要的懒加载模块，递归统计静态 import，去重后逐文件 gzip，1 KB = 1024 B。计入完整首帧所需代码，不以 HUD/加载占位先出现来规避预算。2026-11-02 拆包前 → 后（KB gz）：aircon 552.11 → 442.36、solar-system 552.11 → 490.64、cells 552.11 → 481.13、how-planes-fly 552.11 → 490.33、sound 552.11 → 489.67、fractions 315.02 → 236.49；SpaceScene 仍超额，预算单测会报错，预算未放宽。后续需继续拆通用 geometry/PartNode/SceneRoot，并协调 core 宿主、CameraRig 和受保护 HUD 的依赖边界。
   - 2026-11-03 第二轮（KB gz，前 → 后）：aircon 451.5 → 445.6、steam-engine 496.4 → 456.7、container-port 490.1 → 450.4、cells 490.3 → 454.7、fossils-and-skeletons 509.8 → 470.0、heart-and-lungs 515.6 → 475.8、sample-space 538.6 → 507.6。挪走的：试一试卡片的各 sim 图（电路、能量、生命周期、检索表、显微镜、翼型、曲线）只在该 sim 有时取；带 rig 主题才取的手部 / 器械规则（`stages/model3d/bodyKit.ts`）和磁场求解（`lib/sim/field.ts`）改为舞台挂载前按主题取的 kit（`stages/model3d/kits.ts`）。剩下的地板约 436 KB 是所有 SpaceScene 主题共有的：three.js 约 150、react-dom 62、R3F（含 reconciler）约 30、core 宿主约 75（其中 `src/i18n` 中英两份 UI 词表同时进包约 24、SceneHost 带进 math-scene / time-scene 的 lib 约 8、ControlPanel 7）、SpaceScene 自身舞台与 HUD 约 85。three 已按需 extend、按模块摇树（把 `three` 指到 `three/src` 逐文件分包实测无收益）。要到 400 以下需动 core：词表按语言懒加载、SceneHost 不再静态带其他引擎的 lib，再把 SpaceScene 的 sim 运行时从 View / PartNode 拆出（非 sim 主题约 10 KB）。
   - 2026-11-12 第三轮（KB gz）：计数改为「一次访问会加载的全部 JS」，补上此前漏算的：术语卡与 rich-text（宿主在视图空闲后自取，约 9）、表格 sim 挂载后取的 `lib/table-index`、`rectus-abdominis` 主题的 LineaAlba、随蒙皮 glb 来的 Mannequin / WireBody / Hands，以及深链到带「先猜后看 / 数据表」的章时取的 TryRecord（约 4.7，和原先的 TryCurve、翼型图一样按深链计）。SpaceScene 按旧口径改动前 408.9–466.4；按新口径改动前 414.2–475.4、改动后 411.8–474.4（真实主题 ≤ 465.9，sample-space 最高），棘轮 469 → 477；TimeScene 代码没变，新口径 427.5–449.1，上限 442 → 452。同一口径下每个 SpaceScene 页都变小：非 rig、非 bend 主题 −2.35，rig 主题 −0.95，bend 主题 −0.33。挪走的：试一试「弯曲」的整套数学（`lib/bend.ts`）改为舞台 kit，只有带 bend 绑定的主题取（`lib/bend-axis.ts` 留下轴与顶点标记，浏览器构建经 `lib/bend.client.ts` 转发）；关节角、示范与动作时钟（`lib/rig.ts`）只随 MotionDriver 来，舞台常驻的只剩 `lib/rig-stage.ts`（收缩缩放、肌肉零件、`joint:` 引用）。试过把 shaped / organic 两族基本体也拆成 kit：只用其中一族或都不用的主题省 1–5，两族都用的 26 个真实主题却各多约 2（单独 gzip 丢了上下文），不划算，没有留。不再有请求链：构建末尾（`scripts/lib/first-frame-preload.ts`，排在 AstroPWA 之前）给每个 SpaceScene 页写 `<link rel="modulepreload">`，覆盖一次普通访问会加载的全部 chunk——共享的 View / three / R3F，和按主题数据选出的懒加载件（`space-scene/first-frame.ts`：卡片、舞台驱动、试一试的求解器与 sim 工具、各 kit），页面一开始就并行取，不再等各自的 import 才被发现；`js-budget` 计的就是这份清单，另加深链才取的件和空闲时取的术语卡。4× CPU 冷加载（chromium，禁缓存，5 次中位数）对 main：ready 不慢，首帧 canvas 不晚。（在宿主首次渲染时就并行取词表、引擎视图和数据也试过：canvas 反而晚约 30 ms，没有留。）地板：没有 sim、glb、术语表的 SpaceScene 页约 396，其中第三方约 261——three.js 146.6（`three.module.js` 渲染器与着色器块 84、`three.core.js` 62.5，已按需 extend，单模块摇不动；改指 `three/src` 逐文件分包再测一次，−2～+8，更差）、react-dom + react + scheduler 68.2、R3F（含 reconciler）41.7、OrbitControls 3.6、Astro 岛客户端 0.9；我们自己的约 135——SpaceScene View + 舞台 + HUD（`space-base`）84.9、core 宿主（SceneHost / 全局开关 / 控制面板与演示 / 章节轴）34.3、中英两份 UI 词表 10.7（双语标题两种语言都要）、descriptor 1.7、卡片 ≥ 1.4。一般主题再加术语卡 9、glb 的 GLTFLoader + meshopt 22.7、试一试约 10。光第三方就约 261，到 300 KB 要换掉 React / three 这一层，拆包做不到。
   - 2026-12-28 第四轮（TimeScene，KB gz）：地图主题 451.71 → 436.3–443.8（最高是既有带日期图层又有河流的区域图：south-asia、west-asia、silk-road 等），上限 452 → 446。挪走的：① 术语卡不再给每个主题都带上课主题的整套排版（`lib/rich-text`，约 8）：释义里没有 `{…}` 的主题只取小数与金额的排版（`lib/number-text`，约 1.6），有的才取 `widgets/GlossaryCardRich`；3D 主题同样少约 6.5，SpaceScene 棘轮 477 → 473（现最高 469.9）。② 按主题数据选的 kit（`time-scene/kits.ts`：带日期图层与 PLATE 读数 `dated`、目录 `catalogue`、河流 `rivers`），宿主在视图渲染前和数据一起取齐（`core/loading-data.ts`），视图与地图同步调用，不会晚出现。③ 点了才看得到的事件 / 参与方 / 目录详情（`time-scene/inspectors.ts`，约 3.8），读者第一次按下指针或按键时取。④ 板块代码译名表只随板块目录的文字一起取。计数同时改准：地图模块由 `time-scene/first-frame.ts` 按主题配置给出（旧脚本把旋转地图主题按历史地图计），清单里的模块在构建里找不到就报错；地图主题页现在和 3D 主题一样预加载首次访问的全部 chunk。
   - 页面 HTML 只带小 props 和各章正文（ww2 约 100 KB）。引擎数据（`data/*.json` 解析合并后）由 `src/pages/topics/[slug]/data.json.ts` 输出成 `dist/topics/<slug>/data.json`，SceneHost 在客户端 fetch；不内联进 island props（Astro 的 props 编码会让 JSON 体积翻倍，曾让 ww2 页面 3 MB、预缓存 8.5 MB）。
   - PWA 预缓存只放页面壳、JS、CSS、图标（约 2.7 MB，无体积例外）；`/geo`、`/models`、`/topics/*/data.json` 走 CacheFirst 运行时缓存。讲解音频 `/narration/**` 既不预缓存也不进 service worker 缓存（片段名即内容、HTTP 缓存一年 immutable；索引每次重新验证）。
7. 不用 `localStorage` 存关键状态（主题覆盖、语言偏好可以）。App 入口的贴纸记录（docs/94）另存在 App 自己的文件里，`localStorage` 只是副本

## 质量门槛

- `pnpm validate`：schema、双语、引用、id 唯一
- `pnpm test`：数据层单测（时间插值、关键帧选择、URL 编解码）
- `pnpm e2e`：每个 published 主题的每一章截图比对
- Lighthouse：性能 ≥ 90，无障碍 ≥ 90（色彩对比在 paper 主题要额外注意）
