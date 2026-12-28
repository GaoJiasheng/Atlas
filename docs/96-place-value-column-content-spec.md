# 96 · 位值与加减竖式 · 内容 spec（`place-value`，MathScene 课；v1 草案，待 Gavin 定稿）

docs/17 §2.2、§2.3 的 `place-value` 两行（"十个一换一推到上一位""退位是头号误区"），docs/gavin-todo.md §5 建议的下一个数学主题。2026-12-28 起草，**只出 spec，不施工、不建目录**。照 skill `.claude/skills/atlas-lesson-topic/` 写，深度和格式照 docs/80、81。

给谁用：2027 年 1 月上 P3 的孩子。P1、P2 的部分当"你已经知道，但不一定说得出为什么"，P3 的部分是四位数。

记号：EN 字幕是口吻草稿，施工时 Codex 起草英文全文、Claude 逐句核对；ZH 是 Claude 草稿，施工时独立定稿。S1 = MOE *Mathematics Syllabus Primary One to Six*，页脚 "Updated: Oct 2025"；2026-12-28 从 moe.gov.sg 重新下载，用 `pdftotext -layout` 读第 31–37 页（806 004 字节，sha256 `e8f77fe1…ae70e1`，和 docs/80、81 用的是同一份），页码是页脚 "Page | N"。**待核** = 没有核到一手来源，施工前要核，核不到就不用。

---

## 0. 决定

### 0.1 需要 Gavin 看的（每条有默认值，默认已写进全文）

| # | 问题 | 选项 | 默认 |
|---|---|---|---|
| Q1 | **范围**：一课讲完 P1–P3，还是拆开 | (a) 一课 9 步，两位数到四位数；(b) 拆成"位值"和"加减竖式"两课 | **(a)**：进位、退位的道理就是位值，拆开后要讲两遍。上 P3 的孩子可以从第 05 步看起 |
| Q2 | **英文说 regroup 还是 rename** | (a) 正文用 regroup，第一次出现时加一句 "your teacher may say rename"；(b) 全用 rename | **(a)**：课纲写的是 renaming（S1 第 31 页），一份 2026 年的新加坡小学家长讲座也写 "Rename 2 tens 1 one to 1 ten 11 ones"（S3）；但已上线的乘除课全用 regroup / trade。**请问一下孩子学校怎么说**，若说 rename，两课一起换 |
| Q3 | **能动手的竖式**（新小测 `work-column`） | (a) 做：孩子点"换"，方块和竖式一起变，再写数字；(b) 不做，只填最后的答案 | **(a)**：这课的核心就是"方块、位值表、竖式是同一件事"，只填答案看不出孩子哪一步没懂。是本课最大的一块新引擎 |
| Q4 | **四位数用什么画** | (a) 三位数以内用数位块；四位数用印着 1000、100、10、1 的圆片（位值表已经能画）；只有 1000 − 376 用一次千块；(b) 四位数也全用数位块 | **(a)**：四位数的块太多，手机和 iPad 竖屏上会小到看不清。从块换到圆片，正好是"具体 → 图像"的一步 |
| Q5 | **心算**（P2 2.2、P3 2.2）讲不讲 | (a) 不讲，以后另做一小课；(b) 加两步 | **(a)**：心算是另一套办法（凑整、拆数），和竖式混在一起会冲淡"为什么进位、退位" |

### 0.2 已按惯例定的

| # | 决定 |
|---|---|
| D1 | 课的形状同分数、体积：每章 4–5 个讲解拍，章末一道随机小测，"再来一道""跳过"都在；最后一章 8 道固定练习；背景章 00。不打分、不计连胜 |
| D2 | 界面不出现年级；全课在 P1–P3 之内，没有 bridge |
| D3 | 舞台上"方块 + 竖式"由同一个状态画出来（§3.1），不允许数据里各写各的 |
| D4 | 数字：第 01 步 ≤ 999；第 02、03 步 ≤ 9999（10 000 只在第 03 步的数轴上出现一次）；和 ≤ 9999；差 ≥ 0。四位数中间不空格，五位数写 10 000（同课纲） |
| D5 | 误解归入现有 `whole-ops` 域，加 7 个新码、共用 2 个小数域的码（§2.1），不开新域 |
| D6 | slug `place-value`；标题 "Place value and columns" / "位值与加减竖式"；放进数学世界的"数和数据"组，排在 `multiplication-division` 前面 |

---

## 1. 范围与课纲对照

### 1.1 课纲原文（S1，逐字）

都在 NUMBER AND ALGEBRA · SUB-STRAND: WHOLE NUMBERS。

| 级 | 条目 | 课纲原文 | 页 | 本课 |
|---|---|---|---|---|
| P1 | 1. Numbers up to 100 | "1.2 number notation, representations and place values (tens, ones)" · "1.3 reading and writing numbers in numerals and in words" · "1.5 comparing and ordering numbers" · "1.6 patterns in number sequences" | 31 | 第 01 步 |
| P1 | 2. Addition and Subtraction | "2.3 relationship between addition and subtraction" · "2.5 adding and subtracting within 100" · "2.6 adding and subtracting using algorithms" | 31 | 第 04、06、09 步 |
| P2 | 1. Numbers up to 1000 | "1.1 counting in tens/hundreds" · "1.2 number notation, representations and place values (hundreds, tens, ones)" · "1.3 reading and writing numbers in numerals and in words" · "1.4 comparing and ordering numbers" · "1.5 patterns in number sequences" | 33 | 第 01、03 步 |
| P2 | 2. Addition and Subtraction | "2.1 addition and subtraction algorithms (up to 3 digits)" | 33 | 第 04–08 步 |
| **P3** | 1. Numbers up to 10 000 | "1.1 counting in hundreds/thousands" · "1.2 number notation, representations and place values (thousands, hundreds, tens, ones)" · "1.3 reading and writing numbers in numerals and in words" · "1.4 comparing and ordering numbers" · "1.5 patterns in number sequences" | 35 | 第 02、03 步 |
| **P3** | 2. Addition and Subtraction | "2.1 addition and subtraction algorithms (up to 4 digits)" | 35 | 第 05、07、08 步 |

不在本课的相邻条目：

| 级 | 课纲原文 | 页 | 去处 |
|---|---|---|---|
| P1 | "2.7 mental calculation involving addition and subtraction · within 20 · of a 2-digit number and ones without renaming · of a 2-digit number and tens" | 31 | Q5 |
| P2 | "2.2 mental calculation involving addition and subtraction of a 3-digit number and ones/tens/hundreds" · "1.6 odd and even numbers" | 33 | Q5；奇偶数不讲 |
| P3 | "2.2 mental calculation involving addition and subtraction of two 2-digit numbers" | 35 | Q5 |
| P3 | Money "1.1 adding and subtracting money in decimal notation" | 35 | `decimals` 第 09、10 步已用钱讲过 |
| P4 | "1.1 … place values (ten thousands, thousands, hundreds, tens, ones)" · "1.5 rounding numbers to the nearest 10, 100 or 1000" | 37 | 以后的 `rounding` |

核对要点：
- 课纲**只写** "algorithms"，没有写"跨 0 退位"，也没有写"用逆运算验算"。前者是三位、四位数减法里必然出现的情形；后者的依据是 P1 2.3 "relationship between addition and subtraction"。`syllabus[]` 里照这个关系挂，不说成课纲原话。
- 课纲用 *renaming*，全文没有 *regroup* 一词。
- P3 课纲条目写的是 "Numbers up to 10 000"，竖式写的是 "up to 4 digits"。

### 1.2 步数与时间

9 个课步 + 练习 + 00。拍 41 个（约 14 分钟），小测 9 道（约 6 分钟），练习 8 道（约 5.5 分钟）：全课约 25 分钟。一次看一两章即可。

### 1.3 步表

| # | 步 id | EN | ZH | 课纲 | 模型 | 拍 | 题库（道 · 题型） | 数字 |
|---|---|---|---|---|---|---|---|---|
| 00 | `before-you-start` | Before you start | 开始之前 | — | blocks 标本（234） | — | — | — |
| 01 | `what-a-digit-is-worth` | What a digit is worth | 每个数字值多少 | P1 1.2, 1.3 · P2 1.1–1.3 | blocks | 4 | 9 · regroup / input / choose | ≤ 999 |
| 02 | `thousands` | Thousands | 千位 | P3 1.1–1.3 | blocks（千块）→ 位值表 | 4 | 9 · input / choose | ≤ 9999 |
| 03 | `comparing-and-patterns` | Which is greater, what comes next | 比大小，找规律 | P1 1.5, 1.6 · P2 1.4, 1.5 · P3 1.4, 1.5 | 位值表两行 · 整数数轴 | 4 | 9 · compare / order / input | ≤ 9999 |
| 04 | `adding-in-columns` | Adding: why we carry a 1 | 加法：为什么进 1 | P1 2.5, 2.6 · P2 2.1 | blocks + 竖式 | 5 | 10 · work-column / input / choose | 两位数，进一次 |
| 05 | `carrying-again` | Carrying more than once | 连续进位 | P2 2.1 · P3 2.1 | blocks → 圆片 + 竖式 | 5 | 10 · work-column / input / choose | ≤ 4 位，和 ≤ 9999 |
| 06 | `subtracting-in-columns` | Subtracting: why we break up a ten | 减法：为什么拆开 1 个十 | P1 2.5, 2.6 · P2 2.1 | blocks + 竖式 | 5 | 10 · regroup / work-column / input | 两位数，退一次 |
| 07 | `breaking-up-again` | Breaking up more than once | 连续退位 | P2 2.1 · P3 2.1 | blocks → 圆片 + 竖式 | 5 | 10 · work-column / input / choose | ≤ 4 位，被减数中间没有 0 |
| 08 | `across-zeros` | Subtracting across zeros | 遇到 0 怎么退 | P2 2.1 · P3 2.1 | blocks（1000 拆开）+ 竖式 | 5 | 10 · regroup / work-column / input | ≤ 4 位，中间至少一个 0 |
| 09 | `check-by-going-back` | Check by going back | 倒回去验算 | P1 2.3 | blocks + 竖式 | 4 | 9 · choose / input | ≤ 9999 |
| 10 | `practice` | Practice | 练习 | — | 按题 | — | 8 道固定题 | — |

### 1.4 和别的主题怎么接（不重复讲）

| 主题 | 它已经讲了 | 本课怎么处理 |
|---|---|---|
| `multiplication-division` 第 09–11 步 | 用数位块讲乘法进位、除法换开；名词 `place-value`、`regroup`、`column-method` | 同一套方块、同一句"10 个一换 1 个十"。乘除课不改；名词释义沿用并补加减的例子 |
| `decimals` 第 05、09、10 步 | 位值表到千分位；小数加减的进位、退位；$10.00 − $6.85 | 本课是它的整数地基，不出小数。小数第 10 步第 4 拍（5 − 1.47）和本课第 08 步是同一个道理，正文提一句 |
| `bar-model-problems`（docs/97） | — | 应用题全归那一课；它的第一步计算用本课的竖式。**本课先做** |
| `measuring` | 1 kg = 1000 g 这类换算 | 不涉及 |

---

## 2. 课的设计

### 2.0 写法约定

- **全课只有一条规则**，每章都用同一句话：
  - EN "Ten of one place make one of the next place." / ZH "一个位上满 10 个，就换成前一位的 1 个。"
  - EN "One of a place can be broken into ten of the place on its right." / ZH "一个位上的 1 个，可以拆成右边一位的 10 个。"
  - EN "The blocks change. The number does not." / ZH "方块换了，数没有变。"
- 换的动作：EN "trade" 说动作，"regroup" 说这件事（Q2）；ZH 说"换""拆开"，术语是"进位""退位"。**不说 "borrow / 借"**：借了要还，这里不用还；正文第 06 步用一句话说明有人这样叫。
- **颜色**：给定的数 = cold；第二个加数 = hot；换来的 1 个十或 10 个一、竖式上方的小数字 = signal；拿走的 = 墨色斜线；讲错法的竖式 = 墨色虚线框，标题写 "One digit is off / 有一位不对"。不用红绿。
- **小数字**：竖式上方的小数字总是"这一位现在有几个"（减法）或"换来的 1"（加法），原来的数字画一条斜线，但仍看得清。
- **算式行**写数的变化，不写英文单词：`52 = 40 + 12`、`1000 = 900 + 90 + 10`。

### 2.1 误解目录（`whole-ops` 域）

错例的数值全部用脚本算过，和正确答案都不同。

| code | 新 / 已有 | 误解 | 典型表现 | 反馈要点（口吻样例） |
|---|---|---|---|---|
| `tens-as-ones` | 已有 | 把数字当成个数，不看它在哪一位 | 352 里的 5 "值 5" | "The 5 stands in the tens place, so it is 5 tens: 50." / "5 在十位，是 5 个十，也就是 50。" |
| `zero-placeholder` | 已有（小数域，共用） | 空的位不写 0 | 四千零五十二写成 452 | "There are no hundreds, so the hundreds place needs a 0." / "百位上一个也没有，要写 0 占住这一位。" |
| `written-as-said` | **新** | 听到什么写什么，把各部分连着写 | 三百零五写成 3005 | "300 and 5 share the same three places: 3 hundreds, 0 tens, 5 ones." / "300 和 5 放在同样的三个位里：3 个百、0 个十、5 个一。" |
| `first-digit-only` | **新** | 只比最前面的数字，不看位数 | 987 > 1023 | "The 9 is 9 hundreds. The 1 is 1 thousand, which is more." / "9 是 9 个百，1 是 1 个千，1 个千更多。" |
| `wrong-place-changed` | **新** | 数列里加错了位 | 3480、3490 之后写 3590 | "Each number is 10 more. Add 1 ten: 9 tens and 1 more ten make a hundred." / "每次多 10，是十位加 1。9 个十再加 1 个十，满一百了。" |
| `carry-not-added` | 已有 | 换来的 1 没有加 | 47 + 35 = 72 | "You traded 10 ones for a ten. That ten still has to be counted." / "你用 10 个一换来了 1 个十，这个十还没有算进去。" |
| `digits-concatenated` | 已有 | 每一位的和整个写下去 | 47 + 35 = 712 | "12 ones do not fit in one place. Trade 10 of them for 1 ten." / "12 个一写不进一个位。拿 10 个换成 1 个十。" |
| `left-aligned` | **新** | 从左边对齐 | 345 + 27 按 345 + 270 算成 615 | "The 7 is 7 ones, so it goes under the 5 ones." / "7 是 7 个一，要写在 5 个一的下面。" |
| `smaller-from-larger` | 已有（小数域，共用） | 每一位都用大的减小的 | 52 − 28 = 36 | "You took 2 from 8. The question takes 8 ones away from 52. 2 ones are not enough, so break up a ten." / "你算的是 8 − 2。题目要从 52 里拿走 8 个一，2 个不够，要拆开 1 个十。" |
| `trade-not-reduced` | **新** | 拆了 1 个十，十位忘了少 1 | 52 − 28 = 34 | "One ten was broken into ones, so 4 tens are left, not 5." / "有 1 个十拆成了 10 个一，十位只剩 4 个，不是 5 个。" |
| `zeros-to-tens` | **新** | 中间的 0 都变成 10，忘了又拆走 1 个 | 1000 − 376 = 734 | "The 10 hundreds gave one away, so 9 are left. The same goes for the tens." / "10 个百拆走了 1 个，剩 9 个。十位也一样。" |
| `zero-nine-only` | **新** | 0 变成了 9，最前面那一位忘了少 1 | 1000 − 376 = 1624 | "The 9 hundreds came from the 1 thousand. That thousand is gone now." / "这 9 个百是从 1 个千里来的，那个千已经拆开了。" |
| `operation-swapped` | 已有，规则扩到 + − | 该减的加了 | 503 − 268 写成 771 | "Read the sign again." / "再看一眼符号。" |

依据：`smaller-from-larger` 和跨 0 退位的各种错法，在减法错误研究里有成系统的记录（S4）；原文附录的定义没有读到，**待核**，所以"来源"不进正文，这张表是本课自己的诊断设计。

### 2.2 逐步设计

简写：`B{…}` = 数位块；`V{…}` = 位值表（圆片 + 数字）；`+S{a+b · 换 · 做完的位}` = 方块（或圆片）和竖式联动（§3.1）；⚑ = 正面讲误解的拍。第一拍没有过渡。

#### 第 01 步 `what-a-digit-is-worth` · 每个数字值多少

**概念**：10 个一是 1 个十，10 个十是 1 个百。同一个数字，站在不同的位上，值就不同；没有的那一位写 0。

| # | 模型 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `B{O:14}` | — | `14` | 14 loose cubes. Counting them one by one is slow, and it is easy to lose your place. | 14 个散着的小方块。一个一个数很慢，也容易数乱。 |
| 2 | `B{T:1,O:4}` | `trade` O>T | `14 = 10 + 4` | Ten ones make one ten, so trade them for a rod. The blocks change; the number is still 14. | 10 个一是 1 个十，换成一根长条。方块换了，数还是 14。 |
| 3 | `B{352}`，十位点亮 | `morph` | `352 = 300 + 50 + 2` | 3 hundreds, 5 tens, 2 ones. The 5 stands in the tens place, so it is worth 50, not 5. | 3 个百、5 个十、2 个一。5 站在十位，值 50，不是 5。 |
| 4 ⚑ | `B{305}`，十位空着 | `morph` | `305 = 300 + 5` | Three hundred and five has no tens. Write 0 to keep that place: 305. Without the 0 it would read 35. | 三百零五，十位上一个也没有，写 0 占住这一位：305。不写 0 就成了 35。（`zero-placeholder`、`written-as-said`） |

**要点**：① 10 个一 = 1 个十，10 个十 = 1 个百。② 数字值多少，看它在哪一位。③ 没有的位写 0。

**题库 9**：2 道 `regroup`（23 个一换成 2 个十 3 个一；2 个百 14 个十）；5 道 `input`（352 里的 5 值多少，错例 5 → `tens-as-ones`；300 + 8 = ?，错例 38 → `zero-placeholder`、3008 → `written-as-said`；6 个百 4 个一写成数，错例 64 → `zero-placeholder`；看方块写数 2 道）；2 道 `choose`（哪个数里的 7 值 70；哪一堆方块是 240）。

#### 第 02 步 `thousands` · 千位

**概念**：10 个百是 1 个千。四位数有四个位：千、百、十、一。

| # | 模型 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `B{H:10}` → 1 个千块 | — | `10 × 100 = 1000` | Stack 10 hundreds and they make 1 thousand. The same rule again: ten of one place make one of the next. | 10 个百叠在一起，是 1 个千。还是同一条规则：满 10 个，换前一位的 1 个。 |
| 2 | `V{2345}` 圆片 + 数字 | `morph` | `2345 = 2000 + 300 + 40 + 5` | Thousand blocks take up a lot of room, so use discs. Each disc has its value printed on it. | 千块太占地方，改用圆片。每个圆片上印着它值多少。 |
| 3 | `V{4052}`，百位空 | `morph` | `4052 = 4000 + 50 + 2` | Four thousand and fifty-two: 4 thousands, no hundreds, 5 tens, 2 ones. | 四千零五十二：4 个千，百位没有，5 个十，2 个一。 |
| 4 ⚑ | `V{4052}` 与只写了 452 的一行（虚线） | `align` | `4052` | Leave out the 0 and the 4 slides into the hundreds place: 452. The chart has four places, so write four digits. | 漏写 0，4 就滑到了百位，变成 452。表上有四个位，就写四个数字。（`zero-placeholder`） |

**要点**：① 10 个百 = 1 个千。② 四位数从左到右是千位、百位、十位、个位。

**题库 9**：6 道 `input`（按中英文读法写数：3070，错例 370 → `zero-placeholder`；5000 + 200 + 6；2 个千 14 个百 = 3400，错例 2140 → 走 fallback；4706 里的 7 值多少，错例 7 → `tens-as-ones`）；3 道 `choose`（哪个数是"六千零八"；哪个数里的 3 值 3000；2618 的展开写法）。

#### 第 03 步 `comparing-and-patterns` · 比大小，找规律

**概念**：从最高位比起，第一处不同就分出大小。数列每次变的是某一位；那一位满 10，前一位就动。

| # | 模型 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `V{rows:3205, 3052}`，百位点亮 | — | `3205 > 3052` | Start from the highest place. Both have 3 thousands. Next, 2 hundreds is more than 0 hundreds, so 3205 is greater. | 从最高位比起。千位都是 3。再看百位，2 个百比 0 个百多，所以 3205 大。 |
| 2 ⚑ | `V{rows:987, 1023}` | `morph` | `987 < 1023` | 9 is greater than 1, but here it is 9 hundreds against 1 thousand. Line up the places before you compare. | 9 比 1 大，可这里是 9 个百和 1 个千。先把位对齐，再比。（`first-digit-only`） |
| 3 | `V{3990}`，十位 9 → 10 → 换 | `trade` T>H、H>Th | `3990 + 10 = 4000` | 3970, 3980, 3990 … each is 10 more. One more ten makes 10 tens, then 10 hundreds, so the next is 4000. | 3970、3980、3990……每次多 10。再加 1 个十，十位满 10，百位也跟着满 10，下一个是 4000。（`wrong-place-changed`） |
| 4 | 整数数轴 0–10 000，每段 1000 | `morph` | `10 × 1000 = 10 000` | Count in thousands: 8000, 9000, and then ten thousands make 10 000. That number needs a fifth place. | 一千一千地数：8000、9000，再下一个是 10 个千，也就是 10 000，要用到第五个位。 |

第 3 拍要连换两次，`trade` 过渡现在一拍只播一次：引擎按 `trades` 顺序播（§3.1）。

**题库 9**：3 道 `compare`（987 与 1023，错例 ">" → `first-digit-only`；4510 与 4501；整数写法见 §3.5）；2 道 `order`（3205、3052、987）；4 道 `input`（找规律：3470、3480、3490、?，错例 3590 → `wrong-place-changed`；2700、2800、2900、?；从大到小每次少 100）。

#### 第 04 步 `adding-in-columns` · 加法：为什么进 1

**概念**：竖式里进的 1 不是记号，是真的 1 个十，由 10 个一换来。

| # | 模型 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `B+S{47+35}`，两行方块，竖式只写了题目 | — | `47 + 35` | Put 47 and 35 one under the other: tens under tens, ones under ones. Then we can add the same kind of block. | 47 和 35 上下放好：十对十，一对一。同一种方块才能加在一起。 |
| 2 | 个位推到一起，12 个一 | `combine` | `7 + 5 = 12` | Start with the ones: 7 ones and 5 ones are 12 ones. One place can only hold one digit, up to 9. | 先加个位：7 个一加 5 个一是 12 个一。一个位只能写一个数字，最多写 9。 |
| 3 | `换 O>T`：10 个一滑进十位变成 1 根，竖式同时出现小 1 和 2 | `trade` | `12 = 10 + 2` | Trade 10 ones for 1 ten. Write the 2 that stay. The small 1 above the tens is the rod you just made. | 拿 10 个一换 1 个十。留下的 2 写在个位，十位上面的小 1，就是刚换来的那一根。 |
| 4 | 十位推到一起：4 + 3 + 1 | `combine` | `47 + 35 = 82` | Now the tens: 4 tens, 3 tens and the 1 you made are 8 tens. 47 + 35 = 82. | 再加十位：4 个十、3 个十，加上换来的 1 个十，是 8 个十。47 + 35 = 82。 |
| 5 ⚑ | 右边 72、712 两个虚线竖式 | `morph` | `82` | Forget the small 1 and a whole ten goes missing: 72. Write 12 in the ones place and you get 712, far too many. | 忘了小 1，就少了整整 1 个十，得 72。把 12 整个写下去，变成 712，多得离谱。（`carry-not-added`、`digits-concatenated`） |

**要点**：① 位对齐，从个位加起。② 满 10 个，换前一位的 1 个。③ 小 1 要一起加。

**题库 10**：4 道 `work-column`（28 + 36 = 64，错例 54 → `carry-not-added`、514 → `digits-concatenated`；带方块）；3 道 `input`（只有竖式）；3 道 `choose`（"47 + 35 里的小 1 是什么：1 个一 / 1 个十 / 1 个百"；哪个竖式对齐了；哪一步出了问题）。至少 2 道**不用进位**，免得孩子见竖式就写小 1。

#### 第 05 步 `carrying-again` · 连续进位

| # | 模型 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `B+S{276+158 · O>T · 个位}` | — | `6 + 8 = 14` | 276 + 158. The ones make 14: write 4 and trade 10 ones for 1 ten, just as before. | 276 + 158。个位是 14：写 4，10 个一换 1 个十，和上一章一样。 |
| 2 | `换 T>H`：13 个十 | `trade` | `70 + 50 + 10 = 130` | Tens: 7, 5 and the traded 1 make 13 tens. That is over 9 again, so trade 10 tens for 1 hundred. | 十位：7、5，加上换来的 1，是 13 个十。又满 10 了，10 个十换 1 个百。 |
| 3 | 百位做完 | `combine` | `276 + 158 = 434` | Hundreds: 2, 1 and the new 1 make 4. 276 + 158 = 434. | 百位：2、1，加上新换来的 1，是 4。276 + 158 = 434。 |
| 4 | `V+S{2768+1475}` 圆片 | `morph` | `2768 + 1475 = 4243` | Four digits, same rule. 13 ones, 14 tens, 12 hundreds: each time ten of them move one place to the left. | 四位数也是同一条规则。13 个一、14 个十、12 个百，每次都拿 10 个换前一位的 1 个。 |
| 5 ⚑ | 345 + 27：对齐的竖式与靠左写的虚线竖式 | `align` | `345 + 27 = 372` | The 7 in 27 is 7 ones, so it stands under the 5. Line up from the ones place. Lined up on the left, 27 would turn into 270. | 27 的 7 是 7 个一，要站在 5 的下面。从个位对齐；靠左边对，27 就变成了 270。（`left-aligned`） |

**题库 10**：4 道 `work-column`（276 + 158 错例 324；3 位 + 2 位）；4 道 `input`（2768 + 1475，错例 3133 → `carry-not-added`；638 + 85 = 723，错例 1488 → `left-aligned`、613 → `carry-not-added`）；2 道 `choose`（要换几次；哪个竖式对齐了）。

#### 第 06 步 `subtracting-in-columns` · 减法：为什么拆开 1 个十

**概念**：个位不够拿时，把 1 个十拆成 10 个一。总数没变，只是换了样子，这样才拿得走。

| # | 模型 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `B+S{52−28}`，垫上只有 52 | — | `52 − 28` | Only 52 is on the mat. We take 28 away from it: 2 tens and 8 ones. | 垫上只摆 52。要从里面拿走 28，就是 2 个十和 8 个一。 |
| 2 | `换 T>O`：一根十拆成 10 个一；竖式 5 划掉写 4，个位写 12 | `trade` | `52 = 40 + 12` | There are only 2 ones, not enough to take 8. Break 1 ten into 10 ones: 4 tens and 12 ones. It is still 52. | 只有 2 个一，拿不出 8 个。把 1 个十拆成 10 个一：4 个十，12 个一。还是 52。 |
| 3 | 个位拿走 8（斜线，滑到"拿走"盘） | `cross` | `12 − 8 = 4` | Now take away 8 ones. 12 − 8 leaves 4 ones. | 现在拿走 8 个一，12 − 8 还剩 4 个一。 |
| 4 | 十位拿走 2 | `cross` | `52 − 28 = 24` | Then 2 tens from the 4 tens that are left. 52 − 28 = 24. | 再从剩下的 4 个十里拿走 2 个。52 − 28 = 24。 |
| 5 ⚑ | 36 与 34 两个虚线竖式 | `morph` | `24` | 36 comes from 8 − 2, the wrong way round. 34 comes from forgetting that one ten was broken up. | 36 是算成了 8 − 2，方向反了。34 是忘了有 1 个十已经拆开。（`smaller-from-larger`、`trade-not-reduced`） |

正文一句：有人把退位叫作"借 1"（borrow）。其实不用还，只是把 1 个十拆开来用。

**题库 10**：2 道 `regroup`（把 52 换成 4 个十 12 个一，`goal`）；4 道 `work-column`（84 − 37 = 47，错例 53 → `smaller-from-larger`、57 → `trade-not-reduced`）；2 道 `input`；2 道 `choose`（哪一幅还是 63；要不要退位：68 − 25）。数字约束：退位那一位的两数字之差不等于 5（等于 5 时两种错法得同一个数，诊断不出，例如 52 − 27），validate 查。

#### 第 07 步 `breaking-up-again` · 连续退位

| # | 模型 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `B+S{423−158 · T>O}` | — | `423 = 400 + 10 + 13` | 423 − 158. 3 ones are not enough for 8, so break up 1 ten: 1 ten and 13 ones. | 423 − 158。3 个一不够拿 8 个，拆 1 个十：剩 1 个十，个位有 13 个一。 |
| 2 | `换 H>T` | `trade` | `423 = 300 + 110 + 13` | Now 1 ten is not enough for 5. Break up 1 hundred: 3 hundreds and 11 tens. | 现在十位只有 1 个，不够拿 5 个。再拆 1 个百：剩 3 个百，十位有 11 个十。 |
| 3 | 三位拿走 | `cross` | `423 − 158 = 265` | Every place has enough now: 13 − 8, 11 − 5, 3 − 1. The answer is 265. | 每一位都够拿了：13 − 8、11 − 5、3 − 1，得 265。 |
| 4 | `V+S{4236−1758}` 圆片 | `morph` | `4236 − 1758 = 2478` | Four digits work the same way. Look at one place at a time, and break up one from the left when you need to. | 四位数也一样。一位一位看，不够了，就拆左边一位的 1 个。 |
| 5 ⚑ | 862 − 547，只有个位要拆 | `morph` | `862 − 547 = 315` | Not every place needs it. Check first: is the top digit smaller? Here only the ones are: 2 is less than 7. | 不是每一位都要拆。先看上面的数字是不是比较小。这里只有个位是：2 比 7 小。 |

**题库 10**：4 道 `work-column`；4 道 `input`（541 − 267 = 274，错例 326 → `smaller-from-larger`、384 → `trade-not-reduced`；3 道四位数）；2 道 `choose`（要拆几次；423 拆开后的样子）。本步被减数里不出现 0，0 留到下一步。

#### 第 08 步 `across-zeros` · 遇到 0 怎么退

**概念**：左边那一位是 0，拆不出来，就再往左走，找到第一个不是 0 的位，把它一位一位拆过来。

| # | 模型 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `B+S{304−128 · H>T}` | — | `304 = 200 + 100 + 4` | 4 ones are not enough for 8, and there is no ten to break up. Go one more place left: break 1 hundred into 10 tens. | 4 个一不够拿 8 个，十位又是 0，没有十可拆。再往左一位：把 1 个百拆成 10 个十。 |
| 2 | `换 T>O`，然后拿走 | `trade` | `304 = 200 + 90 + 14` | Now break up 1 of those tens. 9 tens stay, and there are 14 ones. 304 − 128 = 176. | 现在可以拆 1 个十了。十位剩 9 个，个位有 14 个。304 − 128 = 176。 |
| 3 | `B+S{1000−376 · Th>H, H>T}` 千块拆成 10 个百，其中 1 个再拆成 10 个十 | `trade` | `1000 = 900 + 100` | 1000 − 376: three zeros, only 1 thousand. Break it into 10 hundreds, then break one hundred into 10 tens. | 1000 − 376：三个 0，只有 1 个千。把它拆成 10 个百，再把其中 1 个百拆成 10 个十。 |
| 4 | `换 T>O`：9 个百、9 个十、10 个一，竖式写着 9、9、10 | `trade` | `1000 = 900 + 90 + 10` | Break up one ten too. 9 hundreds, 9 tens, 10 ones: still 1000. That is why the zeros turn into 9, 9 and 10. | 再拆 1 个十。9 个百、9 个十、10 个一，还是 1000。所以那三个 0 变成了 9、9、10。 |
| 5 ⚑ | 拿走 376；旁边 734、1624 两个虚线竖式 | `cross` | `1000 − 376 = 624` | Take away 376 and 624 is left. 734 kept 10 where 9 were left. 1624 kept a thousand that was already broken up. | 拿走 376，剩 624。734 是该剩 9 的地方还当 10；1624 是千已经拆开了，却还留着。（`zeros-to-tens`、`zero-nine-only`） |

**`<More>` 小框**：另一种办法。1000 − 376 = 999 − 375 = 624：两个数都少 1，差不变，就不用退位了。只当看一眼，不出题。

**要点**：① 左边是 0，就继续往左找。② 从左往右一位一位拆。③ 拆的时候，总数一直没变。

**题库 10**：2 道 `regroup`（把 300 换成 2 个百 9 个十 10 个一；把 1000 换成 9 个百 9 个十 10 个一）；4 道 `work-column`（700 − 264 = 436，错例 564 → `smaller-from-larger`、536 → `zero-nine-only`、446 → `zeros-to-tens`；304 − 128，错例 224、276、186）；3 道 `input`（2003 − 457 = 1546，错例 2454、2546、1656）；1 道 `choose`（1000 − 376 里，百位上面的 9 是从哪里来的）。

#### 第 09 步 `check-by-going-back` · 倒回去验算

**概念**：减法是拿走，把拿走的放回来，就回到原来的数。所以减法用加法验算，加法用减法验算。

| # | 模型 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | 上一章的 624 在垫上，376 在"拿走"盘；推回去 | — | `624 + 376 = 1000` | 376 was taken away and 624 is left. Put the 376 back and you have 1000 again, so 624 is right. | 拿走了 376，剩 624。把 376 放回来，又是 1000，说明 624 是对的。 |
| 2 | `B+S{82−35}` | `morph` | `82 − 35 = 47` | It works the other way too. 47 + 35 = 82; take 35 away from 82 and the 47 comes back. | 反过来也行。47 + 35 = 82；从 82 里拿走 35，就回到 47。 |
| 3 ⚑ | 1376 + 376 的竖式 | `morph` | `1376 + 376 = 1752` | Say you had got 1376. Put 376 back and it makes 1752, not 1000. The check tells you to look again. | 假如你算出的是 1376，加回 376 是 1752，不是 1000。验算告诉你要再看一遍。 |
| 4 | `? + 268 = 503`，方块 503 拿走 268 | `morph` | `503 − 268 = 235` | A missing number works the same way. What plus 268 makes 503? Take 268 away from 503: 235. | 缺一个数时也用这个办法。几加 268 是 503？从 503 里拿走 268：235。 |

顺带一眼就能看出的：从 1000 里拿走东西，剩下的一定比 1000 小，1376 不可能对。写进正文，不另设拍。

**题库 9**：5 道 `choose`（哪个算式能验算 503 − 186 = 317；验算后发现哪个答案要重算；错选 503 + 186 → `operation-swapped`）；4 道 `input`（? + 268 = 503，错例 771 → `operation-swapped`；? − 145 = 268；验算一步填空）。

### 2.3 练习章（8 道固定题，每题一次检查、一个提示）

| # | 题型 | 题目（EN / ZH 草稿） | 正确 | 错例 → 诊断 | 回看 |
|---|---|---|---|---|---|
| Q1 | `input` | What is the 7 in 4706 worth? / 4706 里的 7 值多少？ | 700 | 7 → `tens-as-ones` | 01、02 |
| Q2 | `input` | Write four thousand and sixty-eight in numerals. / 用数字写出四千零六十八。 | 4068 | 468 → `zero-placeholder` | 02 |
| Q3 | `order` | Order from smallest: 3205, 987, 3052. / 从小到大排：3205、987、3052。 | 987、3052、3205 | 987 排最后 → `first-digit-only` | 03 |
| Q4 | `work-column` | 458 + 267（带方块） | 725 | 615 → `carry-not-added` | 04、05 |
| Q5 | `input` | 3647 + 1585 | 5232 | 4122 → `carry-not-added` | 05 |
| Q6 | `work-column` | 632 − 275（带方块） | 357 | 443 → `smaller-from-larger`；467 → `trade-not-reduced` | 06、07 |
| Q7 | `work-column` | 4000 − 1358（带圆片） | 2642 | 3358 → `smaller-from-larger`；3642 → `zero-nine-only`；2752 → `zeros-to-tens` | 08 |
| Q8 | `choose` | Which sum checks 503 − 186 = 317? / 哪个算式能验算 503 − 186 = 317？ | 317 + 186 | 503 + 186 → `operation-swapped` | 09 |

总结页照现有：一句话 + 表格 + 再做一次，不显示分数排名。

---

## 3. 引擎

### 3.0 现在能做什么，缺什么（2026-12-28 查 `src/engines/math-scene`）

| 需要 | 现状 | 结论 |
|---|---|---|
| 百、十、一的方块，10 换 1、1 换 10 的动画 | `BlocksModel` 有，值 ≤ 999，同屏 ≤ 120 块 | 复用 |
| 千块 | 没有（`PLACES` 只有 H、T、O） | 加，**E-PV2** |
| 千到个位的位值表、圆片、双向换 | `PlaceValueChart` 有，到 9999，`show: "both"` 同时画数字和圆片；两行对齐也有 | 复用 |
| 加减竖式 | `DecimalColumn` 能画 + −（进位小 1、退位的小数字和斜线都有，跨 0 也算得对），**但只有"没写"和"全写完"两档** | 改成一步一步写，**E-PV1** |
| 整数竖式一步步写、和方块同一位亮 | `ColumnWorking` 有，但只有 × ÷ | 照它的样子补 + − |
| 两个加数上下两行再推到一起；减法拿走放进盘 | 方块的 `copies` 只能画几行**相同**的数；没有"拿走" | 加，**E-PV2** |
| 用方块往下拆的小测 | `regroup` 的 `goal` 只在位值表上能用；整数值 ≤ 999 | 放宽，**E-PV4** |
| 边换边写竖式的小测 | 没有；`align-add` 只管小数点对齐 | 新做 `work-column`，**E-PV3** |
| 整数的比大小、排序、位值表 | 题型有，但位值表上的题一律归小数域 | 加整数模式，**E-PV4** |
| 整数读法（中英文）到 99 999、朗读 | `lib/words.ts` 有 | 复用 |

### 3.1 E-PV1、E-PV2 `sum`：方块、位值表、竖式共用一个状态

`blocks` 与 `place-value` 两个模型加同一个字段，写了 `sum` 就不能再写 `value`、`left`、`column`：

```json
{ "kind": "blocks",
  "sum": { "op": "−", "a": 1000, "b": 376,
           "trades": ["Th>H", "H>T", "T>O"],     // 到这一拍为止换过的，按顺序；最后一个是这一拍正在换的
           "done": ["O"],                        // 已经写出答案的位，从个位起
           "pooled": false,                      // 加法：两行推到一起
           "back": false,                        // 减法：把拿走的放回来（第 09 步）
           "slips": ["zeros-to-tens"] } }        // ⚑ 拍：旁边画错法的虚线竖式
```

- 新纯函数 `lib/sums.ts`：`sumState(sum)` 算出每一位现在有几个、竖式上方的小数字、划掉的数字、已写的答案。方块、圆片、竖式、右上卡、读屏描述都读它，所以"方块动了、竖式没动"这种不一致不会出现。
- `DecimalColumn` 里现有的 + − 进退位算法搬进 `lib/sums.ts` 共用；小数课的画面不变（截图对比）。
- 错法竖式的数由诊断规则同一个函数算，数据里不写错的数。
- **千块**：正面 10 × 10 的方板加向右上错开的厚度线；一屏最多 2 个。百位超过 5 块时斜着叠放，每块露出一条边和块数，避免 9 个百把单位块压到看不清。目标：1180 × 820 横屏上单位块 ≥ 8 px，390 px 宽 ≥ 5 px；做不到就把竖式放到方块下面。
- **减法的"拿走"盘**：垫子下面一条，拿走的块带墨色斜线滑过去，不消失。第 09 步把它们推回来。
- **过渡**：复用 `combine`、`trade`、`cross`、`morph`、`align`；`trade` 按顺序播这一拍新增的一到两次换，合计 ≤ 900 ms；减少动态效果时直接到位。
- **validate**：`trades` 每一步都换得动；`done` 从个位连续；写了答案的位确实够拿；和 ≤ 9999；块数 ≤ 120；算式行里的数与状态一致；`slips` 的每个错数 ≠ 正确答案且互不相同。

### 3.2 E-PV3 新小测 `work-column`

```json
{ "kind": "work-column", "op": "−", "a": 632, "b": 275, "support": "blocks" | "discs" | "none" }
```

- 孩子做什么：竖式已印好题目，从个位开始，当前位点亮。托盘两个动作：**换**（加法 "10 个一换 1 个十"，减法 "拆开 1 个十"）和数字键。按一次换，方块和竖式上方的小数字同时变。
- 不强迫顺序：可以先把要拆的都拆好再算，也可以直接写数字；任何一步都能撤回。只有写满数字才检查。
- 检查只看答案的每一位。换得对不对不扣，也不提示"你漏了一步"；答案不对时才用诊断说原因。
- 键盘：← → 选位，数字键写，`T` 键换（与按钮同一个动作，施工时查有没有和现有快捷键冲突），Enter 检查。触控目标 ≥ 44 px，手机上托盘固定在下方、竖式在上方。
- `sample` 写法：答案本身，如 `"443"`。
- 若 Gavin 选 Q3 (b)，这一项整个不做，23 道 `work-column`（题库 20、练习 3） 改成 `input`，其余不变。

### 3.3 E-PV5 诊断

`input` 的 `op` 加 `"+"`、`"−"`（现在只有 × ÷），`missing` 照旧。规则加在 `lib/diagnose/whole-ops.ts`，每条 ≥ 2 个正例、1 个反例。

| code | 规则 |
|---|---|
| `carry-not-added`、`digits-concatenated` | 现有定义扩到加法：各位只留个位、最高位照写；各位的和从左到右连写（≤ 5 位才可能写进框里） |
| `left-aligned` | 两数位数不同，答 = 把短的数在右边补 0 到一样长后的和或差 |
| `smaller-from-larger` | 每一位取大减小 |
| `trade-not-reduced` | 不够的位加 10，但左边一位不减 1 |
| `zeros-to-tens` | 经过的 0 当 10 用，最左边那一位减了 1 |
| `zero-nine-only` | 经过的 0 变 9，最左边那一位没减 1 |
| `written-as-said` | 数按展开的各部分去掉重叠前连写（300 与 5 → 3005） |
| `first-digit-only` | 比大小或排序的结果与"只比最高位数字"一致，且与正确不同 |
| `wrong-place-changed` | 答 = 前一个数 ± 步长的 10 倍或 1/10 |
| `operation-swapped` | 加减互换 |

`check-pool` 对同一题的错例查重。单测 `tests/math-scene/{sums,diagnose-sums}.test.ts`：四位数以内随机 2000 组，`sumState` 做完后的答案与 a ± b 相等、每次换前后总值不变。

### 3.4 E-PV4 整数模式与 HUD

- 位值表上值全是整数时，题归 `whole-ops` 域，不再归小数；`regroup` 的整数上限 999 → 9999，方块上也接受 `goal`（往下拆）。
- `compare`、`order` 的整数写法（现在的解析会把 `"3205"` 当成分母为 1 的分数；字段能不能直接用，施工第一步先验）。
- 右上卡 **PLACE VALUE** 加千位一格；带 `sum` 时写 `1000 − 376`，做完才写答案。PLATE 行：MODEL BLOCKS（或 DISCS）· TH · H · T · O · TRADES。小测里要求的数写 ?。

### 3.5 工作量与 JS

| 编号 | 内容 | 量 |
|---|---|---|
| E-PV1 | `lib/sums.ts` + + − 竖式逐步写 | S |
| E-PV2 | 方块：千块、两行加数、拿走盘、百块叠放、`sum` 联动；位值表接 `sum` | M |
| E-PV3 | 小测 `work-column`（状态、舞台、托盘、检查、键盘、读屏） | M |
| E-PV4 | 整数模式、`regroup` 放宽、卡片与 PLATE | S |
| E-PV5 | 7 个新码、共用 2 个、`op` 扩到 + − | S |

合计一个 **M 偏大**的引擎任务，不加依赖。

首屏 JS 实测（2026-12-28 的 `dist`，`scripts/js-budget.ts`）：数学课最高是 `measuring` 275.23 KB gz，上限 300；公共部分约 260.7，数位块约 4.1、竖式约 1.3、位值表约 6.5。本课第一拍是方块，现在约 266。新增目标：公共部分 ≤ 3 KB、随模型懒加载的部分 ≤ 5 KB，做完本课 ≤ 275，其他数学课各涨 ≤ 3。`sums.ts` 只被模型和诊断引用，托盘部分留在已经懒加载的 `Tray` 里。以上新增是估计，施工后以 `--check` 为准。

---

## 4. 名词表（`glossary.json`，13 个）

| id | EN | ZH | 定义要点 |
|---|---|---|---|
| `digit` | digit | 数字 | 0 到 9 这十个写法。352 有三个数字。 |
| `place-value` | place value | 位值 | 数字在哪一位，就值多少。352 的 5 值 50。（同乘除课） |
| `ones` · `tens` · `hundreds` · `thousands`（四条） | ones, tens, hundreds, thousands | 个位、十位、百位、千位 | 每条一句：10 个 X 是 1 个 Y。 |
| `expanded-form` | expanded form | 展开写法 | 352 = 300 + 50 + 2。（EN 说法**待核**课本） |
| `regroup` | regroup (your teacher may say rename) | 换（进位、退位） | 10 个一换 1 个十，或 1 个十拆成 10 个一；数不变。 |
| `column-method` | column method | 竖式 | 把位对齐、一位一位算的写法。 |
| `carry` | carry | 进位 | 满 10 个，换成前一位的 1 个。47 + 35 的个位是 12，进 1 个十。 |
| `break-up` | break up a ten | 退位 | 不够拿时，把左边一位的 1 个拆成 10 个。 |
| `sum-and-difference` | sum, difference | 和、差 | 加法的结果叫和，减法的结果叫差。 |
| `inverse` | going back (inverse operation) | 逆运算 | 加和减互相倒回去：82 − 35 = 47，所以 47 + 35 = 82。 |

## 5. 写作规则与术语

### 5.1 口吻样例

- 讲解："Only 2 ones are here, and we need to take away 8. Break up one ten." / "这里只有 2 个一，要拿走 8 个。拆开 1 个十。"
- 反馈："Not yet. One ten was broken into ones. How many tens are left?" / "还没对。有 1 个十拆成了一，现在还剩几个十？"
- 不说 easy、wrong、错了、太棒了；不用感叹号。

### 5.2 术语

| EN | ZH | 备注 |
|---|---|---|
| place value chart | 位值表 | 同小数课 |
| base-ten blocks | 数位块；正文说"方块、长条、方板、大方块" | |
| place-value disc | 圆片 | 有的学校叫 number disc（**待核**） |
| regroup / rename | 换；进位、退位 | Q2 |
| carry the 1 | 进 1 | |
| top number / number taken away | 上面的数 / 要拿走的数 | 不用"被减数、减数"（minuend、subtrahend 也不用） |
| align, line up | 对齐 | |
| check | 验算 | |

新加坡华文数学用语没有公开的官方对照表，以上按大陆人教版的习惯写，"退位""验算"等在新加坡华文里的说法**待核**（docs/gavin-todo.md 已记着同类问题）。

### 5.3 数字与情境

讲解和小测以纯数为主，不写应用题（归 docs/97）。偶尔的情境：图书馆的书、一盒铅笔、组屋的层数和户数。不出现价格、品牌、排名。

---

## 6. 插图

风格与验收同 docs/81 §6、docs/69 §4.2：石墨铅笔、19 世纪科学图版、中性灰、透明底、无字。教学点是数量，按 docs/69 §4.1-1 **用代码画**（`scripts/figures/place-value-plates.ts`，断言块数）。

`art/planned/place-value/` 已有三张候选（2026-10-18），看过缩略图，没有放大逐格数：

| # | 文件 | 尺寸 | 用在 | 画什么 | 可数的事实 | 方法 |
|---|---|---|---|---|---|---|
| I-1 | `place-value.png`（封面） | 1024² | 主题卡、App 贴纸另出彩色版 | 2 块百板、3 根十条、4 个小方块 | 2 · 3 · 4；百板恰好 10 × 10 等大的格；十条 10 格 | **代码画**。候选构图可用，但百板最下面一排明显比别的矮 |
| I-2 | `place-value-thousand-opened.png` | 1536×1152 | 第 08 章 | 一个千块，旁边是同样多的 9 块百板、9 根十条、10 个小方块 | 9 · 9 · 10，各处等大 | **代码画**（新图；第 08 步的核心画面，正文里可以停下来数） |
| I-3 | `place-value-place-abacus.png` | 1536×1152 | 第 01 章 | 三根杆的木制计数架，珠子 1、2、3 个 | 三根杆；1 · 2 · 3 颗；无多余珠子 | 候选目检符合，放大复核后可用。图注："同样的珠子，在不同的杆上值不同：123。" |

候选 `place-value-bundle-exchange.png`（成捆的小棍）**不用**：每捆有几根数不清，而本课正要讲"正好 10 个"。

---

## 7. 施工顺序与分工（子代理不改 `package.json`、不提交）

| 阶段 | 谁 | 做什么 | 前置 | 量 |
|---|---|---|---|---|
| 0 | 主会话 | §0.1 定稿；建 `src/content/topics/place-value/`、`topic.yaml` | — | S |
| 1 | E（Opus） | E-PV1 → 2 → 5 → 4 → 3；单测；docs/06 加一段；`sample-lesson-whole` 加夹具；回归 `decimals`、`multiplication-division` 的 `--beats --tasks` | 0 | M+ |
| 2 | L（Opus） | `lesson.json`：41 拍、每步 1–2 道样板题、练习 8 道；逐拍看截图 | 1 | M |
| 3 | Codex | 其余约 70 道题（`check-pool` 0 错）；9 章英文初稿 | 2 | M |
| 4 | T（Opus） | 合并、定稿英文、写中文正文、名词表、来源 | 3 | M |
| 4′ | Codex + 主会话 | §6 三张图；App 彩色贴纸 | 0 | S |
| 5 | P（Sonnet） | 截图、键盘、读屏、iPad 横竖屏、手机；e2e | 4 | S |
| 6 | 主会话 | 验收、提交；加进 `src/play/worlds.json` | 5 | S |

E-PV3 可以最后做：前四项完成后，内容就能开工。**docs/97 排在本课之后**，它要用 E-PV1 的 + − 竖式。

## 8. 验收（照 skill `acceptance.md`，另加）

- [ ] 每一拍：竖式里亮的那一位 = 方块（圆片）上动的那一列；小数字 = 那一位现在的块数
- [ ] 第 08 步第 4 拍截图上能数出 9 块百板、9 根十条、10 个小方块（1180 × 820、820 × 1180、390 × 844 三种尺寸）
- [ ] §2.1 每个码至少有一道能诊断它的题；7 个新码都出现在某一拍或正文里
- [ ] 每步题库里都有不用换的题（第 05、08 步除外），孩子得先判断要不要换
- [ ] 诊断撞值检查：退位差为 5 的题不带两个错例
- [ ] 正文和字幕没有 "borrow / 借"，只有第 06 步说明名称的那一句
- [ ] 灰度截图能分清：给定、换来的、拿走的、错法竖式
- [ ] `decimals`、`multiplication-division` 截图无变化；`js-budget --check` 全绿
- [ ] iPad：触控 ≥ 44 px 且不重叠，界面文字 ≥ 12 px（docs/95 §3）

## 9. 来源（访问日期 2026-12-28）

| # | 来源 | 用途 | 状态 |
|---|---|---|---|
| S1 | MOE CPDD, *Mathematics Syllabus Primary One to Six* (Updated Oct 2025). https://www.moe.gov.sg/api/media/92bff26d-b2b4-4535-b868-b8415c744b91/2021-Primary-Mathematics-Syllabus-P1-to-P6-Updated-October-2025.pdf | 课纲原文第 31、33、35、37 页 | 已读 |
| S2 | MOE, Primary school curriculum · Syllabus. https://www.moe.gov.sg/primary/curriculum/syllabus | 版本核对 | 沿用 docs/81，本次未重开 |
| S3 | "Making Sense of Math: Model Drawing for Young Learners"，家长讲座幻灯片，2026-05-22，第 26、27 页（文件里没写校名）. https://isomer-user-content.by.gov.sg/640/f55db41b-8728-44fa-82a0-7136341ff717/Making%20Sense%20of%20Math_%20Model%20Drawing%20for%20Young%20Learners_Mathematics_Parents%20Workshop%202026.pdf | "Rename 2 tens 1 one to 1 ten 11 ones" 的说法 | 已读 |
| S4 | Brown, J. S., & VanLehn, K. (1980). Repair theory: A generative theory of bugs in procedural skills. *Cognitive Science*, 4(4), 379–426. https://doi.org/10.1207/s15516709cog0404_3 | 减法错误的分类 | 只见到书目信息和摘要，附录**待核**；核到之前不进 `sources.json` |
| S5 | 仓库内：docs/06、docs/19、docs/29 与 `src/engines/math-scene/` 代码 | §3.0 现状 | 已查 |

**还没核到的**：学校说 regroup 还是 rename（Q2）；新加坡华文里"进位、退位、验算"的说法；课本把圆片叫什么、"expanded form" 是否小学课本用语；S4 附录。

## 10. 施工记录 / 已知差距

### 2026-12-28 建成（分支 `claude/maths-dec28`，`status: draft`）

9 步、42 拍、86 道题库题、9 道练习题、13 个名词。引擎写法见 docs/06「位值与竖式」。与上文不同的地方：

- **模型放在 `blocks` 里**，没有另立 `place-value` 模型：新字段 `look`、`rows`、`off`、`sum`、`mat` 和千位。`work-column` 没有自己的字段，全部来自 `model.sum`。
- **第 02 步 5 拍**（读数和写数分开），总拍数 42。
- **练习 9 道**：原表 8 道只有 4 种题型，校验要求至少 5 种，加了第 7 题"拆开 500"（`regroup`）。
- **错法竖式的标题是"Look again / 再看一看"**，不写"One digit is off"：有的错法不只错一位。
- **题库里的选择题**有几道换了数或换了问法，让每个错选项都能对应一个真实的误解码（465 + 338 换几次，634 − 238 拆几次，哪道不用拆，600 − 245 用哪个加法验算）。
- **不写"常见错误"之类的频率说法**：S4 附录没有读到，不引用，不进 `sources.json`。S3 的说明不写"新加坡的小学"，因为文件里没有校名。
- **手机上**（390 × 844）第 08 步第 4 拍的小方块边长 5 px，"拿走"那一行等有东西才出现；换的按钮写成"1 T → 10 O"。
- **顺带修正**：两段式小测答对第一段以后，写整数的题以前会显示"现在把它写成分数"，现在是"现在把数写出来"。乘除课的两段题也受益。
- **没有做**：`sample-lesson-whole` 没有加示例，由本课自己的测试覆盖。

- **JS**：本课 272.1 KB gz。最高的一课（`measuring`）从 275.9 涨到 280.8：公共部分多了约 4.9 KB，比 §3.5 的目标（≤ 3）多，仍在上限 300 以内。
- **回归**：`decimals`、`multiplication-division` 的每一拍、每一道题的舞台 SVG 与 main 的构建逐字比较，没有差别。

**插图还没有引用**（文件到了再放）：`place-value`（封面）；`place-value-thousand-opened`（第 08 章，"1000 拆开"那一段之后）；`place-value-place-abacus`（第 01 章，讲"同一个数字在不同的位"之后）。

**还没核到**：华文术语（进位、退位、验算）的课本用法；圆片的课本叫法；S4 附录。

### 2026-12-28 舞台修正（主会话第一次验收之后）

- **东西不出自己的格子**：每一列按整道题里每一步最多有几个来定宽；十位的长条 5 根一行，第二行接在下面，不往个位挤。减法多拆几次也留了位置（长条 10 根一行、小方块 5 个一行）。`tests/math-scene/place-mat-scene.test.ts` 把每一拍、每道小测和练习（包括孩子一路换下去能到的每个状态）和每位最多 18 个的加法，在 7 种舞台大小上逐个方块核对：在自己的格子里，不压别的方块。
- **图长大到占满舞台**：小方块最大 40 px（原来 24），圆片最大 76 px，竖式每格最大 84 px（原来 52）。位名、个数、行名跟着舞台放大（`type`，1.3–1.8 倍），手机上不变。窄列里的"2 + 1 + 1"写成"2+1+1"。
- **顺带修正**：横屏 iPad 上三位数的竖式小测，答案格那一行比阅读面板宽，整块会左右滑；现在会换行。
- 摆什么、摆在哪搬到 `stage/place-mat-scene.ts`（纯函数），图和测试读同一份。
