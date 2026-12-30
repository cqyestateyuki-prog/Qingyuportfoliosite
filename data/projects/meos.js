// meos
// 事实出处:/Users/qingyu/Desktop/MEOS/ (README.md、docs/implementation-scope.md、docs/design-system.md、
// docs/planning/core-principles.md、docs/planning/v3.2/ME_OS_v3_2_1_Possibility_System_Design_Bible.md、
// meos/static/meos-tokens.css、tests/ 359 项自动化测试、docs/reviews/ 29 份核心送审单、34 个 Python 模块、16 项自定义技能)。
// 隐私红线:所有配图均由隔离临时库 + 合成英文样本生成,绝不包含任何私人对话、私人记忆或敏感世界名称。
export const meos = {
  id: 'meos',
  year: '2026',
  featured: true,
  order: 4, // Selected Work · 第 4 位(Kbaso、GBK Parts、HexaEdge、ME OS)
  skipTheater: true,

  title: { en: 'ME OS', zh: 'ME OS' },
  subtitle: {
    en: 'A next-generation framework for a personal AI companion, built around subtractive design and human possibility',
    zh: '面向新时代的个人超级 AI 伙伴框架：以减法交互拓展人的想象与创造边界',
  },
  categories: ['AI', 'Product Design', 'UIUX'],
  tags: ['Personal AI OS', 'Agentic UX', 'Local-First', 'Human-in-the-Loop', 'Design System', 'MCP'],
  techTags: ['#Python Stdlib', '#SQLite', '#Vanilla JS/CSS', '#Local MCP', '#AES-256', '#Claude Code'],

  thumbnail: '/media/projects/meos/meos-hero.png',
  heroImage: '/media/projects/meos/meos-hero.png',

  brief: {
    en: 'ME OS is a [[next-generation framework for a personal AI companion]], rethinking how humans think, learn, and create alongside AI beyond apps and chat boxes. I designed the [[Water-Drop Compass interface]] to replace cluttered dashboards with one calm canvas across life worlds, and built the local-first stack solo so your companion stays private and evolves with you.',
    zh: 'ME OS 是一套[[面向新时代的个人超级 AI 伙伴框架]]，重新定义人在应用与聊天框之外，如何与 AI 共同思考、学习与创造。我独立设计了「[[水滴罗盘]]」减法界面，以一张安静画布串联各个生活与创作世界，并完成本机全栈落地，让这位专属伙伴在保护隐私的前提下随你持续生长。',
  },

  meta: {
    role: 'Product Designer & Design Engineer',
    duration: 'Oct 2026 – Present',
    team: 'Solo Designer & Builder',
    stack: 'Python Stdlib · SQLite · Vanilla JS/CSS · Local stdio MCP · AES-256',
  },

  domain: [
    { en: 'Personal AI Companion Framework', zh: '个人 AI 伙伴框架' },
    { en: 'Local-First · Agent UX', zh: '本机优先 · 智能体交互' },
    { en: 'Subtractive Interface Design', zh: '减法交互与设计系统' },
  ],
  form: [
    { en: 'Product Design', zh: '产品设计' },
    { en: 'Design Engineering', zh: '设计工程' },
    { en: 'Design System', zh: '设计系统' },
    { en: 'AI Architecture', zh: 'AI 架构' },
  ],
  collaborators: [],

  colors: {
    heroGradient: 'linear-gradient(135deg, #0a0d21 0%, #2b245c 52%, #6c50b8 100%)',
    subtitleGradient: 'linear-gradient(135deg, #6c50b8 0%, #a694ff 100%)',
    underlineGradient: 'linear-gradient(135deg, #6c50b8 0%, #76c6ff 100%)',
    textHighlightColor: '#6c50b8',
    darkColor: '#1b1833',
    lightColor: '#a694ff',
  },

  overview: {
    whyIBuild: {
      en: 'Good AI should do more than mirror who you already are. I built ME OS around one premise: [[let human possibilities expand while the interface disappears]].',
      zh: '好的 AI 不该只越来越像过去的你，而应帮你不断突破既有边界。我打造 ME OS 只为验证一件事：[[让人的可能性持续扩展，让工具界面逐渐隐去]]。',
    },
  },

  sections: [
    {
      id: 'the-problem',
      title: 'The Problem',
      sectionTag: 'The Problem',
      mainTitle: {
        en: 'Personal AI Forgets Your Context or Rewrites It Without Asking',
        zh: '个人 AI 记忆碎片化与黑盒画像改写，导致长期思考难以沉淀与复用',
      },
      briefContent: {
        en: 'After years of working across ChatGPT, Claude, notes, and folders, my best ideas were stranded in linear chat logs with no reliable way back to the original wording. Meanwhile, commercial "memory" features quietly saved summaries I never approved, while early prototypes piled up sidebars and widgets that crowded out thinking. [[A personal AI system fails when convenience erases authorship and privacy boundaries.]]',
        zh: '多年跨 ChatGPT、Claude 与本地笔记的思考散落在无数线性聊天记录中，既无法按主题回溯原话出处，也难以持续生长；而商用记忆功能往往未经确认就静默写入摘要，早期原型又因堆砌侧栏与卡片造成严重干扰。[[当便捷性抹掉内容出处与权限边界时，个人 AI 系统便失去了长期信任基础。]]',
      },
      challenge: {
        en: 'How might we turn years of scattered AI conversations into a calm personal operating system where every memory stays traceable, scoped, and human-approved?',
        zh: '如何将多年散落的对话与想法重组为克制的个人计算系统，让每一条记忆都可追溯、分边界且始终由人掌握确认权？',
      },
      icon: '🧭',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/meos/sections/s01-problem.png',
          labelInImage: true,
          alt: 'Three failures of personal AI and three ME OS design invariants',
          caption: {
            en: 'Three structural failure modes in current personal AI tools, paired with the architectural invariants ME OS enforces.',
            zh: '当前个人 AI 工具的三类结构性失灵，以及 ME OS 在架构层确立的三条硬约束。',
          },
        },
      ],
    },

    {
      id: 'subtractive-interface',
      title: 'Subtractive Design',
      sectionTag: 'Design Iteration',
      mainTitle: {
        en: 'Cutting a Three-Column Dashboard Down to One Living Compass',
        zh: '践行减法设计：将三栏重型仪表盘收敛为单画布「水滴罗盘」',
      },
      briefContent: {
        en: 'My v2.7 prototype looked familiar: a 15-item left sidebar, a top search bar, a center feed, and a permanent AI sidebar on the right. Using it daily proved the flaw immediately. Every module fought for attention before a single thought formed. In Design Kit 4.0, I deleted the left sidebar, tucked the AI Inspiration Mirror out of sight until summoned, and centered the home screen on [[one floating water-drop navigation pill and an 8-World compass orbiting ME]].',
        zh: 'v2.7 原型沿用了经典三栏结构：左侧 15 项导航、顶部搜索栏、中部信息流与右侧常驻 AI 面板。高频自用很快暴露了问题——还没开始思考，各模块已在争抢注意力。在 Design Kit 4.0 迭代中，我彻底砍掉左侧栏，将 AI 灵感镜设为默认收起，首页仅保留[[顶部悬浮水滴导航、左侧当日焦点与环绕 ME 的八世界罗盘]]。',
      },
      icon: '💧',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/meos/sections/s02-subtractive.png',
          labelInImage: true,
          alt: 'Before and after comparison from v2.7 dashboard to Design Kit 4.0 Water-Drop Compass',
          caption: {
            en: 'Real evolution from the v2.7 three-column dashboard to Design Kit 4.0. All screenshots use synthetic demo worlds.',
            zh: '从 v2.7 三栏仪表盘到 Design Kit 4.0 水滴罗盘的真实演进（界面采用隔离合成演示数据）。',
          },
        },
      ],
    },

    {
      id: 'memory-and-consent',
      title: 'Memory & Trust',
      sectionTag: 'Agentic UX & Privacy',
      mainTitle: {
        en: 'Four-Layer Truth Separation With Explicit Pre-Send Consent',
        zh: '建立四层记忆隔离与发送前源码预览门禁，杜绝模型静默改写个人事实',
      },
      briefContent: {
        en: 'AI output should never silently become personal fact. I split ME OS storage into four strict layers: verbatim imported transcripts (preserving timestamps, author roles, and conversation branches), AI candidate drafts, human-confirmed memory, and message-level citations. Before any cloud model call runs, the [[AI Inspiration Mirror displays every retrieved excerpt with per-item toggles]], excludes assistant phrasing by default, and enforces a [[hard local_only world lock]] across search, digests, profile generation, and MCP.',
        zh: '模型输出绝不能自动成为个人事实。我在底层严格切分四层数据：保留角色与分支的原始对话、AI 提炼的候选草稿、本人确认的正式记忆，以及定位至具体消息 ID 的出处引用。每次请求云端模型前，[[灵感镜均展示可逐条勾选的原文摘录]]，默认隔离助手措辞；开启[[仅本机（local_only）硬锁]]的世界在检索、复盘、画像与 MCP 全链路被后端强制拦截外发。',
      },
      icon: '🛡️',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/meos/sections/s03-memory-trust.png',
          labelInImage: true,
          alt: 'Four-layer memory pipeline, world permission matrix, and AI Inspiration Mirror consent preview',
          caption: {
            en: 'Every world carries independent search, local_only, and cross-world AI permissions. Users inspect exact excerpts before anything leaves localhost.',
            zh: '每个世界独立配置检索、仅本机与跨世界引用权限；确认发送前可逐条核验将要外发的原话。',
          },
        },
      ],
    },

    {
      id: 'design-system',
      title: 'Design Kit 4.0',
      sectionTag: 'Design System',
      mainTitle: {
        en: 'One Token Grammar Powering Morning Mist and Deep Space',
        zh: '构建单套设计令牌体系：支撑「晨雾」与「深空」双主题冷玻璃水滴语言',
      },
      briefContent: {
        en: 'Both daylight writing and late-night reflection share one semantic CSS token file (`meos-tokens.css`) using RGB triplets, an 8px spacing grid, and a strict 4-step typographic scale. I separated visual surfaces into three physical tiers: [[an ambient gradient base, calm 760–860px paper reading sheets, and cold-glass water-drop controls]] with top-left specular highlights. Eight jewel-tone hues map strictly to World identity, keeping decorative color out of prose.',
        zh: '日间阅读书写（「晨雾」）与深夜沉思（「深空」）共用同一套基于 RGB 三元组的语义令牌（`meos-tokens.css`）、8px 间距网格与 4 级字阶。我将界面划分为三层物理材质：[[环境渐变底面、760–860px 纸面内容层、以及带左上高光的冷玻璃水滴交互层]]；八种宝石色仅用于标识不同世界归属，严禁侵入正文干扰阅读。',
      },
      icon: '✨',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/meos/sections/s04-themes-system.png',
          labelInImage: true,
          alt: 'Morning Mist and Deep Space themes alongside 8 world jewel tokens, surface layers, and typography scale',
          caption: {
            en: 'Semantic tokens switch seamlessly between Mist and Deep Space while keeping contrast, hierarchy, and World color coding consistent.',
            zh: '语义令牌在晨雾与深空之间无缝切换，保持一致的层级、对比度与世界色相映射。',
          },
        },
      ],
    },

    {
      id: 'engineering-and-guardrails',
      title: 'Engineering & Impact',
      sectionTag: 'Engineering & AI Discipline',
      mainTitle: {
        en: 'Zero-Dependency Local Stack, Local MCP, and Write-Review Discipline',
        zh: '零依赖本机全栈落地、本机 MCP 互通与核心层写审分离工程闭环',
      },
      briefContent: {
        en: 'To keep personal archives durable for decades, ME OS runs locally on `127.0.0.1` using [[34 Python standard-library modules, SQLite, and vanilla JS/CSS]] with zero frontend build step and optional AES-256 + HMAC-SHA256 encrypted backups. A built-in [[local stdio MCP server]] exposes only confirmed, non-locked memory to external coding agents while restricting AI writes to drafts. Every change to storage, retrieval, or permissions passes a formal write-review template and pre-commit hygiene hook, totaling [[29 core architecture reviews, 16 custom agent skills, and 359 automated tests]].',
        zh: '为保证个人思想档案具备跨年代可迁移性，ME OS 坚持零外部框架依赖，仅用 [[34 个 Python 标准库模块、SQLite 与原生 JS/CSS]] 运行于本机 `127.0.0.1`，并支持 AES-256 + HMAC-SHA256 口令加密备份。内置[[本机 stdio MCP 服务]]仅向外部智能体开放已确认且非锁定的记忆，任何写入均落为草稿待审核。存储、检索与权限改动一律走独立上下文审查与提交前门禁，累计沉淀 [[29 份核心架构送审单、16 项自定义智能体技能与 359 项自动化测试]]。',
      },
      icon: '⚙️',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/meos/sections/s05-engineering.png',
          labelInImage: true,
          alt: 'Verified ME OS engineering metrics and local-first architecture diagram',
          caption: {
            en: 'All counts verified directly from the ME OS repository. Private archives stay strictly on disk and never enter shared configs or tests.',
            zh: '所有工程数据均直接核验自 ME OS 代码库；私人档案严禁进入共享配置、测试与提交记录。',
          },
        },
      ],
    },
  ],
};
