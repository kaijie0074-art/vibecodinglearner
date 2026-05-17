# Vibe Coding 学习手册

> 一份关于「把 AI 当教练，而不是抽卡机」的可交互学习手册。

## 这是什么

`Vibe Coding · 协作工具`。一个**双 Tab 静态站**：

- `index.html` · **工具**（默认进入）：项目信息 → 完整提示词 → 5 轮工作流 → 提示词库
- `handbook.html` · **这是什么？**：方法论说明 / 5 轮工作流详解 / 8 套提示词完整版

填几句话描述你的项目，自动生成给 ChatGPT / Claude 用的完整提示词；同时可以跟着 5 轮工作流陪你做完整个项目。

## 技术选型

- 纯静态：HTML / CSS / Vanilla JavaScript，不需要 Node、不需要打包工具
- 无依赖：唯一外部资源是 Google Fonts（思源宋体 / 思源黑体 / Fraunces / JetBrains Mono）
- 文件结构：

  ```
  vibe coding学习网站/
  ├── index.html        # 工具主页（默认 Tab）
  ├── handbook.html     # 讲解页（这是什么？）
  ├── styles.css        # 全部样式（两个页面共享）
  ├── script.js         # 全部交互逻辑（IIFE 模块，DOM 守卫跨页面安全）
  ├── assets/
  │   └── favicon.svg
  ├── README.md         # 本文件
  ├── HANDOFF.md        # 给后续维护者的完整 handoff（v1 17 节 + §18 工作台 + §19 v2 重构）
  ├── REQUIREMENTS.md   # v1.0 完整需求文档（历史档案）
  └── vibecoding学习.md  # 内容稿（8 段提示词 + 终极版的字节锚点）
  ```

## 在本地预览

最简单：用浏览器直接打开 `index.html` 即可（macOS：在 Finder 双击；Windows：右键 → 用浏览器打开）。

> ⚠️ 如果发现复制按钮在 `file://` 协议下偶尔不工作，请用下面的本地服务器方式启动。Clipboard API 在某些浏览器对 `file://` 有限制，`http://localhost` 不受限。

跑一个本地服务器（推荐）：

```bash
# 进入项目目录后任选一条
python3 -m http.server 8000
# 或者
npx serve .
```

打开 `http://localhost:8000` 即可。

## 部署到 GitHub Pages

1. **新建 GitHub 仓库**（公开或私有均可，但 GitHub Pages 免费版需要公开仓库）
   - 仓库名建议 `vibecoding-handbook`（站点 URL 会是 `https://<your-username>.github.io/vibecoding-handbook/`）

2. **把本目录推上去**

   ```bash
   cd "vibe coding学习网站"
   git init
   git add .
   git commit -m "init: vibe coding 学习手册"
   git branch -M main
   git remote add origin https://github.com/<your-username>/vibecoding-handbook.git
   git push -u origin main
   ```

3. **开启 GitHub Pages**
   - 进入仓库 → Settings → Pages
   - Source：选 `Deploy from a branch`
   - Branch：选 `main` / `/ (root)`
   - 点 Save，等 1–2 分钟构建完成

4. **拿到公开 URL**
   - 上线后，Settings → Pages 顶部会显示 `Your site is live at https://<your-username>.github.io/vibecoding-handbook/`
   - 复制这个 URL，把它填回 `index.html` 的 `<meta property="og:url" content="…">`（社交分享时显示更完整）

## 修改 / 二次创作

- **想改文案**：直接编辑 `index.html`，刷新浏览器即可。
- **想换品牌色**：编辑 `styles.css` 顶部的 `:root` 块，所有引用 `var(--accent)` / `var(--ink)` 等的位置会同步更新。
- **想加新章节**：在 `<main>` 内复制 `.chapter` 结构，并在侧边目录 `<aside class="toc">` 里加一项。
- **想删某张提示词卡**：注意 `<article id="prompt-XX">` 是核心 — 删除时连同它的 `<pre data-prompt-body>` 一起删，并相应调整阶段条 `<nav class="toolbox-stagebar">` 里的锚点。
- **想 fork 一份做自己的学习手册**：把 `vibecoding学习.md` 换成你自己的内容稿，按映射关系替换 `index.html` 里的文字 / 8 张卡片即可。

## 浏览器支持

- Chrome / Edge / Firefox / Safari 最近两个大版本
- iOS Safari 14+，Android Chrome 90+
- 不支持 IE

## 文档版本

- 内容稿：`vibecoding学习.md`（基于 ChatGPT 对话整理）
- 需求文档：`REQUIREMENTS.md` v1.0（2026-05-16）
- 当前版本：№ 001 / Rev. 2026 / 简体中文

## 反馈

欢迎邮件：[Tarzanriw@chemist.com](mailto:Tarzanriw@chemist.com?subject=Vibe%20Coding%20%E5%AD%A6%E4%B9%A0%E6%89%8B%E5%86%8C%20%C2%B7%20%E5%8F%8D%E9%A6%88)
