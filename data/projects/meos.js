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
    zh: '面向 AI 原生时代的个人超级伙伴框架：让个人计算围绕人的世界持续生长',
  },
  categories: ['AI', 'Product Design', 'UIUX'],
  tags: ['Personal AI OS', 'Agentic UX', 'Local-First', 'Human-in-the-Loop', 'Design System', 'MCP'],
  techTags: ['#Python Stdlib', '#SQLite', '#Vanilla JS/CSS', '#Local MCP', '#AES-256', '#Claude Code'],

  thumbnail: '/media/projects/meos/meos-hero.png',
  heroImage: '/media/projects/meos/meos-hero.png',

  brief: {
    en: 'ME OS is a [[next-generation framework for a personal AI companion]], rethinking how humans think, learn, and create alongside AI beyond apps and chat boxes. I designed the [[Water-Drop Compass interface]] to replace cluttered dashboards with one calm canvas across life worlds, and built the local-first stack solo so your companion stays private and evolves with you.',
    zh: 'ME OS 是一套[[面向 AI 原生时代的个人超级伙伴框架]]，让个人计算从「文件夹与聊天框的被动工具」进化为「围绕人的世界持续生长的智能环境」。我独立定义了「[[水滴罗盘]]」减法交互与设计系统，并完成本机全栈与 MCP 架构落地，让 AI 伙伴在严格隐私边界下与你共同思考、学习与创造。',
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
      zh: '真正有价值的个人 AI，不应只做迎合偏好的复读机，而应帮人不断突破认知与创造边界。ME OS 的设计核心只有一条：[[让人的创造可能性持续扩展，让工具界面逐渐隐去]]。',
    },
  },

  sections: [
    {
      id: 'the-problem',
      title: 'The Problem',
      sectionTag: 'The Problem',
      mainTitle: {
        en: 'Personal AI Forgets Your Context or Rewrites It Without Asking',
        zh: '传统应用与线性聊天框造成上下文割裂，个人 AI 在高频使用中沦为信息噪音',
      },
      briefContent: {
        en: 'After years of working across ChatGPT, Claude, notes, and folders, my best ideas were stranded in linear chat logs with no reliable way back to the original wording. Meanwhile, commercial "memory" features quietly saved summaries I never approved, while early prototypes piled up sidebars and widgets that crowded out thinking. [[A personal AI system fails when convenience erases authorship and privacy boundaries.]]',
        zh: '跨 ChatGPT、Claude、笔记软件与本地文件夹的长期思考被切碎在不同产品里，难以按场景沉淀复用；商用记忆功能在黑盒中静默改写用户画像，早期方案又因侧栏与模块堆砌严重分散注意力。[[当效率工具剥夺了人的主导权与专注空间，AI 便无法成为真正可信赖的长期伙伴。]]',
      },
      challenge: {
        en: 'How might we turn years of scattered AI conversations into a calm personal operating system where every memory stays traceable, scoped, and human-approved?',
        zh: '如何跳出既有软件形态，将分散的思考、学习与智能体协作整合为克制的个人计算框架，既激发创造力，又守住出处可溯与权限可控？',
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
        zh: '践行减法交互原则：将三栏重型工作台收敛为单画布「水滴罗盘」',
      },
      briefContent: {
        en: 'My v2.7 prototype looked familiar: a 15-item left sidebar, a top search bar, a center feed, and a permanent AI sidebar on the right. Using it daily proved the flaw immediately. Every module fought for attention before a single thought formed. In Design Kit 4.0, I deleted the left sidebar, tucked the AI Inspiration Mirror out of sight until summoned, and centered the home screen on [[one floating water-drop navigation pill and an 8-World compass orbiting ME]].',
        zh: 'v2.7 原型沿用常规 SaaS 三栏架构：左侧 15 项导航、顶部全局搜索、中部信息流与右侧常驻 AI 面板。高频实测证明，过密入口在思考发生前就已消耗大量注意力。在 Design Kit 4.0 中，我彻底移除左侧栏并将 AI 灵感镜设为按需唤起，首页收敛为[[悬浮水滴导航、当日聚焦条与环绕 ME 的八世界罗盘]]，让界面主动退居思考之后。',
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
        zh: '建立四层数据隔离与发送前来源预览机制，守住人机协作的信任底线',
      },
      briefContent: {
        en: 'AI output should never silently become personal fact. I split ME OS storage into four strict layers: verbatim imported transcripts (preserving timestamps, author roles, and conversation branches), AI candidate drafts, human-confirmed memory, and message-level citations. Before any cloud model call runs, the [[AI Inspiration Mirror displays every retrieved excerpt with per-item toggles]], excludes assistant phrasing by default, and enforces a [[hard local_only world lock]] across search, digests, profile generation, and MCP.',
        zh: '作为底层信任基座，模型输出绝不允许未经确认直接写入个人事实。我将数据存储严格划分为四层：保留角色与分支的原始记录、AI 提炼的候选草稿、本人确认的正式记忆，以及精确到消息 ID 的出处引用。每次调用外部模型前，[[灵感镜均提供可逐条开关的原文预览]]并默认隔离助手发言；开启[[仅本机（local_only）硬锁]]的世界在检索、复盘、画像与 MCP 全链路强制拦截外发。',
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
        zh: '建立统一语义令牌体系，支撑「晨雾」与「深空」双主题冷玻璃视觉语言',
      },
      briefContent: {
        en: 'Both daylight writing and late-night reflection share one semantic CSS token file (`meos-tokens.css`) using RGB triplets, an 8px spacing grid, and a strict 4-step typographic scale. I separated visual surfaces into three physical tiers: [[an ambient gradient base, calm 760–860px paper reading sheets, and cold-glass water-drop controls]] with top-left specular highlights. Eight jewel-tone hues map strictly to World identity, keeping decorative color out of prose.',
        zh: '日间阅读（「晨雾」）与夜间专注（「深空」）共享同一套基于 RGB 三元组的语义令牌（`meos-tokens.css`）、8px 间距网格与 4 级字阶。界面按视觉层级切分为三层材质：[[环境渐变底面、760–860px 单栏纸面内容区、以及带左上高光的冷玻璃水滴控件]]；八种宝石色严格限定用于标识世界归属，杜绝装饰色干扰正文阅读。',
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
        zh: '零依赖本机全栈落地、本机 MCP 开放互通与核心层写审分离治理',
      },
      briefContent: {
        en: 'To keep personal archives durable for decades, ME OS runs locally on `127.0.0.1` using [[34 Python standard-library modules, SQLite, and vanilla JS/CSS]] with zero frontend build step and optional AES-256 + HMAC-SHA256 encrypted backups. A built-in [[local stdio MCP server]] exposes only confirmed, non-locked memory to external coding agents while restricting AI writes to drafts. Every change to storage, retrieval, or permissions passes a formal write-review template and pre-commit hygiene hook, totaling [[29 core architecture reviews, 16 custom agent skills, and 359 automated tests]].',
        zh: '为确保个人数据具备长期掌控力与跨年代可迁移性，ME OS 放弃重型前端框架，基于 [[34 个 Python 标准库模块、SQLite 与原生 JS/CSS]] 运行于本机 `127.0.0.1`，并支持 AES-256 + HMAC-SHA256 加密备份。内置[[本机 stdio MCP 服务]]仅向外部智能体开放已确认且非锁定的上下文，写入一律落为草稿待审核；所有存储、检索与权限改动均执行独立上下文审查与提交门禁，沉淀 [[29 份核心架构送审单、16 项自定义智能体技能与 359 项自动化测试]]。',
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
