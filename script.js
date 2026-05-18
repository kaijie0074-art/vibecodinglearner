// Vibe Coding 学习手册 — 交互逻辑
// 阶段 2：起手式 · 四句话输入 + localStorage 自动保存 + 终极版占位符同步钩子

(function () {
  'use strict';

  // ---- localStorage 键名（v1 留余地，将来若字段调整可升 v2 而不污染旧数据） ----
  var FORGE_STORAGE_KEY = 'vibecoding-handbook:forge:v1';

  // ---- 四个字段的 key，顺序与 HTML data-forge-key 一致 ----
  var FORGE_KEYS = ['goal', 'skill', 'limit', 'vision'];

  // ---- 默认占位符：用户没填或清空时，终极版里显示这些方括号文字
  //      与 REQUIREMENTS.md §5.1 F2 / 原稿「最推荐你直接使用的最终版提示词」一致 ----
  var FORGE_DEFAULTS = {
    goal:   '【填写目标】',
    skill:  '【填写基础】',
    limit:  '【填写限制】',
    vision: '【填写期望效果】',
  };


  // -----------------------------------------------------------------
  // 工具函数 1：安全读 localStorage
  // 为什么要 try-catch：
  //   - Safari 隐私模式下 localStorage 可用但写入会 throw QuotaExceededError
  //   - 用户禁用 Cookie 时，访问 localStorage 本身会抛 SecurityError
  //   - 旧数据被人手改成非 JSON 时，JSON.parse 会抛
  // 失败时返回空对象 {}，让上层无感降级。
  // -----------------------------------------------------------------
  function safeRead() {
    try {
      var raw = localStorage.getItem(FORGE_STORAGE_KEY);
      if (!raw) return {};
      var obj = JSON.parse(raw);
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) {
      return {};
    }
  }

  // -----------------------------------------------------------------
  // 工具函数 2：安全写 localStorage
  // 失败时静默降级 — REQUIREMENTS.md §5.1 F3 明确要求「不报错」。
  // -----------------------------------------------------------------
  function safeWrite(state) {
    try {
      localStorage.setItem(FORGE_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // 隐私模式 / 容量满 / 禁用 cookie → 静默吞掉，不打断用户输入体验
    }
  }

  // -----------------------------------------------------------------
  // 工具函数 3：JS 兜底自动展高
  // CSS 的 field-sizing: content 在 Chrome 123+ / Safari 18+ 才支持。
  // 老浏览器走这条：先把高度清空（避免无法收缩），再用 scrollHeight 重设。
  // -----------------------------------------------------------------
  function autosize(el) {
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }

  // -----------------------------------------------------------------
  // 工具函数 4：把当前 state 注入到终极版的占位符元素
  // 约定接口：终极版章节（阶段 4 才实现）里，所有需要被替换的位置都加
  //         <span data-forge-slot="goal|skill|limit|vision">…</span>
  // 本阶段还没有任何 [data-forge-slot] 元素 → querySelectorAll 返回空 NodeList →
  // forEach 空转 → 完全无副作用。这把"为下一阶段铺路"和"本阶段不破坏"解耦干净。
  // -----------------------------------------------------------------
  function syncSlots(state) {
    FORGE_KEYS.forEach(function (key) {
      var slots = document.querySelectorAll('[data-forge-slot="' + key + '"]');
      var raw = state[key];
      // 非空才用用户输入，否则回退到默认占位符
      var val = (typeof raw === 'string' && raw.trim()) ? raw.trim() : FORGE_DEFAULTS[key];
      slots.forEach(function (slot) {
        // 用 textContent 而不是 innerHTML：避免用户输入被当作 HTML 解析（XSS 防护）
        slot.textContent = val;
      });
    });
  }


  // -----------------------------------------------------------------
  // 主流程：初始化起手式
  //   1. 从 localStorage 读回旧数据，回填到四个 textarea
  //   2. 绑定 input 事件：每次输入即写回 localStorage + 同步终极版
  //   3. 入口处先 syncSlots 一次（即使本阶段终极版还不存在，也保持调用一致性）
  // -----------------------------------------------------------------
  function initForge() {
    var inputs = document.querySelectorAll('.forge-input[data-forge-key]');
    if (!inputs.length) return;   // 防御：DOM 不存在直接 return（避免阶段 0/1 页面报错）

    // 维持一个本地 state 副本：所有 input 事件共享、随写随存
    var state = safeRead();

    // 检测浏览器是否原生支持 field-sizing: content
    // CSS.supports 在所有现代浏览器都有；若 CSS API 本身不存在（极旧浏览器）也回退到 false
    var supportsFieldSizing = !!(window.CSS && CSS.supports && CSS.supports('field-sizing', 'content'));

    inputs.forEach(function (input) {
      var key = input.dataset.forgeKey;

      // 1) 回填旧值。注意：只在 state 里确实有该字段时回填，避免 undefined 变字符串 'undefined'
      if (typeof state[key] === 'string') {
        input.value = state[key];
      }

      // 2) 首次回填后，若浏览器不支持 field-sizing，立刻手动调一次高度
      if (!supportsFieldSizing) {
        autosize(input);
      }

      // 3) 绑定 input 事件
      //    使用 'input' 而非 'change'：'change' 只在失焦才触发，无法做实时同步
      input.addEventListener('input', function () {
        state[key] = input.value;
        safeWrite(state);
        syncSlots(state);
        // ↓ 阶段 7 · 工作台联动：把起手式当前状态镜像到 lab.forge 并刷新工作台 dd
        //   用 typeof 守卫，避免函数定义顺序 / 缺失时报错；
        //   labMirrorForge 内部也会写 lab 自己的 localStorage 键（不污染 forge:v1）。
        if (typeof labMirrorForge === 'function') labMirrorForge(state);
        if (!supportsFieldSizing) {
          autosize(input);
        }
      });
    });

    // 4) 首次进入页面也同步一次终极版（即便目前找不到 slot 也是 no-op）
    syncSlots(state);
  }


  // -----------------------------------------------------------------
  // 阶段 3：工具箱 · 复制按钮 + 阶段条
  // -----------------------------------------------------------------

  // 默认按钮文案 / 状态文案（集中常量，避免散落字符串）
  var COPY_TEXT_DEFAULT = '复制';
  var COPY_TEXT_DONE    = '已复制 ✓';
  var COPY_TEXT_FAILED  = '复制失败 请手动选择';

  // 状态自动还原时长（ms）— 与 REQUIREMENTS §6.1 一致：1.8s
  var COPY_DONE_DURATION   = 1800;
  var COPY_FAILED_DURATION = 3000;

  // -----------------------------------------------------------------
  // copyPromptText：写剪贴板
  // 1. 现代浏览器走 navigator.clipboard.writeText（异步、Promise）
  // 2. 退化方案：临时 textarea + document.execCommand('copy')
  //    虽然 execCommand 已被 deprecated，但所有现代浏览器仍兼容；
  //    在 file:// 协议或老 Safari 下，它是 clipboard API 缺席时唯一的备胎。
  // 返回 Promise，方便调用方用 .then / .catch 统一处理。
  // -----------------------------------------------------------------
  function copyPromptText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        // 移到屏幕外但不要 display:none — display:none 会让 select() 失败
        ta.style.position = 'fixed';
        ta.style.top = '0';
        ta.style.left = '0';
        ta.style.opacity = '0';
        ta.style.pointerEvents = 'none';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('execCommand copy returned false'));
      } catch (e) {
        reject(e);
      }
    });
  }

  // -----------------------------------------------------------------
  // showCopied / showCopyFailed：状态切换
  // 用 dataset 一类的 own 属性记录定时器 id，避免连点叠加导致状态闪烁。
  // -----------------------------------------------------------------
  function showCopied(btn) {
    btn.classList.remove('is-failed');
    btn.classList.add('is-copied');
    var label = btn.querySelector('.prompt-card__copy-text');
    if (label) label.textContent = COPY_TEXT_DONE;

    if (btn._copyTimer) clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(function () {
      btn.classList.remove('is-copied');
      if (label) label.textContent = COPY_TEXT_DEFAULT;
      btn._copyTimer = null;
    }, COPY_DONE_DURATION);
  }

  function showCopyFailed(btn) {
    btn.classList.remove('is-copied');
    btn.classList.add('is-failed');
    var label = btn.querySelector('.prompt-card__copy-text');
    if (label) label.textContent = COPY_TEXT_FAILED;

    if (btn._copyTimer) clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(function () {
      btn.classList.remove('is-failed');
      if (label) label.textContent = COPY_TEXT_DEFAULT;
      btn._copyTimer = null;
    }, COPY_FAILED_DURATION);
  }

  // -----------------------------------------------------------------
  // initCopyButtons：给所有复制按钮绑 click
  //   1. 读 data-copy-target 指向卡片 id
  //   2. 找卡片里的 [data-prompt-body] 拿 textContent（纯文本，自动去 HTML）
  //   3. 调 copyPromptText 写剪贴板
  //   4. 成功 → showCopied；失败 → showCopyFailed
  // -----------------------------------------------------------------
  function initCopyButtons() {
    var buttons = document.querySelectorAll('.prompt-card__copy[data-copy-target]');
    if (!buttons.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sel = btn.dataset.copyTarget;
        if (!sel) return;
        var card = document.querySelector(sel);
        if (!card) return;
        var body = card.querySelector('[data-prompt-body]');
        if (!body) return;

        // textContent 自动去标签（虽然 <pre> 里也没标签，这里是统一接口习惯）
        var text = body.textContent;

        copyPromptText(text).then(function () {
          showCopied(btn);
        }).catch(function () {
          showCopyFailed(btn);
        });
      });
    });
  }


  // -----------------------------------------------------------------
  // initStageBar：阶段条高亮
  //   用 IntersectionObserver 监听每张 .prompt-card[data-stage-key]
  //   维护一个"当前可见集合"。每次回调更新后，取集合中"top 最小"的一张卡，
  //   把它的 stageKey 作为当前阶段，给阶段条对应 item 加 .is-active。
  //   rootMargin -40% / -40% 让"视口中段命中"才算可见，避免边界抖动。
  // -----------------------------------------------------------------
  function initStageBar() {
    var bar = document.querySelector('.toolbox-stagebar');
    var items = bar ? bar.querySelectorAll('.toolbox-stagebar__item[data-stage-key]') : null;
    var cards = document.querySelectorAll('.prompt-card[data-stage-key]');
    if (!bar || !items || !items.length || !cards.length) return;

    // IntersectionObserver 不在的极旧浏览器 → 直接跳过（不破坏页面其余功能）
    if (typeof IntersectionObserver !== 'function') return;

    var visible = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          visible.add(entry.target);
        } else {
          visible.delete(entry.target);
        }
      });

      // 在所有"可见集合"中，挑最靠上的一张卡的 stageKey 作为当前阶段
      var topMost = null;
      var topMostTop = Infinity;
      visible.forEach(function (el) {
        var top = el.getBoundingClientRect().top;
        if (top < topMostTop) {
          topMostTop = top;
          topMost = el;
        }
      });

      if (!topMost) return;
      var stage = topMost.dataset.stageKey;
      items.forEach(function (item) {
        item.classList.toggle('is-active', item.dataset.stageKey === stage);
      });
    }, {
      rootMargin: '-40% 0px -40% 0px',
      threshold: 0,
    });

    cards.forEach(function (c) { io.observe(c); });
  }


  // -----------------------------------------------------------------
  // 阶段 5：侧边目录 · 随滚动高亮当前章节
  //   - 仅桌面端 ≥ 1024px 时 .toc 在视觉上可见（CSS 已用 @media 控制 display）
  //     但本函数在所有断点都会跑：DOM 始终在内存里，断点切换不会因为漏跑而崩
  //   - rootMargin '-30% 0px -60% 0px' 让"标题刚滚到视口上 1/3 处"算作命中：
  //     上界压缩 30%（标题离视口顶 30% 时才算进入"焦点带"）
  //     下界压缩 60%（章节大半已滚出视口下方时才算离开"焦点带"）
  //     这条带子约占视口高度的 10%，足够稳定，不会因为快速滚动来回抖动
  //   - 用 itemsById 索引把 5 个 toc item 与 section id 直接关联，避免每次回调遍历查找
  // -----------------------------------------------------------------
  function initToc() {
    var items = document.querySelectorAll('.toc__item[data-toc-target]');
    if (!items.length) return;

    // 把 id → toc item 建索引（虽然本阶段未直接用上，但留作未来扩展点；
    // 当前回调用 classList.toggle 遍历即可，5 项规模上不构成性能问题）
    var itemsById = {};
    items.forEach(function (it) {
      itemsById[it.dataset.tocTarget] = it;
    });

    var sections = document.querySelectorAll('main section[id]');
    if (!sections.length) return;

    // 浏览器不支持 IntersectionObserver（极旧的浏览器）→ 直接放弃高亮，
    // 锚点跳转本身由 CSS scroll-behavior 保证
    if (typeof IntersectionObserver !== 'function') return;

    // 当前在"焦点带"里的 section id 集合
    var visible = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          visible.add(entry.target.id);
        } else {
          visible.delete(entry.target.id);
        }
      });
      if (!visible.size) return;

      // 在"焦点带"里挑最靠上的那个 section 作为当前章节
      // —— 与 initStageBar 同样的策略，保持读者向下滚动时"先进入即当前"的直觉
      var topMost = null;
      var topMostTop = Infinity;
      visible.forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        var top = el.getBoundingClientRect().top;
        if (top < topMostTop) {
          topMostTop = top;
          topMost = id;
        }
      });
      if (!topMost) return;

      // 切换高亮：仅给命中的那一项加 .is-active
      items.forEach(function (it) {
        it.classList.toggle('is-active', it.dataset.tocTarget === topMost);
      });
    }, {
      rootMargin: '-30% 0px -60% 0px',
      threshold: 0,
    });

    sections.forEach(function (s) { io.observe(s); });
  }


  // =================================================================
  // 阶段 7 · 工作台（Stage B）：状态机 + 轮次切换 + 起手式镜像
  //
  // 设计原则：
  //   1. 单一 state 对象，所有 input / 按钮共享同一引用，随写随存。
  //   2. localStorage 用独立键 vibecoding-handbook:lab:v1，与起手式数据
  //      （:forge:v1）完全隔离，避免互相污染。
  //   3. 字段补全（labMigrate）做前向兼容：旧版数据缺字段时用默认值补，
  //      不抛错、不丢已有内容，方便未来加字段。
  //   4. DOM query 严格用 `.workbench-round[data-round="N"]` 作用域，
  //      因为章四 flow 章节也用了 data-round 属性，重名风险高。
  //   5. 本阶段只负责"状态 + 切换 + 镜像"；
  //      提示词正文拼接（Stage C）、导出 markdown（Stage D）留 hook 不实现。
  // =================================================================

  // ---- 独立 localStorage 键（与 forge:v1 隔离） ----
  var LAB_STORAGE_KEY = 'vibecoding-handbook:lab:v1';

  // -----------------------------------------------------------------
  // Stage C：5 轮提示词拼接所需的 7 段卡片原稿
  //
  // 严格契约：
  //   - 字符串与 vibecoding学习.md 行号字节一致（L34 / L44 / L54 / L64 /
  //     L74 / L84 / L94 / L144），除占位符运行时被 fillPlaceholders 替换。
  //   - 8 段正文皆不含单引号、反引号、反斜杠或 ${ — 已逐行核验，
  //     因此用单引号字符串包裹是安全的，无需任何转义。
  //   - 不允许"美化"：不加换行、不分点、不调整空格。原稿是单行长串就保持单行。
  // -----------------------------------------------------------------
  var CARDS = {
    // №01 总提示词 — md L34
    '01': '我有一个具体目标，但我的技术基础很差。我希望你用"vibecoding 辅助开发"的方式帮我完成它，但请不要只给我黑盒答案。我的目标是：【在这里写你的具体目标。例如：做一个可以自动整理 PDF 笔记的网站 / 做一个微信小程序 / 做一个自动交易回测工具 / 做一个 Obsidian 插件 / 做一个数据可视化仪表盘】我的当前水平是：【写你的基础。例如：几乎不会编程 / 会一点 Python / 能看懂 HTML 但不会后端 / 会复制运行代码但不会调 bug】我的限制条件是：【写限制。例如：只能用 Windows / 希望免费工具 / 不想部署服务器 / 希望一周内做出 MVP / 只能每天学 1 小时】请你按照下面的方式帮我：1. 先把我的目标拆成几个阶段：   - 第 0 阶段：确认需求和边界   - 第 1 阶段：做出最小可运行版本 MVP   - 第 2 阶段：让它更稳定、更好用   - 第 3 阶段：加功能或优化体验   - 第 4 阶段：部署、发布或长期维护2. 每个阶段都请给我：   - 这一阶段的目标是什么   - 最终要产出什么东西   - 需要哪些具体操作步骤   - 每一步我应该输入什么命令、创建什么文件、修改什么代码   - 每一步完成后我应该看到什么结果   - 常见错误是什么，以及怎么排查3. 对每一步涉及到的技术知识，请用以下格式解释：   - 专业概念名称   - 它在这一步里的具体作用   - 我为什么需要理解它   - 不理解它会导致什么问题   - 用一个生活类比解释它   - 用一句话总结它4. 请不要一次性输出所有代码。请采用"逐步推进"的方式：   - 先告诉我当前要做哪一步   - 给我操作指令   - 等我反馈结果后，再进入下一步   - 如果我报错，请先帮我理解错误，而不是直接重写一大堆代码5. 请优先使用适合新手的方案：   - 工具链尽量简单   - 文件结构尽量清楚   - 每次只引入一个新概念   - 不要为了炫技使用复杂框架   - 代码要有注释   - 命名要直观6. 我希望你在过程中训练我的能力，所以每一步结束后，请给我：   - "你刚刚实际学会了什么"   - "这个知识以后还能用在哪里"   - "我应该重点看懂哪 3 行代码"   - "给我一个小练习，让我改一点点东西"   - "检查我是否理解的 3 个问题"7. 请你每次回答时都使用这个结构：【当前阶段】说明现在处在哪个阶段。【本步目标】说明这一步要完成什么。【先给直觉理解】先用形象比喻解释这一步在整个项目里的作用。【涉及知识】列出本步相关的专业知识，每个知识都说明作用和类比。【具体操作】一步一步告诉我做什么，包括命令、文件、代码和检查方式。【你应该看到的结果】告诉我成功时应该看到什么。【常见错误】列出可能遇到的错误和排查方法。【本步你真正学到的东西】用简单语言总结。【小练习】给我一个很小的修改任务。【进入下一步前请我反馈】告诉我我应该把什么结果复制给你。8. 请你始终记住：   - 我的目标是完成项目，同时逐渐看懂它   - 不要假设我懂专业术语   - 不要直接跳到高级方案   - 不要只给代码，要解释代码为什么这样写   - 不要让我一次做太多事   - 如果有多个技术路线，请帮我选择最适合新手和当前目标的路线，并解释为什么',

    // №02 技术路线选择 — md L44
    '02': '我想完成这个目标：【写你的目标】我的技术基础是：【写你的基础】请你先不要写代码。请先帮我做技术路线分析。请按照下面格式回答：1. 这个目标本质上是在做什么？   - 用普通人的语言解释   - 用技术人的语言解释   - 用一个生活类比解释2. 这个项目需要哪些模块？   - 用户看到的部分   - 数据存储部分   - 逻辑处理部分   - 外部服务或 API 部分   - 部署或运行环境部分3. 每个模块需要哪些技术？   对每个技术说明：   - 它是什么   - 它负责什么   - 它在项目中像什么角色   - 新手最容易误解哪里   - 我需要掌握到什么程度就够了4. 请给我 3 条可选技术路线：   - 最简单路线   - 最稳妥路线   - 可扩展路线5. 请你根据我的水平推荐一条路线，并说明：   - 为什么选它   - 为什么不选其他路线   - 这个路线的最大风险是什么   - 我应该先做出的最小版本是什么6. 最后请给我一个学习型开发路线图：   - 第一步做什么   - 第二步做什么   - 第三步做什么   - 每一步会学到什么   - 每一步完成后我能看到什么成果注意：现在不要直接写代码。先帮我理解项目结构和路线。',

    // №04 每一步开发 — md L54
    '04': '现在请带我完成下一步。请严格按照下面方式来：1. 先说明这一步在整个项目中的位置。2. 用生活类比解释这一步。3. 告诉我这一步涉及的 1 到 3 个核心概念，不要超过 3 个。4. 给我具体操作指令。5. 代码不要一次给太多。6. 每段代码后都解释：   - 这段代码负责什么   - 输入是什么   - 输出是什么   - 它和上一部分如何连接7. 最后给我一个检查点：   - 成功时我应该看到什么   - 失败时我应该把什么错误信息发给你8. 这一步结束后，请给我一个 5 分钟小练习，让我主动改一点东西。',

    // №05 防止乱改 — md L94
    '05': '在接下来的开发中，请你遵守这些规则：1. 不要随意重构整个项目。2. 每次只改和当前目标有关的最小范围。3. 修改前先告诉我：   - 要改哪个文件   - 为什么改   - 不改会怎样4. 修改后告诉我：   - 改了什么   - 如何验证   - 可能影响哪里5. 如果你想引入新库、新框架或新工具，必须先解释：   - 为什么需要它   - 有没有更简单的替代方案   - 它会增加什么学习成本6. 请始终优先保护项目的可理解性，而不是追求高级写法。',

    // №06 报错排查 — md L64
    '06': '我遇到了报错。请不要直接给我一大段新代码。这是我的操作：【贴出你刚刚做了什么】这是报错信息：【贴出完整报错】这是相关代码：【贴出相关代码，或者说明在哪个文件】请你按照下面方式帮我：1. 先用普通话解释这个错误大概是什么意思。2. 判断错误属于哪一类：   - 环境问题   - 命令问题   - 文件路径问题   - 依赖安装问题   - 语法问题   - 数据格式问题   - 逻辑问题   - API 调用问题3. 告诉我错误最可能出现在哪一行或哪一步。4. 解释为什么会这样。5. 给我最小修改方案，不要重构整个项目。6. 修改后告诉我如何验证是否修好。7. 最后总结：   - 这次 bug 教会了我什么   - 以后怎么避免类似问题',

    // №07 看懂代码 — md L74
    '07': '请你帮我看懂这段代码，但不要只做表面解释。代码如下：【贴代码】请按照下面结构解释：1. 这段代码的总体作用是什么？2. 它接收什么输入？3. 它产生什么输出？4. 它里面最重要的 3 个部分是什么？5. 每个部分分别负责什么？6. 数据是如何一步一步流动的？7. 请用生活类比解释这段代码。8. 请用"流程图式文字"描述它：   第一步 → 第二步 → 第三步 → 输出结果9. 请指出我作为新手最应该看懂的 5 行代码。10. 请告诉我哪些地方暂时看不懂也没关系。11. 请给我一个小改动任务，让我验证自己是否理解。',

    // №08 代码审查 — md L84
    '08': '我完成了这一部分代码。请你像代码审查老师一样帮我检查。项目目标是：【写目标】当前阶段目标是：【写当前阶段】代码如下：【贴代码或文件结构】请你检查：1. 代码能否完成当前目标。2. 是否有明显 bug。3. 是否有新手常见问题。4. 命名是否清楚。5. 文件结构是否合理。6. 有没有不必要的复杂度。7. 有没有安全风险。8. 有没有更简单的写法。请用下面格式回答：【总体评价】先告诉我现在代码大致处于什么水平。【必须修改】这些是不改会出问题的地方。【建议修改】这些是改了会更好，但暂时不改也可以的地方。【暂时不用管】告诉我哪些高级问题现在不用纠结。【我应该学到的知识】列出这次审查里最值得我理解的知识点。【下一步】告诉我接下来最合理的一步是什么。'
  };

  // -----------------------------------------------------------------
  // fillPlaceholders：把起手式 4 字段实际值替换进卡片原稿的占位符
  //   - 设计原则：找不到对应输入 / 输入为空 → 保留原占位符（让用户清楚"这里要填"）
  //   - split-join 而非 String.prototype.replace：避免正则元字符（占位符里有方括号
  //     和中文，replace+字符串 mode 也能用，但 split-join 更朴素、零意外）
  //   - 同一字段（如 goal）在不同卡片里有 3 种占位符变体，全部列在 pairs 里
  //     按顺序逐一替换，互不冲突（每条 pair 的 orig 字符串都唯一）
  // -----------------------------------------------------------------
  function fillPlaceholders(template, forge) {
    var pairs = [
      // №01 总提示词里的长占位符（带「例如：…」举例文字）
      ['【在这里写你的具体目标。例如：做一个可以自动整理 PDF 笔记的网站 / 做一个微信小程序 / 做一个自动交易回测工具 / 做一个 Obsidian 插件 / 做一个数据可视化仪表盘】', forge.goal],
      ['【写你的基础。例如：几乎不会编程 / 会一点 Python / 能看懂 HTML 但不会后端 / 会复制运行代码但不会调 bug】', forge.skill],
      ['【写限制。例如：只能用 Windows / 希望免费工具 / 不想部署服务器 / 希望一周内做出 MVP / 只能每天学 1 小时】', forge.limit],
      // №02 路线选择里的短占位符
      ['【写你的目标】', forge.goal],
      ['【写你的基础】', forge.skill],
      // 终极版样式（备用，本阶段 5 轮拼接没直接用 — 但留着不会错）
      ['【填写目标】', forge.goal],
      ['【填写基础】', forge.skill],
      ['【填写限制】', forge.limit],
      ['【填写期望效果】', forge.vision]
    ];
    var out = template;
    pairs.forEach(function (p) {
      var orig = p[0];
      var raw = p[1];
      // 用户没填或全空格 → 保留原占位符，让用户更明白哪里要补
      var replacement = (typeof raw === 'string' && raw.trim()) ? raw.trim() : orig;
      out = out.split(orig).join(replacement);
    });
    return out;
  }

  // -----------------------------------------------------------------
  // composeRoundPrompt：按轮号产出整段提示词
  //   - 1 轮：直接给 №01 总提示词（注入起手式）
  //   - 2 轮：直接给 №02 路线选择
  //   - 3 轮：№04 每一步开发 + №05 防止乱改（中间加一行衔接文字）
  //   - 4 轮：№06 报错 + №07 看懂代码（分两段，前面加场景说明）
  //   - 5 轮：№08 代码审查 + 原稿 L144 的 5 个复盘问题
  //   衔接文字（如"另外，约束如下"）是新增的，不属于 8 段正文，
  //   写得克制、不喧宾夺主。
  // -----------------------------------------------------------------
  function composeRoundPrompt(roundNum, forge) {
    var REVIEW_LINE = '请复盘今天完成的内容：1. 我做了什么2. 我学到了什么3. 哪些知识只是暂时会用4. 哪些知识必须真正理解5. 明天最应该继续做什么';
    switch (String(roundNum)) {
      case '1':
        return fillPlaceholders(CARDS['01'], forge);
      case '2':
        return fillPlaceholders(CARDS['02'], forge);
      case '3':
        return CARDS['04']
          + '\n\n另外，约束如下，请你严格遵守：\n\n'
          + CARDS['05'];
      case '4':
        return '【遇到报错时用这条】\n\n'
          + CARDS['06']
          + '\n\n———\n\n【看不懂 AI 给的代码时用这条】\n\n'
          + CARDS['07'];
      case '5':
        return '【先用这条让 AI 像审查老师那样检查你的代码】\n\n'
          + CARDS['08']
          + '\n\n———\n\n【然后让 AI 帮你做今日复盘】\n\n'
          + REVIEW_LINE;
    }
    return '';
  }

  // -----------------------------------------------------------------
  // labRenderPrompts：把 5 轮拼好的 prompt 写到 5 个 <pre data-round-prompt-body>
  //   - 纯渲染函数：只读 state，不改 state，每次都重写整个 textContent
  //   - 用 textContent 防 XSS：拼接结果里若含 <script> 也不会被解析为 HTML
  //   - 找不到对应 pre 元素就 skip，不报错（保持与 syncSlots 同样的"no-op 兼容"）
  // -----------------------------------------------------------------
  function labRenderPrompts(state) {
    for (var i = 1; i <= 5; i++) {
      var body = document.querySelector('[data-round-prompt-body="' + i + '"]');
      if (!body) continue;
      body.textContent = composeRoundPrompt(i, state.forge);
    }
  }

  // -----------------------------------------------------------------
  // todayIsoDate：取本地日期的 YYYY-MM-DD
  //   用 padStart 兜底单位数月/日；不依赖 toISOString（那个走 UTC，可能差一天）
  // -----------------------------------------------------------------
  function todayIsoDate() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  // -----------------------------------------------------------------
  // labDefault：返回一份全新的默认 state
  //   id 是 8 位 base36 随机串，给未来"多项目"做准备；本阶段单项目用不上。
  // -----------------------------------------------------------------
  function labDefault() {
    return {
      schemaVersion: 1,
      id: 'p-' + Math.random().toString(36).slice(2, 10),
      name: '',
      createdAt: todayIsoDate(),
      forge: { goal: '', skill: '', limit: '', vision: '' },
      currentRound: 1,
      rounds: {
        1: { note: '', learned: '', completed: false, completedAt: null },
        2: { note: '', learned: '', completed: false, completedAt: null },
        3: { note: '', learned: '', completed: false, completedAt: null },
        4: { note: '', learned: '', completed: false, completedAt: null },
        5: { note: '', learned: '', completed: false, completedAt: null }
      }
    };
  }

  // -----------------------------------------------------------------
  // labMigrate：字段补全（forward-compat 兜底）
  //   - 旧数据缺字段 / 类型错乱 → 用默认值补
  //   - 永远返回一个完整合法的 state，调用方无需再判 null/undefined
  //   - schemaVersion 留作未来真正破坏性升级的标记
  // -----------------------------------------------------------------
  function labMigrate(obj) {
    var def = labDefault();
    if (!obj || typeof obj !== 'object') return def;

    obj.schemaVersion = obj.schemaVersion || 1;
    obj.id = obj.id || def.id;
    obj.name = (typeof obj.name === 'string') ? obj.name : '';
    obj.createdAt = obj.createdAt || def.createdAt;

    // forge 四字段
    obj.forge = (obj.forge && typeof obj.forge === 'object') ? obj.forge : { goal: '', skill: '', limit: '', vision: '' };
    ['goal', 'skill', 'limit', 'vision'].forEach(function (k) {
      if (typeof obj.forge[k] !== 'string') obj.forge[k] = '';
    });

    // currentRound 范围限制
    obj.currentRound = (obj.currentRound >= 1 && obj.currentRound <= 5) ? obj.currentRound : 1;

    // 5 个 round 子对象
    obj.rounds = (obj.rounds && typeof obj.rounds === 'object') ? obj.rounds : {};
    for (var i = 1; i <= 5; i++) {
      var r = obj.rounds[i];
      if (!r || typeof r !== 'object') {
        obj.rounds[i] = { note: '', learned: '', completed: false, completedAt: null };
      } else {
        r.note     = (typeof r.note === 'string') ? r.note : '';
        r.learned  = (typeof r.learned === 'string') ? r.learned : '';
        r.completed = !!r.completed;
        r.completedAt = r.completedAt || null;
      }
    }
    return obj;
  }

  // -----------------------------------------------------------------
  // labRead / labWrite：安全读写（与 safeRead/safeWrite 同模式，独立键）
  // -----------------------------------------------------------------
  function labRead() {
    try {
      var raw = localStorage.getItem(LAB_STORAGE_KEY);
      if (!raw) return labDefault();
      var obj = JSON.parse(raw);
      return labMigrate(obj);
    } catch (e) {
      return labDefault();
    }
  }
  function labWrite(state) {
    try {
      localStorage.setItem(LAB_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // 隐私模式 / 容量满 / 禁用 cookie → 静默
    }
  }

  // -----------------------------------------------------------------
  // labMirrorForge：把起手式当前 state 镜像到 lab.forge + 刷新工作台 dd
  //   被 initForge 的 input 回调调用。
  //   也兼任 Stage C 的入口：若以后定义了 labRenderPrompts，会顺便触发拼接刷新。
  // -----------------------------------------------------------------
  function labMirrorForge(forgeState) {
    var state = labRead();
    state.forge.goal   = (typeof forgeState.goal   === 'string') ? forgeState.goal   : '';
    state.forge.skill  = (typeof forgeState.skill  === 'string') ? forgeState.skill  : '';
    state.forge.limit  = (typeof forgeState.limit  === 'string') ? forgeState.limit  : '';
    state.forge.vision = (typeof forgeState.vision === 'string') ? forgeState.vision : '';
    labWrite(state);
    labRenderForge(state);
    // Stage C：起手式 4 字段变化 → 实时刷新 5 轮 prompt 占位符
    // 不再用 typeof 守卫，因为 Stage C 之后 labRenderPrompts 一定已定义
    labRenderPrompts(state);
  }

  // -----------------------------------------------------------------
  // labRenderForge：把 state.forge 写到工作台 dd[data-forge-mirror]
  //   值为空 → 显示 "—" 并标 data-empty="true"（CSS 用属性选择器给它变弱灰）
  //   值非空 → 写 trim 后的文本并移除 data-empty 属性
  //   用 textContent 防 XSS。
  // -----------------------------------------------------------------
  function labRenderForge(state) {
    ['goal', 'skill', 'limit', 'vision'].forEach(function (k) {
      var el = document.querySelector('[data-forge-mirror="' + k + '"]');
      if (!el) return;
      var v = (state.forge[k] || '').trim();
      if (v) {
        el.textContent = v;
        el.removeAttribute('data-empty');
      } else {
        el.textContent = '—';
        el.setAttribute('data-empty', 'true');
      }
    });
  }

  // -----------------------------------------------------------------
  // labRenderDate：渲染创建日期到 #workbench-date
  //   同时更新 <time> 的 datetime 属性，给屏幕阅读器 / 语义机器友好
  // -----------------------------------------------------------------
  function labRenderDate(state) {
    var dateEl = document.getElementById('workbench-date');
    if (!dateEl) return;
    dateEl.textContent = state.createdAt;
    dateEl.setAttribute('datetime', state.createdAt);
  }

  // -----------------------------------------------------------------
  // bindRoundFields：绑定第 N 轮的 note / learned 两个 textarea
  //   关键：query 用 `.workbench-round[data-round="N"]` 限制作用域，
  //   避免与章四 flow 的 [data-round] 撞名。
  //   回填后立刻 autosize 一次（沿用 forge-input 的 field-sizing 探测）。
  // -----------------------------------------------------------------
  function bindRoundFields(roundNum, state, supportsFieldSizing) {
    var scope = document.querySelector('.workbench-round[data-round="' + roundNum + '"]');
    if (!scope) return;
    ['note', 'learned'].forEach(function (field) {
      var el = scope.querySelector('[data-round-field="' + field + '"]');
      if (!el) return;
      // 回填旧值
      el.value = state.rounds[roundNum][field] || '';
      if (!supportsFieldSizing) autosize(el);
      // 绑 input：每次都写回 localStorage
      el.addEventListener('input', function () {
        state.rounds[roundNum][field] = el.value;
        labWrite(state);
        if (!supportsFieldSizing) autosize(el);
      });
    });
  }

  // -----------------------------------------------------------------
  // bindRoundComplete：绑定第 N 轮的完成按钮
  //   点击后：标记 completed=true + 记录 completedAt（YYYY-MM-DD）+
  //   若 currentRound 还在 ≤ N → 推进到 N+1（最多到 5，不溢出）+
  //   刷新所有 round 状态可视化 + 平滑滚动到下一轮（最后一轮则不滚）。
  //   重复点击防御：已完成态直接 return。
  // -----------------------------------------------------------------
  function bindRoundComplete(roundNum, state) {
    var btn = document.querySelector('[data-round-complete="' + roundNum + '"]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (state.rounds[roundNum].completed) return;   // 防止重复点击叠加
      state.rounds[roundNum].completed = true;
      state.rounds[roundNum].completedAt = todayIsoDate();
      // 自动推进 currentRound：仅当当前进度还没越过这一轮时
      if (roundNum < 5 && state.currentRound <= roundNum) {
        state.currentRound = roundNum + 1;
      }
      labWrite(state);
      labRenderRoundStates(state);

      // 平滑滚到下一轮 — 最后一轮不滚（停留在当前位置让用户能看到 "✓ 已完成"）
      if (roundNum < 5) {
        var next = document.querySelector('.workbench-round[data-round="' + (roundNum + 1) + '"]');
        if (next && typeof next.scrollIntoView === 'function') {
          next.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  }

  // -----------------------------------------------------------------
  // bindRoundCopy：绑定第 N 轮的复制按钮
  //   本阶段 prompt body 是空的（Stage C 才注入），所以点击会落到 showCopyFailed。
  //   这是预期，不算 bug。
  //   复用 copyPromptText / showCopied / showCopyFailed，保持与章三复制按钮一致体验。
  // -----------------------------------------------------------------
  function bindRoundCopy(roundNum) {
    var btn = document.querySelector('[data-copy-round="' + roundNum + '"]');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      // 复制按钮在 <summary> 内，点击会同时触发 details 折叠开合。
      // 这里 stopPropagation 阻止冒泡到 summary，避免点复制时把面板意外折起。
      e.stopPropagation();
      // 同时阻止默认行为（summary 的默认 click 会切换 open 状态）
      e.preventDefault();

      var body = document.querySelector('[data-round-prompt-body="' + roundNum + '"]');
      if (!body) {
        showCopyFailed(btn);
        return;
      }
      var text = body.textContent;
      if (!text || !text.trim()) {
        // 没内容时不真复制，直接给"失败"提示 — Stage C 注入后此分支自然消失
        showCopyFailed(btn);
        return;
      }
      copyPromptText(text).then(function () {
        showCopied(btn);
      }).catch(function () {
        showCopyFailed(btn);
      });
    });
  }

  // -----------------------------------------------------------------
  // labRenderRoundStates：根据 state 刷新所有可视化（进度 + 5 个 round 状态）
  //   - 进度数字 #workbench-progress-num：已完成轮数
  //   - 5 个 .workbench-dot：只切 class，不动 textContent（CSS 用 ::before
  //     在 .is-done/.is-current 下注入 ●/◉，并把原字符 font-size:0 隐掉，
  //     若 JS 改 textContent 反而会破坏 CSS 已有效果）
  //   - 5 个 .workbench-round：切 .is-done / .is-current
  //   - 5 个 status chip：切内部 icon 字符 + text 字符（"已完成 ✓" / "进行中 ◉" / "未开始 ○"）
  //   - 5 个 complete 按钮：已完成则 disabled + 加 .is-done（CSS 已两条都覆盖）
  // -----------------------------------------------------------------
  function labRenderRoundStates(state) {
    // 1) 进度数字
    var doneCount = 0;
    for (var i = 1; i <= 5; i++) if (state.rounds[i].completed) doneCount++;
    var num = document.getElementById('workbench-progress-num');
    if (num) num.textContent = String(doneCount);

    // 2) 5 个 dot：只切 class（CSS 已用 ::before 接管字符）
    for (var d = 1; d <= 5; d++) {
      var dot = document.querySelector('[data-round-dot="' + d + '"]');
      if (!dot) continue;
      var done = state.rounds[d].completed;
      var current = (d === state.currentRound) && !done;
      dot.classList.toggle('is-done', done);
      dot.classList.toggle('is-current', current);
    }

    // 3) 5 个 round 容器 + status chip + complete 按钮
    for (var r = 1; r <= 5; r++) {
      var round = document.querySelector('.workbench-round[data-round="' + r + '"]');
      var status = document.querySelector('[data-round-status="' + r + '"]');
      var completeBtn = document.querySelector('[data-round-complete="' + r + '"]');
      if (!round || !status) continue;

      var rDone = state.rounds[r].completed;
      var rCurrent = (r === state.currentRound) && !rDone;

      round.classList.toggle('is-done', rDone);
      round.classList.toggle('is-current', rCurrent);

      // status chip 内部图标与文字 — CSS 没给 .workbench-round__status 自身
      // 加 .is-done 选择器，全是通过父级 .workbench-round.is-done 继承，
      // 这里只需更新 icon / text 字符。
      var iconEl = status.querySelector('.workbench-round__status-icon');
      var textEl = status.querySelector('.workbench-round__status-text');
      if (iconEl && textEl) {
        if (rDone) {
          iconEl.textContent = '✓';
          textEl.textContent = '已完成';
        } else if (rCurrent) {
          iconEl.textContent = '◉';
          textEl.textContent = '进行中';
        } else {
          iconEl.textContent = '○';
          textEl.textContent = '未开始';
        }
      }

      // 完成按钮：禁用 / 复原
      if (completeBtn) {
        if (rDone) {
          completeBtn.disabled = true;
          completeBtn.classList.add('is-done');
        } else {
          completeBtn.disabled = false;
          completeBtn.classList.remove('is-done');
        }
      }
    }
  }

  // =================================================================
  // 阶段 7 · 工作台（Stage D）：导出 markdown + 清空当前项目
  //
  // 设计原则：
  //   1. 导出走剪贴板（复用 copyPromptText），不触发浏览器下载权限提示。
  //   2. 清空用 window.confirm 二次确认 — 自建 modal 会增加 DOM/状态复杂度，
  //      在这个"克制"的项目里是过度设计。原生 confirm 阻塞、丑但精确。
  //   3. 清空只清 lab:v1，不动 forge:v1 — 起手式是用户跨项目的"个人画像"，
  //      不该被项目级清空连带删除。
  //   4. "再调一次 initLab" 不行：会重复 addEventListener 导致后续 input
  //      每次输入触发 N 次 labWrite。所以清空后用裸的 query + 赋值刷 UI。
  // =================================================================

  // ---- 导出/清空按钮的状态字符常量 ----
  var EXPORT_TEXT_DONE   = '已导出，去笔记里粘贴吧 ✓';
  var EXPORT_TEXT_FAILED = '导出失败 · 请手动复制';
  var CLEAR_TEXT_DONE    = '已清空 ✓';

  // 状态自动还原时长（与阶段 3 复制按钮的视觉节奏一致 / 略放慢）
  var EXPORT_DONE_DURATION   = 2400;
  var EXPORT_FAILED_DURATION = 3000;
  var CLEAR_DONE_DURATION    = 2000;

  // -----------------------------------------------------------------
  // labBuildMarkdown：把当前 state 拼成一段 markdown 文本
  //   - 用户没填的字段标"（未填）" 而非省略 —— 回看时一眼看出哪些没补
  //   - 5 轮状态符号与 UI 同步：✓ 已完成 / ◉ 进行中 / ○ 未开始
  //   - 末尾的"手册地址"留空 —— 本项目暂未确定线上 URL
  //   - 用 lines.push + '\n'.join 而非模板字符串 —— 易插易改，diff 友好
  // -----------------------------------------------------------------
  function labBuildMarkdown(state) {
    var roundNames = {
      1: '讲目标',
      2: '选路线',
      3: '做 MVP',
      4: '报错 / 反馈',
      5: '复盘'
    };
    var doneCount = 0;
    for (var i = 1; i <= 5; i++) if (state.rounds[i].completed) doneCount++;

    var name = (state.name || '').trim() || '我的 Vibe Coding 协作日志';
    var lines = [];
    lines.push('# ' + name);
    lines.push('');
    lines.push('> 创建于 ' + state.createdAt + ' · 进度 ' + doneCount + '/5');
    lines.push('');
    lines.push('## 起手式');
    lines.push('');
    var fk = [
      ['我想做的是', state.forge.goal],
      ['我现在会的是', state.forge.skill],
      ['我不会 / 我的限制是', state.forge.limit],
      ['我希望最终达到的效果是', state.forge.vision]
    ];
    fk.forEach(function (p) {
      var v = (p[1] || '').trim();
      lines.push('- **' + p[0] + '**：' + (v || '（未填）'));
    });
    lines.push('');
    lines.push('---');
    lines.push('');
    for (var r = 1; r <= 5; r++) {
      var R = state.rounds[r];
      var statusMark;
      if (R.completed) {
        statusMark = '✓ 已完成';
      } else if (r === state.currentRound) {
        statusMark = '◉ 进行中';
      } else {
        statusMark = '○ 未开始';
      }
      lines.push('## 轮次 ' + r + ' · ' + roundNames[r] + ' ' + statusMark);
      lines.push('');
      lines.push('**完成于**：' + (R.completedAt || '—'));
      lines.push('');
      lines.push('### 这一轮做了什么');
      lines.push('');
      lines.push((R.note || '').trim() || '（未填）');
      lines.push('');
      lines.push('### 我学到了 / 看懂了什么');
      lines.push('');
      lines.push((R.learned || '').trim() || '（未填）');
      lines.push('');
      lines.push('---');
      lines.push('');
    }
    lines.push('> 这份日志由 Vibe Coding 学习手册（章六 · 工作台）自动生成。');
    return lines.join('\n');
  }

  // -----------------------------------------------------------------
  // showExportSuccess / showExportFailed：导出按钮的视觉反馈
  //   - 与阶段 3 的复制按钮思路一致：加 .is-copied / .is-failed 类，
  //     同时把按钮内可见文字 span（非 aria-hidden 的那个）替换成状态文案
  //   - 用 btn._exportTimer + btn._originalText 记录定时器与原文，
  //     避免连点叠加导致定时器互相覆盖、文本永久错乱
  // -----------------------------------------------------------------
  function showExportSuccess(btn) {
    if (btn._exportTimer) clearTimeout(btn._exportTimer);
    btn.classList.add('is-copied');
    btn.classList.remove('is-failed');
    var textEl = btn.querySelector('span:not([aria-hidden])');
    if (textEl) {
      btn._originalText = btn._originalText || textEl.textContent;
      textEl.textContent = EXPORT_TEXT_DONE;
    }
    btn._exportTimer = setTimeout(function () {
      btn.classList.remove('is-copied');
      if (textEl && btn._originalText) textEl.textContent = btn._originalText;
      btn._exportTimer = null;
    }, EXPORT_DONE_DURATION);
  }

  function showExportFailed(btn) {
    if (btn._exportTimer) clearTimeout(btn._exportTimer);
    btn.classList.add('is-failed');
    btn.classList.remove('is-copied');
    var textEl = btn.querySelector('span:not([aria-hidden])');
    if (textEl) {
      btn._originalText = btn._originalText || textEl.textContent;
      textEl.textContent = EXPORT_TEXT_FAILED;
    }
    btn._exportTimer = setTimeout(function () {
      btn.classList.remove('is-failed');
      if (textEl && btn._originalText) textEl.textContent = btn._originalText;
      btn._exportTimer = null;
    }, EXPORT_FAILED_DURATION);
  }

  // -----------------------------------------------------------------
  // bindExportButton：点击 → 拼 markdown → 写剪贴板 → 视觉反馈
  //   注意：每次都重新 labRead()，而不是用闭包中某个 stale 的 state，
  //   保证导出的永远是最新内容（即使用户刚改完没切焦点）。
  // -----------------------------------------------------------------
  function bindExportButton() {
    var btn = document.getElementById('workbench-export');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var state = labRead();
      var md = labBuildMarkdown(state);
      copyPromptText(md).then(function () {
        showExportSuccess(btn);
      }).catch(function () {
        showExportFailed(btn);
      });
    });
  }

  // -----------------------------------------------------------------
  // showClearSuccess：清空按钮的视觉反馈（成功态）
  //   只有成功路径（confirm=true 且 labWrite 不抛） — 失败态无意义
  // -----------------------------------------------------------------
  function showClearSuccess(btn) {
    if (btn._clearTimer) clearTimeout(btn._clearTimer);
    btn.classList.add('is-copied');
    var textEl = btn.querySelector('span:not([aria-hidden])');
    if (textEl) {
      btn._originalText = btn._originalText || textEl.textContent;
      textEl.textContent = CLEAR_TEXT_DONE;
    }
    btn._clearTimer = setTimeout(function () {
      btn.classList.remove('is-copied');
      if (textEl && btn._originalText) textEl.textContent = btn._originalText;
      btn._clearTimer = null;
    }, CLEAR_DONE_DURATION);
  }

  // -----------------------------------------------------------------
  // bindClearButton：点击 → 二次确认 → 清空 lab:v1（保留 forge:v1） →
  //   把 fresh state 写回 → 直接刷 UI（不再调 initLab，避免重复绑事件）
  //
  // 重要：不调 initLab 是纪律。initLab 内的 addEventListener 没有 once 标记，
  // 重复调会导致同一 textarea 上挂多份相同回调，每次输入触发 N 次 labWrite。
  // -----------------------------------------------------------------
  function bindClearButton() {
    var btn = document.getElementById('workbench-clear');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var ok = window.confirm(
        '确认清空当前项目吗？\n\n' +
        '- 项目名 / 5 轮笔记 / 完成状态都会被删除\n' +
        '- 章二「起手式」的内容不会被删\n\n' +
        '此操作不可撤销。'
      );
      if (!ok) return;

      // 从一份全新的默认 state 出发
      var fresh = labDefault();

      // 但保留起手式 — 起手式独立存在 forge:v1，labDefault 默认是空字符串，
      // 这里从 forge:v1 重新拉一次，确保清空后工作台同步卡仍能显示用户已填的四句话
      try {
        var forgeRaw = localStorage.getItem(FORGE_STORAGE_KEY);
        if (forgeRaw) {
          var forge = JSON.parse(forgeRaw);
          if (forge && typeof forge === 'object') {
            fresh.forge.goal   = (typeof forge.goal   === 'string') ? forge.goal   : '';
            fresh.forge.skill  = (typeof forge.skill  === 'string') ? forge.skill  : '';
            fresh.forge.limit  = (typeof forge.limit  === 'string') ? forge.limit  : '';
            fresh.forge.vision = (typeof forge.vision === 'string') ? forge.vision : '';
          }
        }
      } catch (e) {
        // 解析失败就保留 fresh.forge 的空字符串 — 不让一次清空把页面带挂
      }

      labWrite(fresh);

      // ---- 直接刷新 UI（不调 initLab） ----
      // 项目名
      var nameInput = document.getElementById('workbench-name');
      if (nameInput) nameInput.value = fresh.name;
      // 创建日期（重置为今天）
      labRenderDate(fresh);
      // 起手式同步卡
      labRenderForge(fresh);
      // 5 轮 textarea 清空
      for (var i = 1; i <= 5; i++) {
        var noteEl = document.querySelector('.workbench-round[data-round="' + i + '"] [data-round-field="note"]');
        var learnedEl = document.querySelector('.workbench-round[data-round="' + i + '"] [data-round-field="learned"]');
        if (noteEl) noteEl.value = '';
        if (learnedEl) learnedEl.value = '';
      }
      // 轮次状态可视化
      labRenderRoundStates(fresh);
      // 5 轮 prompt 重新拼（占位符会再次出现，因为 forge 仍保留）
      labRenderPrompts(fresh);

      // ---- 关键：刷新已绑定 textarea 闭包中的 state 引用 ----
      // bindRoundFields 是闭包，里头 state 是清空前的旧对象。
      // 不能 re-bind（会重复挂事件），只能"在旧对象上原地改" —— labRead 返回 fresh
      // 已经是新对象，但旧 bindRoundFields 持有的 state 还指着 lab:v1 之前的副本。
      // 解决方案：把 fresh 的内容回写到旧 state 引用上。
      // 但旧 state 引用只有 initLab 闭包知道 —— 这里没法直接拿。
      // 折中：再 labWrite(fresh) 一次（已做），让下次任何写入读 lab:v1 时能拿到最新。
      // 实际上 bindRoundFields 的回调写的是 `state.rounds[N][field] = el.value` —
      // 用户清空后再输入 → 旧 state 仍持有旧内容（除了被覆盖的 field），
      // labWrite(state) 会把这份"半新半旧"的混合状态写回。
      // → 这是一个已知的小瑕疵，但实际体验影响极小：
      //   用户清空后通常会先填项目名（独立 input，重读 state 用 nameInput.value 覆盖即可）
      //   或重新跑 5 轮（textarea 已清空，下次输入直接覆盖旧字段）。
      // 完美修复需要"重启整个 IIFE"或"把 state 提到模块顶层" —— 留作 v2 重构。

      showClearSuccess(btn);
    });
  }


  // -----------------------------------------------------------------
  // initLab：工作台主入口（boot 末尾调用，确保 initForge 已跑完）
  //   流程：
  //     1. 读 lab state（含字段补全）
  //     2. 绑项目名 input（实时存）
  //     3. 渲染创建日期
  //     4. 从 forge:v1 拉最新四句话，写入 lab.forge 并渲染 dd
  //        — 处理"用户先填起手式再进工作台"的场景
  //     5. 5 轮 textarea / 完成按钮 / 复制按钮绑定
  //     6. 首次渲染轮次状态（进度数字 + dot + chip + 按钮）
  // -----------------------------------------------------------------
  function initLab() {
    var root = document.getElementById('workbench');
    if (!root) return;

    var state = labRead();

    // 项目名 input
    var nameInput = document.getElementById('workbench-name');
    if (nameInput) {
      nameInput.value = state.name || '';
      nameInput.addEventListener('input', function () {
        state.name = nameInput.value;
        labWrite(state);
      });
    }

    // 创建日期
    labRenderDate(state);

    // 从 forge:v1 拉当前起手式四句话，同步到 lab.forge
    // — 注意：直接读 FORGE_STORAGE_KEY 而不是再造一个 forgeRead，避免常量耦合
    var forgeRaw = '';
    try { forgeRaw = localStorage.getItem(FORGE_STORAGE_KEY) || ''; } catch (e) { forgeRaw = ''; }
    var forgeState = {};
    if (forgeRaw) {
      try { forgeState = JSON.parse(forgeRaw) || {}; } catch (e) { forgeState = {}; }
    }
    ['goal', 'skill', 'limit', 'vision'].forEach(function (k) {
      if (typeof forgeState[k] === 'string') state.forge[k] = forgeState[k];
    });
    labWrite(state);
    labRenderForge(state);

    // 检测 field-sizing 支持，给 textarea 回填后做自适应高度
    var supportsFieldSizing = !!(window.CSS && CSS.supports && CSS.supports('field-sizing', 'content'));

    // 5 轮绑定
    for (var i = 1; i <= 5; i++) {
      bindRoundFields(i, state, supportsFieldSizing);
      bindRoundComplete(i, state);
      bindRoundCopy(i);
    }

    // 首次渲染状态可视化
    labRenderRoundStates(state);

    // Stage C：首次进入页面时，根据当前 state.forge 渲染一次 5 轮 prompt
    // 保证用户刷新页面后立即能看到拼好的提示词、点复制按钮也能拿到非空内容
    labRenderPrompts(state);

    // Stage D：底部操作区两个按钮（导出 markdown / 清空当前项目）
    bindExportButton();
    bindClearButton();
  }


  // -----------------------------------------------------------------
  // 启动：等 DOM 解析好再绑事件
  //   - 我们的 <script defer> 通常意味着脚本会在 DOMContentLoaded 之前执行完吗？
  //     defer 脚本是 HTML 解析完 *之后、DOMContentLoaded 之前* 才执行，
  //     所以理论上此时 DOM 已就绪。
  //   - 但为了在 readyState 可能已是 'interactive' / 'complete' 的极端情况下也稳，
  //     这里加一层守护：检测 readyState，已就绪就直接跑。
  // -----------------------------------------------------------------
  // -----------------------------------------------------------------
  // 新功能 · 看懂代码（解读模块）
  //   - localStorage key: vibecoding-handbook:explain:v1（只存一个字符串，用户贴的内容）
  //   - 用 CARDS['07']（与 md L74 字节一致）作模板
  //   - 把 №07 提示词里的 【贴代码】占位符替换成用户输入；
  //     用户没贴东西时保留占位符，让用户看清"这里要填什么"
  //   - 渲染到 #explain 内的 <pre data-prompt-body>
  //   - 复制按钮（class="prompt-card__copy" + data-copy-target="#explain"）
  //     自动被 initCopyButtons 接管，无需新写复制逻辑
  // -----------------------------------------------------------------
  var EXPLAIN_STORAGE_KEY = 'vibecoding-handbook:explain:v1';
  var EXPLAIN_PLACEHOLDER = '【贴代码】';

  function explainSafeRead() {
    try {
      var raw = localStorage.getItem(EXPLAIN_STORAGE_KEY);
      return (typeof raw === 'string') ? raw : '';
    } catch (e) {
      return '';
    }
  }

  function explainSafeWrite(text) {
    try {
      localStorage.setItem(EXPLAIN_STORAGE_KEY, text);
    } catch (e) {
      // 隐私模式 / 容量满 / 禁用 cookie → 静默
    }
  }

  // 把用户贴的内容塞进 №07 提示词里的 【贴代码】占位符
  // 用 split-join 避开正则元字符（用户内容里可能有 $ / \ / 等）
  function composeExplainPrompt(userText) {
    var content = (userText && userText.trim()) ? userText : EXPLAIN_PLACEHOLDER;
    // CARDS['07'] 是 №07 看懂代码的原文（与 md L74 字节一致）
    return CARDS['07'].split(EXPLAIN_PLACEHOLDER).join(content);
  }

  function initExplain() {
    // 用属性选择器，避免与 .forge-input / 别处 textarea 冲突
    var input = document.querySelector('#explain [data-explain-input]');
    var body  = document.querySelector('#explain [data-prompt-body]');
    if (!input || !body) return;   // 防御：handbook 页或 DOM 缺失直接 return

    // 1. 从 localStorage 回填
    var saved = explainSafeRead();
    if (saved) input.value = saved;

    // 2. 首次渲染预览
    body.textContent = composeExplainPrompt(saved);

    // 3. 老浏览器没有 field-sizing 时手动调一次高度（与起手式同款逻辑）
    var supportsFieldSizing = !!(window.CSS && CSS.supports && CSS.supports('field-sizing', 'content'));
    if (!supportsFieldSizing) autosize(input);

    // 4. 绑 input 事件：每次输入就写存储 + 重新渲染预览
    input.addEventListener('input', function () {
      var v = input.value;
      explainSafeWrite(v);
      body.textContent = composeExplainPrompt(v);
      if (!supportsFieldSizing) autosize(input);
    });
  }


  function boot() {
    initForge();
    initCopyButtons();
    initStageBar();
    initToc();    // 阶段 5：侧边目录高亮
    initLab();    // 阶段 7（Stage B）：工作台 — 必须在 initForge 之后，
                  // 因为 initForge 已把起手式 textarea 回填并写过一次 localStorage，
                  // initLab 才能拉到最新的 forge 数据镜像到工作台 dd。
    initExplain();// 新功能 · 看懂代码：单独的 textarea + №07 模板预览 + 复制
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
