# Vibe Coding 学习手册 · 前端交接文档

> 这份文档是给前端 / 设计协作者的总包。读完它，加上 `REQUIREMENTS.md` 和 `vibecoding学习.md`，你能掌握做这个站需要的全部信息。

**文档版本**：v1.0 · 2026-05-16
**项目状态**：已有一版可工作的原生三件套实现（HTML / CSS / Vanilla JS），完成度 ≈ 95%。如果你的任务是「重做前端」或「在现有基础上打磨」，请先读第 2 节确认起点。

---

## 0. 一句话定义

这是一个**公开发布的、单页静态网站**，把"用 AI 协作完成项目、同时真正看懂代码"的方法论以**可读、可交互、可复制**的方式呈现出来。

**它不是工具站，是一份可交互的电子小册子。**
主要使用场景：从头读到尾（主流量），偶尔回访速查（次流量）。
整站最重的操作是「**复制**」（不是登录、不是提交、不是上传）。

---

## 1. 项目背景

### 1.1 核心理念
- 原稿是一段 ChatGPT 对话，主题：「如何不把 AI 当抽卡机、而是当教练」
- 包含心法、8 套提示词模板、5 轮协作流程
- 写给「**有具体项目目标、但技术基础薄弱**」的人

### 1.2 主要用户画像
- 会复制运行代码，但调不动 bug 这一档
- 已经在用 AI 写代码，但发现自己只是在抽卡
- 想通过项目学技术，不想先学完技术再做项目
- 中文母语

### 1.3 三个典型场景
- **A · 首次发现**：从分享链接打开 → 被首屏「抽卡 vs 协作」吸引 → 读到底 → 收藏分享
- **B · 开始新项目**：直接跳到「起手式」 → 填四句话 → 复制定制版终极提示词 → 找 AI 开工
- **C · 卡住了**：从目录跳到「报错排查」或「看懂代码」 → 复制对应提示词 → 回到 AI 对话

> 三个场景里**没有**「填表单提交」「打开邮件」「登录」之类的动作。

### 1.4 价值优先级
1. **读物**（让人读完认同方法论）
2. **交互工具**（核心：四句话起手式）
3. **个人作品**（作为简历代表作）
4. **速查**（侧边目录）

---

## 2. 当前实现状态（如果你要在此基础上做）

### 2.1 已交付
- ✅ 文件结构：`index.html` / `styles.css` / `script.js` / `assets/favicon.svg` / `README.md`
- ✅ 5 个章节全部写完：心法 / 起手式 / 工具箱 / 协作流程 / 终极版
- ✅ 8 张提示词卡片 + 复制按钮（字节匹配源稿）
- ✅ 起手式 4 个 textarea + localStorage 自动保存
- ✅ 终极版与起手式实时联动（`data-forge-slot` 钩子机制）
- ✅ 桌面端 sticky 侧边目录 + IntersectionObserver 高亮
- ✅ 响应式（375 / 768 / 1280 / 1440+ 全部覆盖）
- ✅ Footer mailto 反馈入口
- ✅ SEO meta / Open Graph / theme-color

### 2.2 没做的（被需求明确排除）
- ❌ 用户登录 / 账号系统
- ❌ 评论 / 留言板
- ❌ 多语言（只做简体中文）
- ❌ 暗色模式（确定白底黑字）
- ❌ 服务端逻辑
- ❌ 内容管理后台

### 2.3 留给前端/设计可发挥的部分
- 微交互打磨（hover / focus / 复制成功反馈的视觉细节）
- Hero 区域的版式探索（当前是单列纵向，可否更有冲击力？）
- 章四「协作流程」循环图的视觉表达（当前是单列卡片 + ↻ 标记，可否做得更几何、更明确）
- OG 分享图（1200×630，目前未做，§10 标"可选"）
- 字体的字号阶梯微调
- 入场动画的节奏（当前 800ms 慢淡入）

---

## 3. 信息架构（自上而下）

```
┌─────────────────────────────────────┐
│ 顶部细条（sticky）                  │
│ 左：№ 001 / Rev. 2026 / 简体中文   │
│ 中：站名 Vibe Coding 学习手册       │
│ 右：5 个章节锚点（移动端隐藏）       │
├─────────────────────────────────────┤
│ Hero                                │
│ - 三行 meta（编号 / 修订 / 读者）   │
│ - 英文 kicker: CH. ZERO · PROLOGUE  │
│ - 主标题：把 AI 当教练，而不是抽卡机│
│ - 副标题（1–3 行引导文字）          │
│ - 引用块（带暖红 4px 左竖线）        │
│ - 滚动提示                          │
├─────────────────────────────────────┤
│ 章一 · 心法                         │
│ - 引导短文                          │
│ - 两列卡片：抽卡式 × / 协作式 ✓     │
│ - 总结引用                          │
├─────────────────────────────────────┤
│ 章二 · 起手式                       │
│ - 引导短文                          │
│ - 4 个 textarea（实时存 localStorage）│
│ - 提示：自动注入到终极版            │
├─────────────────────────────────────┤
│ 章三 · 工具箱                       │
│ - 引导短文                          │
│ - 阶段条：启动 → 执行 → 卡壳 → 复盘│
│ - 8 张提示词卡片纵向排列            │
│   每卡：编号 / 阶段 / 标题 /        │
│        使用场景 / 提示词正文 / 复制 │
├─────────────────────────────────────┤
│ 章四 · 协作流程                     │
│ - 引导短文                          │
│ - 5 个步骤：讲目标 → 选路线 →      │
│   做 MVP → 报错/反馈 → 复盘        │
│ - 闭环视觉（复盘 → 下一轮）         │
├─────────────────────────────────────┤
│ 章五 · 终极版                       │
│ - 引导短文                          │
│ - 终极版提示词正文（含 forge slot）  │
│ - 右上角大尺寸复制按钮              │
│ - hint：[vision] 自动同步           │
├─────────────────────────────────────┤
│ Footer                              │
│ - 来源说明                          │
│ - mailto 反馈链接                   │
│ - № 001 / Rev. 2026 小字            │
└─────────────────────────────────────┘

桌面端额外（≥ 1024px）：
左侧固定 sticky 侧边目录，5 项，
随滚动高亮当前章节。
```

---

## 4. 设计系统

### 4.1 色彩（CSS 变量）

```css
--bg:           #FAFAF7;   /* 暖白主背景 */
--bg-elevated:  #FFFFFF;   /* 卡片背景，纯白形成微对比 */
--ink:          #111111;   /* 主文字 */
--ink-soft:     #6B6B68;   /* 次要文字 / 说明 */
--ink-faint:    #9E9C97;   /* 占位符 / 极弱文字 */
--rule:         #E5E3DD;   /* 分割线 / 卡片边框 */
--accent:       #C8472B;   /* 暖红，强调色（全站 ≤ 6 处） */
```

### 4.2 强调色出现位置（严格控制）

**全站 6 处硬上限**，目前精确用满 6 处：

1. 顶部细条 `№ 001` 编号档案标识
2. 章节编号「一/二/三/四/五」（同一规则，5 处出现）
3. Hero 引用块左侧 4px 竖线
4. 起手式输入框聚焦时底边
5. 复制成功时 ✓ 勾选图标
6. `:focus-visible` 全局键盘聚焦轮廓

**禁止**：
- 不要把强调色用在按钮背景、大色块、icon 主体上
- 不要给侧边目录 active 状态、阶段条 active 状态、Footer 邮箱链接用强调色

### 4.3 字体

```css
/* Google Fonts，全部带 display=swap */
--font-display: 'Noto Serif SC', 'Source Han Serif SC', serif;      /* 标题：思源宋体 */
--font-body:    'Noto Sans SC', 'Source Han Sans SC', sans-serif;   /* 正文：思源黑体 */
--font-accent:  'Fraunces', serif;                                   /* 英文穿插 + Italic */
--font-mono:    'JetBrains Mono', ui-monospace, monospace;           /* 提示词区 */
```

**字重**：
- Noto Serif SC：仅用 700 / 900（轻字重宋体很难看）
- Noto Sans SC：300 / 400 / 500 / 700
- Fraunces：Italic 各字重，用于英文 kicker、数字、编号
- JetBrains Mono：400 / 500

**Fraunces 出现位置**：
- `CH. ONE · MINDSET` 这种英文 kicker
- `№ 001 / Rev. 2026` 编号
- 起手式字段编号 `01 / 02 / 03 / 04`

### 4.4 排版

```css
--text-base: 17px;          /* 正文（桌面） */
--text-base-mobile: 16px;   /* 正文（移动） */
--line-height: 1.8;         /* 中文长文阅读 */
--measure: 720px;           /* 内容主轴最大宽度（硬约束，永远不超过） */
```

- 段间距：1em
- 标题与正文之间：1.5em
- 章节之间：120px（桌面）/ 80px（移动）

### 4.5 间距系统（4 的倍数）

```
--space-1:   4px
--space-2:   8px
--space-3:  16px
--space-4:  24px
--space-5:  32px
--space-6:  48px
--space-8:  80px
--space-12: 120px
--space-16: 160px
```

### 4.6 签名细节：编号档案系统

整站要有「这是一份编号文档」的氛围。落地点：

1. 顶部条左侧：`№ 001 / Rev. 2026 / 简体中文`（Fraunces Italic）
2. 每张提示词卡右上角：`№ 03 of 08`（Fraunces Italic）
3. Hero 顶部三行 meta：编号 / 修订 / 读者
4. Footer 重复一次编号标识

**这是这个站的「签名」，不要省略。**

### 4.7 动效原则

- **慢**：所有过渡 ≥ 300ms
- **少**：一个元素不要同时改变多个属性
- **静**：不要弹跳、震动、回弹效果
- **可关**：尊重 `prefers-reduced-motion`，开启时关闭所有动效
- **不要做视差滚动、不要做"步骤一个个亮起来"这种炫技动画**

---

## 5. 交互规格

### 5.1 复制按钮（8 张卡 + 终极版）

- 默认态：图标 + 文字「复制」，灰色细描边
- hover：背景轻微变深（~4% 黑色叠加）
- 点击瞬间：背景闪一下强调色 → 立刻变为「已复制 ✓」+ 暖红勾选图标
- 1.8 秒后：缓慢淡回默认态
- 键盘可达：Tab 可聚焦，Enter / Space 触发
- 屏幕阅读器：`aria-label="复制 [卡片标题]"`
- 复制的是**纯文本**（去掉所有 HTML 标签），用 `navigator.clipboard.writeText` + `document.execCommand` 退化

### 5.2 起手式输入框

- 字号比正文略大（约 1rem）
- 等宽字体（JetBrains Mono），暗示「这是要喂给机器的输入」
- 聚焦时：**只**底部边框变 `--accent` 暖红（不要整框变红）
- 占位符颜色：`#9E9C97`
- 自动展开高度：随内容增长（`field-sizing: content` 原生 + JS autosize 兜底）

### 5.3 滚动行为

- 锚点跳转用 `scroll-behavior: smooth`
- 顶部预留 80px offset（避免被顶栏盖住），用 `scroll-padding-top` 在 html 上设
- 入场动画：章节首次进入视口时，标题与内容**慢淡入**（600–800ms，无位移或极少位移）

### 5.4 工具箱阶段条

- 横向 4 个标签：启动 → 执行 → 卡壳 → 复盘
- 滚到某阶段卡片时，对应阶段标签高亮（黑色下划线，**不用暖红**）
- 点击阶段标签 → 平滑滚动到该阶段第一张卡

### 5.5 侧边目录（仅桌面端 ≥ 1024px）

- `position: fixed`（不是 sticky），始终钉在视口左侧
- 5 项链接 + 一条 1px 中性色竖脊柱
- 当前章节高亮：文字 + 编号变 `--ink` 黑色 + 左侧 2px 黑色竖条（**不用暖红**）
- 用 IntersectionObserver + `rootMargin: '-30% 0px -60% 0px'` 焦点带探测当前章节
- 移动端 / 平板：`display: none`，由顶部锚点 nav 代替

---

## 6. 响应式断点

| 断点 | 范围 | 主要变化 |
|---|---|---|
| Mobile | < 640px | 单列、字号 16px、隐藏顶部 nav、章节间距压缩 80px |
| Tablet | 640–1023px | 单列、显示顶部 nav、不显示侧边目录 |
| Desktop | ≥ 1024px | 单列内容 + 左侧 fixed 侧边目录 |
| Wide | ≥ 1440px | 内容仍居中 ≤ 720px、左右留白增大、目录向主轴靠拢 |

**硬约束**：内容主轴宽度**永远不超过 720px**。哪怕屏幕再宽，正文也不撑开。这是高级感的根基之一。

---

## 7. 8 段提示词（神圣内容 · 一字不许改）

> 这些是手册的"产品"。**全部来自 `vibecoding学习.md`，必须字节一致**。
> 在工具箱（章三）里它们是静态卡片；在终极版（章五）里 №03 这段会包上 `<span data-forge-slot>` 标签做变量注入。
> 当前实现已通过字节校验，你做版式时**只动样式，不动内容**。

### 阶段分组

| 阶段 | 卡号 | 标题 | 行号 |
|---|---|---|---|
| 启动 · KICKOFF | №01 | 总提示词 | md L34 |
| 启动 · KICKOFF | №02 | 技术路线选择 | md L44 |
| 启动 · KICKOFF | №03 | 终极版 · 一站式总提示词 | md L154 |
| 执行 · EXECUTING | №04 | 每一步开发 | md L54 |
| 执行 · EXECUTING | №05 | 防止 AI 乱改项目 | md L94 |
| 卡壳 · STUCK | №06 | 报错排查 | md L64 |
| 卡壳 · STUCK | №07 | 看懂代码 | md L74 |
| 复盘 · DEBRIEF | №08 | 代码审查 | md L84 |

> 8 段正文在 md 里都是单行长串中文（没有真换行），这是原稿形态。**不要"美化加换行"**。
> 提示词正文请直接从 `vibecoding学习.md` 读取，不要从这份文档复制（避免转抄出错）。

---

## 8. 起手式 4 字段 + localStorage 数据流

### 8.1 4 个字段

| 字段 key | label 文字 | 占位符示例 | 默认占位（未填时） |
|---|---|---|---|
| goal | 我想做的是 | 一个能上传 PDF，然后自动总结重点的网站。 | 【填写目标】 |
| skill | 我现在会的是 | 会复制运行 Python 代码，但不太懂前端和后端。 | 【填写基础】 |
| limit | 我不会 / 我的限制是 | 不会部署，不懂数据库，不懂 API。 | 【填写限制】 |
| vision | 我希望最终达到的效果是 | 我能在网页上传 PDF，点击按钮后得到总结，并且我能大概看懂代码结构。 | 【填写期望效果】 |

### 8.2 数据流

```
用户在 textarea 输入字
      ↓ input 事件
script.js 把 { goal, skill, limit, vision } 写入 localStorage
键名：vibecoding-handbook:forge:v1
      ↓ 同步调用 syncSlots(state)
查找页面里所有 <span data-forge-slot="X">…</span>
      ↓ 把 span 的 textContent 改成用户输入（或回退到 【填写X】）
终极版正文里的对应位置立即更新
      ↓ 用户点终极版「复制完整提示词」按钮
读取整段 <pre>.textContent（自动剥离所有 span 标签）
→ 写剪贴板 → 用户粘到 AI 对话窗口
```

### 8.3 终极版占位符位置

⚠️ **关键**：md L154 的终极版原文里**只有 3 个 `【填写X】` 占位符**（goal / skill / limit）。第 4 个 vision 不在正文里。

当前实现：
- 终极版 `<pre>` 正文：3 个 slot（goal / skill / limit）
- 终极版下方 hint 区：1 个 vision slot（用于「这版的目标是 [vision]」这句注脚）

**不要在终极版正文里凭空加 vision slot** — 那会破坏「正文一字不许改」的硬约束。

### 8.4 失败降级

- Safari 隐私模式 / 用户禁用 Cookie：`safeRead/safeWrite` 用 try-catch 静默吞掉，不报错
- 旧浏览器不支持 Clipboard API：`document.execCommand('copy')` 退化方案
- 老浏览器不支持 `field-sizing: content`：JS `autosize()` 兜底

---

## 9. 文件结构

```
vibe coding学习网站/
├── index.html              # 唯一的 HTML 页面（57 KB）
├── styles.css              # 全部样式（49 KB）
├── script.js               # IIFE 全部交互逻辑（16 KB）
├── assets/
│   └── favicon.svg         # 暖红 № 字符（0.4 KB）
├── README.md               # 项目说明
├── REQUIREMENTS.md         # 完整需求文档（原始）
├── vibecoding学习.md        # 原始内容稿（8 段提示词来源）
└── HANDOFF.md              # 本文档
```

**不要**：
- ❌ 拆出 `components/` 文件夹（没必要）
- ❌ 引入 jQuery / Tailwind / Bootstrap / 任何框架
- ❌ 用 CSS-in-JS
- ❌ 引入 Webpack / Vite / Rollup

**允许**：
- ✅ Google Fonts（已用 `<link>` 引入）
- ✅ 一两个 SVG icon（直接内联）
- ✅ 如果你**真的**需要某个库，先解释为什么用 + 它会增加什么学习成本

---

## 10. 硬性约束（任何修改都必须遵守）

### 10.1 内容层
- **8 段提示词正文一字不许改**（含终极版）
- 不要删除任何原始文案
- 不要精简任何内容

### 10.2 设计层
- 强调色 `#C8472B` 不超过 6 处
- 主轴宽度永远 ≤ 720px
- 编号档案系统在顶部 / 卡片 / Footer 三处必须出现
- 中文宋体（标题）+ 黑体（正文），不能混乱

### 10.3 技术层
- 纯静态、纯前端、可托管 GitHub Pages
- 不要引入服务端、数据库、构建工具
- 不要做暗色模式、多语言、登录、评论

### 10.4 交互层
- 整站最重操作是「复制」
- 不做"填表单提交"、不做"上传文件"
- localStorage 失败要静默降级，不报错

### 10.5 动效层
- 所有过渡 ≥ 300ms（慢）
- 一个元素同一时间只改一个属性（少）
- 不要弹跳 / 震动 / 回弹（静）
- 必须尊重 `prefers-reduced-motion`（可关）
- 不要视差滚动

---

## 11. 验收清单（28 项）

### 11.1 功能（8 项）
- [ ] 8 张提示词卡片，复制按钮全部可用，复制结果是**纯文本完整提示词**
- [ ] 起手式 4 个输入框，输入会**实时反映**到终极版的占位符位置
- [ ] 关闭浏览器后再打开，起手式中之前填的内容还在
- [ ] 侧边目录（桌面端）能跟随滚动高亮当前章节
- [ ] 点击侧边目录任一项，平滑滚动到对应位置**且不被顶栏遮挡**
- [ ] 协作流程图清晰传达「复盘 → 下一轮」是循环关系
- [ ] 心法部分的「抽卡 vs 协作」对比清楚有力
- [ ] Footer 有反馈入口

### 11.2 视觉（7 项）
- [ ] 整站主色调严格控制在白 / 黑 / 灰 + 一抹暖红
- [ ] 强调色 #C8472B 出现位置 ≤ 6 处
- [ ] 正文最大宽度 ≤ 720px
- [ ] 章节之间留白充足（桌面端 ≥ 120px）
- [ ] 中文使用思源宋体（标题）+ 思源黑体（正文）
- [ ] 编号档案标识在顶部、卡片、Footer 三处出现
- [ ] 移动端布局不挤、不溢出、不需要横向滚动

### 11.3 性能（4 项）
- [ ] Lighthouse 性能分 ≥ 90
- [ ] Lighthouse 可访问性分 = 100
- [ ] 首屏看到内容 < 2 秒（4G）
- [ ] 没有 console 报错

### 11.4 部署（4 项）
- [ ] 推到 GitHub 仓库
- [ ] 开启 GitHub Pages
- [ ] 通过公开 URL 可访问
- [ ] 在手机浏览器打开正常

### 11.5 字节校验（9 项 · 最重要）
- [ ] prompt-01 ~ prompt-08 与 vibecoding学习.md 对应行字节匹配
- [ ] 终极版 `<pre>` 剥离所有 `<span data-forge-slot>` 包装后，与 md L154 字节匹配

---

## 12. 关键引用语（视觉重点候选）

这些可作为 Hero / 心法部分的视觉重点：

> "把 AI 当教练，而不是抽卡机。"
> （当前 Hero 主标题）

> "我希望你像项目教练 + 技术老师 + 代码搭档，带我完成；而不是替我做完。"

> "请把我当成一个正在用项目学习技术的人，而不是单纯要你代写代码的人。"
> （当前 Hero 引用块）

> "帮我把一个目标拆成可执行步骤，并在执行过程中，把每一步背后的技术概念、作用、直觉模型和检查方式讲清楚。"
> （当前章一末尾总结）

---

## 13. 协作流程的 5 轮（章四内容）

| 轮次 | 名称 | 关键动作 |
|---|---|---|
| 1 | 讲目标 | 把目标、水平、限制讲清楚，让 AI 分析技术路线 |
| 2 | 选路线 | 让 AI 推荐最适合新手的路线并拆分阶段 |
| 3 | 做 MVP | 一次只让 AI 带一步，每步都要解释知识点 |
| 4 | 报错或反馈 | 把执行结果反馈给 AI，成功就推进，失败就先理解再修 |
| 5 | 复盘 | 总结今天学到的、暂时会用的、必须真正理解的、明天继续做的 |

**重点**：这是闭环不是直线。第 5 步的复盘成为第 1 步下一轮的输入。可视化必须体现这一点（不能只画直线箭头）。

---

## 14. 给前端/设计协作者的开放空间

如果你要在现有实现上打磨或重做，**以下方面有空间发挥**：

### 14.1 版式与冲击力
- Hero 主标题当前是「把 AI 当教练，/ 而不是抽卡机。」两行宋体 900。可探索：
  - 更大字号 + 更紧凑字距
  - 主标题与副标题之间的呼吸节奏
  - 把英文 kicker 做成更醒目的视觉符号

### 14.2 心法两列对比
- 当前是左灰右黑双列卡片 + ✓ × 标记
- 可探索：更几何的"X"与"O"图形、双卡的色阶差异、更克制的边框处理

### 14.3 章四协作流程循环图
- 当前是 5 个纵向卡片 + 末端 ↻ 标记 + 一段文字提示
- 可探索：真正的环形 SVG 布局（5 个节点等距分布在圆周上 + 5 个箭头闭合）。**注意**：移动端要降级为纵列，不要硬撑环形

### 14.4 微交互
- 复制成功时的 ✓ 出现节奏（当前是即时切换 + 1.8s 淡回）
- 起手式输入框聚焦时的边框过渡（当前 300ms ease）
- 章节进入视口时的淡入（当前 800ms 慢淡入）

### 14.5 OG 分享图
- 当前未做（README 给了占位说明）
- 1200×630，黑白极简，暖红一抹

### 14.6 字号阶梯
- 当前桌面 17px 正文 / 16px 输入框 / 14px 小字
- 可探索更系统化的 type scale（如 1.250 major third 或 1.333 perfect fourth）

---

## 15. 给前端/设计协作者的硬约束清单（不能动）

- ❌ 不能改 8 段提示词正文
- ❌ 不能删除任何原稿文案
- ❌ 不能引入框架（React / Vue / Astro / Next 等）
- ❌ 不能加构建工具
- ❌ 不能做服务端、数据库、登录、评论
- ❌ 不能做暗色模式、多语言
- ❌ 不能把强调色用在按钮背景、大色块、icon 主体
- ❌ 不能让正文撑出 720px
- ❌ 不能做视差滚动、不能做弹跳动画

---

## 16. 三份必读源文件

| 文件 | 用途 |
|---|---|
| `REQUIREMENTS.md` | 完整需求文档（v1.0，约 600 行）— 比这份 HANDOFF 更详细 |
| `vibecoding学习.md` | 原始内容稿 — **8 段提示词的唯一权威来源** |
| `HANDOFF.md` | 本文件 — 给协作者的浓缩版交接 |

---

## 17. 一句话总结

> **白底黑字、宋体黑体、一抹暖红、克制留白、编号档案氛围、长文阅读节奏、最重操作是复制。**
> **它不是工具站，是一份你想看完就分享出去的电子小册子。**

---

## 18. 章六 · 工作台 v1（后加章节 / 不在原 REQUIREMENTS）

> 本节是 HANDOFF v1 之后追加的章节。原 §3 列出的章节结构是 0/1/2/3/4/5/反馈，工作台属于"在用户完成阅读后，提供一个把读到的方法论实际跑一轮的空间"。
> 章六落在章五（终极版）之后、页脚之前，按四阶段 Stage A → B → C → D 增量交付。本节描述最终态。

### 18.1 信息架构

工作台的核心交互是"用户先填一个简单项目档案（项目名 + 4 句起手式镜像），然后跑 5 轮 → 每轮看到一段可直接复制的提示词、写两段笔记、点'本轮完成'推进 → 全部完成后导出 markdown"。

物理结构（自上而下）：

```
章六 · 工作台
├── 项目头
│   ├── 项目名（input，可改） — 默认空，placeholder 引导
│   └── 创建日期（<time> 元素，自动渲染）
├── 起手式同步卡（dl/dt/dd × 4）
│   └── 读 forge:v1 镜像显示。无单独编辑入口 —— 单向同步（章二改 → 这里跟着改）
├── 进度条（5 个 dot + 数字 "N / 5"）
├── 5 个轮次卡（ol > li × 5，每个轮次结构相同）
│   ├── 标题行（轮次 N · 名称 + 状态 chip）
│   ├── 提示词折叠区（<details> · 默认 open · <pre> 正文 + 复制按钮）
│   ├── 笔记字段 × 2（这一轮做了什么 / 我学到了什么）
│   └── 完成按钮（点了变 disabled + 自动滚到下一轮）
└── 底部操作区
    ├── 导出 markdown（复制到剪贴板）
    └── 清空当前项目（confirm 二次确认）
```

### 18.2 localStorage schema

工作台数据独立于起手式（forge:v1）保存，键名 `vibecoding-handbook:lab:v1`：

```js
{
  schemaVersion: 1,
  id: 'p-xxxxxxxx',          // 8 位 base36 随机，给未来多项目预留
  name: '我的小工具',
  createdAt: '2026-05-17',
  forge: {                    // 镜像自 forge:v1，单向同步
    goal:   '...',
    skill:  '...',
    limit:  '...',
    vision: '...'
  },
  currentRound: 2,            // 1..5，决定哪一轮显示 .is-current
  rounds: {
    1: { note: '...', learned: '...', completed: true,  completedAt: '2026-05-17' },
    2: { note: '...', learned: '...', completed: false, completedAt: null },
    3: { note: '',    learned: '',    completed: false, completedAt: null },
    4: { note: '',    learned: '',    completed: false, completedAt: null },
    5: { note: '',    learned: '',    completed: false, completedAt: null }
  }
}
```

兼容设计：`labMigrate` 在读时做字段补全 — 旧版数据缺字段 / 类型错乱时用默认值兜底，永远返回合法 state。

### 18.3 5 轮 → 8 段提示词映射

5 轮提示词不是 1:1 对应 8 段卡片，而是按"协作流程的实际工序"组合（与章四 §13 的 5 轮一致）：

| 轮次 | 名称 | 拼接来源 |
|---|---|---|
| 1 | 讲目标 | №01 总提示词（注入起手式 goal/skill/limit） |
| 2 | 选路线 | №02 技术路线选择（注入 goal/skill） |
| 3 | 做 MVP | №04 每一步开发 + 衔接句 + №05 防止乱改 |
| 4 | 报错 / 反馈 | 场景说明 + №06 报错排查 + 分隔 + 场景说明 + №07 看懂代码 |
| 5 | 复盘 | 场景说明 + №08 代码审查 + 分隔 + 场景说明 + 复盘行（md L144） |

`composeRoundPrompt(roundNum, forge)` 是单一入口。所有衔接文字（"另外，约束如下"、"【遇到报错时用这条】"等）都是新加的引导句，**不计入"神圣 8 段"**，可以编辑。

### 18.4 起手式 → 工作台 单向同步

- 用户改章二起手式 textarea → `initForge` 的 input 回调写 forge:v1 → 调 `labMirrorForge(forgeState)` → 镜像写到 lab.forge → 刷新工作台 dd + 重新拼 5 轮 prompt
- 工作台本身**不**提供编辑起手式的入口（避免双写）
- 清空工作台不会清起手式 — 这是有意的："起手式是你这个人的画像，项目是临时事务"

### 18.5 JS 函数清单

```
─ 起手式（阶段 2，原有）
  safeRead / safeWrite        ─ forge:v1 读写
  autosize                    ─ textarea JS 兜底自适应高度
  syncSlots                   ─ 把 forge 注入终极版 <span data-forge-slot>
  initForge                   ─ 起手式 4 字段绑定 + 触发 labMirrorForge

─ 工具箱（阶段 3，原有）
  copyPromptText              ─ Promise 封装的剪贴板写入（含 execCommand 兜底）
  showCopied / showCopyFailed ─ 复制按钮状态切换
  initCopyButtons / initStageBar / initToc

─ 工作台（阶段 7）
  CARDS                       ─ 7 段卡片原稿，字节匹配 vibecoding学习.md
  fillPlaceholders            ─ 把 forge 实际值替换进 CARDS 占位符
  composeRoundPrompt          ─ 按轮号产出整段提示词
  labRenderPrompts            ─ 把 5 轮拼好的 prompt 写到 <pre>
  todayIsoDate                ─ 本地日期 YYYY-MM-DD
  labDefault / labMigrate     ─ 全新 state / 字段补全
  labRead / labWrite          ─ lab:v1 读写
  labMirrorForge              ─ 起手式 → lab.forge 镜像 + 触发 dd 与 prompt 刷新
  labRenderForge              ─ 4 dd 渲染（空值显示 "—" + data-empty 标记）
  labRenderDate               ─ #workbench-date 渲染
  bindRoundFields             ─ 第 N 轮两个 textarea 绑定（input → labWrite）
  bindRoundComplete           ─ 第 N 轮完成按钮（完成 + 推进 + 滚动 + 重渲）
  bindRoundCopy               ─ 第 N 轮复制按钮（含 stopPropagation 防 details 折叠）
  labRenderRoundStates        ─ 进度数字 / dot / chip / 按钮 一次性重渲

─ 导出 / 清空（Stage D）
  labBuildMarkdown            ─ state → markdown 文本
  showExportSuccess / showExportFailed ─ 导出按钮反馈
  bindExportButton            ─ 点击 → 拼 md → 写剪贴板
  showClearSuccess            ─ 清空按钮反馈
  bindClearButton             ─ 点击 → confirm → 重置 lab:v1（保留 forge:v1） → 直接刷 UI

─ 总入口
  initLab                     ─ 工作台启动（必须在 initForge 之后）
  boot / DOMContentLoaded     ─ 串起 initForge / initCopyButtons / initStageBar / initToc / initLab
```

### 18.6 CSS 类约定（工作台专属）

| 类 / 属性 | 用途 |
|---|---|
| `.workbench-round.is-done` | 该轮已完成 — 字段视觉弱化（opacity 0.65，hover 恢复） |
| `.workbench-round.is-current` | 该轮是当前进度 — 标题色加重 / 复制按钮高亮 |
| `.workbench-dot.is-done` / `.is-current` | 进度条小圆点的两种状态 — CSS `::before` 注入 `●` / `◉` |
| `.workbench-round__status.is-done` / `.is-current` | 状态 chip 的两种态（CSS 通过父级 .workbench-round 继承） |
| `[data-forge-mirror][data-empty="true"]` | 起手式 dd 为空时的弱灰显示 |
| `.workbench-actions__export.is-copied` | 导出成功 — 暖红高亮 |
| `.workbench-actions__export.is-failed` | 导出失败 — 暖红边框 + 文字 |
| `.workbench-actions__clear.is-copied` | 清空成功 — 深色高亮（不染暖红，避免对破坏性操作"庆祝化"） |

### 18.7 给协作者的"开放空间"（工作台部分）

工作台 v1 留了几个明确不做但可探索的方向：

1. **多项目列表 v2**：当前 `id` 字段已埋好，但 UI 上只有一个 active project。v2 可考虑左侧抽屉 + 项目历史。
2. **JSON 导入 / 备份恢复**：导出走 markdown 是给"分享/笔记"用的，结构性的迁移可以另加 .json 导出 + 文件 input 导入。
3. **历史轮次的折叠交互**：目前已完成轮次只做了 opacity 0.65 弱化，没有真折叠。可探索"已完成 N 天后自动收起 details + 给一个'回看'入口"。
4. **清空后的事件重绑**：当前清空走"直接刷 UI"路径（不重调 initLab，避免重复绑事件），但旧 bindRoundFields 闭包仍持有清空前的 state 引用。已在 `bindClearButton` 注释里详述，留作 v2 重构（把 state 提到模块顶层 / 改用 once 标记）。
5. **导出按钮的"下载 .md 文件"模式**：当前只走剪贴板（符合 §9.3 "不触发浏览器下载权限"），但如果协作者评估后认为下载 .md 比复制更适合移动端用户，可加一个选项切换。

### 18.8 与原 §1–§17 的关系

| 原章节 | 工作台是否修改 / 扩展 |
|---|---|
| §3 信息架构 | 扩展 — 在章五之后加了章六 |
| §4 设计系统 | 不改 — 完全沿用 |
| §5 交互规格 | 扩展 — 加了"轮次状态机"和"导出剪贴板"两个新模式 |
| §7 8 段提示词 | **绝对不改** — 工作台只读 CARDS，CARDS 是 md 的字节副本 |
| §8 起手式数据流 | 不改 — 工作台只镜像不写 |
| §10 硬约束 | 不冲突 — 工作台没引入新库、没下载、没破坏 a11y |
| §11 验收清单 | 增量 — 工作台另有 8 项可验证行为（见 §18.9） |

### 18.9 工作台 v1 可验证行为（8 项）

1. 打开页面、章二填四句话 → 章六的 4 个 dd 立刻镜像显示
2. 章六项目名 input 输入 → 刷新页面仍在
3. 5 轮 prompt 的 <pre> 默认就有拼好的内容（不是空）；章二改一个字段 → 5 轮 prompt 实时刷新
4. 点轮次 1 的复制按钮 → 剪贴板拿到带起手式实际值的 №01 总提示词
5. 点轮次 1 的"本轮完成" → 状态变 ✓、当前轮推进到 2、平滑滚动到轮次 2、进度数字变 1/5
6. 已完成的轮次卡视觉变弱化（opacity 0.65），hover 恢复
7. 点底部"导出整个项目日志" → 剪贴板拿到完整 markdown、按钮文案变"已导出，去笔记里粘贴吧 ✓"并 2.4 秒后还原
8. 点底部"清空当前项目" → 弹 confirm → 点确定 → 项目名清空、5 轮笔记清空、进度归零、起手式 dd **仍保留**、按钮变"已清空 ✓" 2 秒后还原

---

## 19. 重构 v2 · 双 Tab 架构（2026-05-17）

> 在 v1 的基础上做了主架构重构。原"单页 6 章"已拆成两个 HTML 文件，互为对方的 Tab。

### 19.1 为什么重构

v1 把网站做成了"带复制按钮的飞书文档"——97% 阅读，3% 交互，差异化弱。
用户使用流程其实分两类：

1. 第一次来 → 想看「这到底是个啥」
2. 第二次以后 → 直接做事

v1 把这两类混在一起，结果**两边都不舒服**：新人嫌信息密度高（一进站就被三章宣言式心法和 8 张全文卡淹没），老人嫌教程占主屏（每次都要滚过半页才能找到工作台）。

### 19.2 v2 架构

**两个独立 HTML 文件 + 顶部 2-tab 切换**：

| 文件 | 用途 | 主要内容 |
|---|---|---|
| `index.html` | **工具主页**（默认页） | 极简 Hero / 起手式 / 一键拿终极版 / 工作台 / 速查抽屉 |
| `handbook.html` | **讲解页**（这是什么？） | Hero 仪式版 / 章一 心法 / 章二 协作流程 / 章三 工具箱（8 张完整卡） |

两边共享同一份 `styles.css` + 同一份 `script.js`。脚本通过 DOM 守卫识别"自己在哪一页"，跨页面无副作用。

### 19.3 主页（index.html）信息架构

```
┌─────────────────────────────────────────────────────┐
│ Topbar：编号档案 · Vibe Coding 学习手册 · [工作台·] [这是什么？] │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Hero (极简版 · #hero)                              │
│     START HERE                                      │
│     把 AI 当教练，而不是抽卡机。                    │
│     下面 4 句话告诉它你是谁、要做什么。            │
│     第一次来？先看「这是什么？」→ handbook.html    │
│                                                     │
│  §A · 起手式 (#forge)                               │
│     四个 textarea：goal / skill / limit / vision    │
│     localStorage: forge:v1                          │
│                                                     │
│  §B · 一键拿终极版 (#ultimate)                      │
│     超大复制按钮 + 终极版正文                       │
│     起手式输入实时注入 <span data-forge-slot>       │
│                                                     │
│  §C · 工作台陪练 (#workbench)                       │
│     项目名 + 创建日期 + 5 圆点进度                  │
│     起手式同步卡（dl 镜像）                         │
│     5 轮面板（提示词折叠 + note/learned + 完成按钮）│
│     导出 / 清空                                     │
│     localStorage: lab:v1                            │
│                                                     │
│  §D · 速查抽屉 (#toolbox-drawer)                    │
│     <details open> 包裹 7 张精简卡                  │
│     按 4 阶段分组：启动 / 执行 / 卡壳 / 复盘        │
│     每张卡：编号 + 标题 + 复制按钮 + 折叠正文       │
│                                                     │
│  Footer：来源 / 反馈 mailto / 编号                   │
└─────────────────────────────────────────────────────┘
```

### 19.4 讲解页（handbook.html）信息架构

```
Topbar：[工作台] [这是什么？·] ← 当前页 is-active
↓
Hero 仪式版（三行 meta / 暖红编号 / 宋体 900 H1 / 引用 / 滚动提示）
↓
章一 · 心法 · MINDSET（抽卡 vs 协作双列对比）
↓
章二 · 协作流程 · LOOP（5 个 flow-step 纵列 + ↻ 闭环标记）
↓
章三 · 工具箱 · TOOLBOX（4 阶段条 + 8 张完整提示词卡）
↓
Footer
```

### 19.5 速查抽屉（NEW）

7 张卡（不含 №03 终极版，因为它已经独立成 §B "一键拿终极版"）。

| 阶段 | 卡 |
|---|---|
| 启动 KICKOFF | №01 总提示词 · №02 技术路线选择 |
| 执行 EXECUTING | №04 每一步开发 · №05 防止 AI 乱改项目 |
| 卡壳 STUCK | №06 报错排查 · №07 看懂代码 |
| 复盘 DEBRIEF | №08 代码审查 |

外层 `<details open>` 整体折叠（默认展开），每张 `.drawer-card` 内还有 `<details>` 包裹正文（默认折叠）。点开看正文 + 复制。嵌套 `<details>` 是合法 HTML，浏览器原生支持。

**字节匹配**：7 张卡的 `<pre data-prompt-body>` 与 `vibecoding学习.md` 对应行字节一致（L34 / L44 / L54 / L94 / L64 / L74 / L84）。

### 19.6 与 v1 的兼容性

- **localStorage schema 完全不变**（`vibecoding-handbook:forge:v1` / `vibecoding-handbook:lab:v1`）— 用户 v1 时填的数据继续可用
- **script.js 一字未改** — IIFE 内 9 个 init 函数都有 DOM 守卫，跨页面安全：
  - `initForge` `initLab` `initStageBar` 等在缺对应 DOM 时直接 `return`
  - `boot()` 顺序固定（initForge → initCopyButtons → initStageBar → initToc → initLab）
- **styles.css 旧规则全部保留**，只在末尾追加 R1（顶部 2-tab）/ R2（极简 Hero + 抽屉）新规则；没有删除任何旧选择器

### 19.7 跨页面的 TOC / 顶部 tab 同步

- 顶部 tab：每个 HTML 把对应 tab 设为 `.is-active` + `aria-current="page"`
  - `index.html`：「工作台 ·」高亮，「这是什么？」灰色
  - `handbook.html`：「工作台」灰色，「这是什么？ ·」高亮
- TOC 侧边目录在两个页面各自列出本页章节，互不干扰：
  - `index.html` TOC：起手式 / 终极版 / 工作台 / 速查（4 项）
  - `handbook.html` TOC：心法 / 协作流程 / 工具箱（3 项）

### 19.8 文件结构总览（v2）

```
vibe coding学习网站/
├── index.html        # 工具主页（默认 tab）
├── handbook.html     # 讲解页（这是什么？）
├── styles.css        # 完整设计系统 + R1/R2 追加规则
├── script.js         # IIFE，9 个 init 函数 + DOM 守卫
├── assets/
│   └── favicon.svg
├── README.md         # 部署说明 + 双 Tab 架构概览（v2 同步过）
├── HANDOFF.md        # 本文件（v1 17 节 + §18 工作台 + §19 v2 重构）
├── REQUIREMENTS.md   # v1.0 完整需求文档（保留作为历史档案）
└── vibecoding学习.md  # 内容稿，8 段提示词 + 终极版的字节锚点
```

### 19.9 强调色配额复盘（v2 仍是 6 处）

R3 把 `#workbench` 的 `chapter-no` 从「六」改为「工」、kicker 从「CH. SIX · LAB」改为「WORKBENCH · 工作台陪练」。chapter-no 元素仍在原位置，仍命中 `.chapter-no` 的暖红规则，**强调色配额数量不变**：

- `index.html` 强调色出现位置：topbar `№ 001`、起手式 chapter-no「二」、终极版 chapter-no「五」、工作台 chapter-no「工」、速查抽屉 chapter-no「速」 + footer `№ 001` ≈ 6 处
- `handbook.html` 强调色出现位置：topbar `№ 001`、hero meta `№`、心法 chapter-no「一」、协作流程 chapter-no「二」、工具箱 chapter-no「三」+ footer `№ 001` ≈ 6 处

### 19.10 R3 阶段做的最小限度文案修正

R2 硬约束「不要动 #forge / #ultimate / #workbench 内部 HTML」。R3 阶段允许做了 3 处文案修正（仅改文字，不动 DOM 结构 / id / class / data-*）：

| 位置 | Before | After |
|---|---|---|
| `index.html` #forge 内 `.forge-hint` | 「章五 · 终极版」 | 「一键拿终极版」 |
| `index.html` #workbench `.workbench-forge-sync__edit` | 「回章二改写 →」 | 「回起手式改写 →」 |
| `index.html` #workbench `.chapter-kicker` | `CH. SIX · LAB` | `WORKBENCH · 工作台陪练` |
| `index.html` #workbench `.chapter-no` | 「六」 | 「工」 |

锚点 `href="#ultimate"` / `href="#forge"` 全部保留不动。

### 19.11 给 claudedesign 的额外建议（v2 视角）

- 主页 §B 「一键拿终极版」目前还是工具箱卡片样式 — 可重新设计为更突出的"产出区"视觉（区别于普通卡片，比如更宽 / 浅底色背景 / 顶部加状态指示）
- §D 速查抽屉的折叠交互可探索「点击 stage 标签直接展开该阶段所有卡」 — 当前只能逐张点开
- 顶部 2-tab 的视觉对比可加强（当前是浅灰 / 黑色文字 + 末尾点号 ·）— 比如给 active tab 加一条 2px 暖红下划线（如果不违反 §7.1 强调色配额）
- `handbook.html` 的 Hero 仪式版与主页极简版形成强烈对比，可考虑给 handbook 标志性视觉 motif（例如老报纸装订线 / 印刷点阵）让两边视觉差异更明确

### 19.12 v2 已完成的验收点

1. 文件结构：index.html / handbook.html / styles.css / script.js / assets/ / README.md / HANDOFF.md / REQUIREMENTS.md / vibecoding学习.md 共 9 项齐全
2. 主页 5 个模块齐全：极简 Hero / 起手式 / 一键拿终极版 / 工作台 / 速查抽屉
3. handbook 3 个章节齐全：心法 / 协作流程 / 工具箱（8 张完整卡）
4. 顶部 2-tab 互链可工作（点工作台 → index.html；点这是什么？ → handbook.html）
5. localStorage 跨页面共享：在 handbook 不出现起手式输入；用户在 index 填的内容只有 index 才能呈现，但 lab:v1 / forge:v1 数据是 localStorage 域级别，技术上跨页面可读
6. 7 张速查卡 + 8 张工具箱卡 + 终极版正文，字节全部与 vibecoding学习.md 对应行匹配（详见 R3.5 自检脚本输出）
7. 强调色配额：两个页面各 6 处，未超

---

## 20. 重构 v3 · 文案功能化（2026-05-17）

> 用户反馈 v2 命名（起手式 / 终极版 / 工作台陪练 / 速查抽屉）过于花里胡哨，首页 Hero 口号"把 AI 当教练，而不是抽卡机"显得幼稚。v3 把所有面向用户的文案换成功能描述，并删掉主页 Hero。

### 20.1 命名映射（旧 → 新）

| v2 命名 | v3 命名 |
|---|---|
| Vibe Coding 学习手册（站名） | Vibe Coding · 协作工具 |
| 工作台（topbar tab） | 工具 |
| 起手式（章节） | 项目信息 |
| 一键拿终极版 / 终极版 / 终极版提示词 | 完整提示词 |
| 工作台陪练 / 工作台 | 5 轮工作流 |
| 速查抽屉 | 提示词库 |
| 心法（handbook） | 为什么这样用 AI |
| 协作流程（handbook） | 5 轮工作流 |
| 工具箱（handbook） | 8 套提示词 |

### 20.2 主页（index.html）变化

- **完全删除** `.hero--mini` Hero 段。`<main>` 直接以「项目信息」开始。
- 章节编号统一改为 一 / 二 / 三 / 四（之前是二 / 五 / 工 / 速 等混编）。
- 侧边目录跟着改成 一 项目信息 / 二 完整提示词 / 三 5 轮工作流 / 四 提示词库。
- Hero CSS（.hero--mini / .hero-title--mini / .hero-lead--mini / .hero-lead__link）保留在 styles.css 不删，作为 dead code（避免连带破坏，未来需要可恢复）。

### 20.3 handbook.html 变化

- Hero 仍保留仪式感（三行 meta + kicker + h1 + 副标题 + 引用 + 滚动提示），但：
  - 主标题从「把 AI 当教练，/ 而不是抽卡机。」改为「**和 AI 一起做项目的方法**」（一行、无对比口号）
  - 副标题更短、更克制
  - 三章名跟着主页统一改

### 20.4 字节层面

- 8 段提示词正文与 vibecoding学习.md 字节匹配（未触碰）
- localStorage schema 不变（forge:v1 / lab:v1）
- script.js 字节不变（DOM 钩子 / id / data-* 全部保留）
- styles.css 字节不变（dead code 保留）

### 20.5 给 claudedesign 的更新

如果未来重新做视觉，请按 v3 命名设计：
- 主页 5 模块：（无 Hero）→ 项目信息 → 完整提示词 → 5 轮工作流 → 提示词库 → Footer
- 不要再用「起手式 / 终极版 / 工作台陪练 / 速查抽屉」这些 v2 词汇
- 「Vibe Coding」是品牌名保留，但页面其他位置避免"学习手册"措辞

