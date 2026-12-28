# 97 · 模型图应用题 · 内容 spec（`bar-model-problems`，MathScene 课；v1 草案，待 Gavin 定稿）

docs/17 §2.6 的 `bar-model-problems` 一行，docs/gavin-todo.md §5 里排在"位值与加减竖式"之后的数学主题。2026-12-28 起草，**只出 spec，不施工、不建目录**。照 skill `.claude/skills/atlas-lesson-topic/` 写，深度和格式照 docs/80、81。

这一课教的是**读题以后、动笔算以前**的那一段：题目告诉了我什么，问的是什么，画成什么图，该用哪种算法。计算本身由别的课教。

记号：EN 字幕是口吻草稿，施工时 Codex 起草英文全文、Claude 逐句核对；ZH 是 Claude 草稿，施工时独立定稿。S1 = MOE *Mathematics Syllabus Primary One to Six*，页脚 "Updated: Oct 2025"，2026-12-28 重新下载并读过（下载信息见 docs/96 §9），页码是页脚 "Page | N"。**待核** = 没有核到一手来源，施工前要核，核不到就不用。

---

## 0. 决定

### 0.1 需要 Gavin 看的（每条有默认值，默认已写进全文）

| # | 问题 | 选项 | 默认 |
|---|---|---|---|
| Q1 | **范围**：docs/17 写的是 P3–P6 系列 | (a) 这一课只做整数，P2–P4，以 P3 为主；P5、P6 的（分数、百分比、比、前后变化）留给以后各自的主题；(b) 一次做完整个系列 | **(a)** |
| Q2 | **第 08 步"一共几份"**（已知总数和倍数，求每份）放不放 | (a) 放在最后，正文说明"这一章难一些，可以以后再看"；(b) 不放 | **(a)**：计算在 P3 之内，难在图。课纲没有按年级分应用题类型，学校几年级教这一类**待核** |
| Q3 | **动手标图**（新小测 `label-model`：把题目里的数和 ? 放到图上） | (a) 做；(b) 不做，用"选哪幅图"代替 | **(a)**：光选图容易猜中；自己放一遍，才知道哪个数是整体、哪个是差 |
| Q4 | **要不要让孩子从空白画起**（自己拉出条的长短） | (a) 不做，图的形状由引擎给；(b) 做自由画图 | **(a)**：自由画图的工程量大，检查也说不清。正文建议在纸上跟着画 |
| Q5 | **应用题里的钱** | (a) 不用钱；(b) 用 $ 整数 | **(a)**：量用本、张、颗、人、页就够，不用另开"不写价格"的例外 |

### 0.2 已按惯例定的

| # | 决定 |
|---|---|
| D1 | 课的形状同前：每章 4–5 拍，章末一道随机小测，练习章 8 题，背景章 00；不打分、不计连胜 |
| D2 | 界面不出现年级，没有 bridge |
| D3 | 每道题都写成同样四问（§2.0），孩子换一道题也知道从哪里开始 |
| D4 | 条的长短由引擎按数值算，内容里不写长度；所以图不会和数对不上 |
| D5 | 数字：≤ 1000，加减最多退两次；乘除限乘法表和"三位数以内 × 或 ÷ 一位数"，都除得尽。算起来不难，把注意力留给图 |
| D6 | 图最多两条；三个量比较留给以后 |
| D7 | 误解归 `whole-ops` 域，加 7 个新码（§2.1） |
| D8 | slug `bar-model-problems`；标题 "Bar models for word problems" / "模型图应用题"；放进数学世界的"数和数据"组，排在 `multiplication-division` 后面 |

---

## 1. 范围与课纲对照

### 1.1 课纲原文（S1，逐字）

**先说一件事：课纲全文没有出现 "bar model"、"model drawing"、"word problem"。** 模型图是新加坡学校的教法，不是一条课纲内容。所以 `syllabus[]` 挂的是运算概念，正文不写"课纲要求画模型图"。

| 级 | 条目 | 课纲原文 | 页 | 本课 |
|---|---|---|---|---|
| P1 | 2. Addition and Subtraction | "2.1 concepts of addition and subtraction" · "2.3 relationship between addition and subtraction" | 31 | 第 02–04 步 |
| P1 | 3. Multiplication and Division | "3.1 concepts of multiplication and division" | 31 | 第 05 步 |
| P2 | 2. Addition and Subtraction | "2.1 addition and subtraction algorithms (up to 3 digits)" | 33 | 第 02–04、07 步的计算 |
| P2 | 3. Multiplication and Division | "3.3 relationship between multiplication and division" | 33 | 第 05、06 步 |
| **P3** | 3. Multiplication and Division | "3.2 multiplying and dividing within the multiplication tables" · "3.4 multiplication and division algorithms (up to 3 digits by 1 digit)" | 35 | 第 05–08 步的计算 |

课纲框架里可以引用的话：

- 第 11 页（Big Ideas about Diagrams）："Diagrams are succinct, visual representations of real-world or mathematical objects that serve to communicate properties of the objects and facilitate problem solving."
- 第 13 页："General problem-solving strategies, e.g. Pólya's 4 steps to problem solving and the use of heuristics, are important in helping one tackle non-routine tasks systematically and effectively."
- 第 14 页脚注 1："At the primary level, students should be exposed to real-world problems, where they have to formulate the problems mathematically and check the reasonableness of answers in the context of the problems."（第 01、09 步的依据）

学校怎么教，读到一份：2026-05-22 的家长讲座幻灯片（S3，文件里没写校名）。它把图分成 "Part-Whole Model" 和 "Comparison Model" 两类，两步题和三个量的比较在 P2 已经出现，并专门提醒孩子看到 "more than" 就加是常见误解。这是一所学校的做法，不代表全部。

### 1.2 步数与时间

9 个课步 + 练习 + 00。拍 40 个（约 13 分钟），小测 9 道（约 7 分钟，读题要时间），练习 8 道（约 8 分钟）：全课约 28 分钟，分几次看。

### 1.3 步表

| # | 步 id | EN | ZH | 课纲 | 图 | 拍 | 题库（道 · 题型） | 哪一级会遇到（内部参考） |
|---|---|---|---|---|---|---|---|---|
| 00 | `before-you-start` | Before you start | 开始之前 | — | 标本图 | — | — | — |
| 01 | `what-is-it-asking` | What is it asking? | 题目在问什么 | P1 2.1 | 同一题，两种图 | 4 | 8 · choose | P2 |
| 02 | `parts-and-whole` | Parts and the whole | 部分和整体 | P1 2.3 · P2 2.1 | 部分—整体 | 4 | 10 · label-model / input / choose | P2 |
| 03 | `finding-the-difference` | Finding the difference | 相差多少 | P1 2.1 · P2 2.1 | 比较 | 4 | 9 · label-model / input | P2 |
| 04 | `more-than-fewer-than` | More than, fewer than | 比……多，比……少 | P1 2.3 · P2 2.1 | 比较 | 5 | 10 · choose / label-model / input | P2–P3 |
| 05 | `equal-parts` | Equal parts | 一样多的几份 | P1 3.1 · P2 3.3 · P3 3.4 | 部分—整体，等分 | 4 | 9 · input / choose | P2–P3 |
| 06 | `times-as-many` | Times as many | 几倍 | P2 3.3 · P3 3.2, 3.4 | 比较，等分 | 5 | 10 · label-model / input / choose | P3 |
| 07 | `two-steps` | Two steps | 分两步 | P2 2.1 · P3 3.4 | 比较 + 总数 | 5 | 10 · choose / input | P2–P3 |
| 08 | `how-many-units` | How many units altogether? | 一共几份 | P3 3.4 | 比较，等分 + 总数 | 5 | 9 · choose / input | P3–P4（待核） |
| 09 | `does-it-fit` | Does the answer fit? | 答案说得通吗 | 框架第 14 页 | 前面各题的图 | 4 | 8 · choose | 各级 |
| 10 | `practice` | Practice | 练习 | — | 按题 | — | 8 道固定题 | — |

### 1.4 和乘除、分数怎么分工（不重复讲）

2026-12-28 逐拍逐题查过三课的 `lesson.json`：

| 主题 | 现在有没有模型图 | 它教什么 | 本课教什么 |
|---|---|---|---|
| `multiplication-division` | **没有**：全课用排列阵、等分组、数轴和数位块，一处 `barmodel` 都没有 | 乘除是什么意思、乘法表、竖式、余数 | 把"每盒 36 个，4 盒"翻成图，再决定乘还是除。不重讲乘法表和竖式；第 05 步第 1 拍链过去 |
| `fractions` | **有**：`adding-related`（第 10 步）第 4 拍是部分—整体（丝带 3/10 + 2/5），`subtracting-related`（第 11 步）第 4 拍是比较（两瓶水 3/4 与 5/8），另有几道题库题和练习第 7 题 | 条上的数是**分数**，图用来找相同大小的份 | 条上的数是**整数和单位**，图用来决定算法。本课不出分数；第 02、03 步正文各用一句话指过去。分数课一个字不改 |
| `place-value`（docs/96） | 没有 | 加减竖式 | 直接用。**先做 docs/96** |
| `average`、`graphs` | 没有 | 平均、图表读数 | 不涉及 |
| `percentage`（docs/80，未施工） | 计划在模型图上加百分比刻度 | 百分比 | 本课的新字段和它的 `scale` 互不影响（§3.1） |

不在本课：三个量的比较、前后变化（"给了 45 张以后一样多"）、假设法、分数和比的模型图、多余条件的长题。

---

## 2. 课的设计

### 2.0 写法约定

**四问**（每章正文开头同一个小框，第 01 步讲清楚，以后只列出来）：

| # | EN | ZH |
|---|---|---|
| 1 | What do we know? | 知道什么？ |
| 2 | What is the question asking for? | 问的是什么？ |
| 3 | What does the model look like? | 画成图是什么样？ |
| 4 | Does the answer fit the story? | 答案放回题目里，说得通吗？ |

计算放在第 3 和第 4 问之间，不单独算一问。

- **图的固定画法**：题里知道的数写在条里；要求的写 ?；整体用大括号；比较的两条**左边对齐**；相差的那一段单独标出。
- **颜色**：第一个量 cold，第二个量 hot，相差的一段 signal，求出的答案用墨色虚线框。大括号墨色。不用红绿。
- **故事文字**：最多三句（EN ≤ 240 字符，ZH ≤ 90 字），一直留在图上方，知道的数下面画实线，问句下面画虚线。
- **固定说法**：EN "Find out who has more before you choose + or −." / ZH "先看谁多，再决定加还是减。" 不教"看到 altogether 就加"这类关键词口诀。依据：S4 综述里，用词方向和算法相反的题错得更多，只靠关键词的做法容易选错。
- 答句：最后用完整的一句话回答，带单位。

### 2.1 误解目录（`whole-ops` 域）

| code | 新 / 已有 | 误解 | 典型表现 | 反馈要点（口吻样例） |
|---|---|---|---|---|
| `model-mismatch` | **新** | 图和问题对不上 | 问"多几本"，选了合在一起的图 | "This model joins the two amounts. The question compares them." / "这幅图把两个量合在一起了。题目是在比较。" |
| `keyword-operation` | **新** | 看到"多"就加，看到"少"就减 | Mei Ling 有 130 个，比 Aisha 多 45 个，算 Aisha 有 175 | "Who has more here? Mei Ling. So Aisha's bar is the shorter one." / "这里谁多？是 Mei Ling。所以 Aisha 的条比较短。" |
| `longer-bar-swapped` | **新** | 长短画反 | 标图时把大的数放到短条上 | "Read the sentence again: who has fewer?" / "再读一遍这一句：谁比较少？" |
| `operation-swapped` | 已有（docs/96 扩到 + −） | 该减的加了 | 整体 240、一部分 135，另一部分写 375 | "The whole is 240. A part cannot be bigger than the whole." / "整体是 240，一部分不会比整体还大。" |
| `added-not-multiplied` | 已有 | 几倍当成多几个 | 48 的 4 倍写成 52 | "4 times as many means 4 bars of 48, not 48 and 4 more." / "4 倍是 4 条 48，不是 48 再多 4 个。" |
| `first-step-only` | **新** | 两步题只算了一步 | 早上 350，下午少 120，问一共，写 230 | "230 is the afternoon. The question asks about the whole day." / "230 是下午的。题目问的是一整天。" |
| `all-numbers-added` | **新** | 把题里的数全加起来 | 同上，写 470 | "120 is not a number of buns sold. It is how many fewer." / "120 不是卖掉的个数，是少了多少个。" |
| `asked-for-other` | **新** | 求出了图上的另一个量 | 问 Daniel 有几颗，写了 Siti 的 | "That is Siti's amount. Look at where the ? is." / "这是 Siti 的。看看 ? 在哪里。" |
| `units-miscounted` | **新** | 份数数少了 | Siti 是 Daniel 的 3 倍，共 180，算 180 ÷ 3 = 60 | "Count every unit on the model: 3 for Siti and 1 for Daniel." / "把图上的份都数一遍：Siti 3 份，Daniel 1 份。" |

先判断图和算法的错，再判断计算的错（进退位诊断用 docs/96 的码）。

### 2.2 逐步设计

简写：`PW{部分 | 部分 ; 整体}` = 部分—整体；`CMP{甲 ; 乙 ; 差}` = 比较；`n×[v]` = n 份、每份 v；⚑ = 正面讲误解的拍。

#### 第 01 步 `what-is-it-asking` · 题目在问什么

**概念**：同样两个数，问的不一样，图和算法就不一样。所以先看问句。

故事：图书角有 345 本英文书、182 本中文书。/ A reading corner has 345 English books and 182 Chinese books.

| # | 图 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | 只有故事，两个数画线；两条短框写 345、182 | — | — | We know two things: 345 English books and 182 Chinese books. There is no question yet, so there is nothing to work out. | 知道两件事：345 本英文书，182 本中文书。还没有问句，所以还没有要算的。 |
| 2 | `PW{345 \| 182 ; ?}` | `morph` | `345 + 182 = 527` | "How many books altogether?" Put the two parts end to end. The ? is the whole bar, so add. | "一共有多少本？"把两部分接在一起，? 是整条，所以用加法。 |
| 3 | `CMP{345 ; 182 ; ?}` | `morph` | `345 − 182 = 163` | "How many more English books than Chinese books?" Now line the bars up on the left. The ? is the extra piece. | "英文书比中文书多多少本？"这次两条左边对齐，? 是多出来的那一段。 |
| 4 ⚑ | 两幅图并排 | `morph` | `527` · `163` | Same numbers, two questions, two models. The numbers cannot tell you what to do. The question can. | 数一样，问题不同，图就不同。该怎么算，数字不会告诉你，问句会。（`model-mismatch`） |

**题库 8**（全是 `choose`，不用计算）：问的是哪一个量 3 道；哪幅图合适 3 道；哪一句是知道的、哪一句是问句 1 道；题里哪个数用不上 1 道（只在这里出现一次多余的数）。

#### 第 02 步 `parts-and-whole` · 部分和整体

| # | 图 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `PW{245 \| 128 ; ?}` 红珠、蓝珠 | — | `245 + 128 = 373` | 245 red beads and 128 blue beads go into one box. Both parts are known; the whole is missing. Add the parts. | 245 颗红珠和 128 颗蓝珠放进一个盒子。两部分都知道，缺的是整体，把部分加起来。 |
| 2 | `PW{135 \| ? ; 240}` 运动会 | `morph` | `240 − 135 = 105` | 240 children came to sports day. 135 are girls. Now the whole is known and one part is missing, so take the known part away. | 运动会来了 240 个孩子，其中 135 个是女孩。这次知道整体，缺一部分，就减去知道的那部分。 |
| 3 | 同一条，答案填上 | `morph` | `135 + 105 = 240` | One bar holds three number facts: 135 + 105 = 240, 240 − 135 = 105 and 240 − 105 = 135. | 一条图里有三个算式：135 + 105 = 240，240 − 135 = 105，240 − 105 = 135。 |
| 4 ⚑ | 375 的条伸出整体之外（虚线） | `morph` | `105 < 240` | Adding gives 375 boys, more than all the children there. The ? is a part, so it has to be less than 240. | 如果加，就有 375 个男孩，比全部孩子还多。? 是一部分，一定比 240 小。（`operation-swapped`） |

**题库 10**：3 道 `label-model`；5 道 `input`（803 人里 456 个是小孩，大人几个：347，错例 1259；三部分 240 + 135 + 85 = 460）；2 道 `choose`（哪幅图合适）。

#### 第 03 步 `finding-the-difference` · 相差多少

故事：Nurul 读了 286 页，Daniel 读了 194 页。Nurul 多读了多少页？

| # | 图 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `CMP{286 ; 194}` | — | — | Nurul read 286 pages and Daniel read 194. Draw one bar each, starting from the same line on the left. | Nurul 读了 286 页，Daniel 读了 194 页。各画一条，左边从同一条线开始。 |
| 2 | 在短条末端画一条竖虚线，长条分成 194 和多出的一段 | `cut` | `286 = 194 + ?` | Up to the dashed line the bars are the same: 194 each. The piece past the line is what Nurul read more. | 到虚线为止，两条一样长，都是 194。虚线右边的一段，就是 Nurul 多读的。 |
| 3 | 差标出来 | `morph` | `286 − 194 = 92` | 286 − 194 = 92. "How many more", "how many fewer" and "what is the difference" all ask for this one piece. | 286 − 194 = 92。"多几页""少几页""相差几页"，问的都是这一段。 |
| 4 ⚑ | 两条接起来 480，旁边是比较图 | `morph` | `92` | 480 is what they read altogether. The question compares two amounts, so the bars stand one above the other, not end to end. | 480 是两个人一共读的。题目在比较，所以两条要上下放，不是接起来。（`model-mismatch`） |

**题库 9**：4 道 `label-model`（? 放在差上）；5 道 `input`（问法轮换 more / fewer / difference；268 与 145 相差 123）。

#### 第 04 步 `more-than-fewer-than` · 比……多，比……少

**概念**：句子里有"多"，不等于要加。先看谁的条长。

| # | 图 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `CMP{Ravi ? ; Wei Jie 130 ; 45}` | — | — | Wei Jie has 130 marbles. Ravi has 45 more than Wei Jie. Who has more? Ravi, so his bar is longer. | Wei Jie 有 130 颗弹珠，Ravi 比他多 45 颗。谁多？Ravi，所以 Ravi 的条长。 |
| 2 | Ravi = 130 + 45 | `morph` | `130 + 45 = 175` | Ravi's bar is 130 and 45 more: 175. We are looking for the longer bar, so we add. | Ravi 的条是 130 再加 45，也就是 175。要求的是长的那条，所以加。 |
| 3 | `CMP{Mei Ling 130 ; Aisha ? ; 45}` | `morph` | `130 − 45 = 85` | Mei Ling has 130 shells. She has 45 more than Aisha. This time the 130 is the longer bar. Aisha has 45 fewer: 85. | Mei Ling 有 130 个贝壳，比 Aisha 多 45 个。这次 130 是长条，Aisha 有 85 个。 |
| 4 ⚑ | 两幅图并排 | `morph` | `175` · `85` | Both stories say "45 more". One adds, one subtracts. Find out who has more before you choose + or −. | 两道题都说"多 45"，一道加，一道减。先看谁多，再决定加还是减。（`keyword-operation`） |
| 5 | 第二题代回：85 与 130 | `morph` | `130 − 85 = 45` | Check with the story: is 130 really 45 more than 85? Yes. With 175, Aisha would have more than Mei Ling. | 放回题目里看：130 是不是比 85 多 45？是。要是 175，Aisha 就比 Mei Ling 还多了。 |

**题库 10**：3 道 `choose`（谁的条长）；3 道 `label-model`（错放 → `longer-bar-swapped`）；4 道 `input`。用词方向与算法**相同和相反的题各一半**，"多""少"也各一半，免得孩子学会新的口诀。

#### 第 05 步 `equal-parts` · 一样多的几份

| # | 图 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `PW{4×[36] ; ?}` | — | `36 × 4 = 144` | 4 boxes with 36 oranges in each. The parts are all the same size, so instead of adding 36 four times, multiply. | 4 盒橙子，每盒 36 个。每一份都一样大，不用把 36 加四次，用乘法。 |
| 2 | `PW{3×[?] ; 135}` | `morph` | `135 ÷ 3 = 45` | 135 chairs stand in 3 equal rows. The whole is known, and so is the number of parts. Divide to find one part. | 135 把椅子排成一样多的 3 行。知道整体，也知道有几份，用除法求一份。 |
| 3 | `PW{?×[6] ; 48}` | `morph` | `48 ÷ 6 = 8` | 48 biscuits go into bags of 6. Now one part is known and the number of parts is missing. Divide again: 8 bags. | 48 块饼干，每袋装 6 块。这次知道一份是多少，不知道有几份，还是用除法：8 袋。 |
| 4 ⚑ | 等分的条与不等分的条 | `morph` | — | Look for "each" or "equal" in the story. If the parts are not the same size, × and ÷ do not fit this model. | 看看题里有没有"每"或"一样多"。份的大小不一样，就不能直接用乘或除。 |

**题库 9**：6 道 `input`（三种缺项各 2 道；24 × 6 = 144，错例 30 → `added-not-multiplied`）；3 道 `choose`（哪幅图合适，含一道不等分）。

#### 第 06 步 `times-as-many` · 几倍

| # | 图 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `CMP{Arjun 1×[48] ; Hui Min 4×[48]}` | — | — | Arjun has 48 stamps. Hui Min has 4 times as many. Draw Arjun's bar as 1 unit, then draw 4 of the same for Hui Min. | Arjun 有 48 张邮票，Hui Min 的是 4 倍。Arjun 画 1 份，Hui Min 画同样的 4 份。 |
| 2 | 每份写上 48 | `morph` | `48 × 4 = 192` | Every unit is 48, so Hui Min has 4 × 48 = 192 stamps. | 每一份都是 48，Hui Min 有 4 个 48，也就是 192 张。 |
| 3 | `CMP{Hafiz 1×[?] ; Priya 3×[?]，135}` | `morph` | `135 ÷ 3 = 45` | Priya has 135 stickers, 3 times as many as Hafiz. Now the 3 units are known. Divide by 3 to get 1 unit: Hafiz has 45. | Priya 有 135 张贴纸，是 Hafiz 的 3 倍。知道的是 3 份，除以 3，Hafiz 有 45 张。 |
| 4 | `CMP{6 ; ?×[6] = 42}` | `morph` | `42 ÷ 6 = 7` | One rope is 42 m long and another is 6 m. How many times as long? See how many 6s fit into 42: 7 times. | 一根绳长 42 米，另一根长 6 米。长的是短的几倍？看 42 里有几个 6：7 倍。 |
| 5 ⚑ | 4 倍与多 4 并排 | `morph` | `192` · `52` | "4 times as many" is 4 whole units: 192. "4 more" is one small piece at the end: 52. | "4 倍"是整整 4 份：192。"多 4 张"只是在后面加一小段：52。（`added-not-multiplied`） |

**题库 10**：3 道 `label-model`；5 道 `input`（求大的 2、求小的 2、求几倍 1；57 的 4 倍 = 228，错例 61）；2 道 `choose`。

#### 第 07 步 `two-steps` · 分两步

故事：面包店上午卖了 350 个面包，下午比上午少卖 120 个。这一天一共卖了多少个？

| # | 图 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `CMP{上午 350 ; 下午 ? ; 120}`，右侧总括号 ? | — | — | The question asks about the whole day. We know the morning, but not the afternoon. So there is something to find first. | 问的是一整天。上午知道，下午还不知道，所以要先求出别的。 |
| 2 | 下午求出 | `morph` | `350 − 120 = 230` | Step 1. The afternoon bar is 120 shorter: 350 − 120 = 230. | 第一步：下午的条短 120。350 − 120 = 230。 |
| 3 | 总括号求出 | `morph` | `350 + 230 = 580` | Step 2. Now both bars are known. Put them together: 350 + 230 = 580 buns in the whole day. | 第二步：两条都知道了，合起来：350 + 230 = 580。这一天一共卖了 580 个。 |
| 4 ⚑ | 230 与 470 标在图上 | `morph` | `580` | 230 is only the afternoon. 470 adds the 120, but nobody sold those 120 buns; they are the gap between the bars. | 230 只是下午的。470 把 120 也加了进去，可 120 不是卖掉的，是两条相差的一段。（`first-step-only`、`all-numbers-added`） |
| 5 | `PW{275 \| ? ; 620}` → `CMP{345 ; 275 ; ?}` | `morph` | `620 − 275 = 345` · `345 − 275 = 70` | A hall has 620 seats, 275 of them upstairs. How many more are downstairs? First find downstairs, 345. Then compare: 70. | 礼堂有 620 个座位，楼上 275 个。楼下比楼上多几个？先求楼下 345，再比较：多 70 个。 |

**题库 10**：4 道 `choose`（"先要求出什么"，不计算）；6 道 `input`，两个框：第一步、最后答案，框前写着各是什么。错例只在最后一框诊断。

#### 第 08 步 `how-many-units` · 一共几份

| # | 图 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | `CMP{Daniel 1×[?] ; Siti 3×[?]}`，总括号 180 | — | — | Siti has 3 times as many beads as Daniel. Together they have 180. No bar has a number yet, only the total. | Siti 的珠子是 Daniel 的 3 倍，两人一共 180 颗。两条都没有数，只知道总数。 |
| 2 | 4 份逐一点亮 | `morph` | `3 + 1 = 4` | Count the units: 3 for Siti and 1 for Daniel. The 180 beads are shared over 4 equal units. | 数一数有几份：Siti 3 份，Daniel 1 份。180 颗平均分在 4 份里。 |
| 3 | 每份 45 | `morph` | `180 ÷ 4 = 45` | 180 ÷ 4 = 45. One unit is 45, so Daniel has 45 beads and Siti has 3 × 45 = 135. | 180 ÷ 4 = 45，一份是 45。Daniel 有 45 颗，Siti 有 3 个 45，135 颗。 |
| 4 ⚑ | 只圈住 Siti 的 3 份 | `morph` | `180 ÷ 3 = 60` | Dividing by 3 gives 60, but it leaves out Daniel's unit. Check: 60 and 180 make 240, not 180. | 除以 3 得 60，可是漏了 Daniel 的那一份。验一验：60 加 180 是 240，不是 180。（`units-miscounted`） |
| 5 | 同一幅图，差 90 | `morph` | `90 ÷ 2 = 45` | Suppose we know the difference instead: Siti has 90 more. That is 2 units, so 1 unit is still 45. | 换成知道相差：Siti 多 90 颗。相差的是 2 份，所以一份还是 45。 |

第 4 拍的算式是错法，画在虚线框里，标题"这样数漏了一份 / One unit is missing"。

**题库 9**：3 道 `choose`（总数是几份、相差是几份）；6 道 `input`（求一份、求大的；错例 `units-miscounted`、`asked-for-other`）。

#### 第 09 步 `does-it-fit` · 答案说得通吗

| # | 图 | 过渡 | 算式 | 字幕 EN | 字幕 ZH |
|---|---|---|---|---|---|
| 1 | 面包店的图，全部填好 | — | `350 − 230 = 120` | Put the answers back into the story. Is 230 really 120 fewer than 350? Do 350 and 230 make 580? Both fit. | 把答案放回题目里。230 是不是比 350 少 120？350 加 230 是不是 580？都对得上。 |
| 2 ⚑ | 运动会的图，? 写了 375 | `morph` | `375 > 240` | The model can warn you before you check any sums. A part that is longer than the whole cannot be right. | 不用重算，看图就能发现。一部分比整体还长，不可能对。 |
| 3 | 图不变，出现答句 | `morph` | `580` | Go back to the question and answer it in a sentence: "The bakery sold 580 buns altogether." Now the number means something. | 回到问句，用一句话回答："面包店一共卖了 580 个面包。"这样数才有意思。 |
| 4 | 四问列在图旁 | `morph` | — | Four questions for any story: what do we know, what is it asking, what does the model look like, does the answer fit? | 拿到任何一道题，都问四件事：知道什么，问什么，图是什么样，答案说得通吗。 |

**题库 8**（`choose`）：四个答案里哪个不可能（看图，不用算）3 道；哪句答句回答了问题 3 道；用哪个算式验算 2 道。

### 2.3 练习章（8 道固定题，每题一次检查、一个提示；故事为 ZH 简写，EN 施工时起草）

| # | 题型 | 题目 | 正确 | 错例 → 诊断 | 回看 |
|---|---|---|---|---|---|
| Q1 | `choose` | 店里有 268 支圆珠笔、145 支铅笔。哪幅图能看出圆珠笔多几支？ | 比较图，? 在差上 | 合并图 → `model-mismatch` | 01、03 |
| Q2 | `input` | 游园会来了 803 人，其中 456 个是小孩。大人有几个？ | 347 | 1259 → `operation-swapped` | 02 |
| Q3 | `label-model` + 求值 | Nurul 读了 215 页，Daniel 比她少读 68 页。Daniel 读了几页？ | 147 | 283 → `operation-swapped`；长短放反 → `longer-bar-swapped` | 04 |
| Q4 | `input` | Wei Jie 有 230 张卡，比 Siti 多 85 张。Siti 有几张？ | 145 | 315 → `keyword-operation` | 04 |
| Q5 | `input` | 6 盒蛋挞，每盒 24 个。一共几个？ | 144 | 30 → `added-not-multiplied` | 05 |
| Q6 | `input` | 小树高 57 厘米，大树的高度是它的 4 倍。大树高几厘米？ | 228 | 61 → `added-not-multiplied` | 06 |
| Q7 | `input` | 游泳池有 185 个大人，小孩比大人少 78 个。一共几个人？ | 292 | 107 → `first-step-only`；263 → `all-numbers-added` | 07 |
| Q8 | `input` | Hui Min 的邮票是 Arjun 的 5 倍，两人共 240 张。Arjun 有几张？ | 40 | 48 → `units-miscounted`；200 → `asked-for-other` | 08 |

---

## 3. 引擎

### 3.0 现在能做什么，缺什么（2026-12-28 查 `stage/BarModelDiagram.tsx`、`schema.ts`）

| 需要 | 现状 | 结论 |
|---|---|---|
| 两条左对齐的条、一条分几段、? 段、斜线、等分线、上方大括号 | 有 | 画法复用 |
| 条里写整数和单位 | **没有**：每段的值是分数，印成分数，长度是"占最长条的几分之几" | 新，E-BM1 |
| 总数括号（两条合计）、差的标注、每份的数、几个括号同时出现 | 只有**一个**大括号，标签是手写文字 | 新，E-BM1 |
| 按数值算长度，校验图和数对得上 | 没有 | 新，E-BM1 |
| 求出以后 ? 变成答案 | 没有状态 | 新，E-BM1 |
| 题目故事文字 | 只有一句 `prompt`，EN ≤ 120、ZH ≤ 40 字，放不下应用题 | 新，E-BM2 |
| 选图小测 | `choose` 的选项可以放模型；模型图放进选项卡的小尺寸效果没有验过 | 复用，施工第一步验 |
| 填数、一句算式里几个框 | `input` 的 `whole` + `sentence` 有 | 复用 |
| 把数放到图上 | 没有 | 新，E-BM3 |
| 归类 | 模型图一律当分数题，右上卡是 FRACTION | 整数模式归 `whole-ops`，E-BM4 |

docs/17 写"现有 barmodel 够用"，按上表不够：它是为分数课做的。

### 3.1 E-BM1 `amounts`

`barmodel` 加一个字段；写了 `amounts` 就不写 `bars`、`brace`、`units`，三者由引擎算出：

```json
{ "kind": "barmodel", "type": "comparison",
  "amounts": {
    "unit": { "en": "buns", "zh": "个" },
    "bars": [
      { "id": "morning",   "label": {…}, "parts": [{ "id": "morning",   "v": 350, "show": "known" }] },
      { "id": "afternoon", "label": {…}, "parts": [{ "id": "afternoon", "v": 230, "show": "ask" }] } ],
    "difference": "known",          // known | ask | found | hidden；值由引擎算
    "total": "ask",
    "each": null } }                // 等分：{ "v": 45, "show": "ask" }，parts 写 { "times": 3 }
```

- `show` 四种：`known` 写数；`ask` 写 ?；`found` 写数并加虚线框；`hidden` 不画。
- 内容写真实数值，**差、总数、份数都由引擎算**，写不出对不上的图。纯函数 `lib/amounts.ts`。
- 长度按比例。一段太窄（< 44 px）时，数写到条的外面用引线连；一段不到最长条的 6 % 时 validate 报警，换数。
- 名字栏现在固定 96 px，改成按最长的名字量，手机上名字写到条的上面。
- **和 docs/80 的 E-PC3 兼容**：它的 `scale` 字段照旧；`amounts` 与 `scale` 不同时写，validate 查。旧的分数写法一字不动，分数课截图对比无变化。
- 过渡：多数用 `morph`；从"接在一起"到"上下对齐"时第二条滑下来，≤ 700 ms；减少动态效果时直接换。
- 朗读描述：按图说，例如"两条。上午 350 个，下午未知，比上午短 120 个。求总数。"没做完不说出答案。

### 3.2 E-BM2 `story`

- 拍和题都可写 `story: { en, zh }`，EN ≤ 240 字符、ZH ≤ 90 字、最多三句；数用 `{k:350}`（知道的，实线），问句用 `{q:…}`（虚线）。validate 查：图上每个 `known` 的数都在故事里出现，恰好一个问句。
- 位置：图的正上方，和图一起算进舞台框；小测时在托盘的题目上方。手机上最多四行，超出可滚动，不挡图。
- 相邻两拍故事相同时原地不动，只变图。

### 3.3 E-BM3 小测 `label-model`

```json
{ "kind": "label-model", "model": { …amounts… },
  "cards": ["215", "68", "?"], "slots": ["nurul", "difference", "daniel"], "then": { "form": "whole", "answers": ["147"] } }
```

- 图的形状已画好，数的位置空着。点一张卡，再点一个空位；拖动也行，不是必须。放好的可以拿回来。
- 长短两条的名字也可以做成卡（第 04 步用），这样"谁的条长"由孩子决定。
- 检查：每张卡对应的位置；放反长短 → `longer-bar-swapped`，其他放错 → `model-mismatch`。放对后再填答案（`then`，沿用现有写法，可省）。
- 键盘：Tab 走卡和空位，Enter 放下。空位触控 ≥ 44 px；窄段的空位画在条外。

### 3.4 E-BM4 诊断与 HUD

| code | 规则 |
|---|---|
| `keyword-operation` | 比较图，求的是"被比的那个量"，答 = 加减互换后的数 |
| `operation-swapped` | 其余加减互换 |
| `first-step-only` | 两步题，答 = 第一步的结果 |
| `all-numbers-added` | 答 = 故事里全部已知数之和，且题目不是求这个和 |
| `asked-for-other` | 答 = 图上另一个量（不是第一步结果） |
| `units-miscounted` | 等分图，答 = 已知数 ÷ 少算一条后的份数，或 ÷（份数 ± 1） |
| `added-not-multiplied` | 已有 |
| `model-mismatch`、`longer-bar-swapped` | 只用于 `choose`、`label-model` |

同一个错数命中几条时按上表顺序取第一条；`check-pool` 要求同一题各错例的数互不相同。每条 ≥ 2 个正例、1 个反例。

右上卡 **MODEL**：一行"求什么"（TO FIND · 一共），一行关系（WHOLE = PART + PART / LONGER − SHORTER / TOTAL ÷ UNITS）。小测里关系行写 ?，做完才显示。PLATE 行：MODEL · BARS · UNITS · TO FIND。

### 3.5 工作量与 JS

| 编号 | 内容 | 量 |
|---|---|---|
| E-BM1 | `amounts`、`lib/amounts.ts`、`BarModelDiagram` 改造 | M |
| E-BM2 | `story` 字段、标记、布局 | S |
| E-BM3 | 小测 `label-model` | M |
| E-BM4 | 7 个新码、归域、卡片、PLATE | S |

合计 **M**，不加依赖。首屏 JS：公共部分现在约 260.7 KB gz，模型图约 1.0，上限 300，现在最高的一课是 275.23（`measuring`）。目标：公共部分 ≤ 3 KB，模型图懒加载块增加 ≤ 4 KB，本课 ≤ 272（含 docs/96 的新增），其他课各涨 ≤ 3。数字是估计，施工后以 `js-budget --check` 为准。

---

## 4. 名词表（`glossary.json`，11 个）

| id | EN | ZH | 定义要点 |
|---|---|---|---|
| `bar-model` | bar model | 模型图 | 用长条表示数量的图，长的表示多。 |
| `part` · `whole`（两条） | part, whole | 部分、整体 | 部分合起来就是整体。 |
| `known` | what we know | 知道的 | 题目直接告诉你的数。 |
| `to-find` | what we need to find | 要求的 | 问句问的那个量，图上写 ?。 |
| `difference` | difference | 差 | 一个量比另一个多出来的部分。 |
| `more-than` | more than, fewer than | 比……多，比……少 | 说的是两个量相差多少，不说该加还是该减。 |
| `times-as-many` | times as many | 几倍 | 4 倍是同样的 4 份。 |
| `unit` | unit | 份（单位） | 图上一样大的一格。（同分数课的说法，施工时对一次） |
| `total` | total, altogether | 总数、一共 | 全部合起来的数。 |
| `two-step` | two-step problem | 两步题 | 要先求出一个没有问到的数，才能回答问题。 |

## 5. 写作规则与术语

### 5.1 口吻样例

- 讲解："We know the morning, but not the afternoon. Find that first." / "上午知道，下午还不知道。先求下午。"
- 反馈："Not yet. 230 is a number on the model. Is it the one with the ?" / "还没对。230 是图上的一个数，是写着 ? 的那个吗？"
- 不说 easy、wrong、错了、太棒了；不用感叹号。

### 5.2 术语

| EN | ZH | 备注 |
|---|---|---|
| part–whole model | 部分—整体图 | 英文同 S3；中文学校说法**待核** |
| comparison model | 比较图 | 同上 |
| altogether / in all | 一共 | |
| how many more / fewer | 多几个 / 少几个 | 量词跟着东西走：本、张、颗、页 |
| 4 times as many as | 是……的 4 倍 | 不写"多 4 倍" |
| 1 unit | 1 份 | |

### 5.3 数字与情境

- 名字：Nurul、Daniel、Wei Jie、Ravi、Mei Ling、Aisha、Arjun、Hui Min、Priya、Hafiz、Siti；代词用名字代替。
- 情境：图书角、运动会、面包店、礼堂座位、珠子、邮票、贝壳、蛋挞、树苗。数量要像真的（一个孩子不会有 900 颗弹珠）。
- 不用钱、品牌、成绩和排名；人数比较不拿种族、国籍作分类。
- 故事都是自己编的。S3 里的题只用来了解题型，不照搬。

---

## 6. 插图

风格与验收同 docs/81 §6、docs/69 §4.2。教学点是数量和等长，按 docs/69 §4.1-1 **用代码画**（`scripts/figures/bar-model-plates.ts`，断言等长与对齐）。`art/planned/bar-model-problems/` 已有三张候选（2026-10-18），看过缩略图：

| # | 文件 | 尺寸 | 用在 | 画什么 | 可数的事实 | 方法 |
|---|---|---|---|---|---|---|
| I-1 | `bar-model-problems.png`（封面） | 1024² | 主题卡；App 彩色贴纸另出 | 一条长糕切成 5 块等长，2 块撒芝麻、3 块没有 | 5 块等长（±1 %）；2 + 3 | **代码画**；候选有轻微透视，几块不完全等长，只作构图参考 |
| I-2 | `bar-model-problems-compare-ribbons.png` | 1536×1152 | 第 06 章 | 上下两条丝带，左端对齐，上面的正好是下面的 2 倍，中点有折痕 | 左端对齐；长度比 2 : 1（±1 %）；折痕对着短带末端 | 候选符合，量过后可用；不准就代码重画 |

候选 `bar-model-problems-changed-bar.png`（移走一块）**不用**：本课不讲前后变化，而且最后一块的透视和别的不一致。

---

## 7. 施工顺序与分工（子代理不改 `package.json`、不提交）

| 阶段 | 谁 | 做什么 | 前置 | 量 |
|---|---|---|---|---|
| 0 | 主会话 | §0.1 定稿；确认 docs/96 的 + − 诊断已合并；建目录 | docs/96 上线 | S |
| 1 | E（Opus） | E-BM1 → 2 → 4 → 3；先验"模型图放进选项卡"；单测 `tests/math-scene/{amounts,diagnose-story}.test.ts`；docs/06 加一段；回归 `fractions` | 0 | M |
| 2 | L（Opus） | `lesson.json`：40 拍、每步 1–2 道样板题、练习 8 道；逐拍看截图 | 1 | M |
| 3 | Codex | 其余约 70 道题；9 章英文初稿 | 2 | M |
| 4 | T（Opus） | 合并、定稿英文、写中文正文（不逐句翻译）、名词表、来源 | 3 | M |
| 4′ | Codex + 主会话 | §6 两张图；App 贴纸 | 0 | S |
| 5 | P（Sonnet） | 截图、键盘、读屏、iPad 横竖屏、手机；e2e | 4 | S |
| 6 | 主会话 | 验收、提交；加进 `src/play/worlds.json` | 5 | S |

和 `percentage`（docs/80）都要改 `BarModelDiagram`，**不要同时施工**；先做本课，E-PC3 再在上面加。

## 8. 验收（照 skill `acceptance.md`，另加）

- [ ] 每幅图：条长之比 = 数值之比（引擎单测 + 截图量两幅）；故事里的数和图上的数一致
- [ ] 第 04 步题库：用词方向与算法相同、相反各一半
- [ ] 全文没有"看到……就加"一类口诀；四问在每章的写法一致
- [ ] §2.1 每个码至少一道能诊断的题；同一题各错例的数互不相同
- [ ] 故事最长的一题在 390 × 844、820 × 1180、1180 × 820 上，故事、图、输入框同时看得见
- [ ] 小测做完以前，右上卡、朗读描述、条的标注都不泄露答案和算法
- [ ] `fractions` 截图无变化；`js-budget --check` 全绿
- [ ] iPad：触控 ≥ 44 px 且不重叠，界面文字 ≥ 12 px（docs/95 §3）

## 9. 来源（访问日期 2026-12-28）

| # | 来源 | 用途 | 状态 |
|---|---|---|---|
| S1 | MOE CPDD, *Mathematics Syllabus Primary One to Six* (Updated Oct 2025). https://www.moe.gov.sg/api/media/92bff26d-b2b4-4535-b868-b8415c744b91/2021-Primary-Mathematics-Syllabus-P1-to-P6-Updated-October-2025.pdf | 课纲原文第 31、33、35 页，框架第 11、13、14 页；全文检索 "bar model" 等词无结果 | 已读 |
| S3 | "Making Sense of Math: Model Drawing for Young Learners"，家长讲座幻灯片，2026-05-22，43 页（文件里没写校名）. https://isomer-user-content.by.gov.sg/640/f55db41b-8728-44fa-82a0-7136341ff717/Making%20Sense%20of%20Math_%20Model%20Drawing%20for%20Young%20Learners_Mathematics_Parents%20Workshop%202026.pdf | 两类图的名称；P2 的题型；"more than" 误解 | 已读；校名待核 |
| S4 | Daroczy, G., Wolska, M., Meurers, W. D., & Nuerk, H.-C. (2015). Word problems: a review of linguistic and numerical factors contributing to their difficulty. *Frontiers in Psychology*. https://www.frontiersin.org/articles/10.3389/fpsyg.2015.00348/full | 用词方向与算法相反时错误更多；关键词做法的问题 | 已读主要部分 |
| S5 | Ng, S. F., & Lee, K. (2009). The Model Method: Singapore Children's Tool for Representing and Solving Algebraic Word Problems. *Journal for Research in Mathematics Education*, 40(3), 282–313. https://doi.org/10.5951/jresematheduc.40.3.0282 | 模型图的历史 | 只见书目，**待核**；核到之前正文不写"哪一年由教育部推行" |
| S6 | MOE (2009), *The Singapore Model Method for Learning Mathematics*，第 15、76 页 | 两类图的出处 | 只从 S3 的引注得知，**待核** |
| S7 | 仓库内：docs/06、15、17、19、80 与 `src/engines/math-scene/`、三课的 `lesson.json` | §1.4、§3.0 现状 | 已查 |

（没有 S2，编号与 docs/96 对齐。）

**还没核到的**：学校在几年级教第 08 步这类题；模型图、部分—整体图、比较图在新加坡华文里的说法；S5、S6 原文；S3 的校名。

## 10. 施工记录 / 已知差距

### 2026-12-28 建成（分支 `claude/maths-dec28`，`status: draft`）

9 步、40 拍、83 道题库题、8 道练习题、11 个名词。引擎写法见 docs/06「应用题的模型图」。与上文不同的地方：

- **模型是新的 `amounts`**，不是给 `barmodel` 加字段：分数课的 `BarModelDiagram` 按"几分之几"画，量的写法不同，放在一起两边都要改。`fractions` 的代码没有动。
- **练习 8 道的题型**：都数成 `input` 就不够五种，改按算法数（`storyWay`）。
- **两步的题**：题库里两格（每步一格），练习里只写最后的得数。
- **没有引用 S4、S5、S6**：正文不写研究结论、模型图的历史和"关键词做法"的出处。课纲没有提模型图，背景章照实写了。
- **没有写**：第 08 步学校几年级教；两类图的华文叫法只当本课的叫法用，不说"学校叫……"。
- **问句不重复**：故事最后就是问句，填数题的托盘里不再显示一遍 `prompt`。
- **选图**：几幅图上下排，条才够长。手机这样矮的舞台上，名字放回条的左边；大舞台上条、数字和名字都放大。
- **JS**：本课 275.5 KB gz，比 §3.5 的目标（约 272）多；公共部分比上一课又多约 4.8 KB，最高的 `measuring` 285.6，上限 300。

**插图还没有引用**（文件到了再放）：`bar-model-problems`（封面）；`bar-model-problems-compare-ribbons`（第 06 章）。

**还没核到**：模型图、部分—整体图、比较图在新加坡华文里的说法；S3 的校名。
