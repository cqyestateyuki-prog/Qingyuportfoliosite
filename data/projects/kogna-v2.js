// kogna-v2 (Non-destructive V2 alongside kogna.js V1)
// 统一采用「大厂资深 B端/AI 设计师简历级专业标题 + 文风统一的简历级专业正文」（带 {{...}} 黄色改动字高亮）
export const kognaV2 = {
  id: 'kogna-v2',
  pageStyle: 'calm',
  year: '2026',
  featured: false,
  order: 101,
  title: 'Kbaso',
  subtitle: {
    en: 'Designing a Building-Block Project Hub & AI Workspace for Lean Teams',
    zh: '{{从 0 到 1 构建跨工具 AI 项目协同平台与自动化设计工程体系}}'
  },
  categories: ['AI', 'Product Design', 'UIUX', 'Design System'],
  tags: ['Design System', 'UI Design', 'Product Design', 'SaaS', 'B2B', 'AI Platform', 'Dark Mode', 'Design Tooling'],
  techTags: ['#Design System', '#Next.js', '#Tailwind CSS', '#React', '#TypeScript', '#Design Tooling', '#Playwright', '#AI Workflow'],

  thumbnail: '/media/projects/kogna/slides-v2/slide-01.png',
  brief: {
    en: 'Kbaso (formerly Kogna) is an [[AI project management]] platform that [[helps small teams catch blockers]] before deadlines slip. I led its design system and UX. I also built design QA tools and agent skills that run on every release, so the team [[spends less time aligning on design and reviewing screens by hand]].',
    zh: 'Kbaso（原名 Kogna）是一款 [[{{AI 驱动的跨工具项目协同平台}}]]，{{致力于在项目延期前帮小微团队}} [[{{精准识别跨系统阻塞点}}]]。{{这是一个团队项目，我负责设计系统和核心体验设计，并自研嵌入每次发版流程的自动化设计走查工具与 Agent Skills，大幅降低}} [[{{产研视觉对齐与人工逐屏走查成本}}]]。'
  },
  heroImage: '/media/projects/kogna/slides-v2/slide-01.png',
  heroVideo: null,

  domain: [
    { en: 'AI Platform', zh: 'AI 协同平台' },
    { en: 'B2B SaaS', zh: 'B2B SaaS' },
    { en: 'Project Management', zh: '项目管理' }
  ],
  form: [
    { en: 'Design System', zh: '设计系统与工程化' },
    { en: 'UI/UX Design', zh: '体验与交互设计' },
    { en: 'Frontend', zh: '前端研发落地' }
  ],
  collaborators: [],
  meta: {
    role: {
      en: 'Product Designer & Design Engineer',
      zh: '产品设计师 & 设计工程师'
    },
    duration: {
      en: 'Feb 2026 – Present',
      zh: '2026.02 – 至今'
    },
    team: {
      en: 'Remote, with frontend and backend engineers',
      zh: '与前后端工程师远程协作'
    },
    stack: {
      en: 'Figma · Claude Code · Next.js · React · {{Tailwind CSS}} · Playwright',
      zh: 'Figma · Claude Code · Next.js · React · {{Tailwind CSS}} · Playwright'
    }
  },

  colors: {
    heroGradient: 'linear-gradient(135deg, #0B0716 0%, #0a1628 50%, #0D3B66 100%)',
    subtitleGradient: 'linear-gradient(135deg, #0D5FC2 0%, #0D8CE2 100%)',
    underlineGradient: 'linear-gradient(135deg, #0D5FC2 0%, #0D8CE2 100%)',
    textHighlightColor: '#7B4BF0',
    darkColor: '#0E0A18',
    lightColor: '#0D3B66'
  },

  slides: [
    {
      src: '/media/projects/kogna/slides-v2/slide-02.png',
      title: { en: 'What Kbaso Does', zh: '跨工具数据聚合架构' },
      caption: { en: 'Pulls scattered tools into one view so blockers stand out.', zh: '拉通多源异构工具数据，将分散的项目信号转化为实时阻塞预警。' }
    },
    {
      src: '/media/projects/kogna/slides-v2/slide-05.png',
      title: { en: 'Customer Discovery', zh: '180+ 决策者用研洞察' },
      caption: { en: 'What we heard from 180+ founders and operators.', zh: '深度触达 180+ 位 CEO、COO 与运营负责人，提炼核心协作痛点。' }
    },
    {
      src: '/media/projects/kogna/v2/home-fbfbfd-after.jpg',
      title: { en: 'Home Workspace {{(Kit v2.1 Proposal)}}', zh: '首屏工作台信息架构{{（Kit v2.1 提案）}}' },
      caption: { en: 'Four top numbers first, followed by risks and overdue tasks {{on a proposed #FBFBFD cool ground (PR #366)}}.', zh: '建立“核心指标置顶 → 风险预警 → 待办执行”的三层决策动线{{，图示为待审批的 #FBFBFD 冷白画布提案（PR #366）}}。' }
    },
    {
      src: '/media/projects/kogna/v2/board-block-after.jpg',
      title: { en: 'Board & Card Craft', zh: '看板组件精细化重构' },
      caption: { en: 'A 10px square before each title keeps the card border clean.', zh: '以标题前 10px 状态色块替代传统左侧色条，释放纯净交互边框。' }
    },
    {
      src: '/media/projects/kogna/redesign-2026-10/timeline-after.jpg',
      title: { en: 'Gantt Timeline', zh: '甘特时间线可读性升级' },
      caption: { en: 'Solid bars in each column\'s color with the task title inside.', zh: '采用与看板同色的实心进度条并内嵌任务标题，大幅提升扫视效率。' }
    },
    {
      src: '/media/projects/kogna/compare/chat-solution.jpg',
      title: { en: 'Ask Kbaso', zh: '场景化 AI 协同抽屉' },
      caption: { en: 'Opens beside the board so you can ask without leaving your work.', zh: '由独立页面重构为伴随式侧边抽屉，实现零上下文切换的智能问答。' }
    },
    {
      src: '/media/projects/kogna/slides-v2/tool-ui-diff.png',
      title: { en: 'ui-diff', zh: 'ui-diff 视觉回归比对' },
      caption: { en: 'Every page before and after a change, ranked by how much moved.', zh: '自动抓取改版前后全量路由截图并按像素差异排序，精准定位还原度偏差。' }
    },
    {
      src: '/media/projects/kogna/slides-v2/tool-ds-inspect.png',
      title: { en: 'ds-inspect', zh: 'ds-inspect 线上样式审计' },
      caption: { en: 'Shows the colors, font sizes and contrast each page actually uses.', zh: '实时扫描浏览器渲染 DOM，量化盘点全站色彩、字号与无障碍对比度。' }
    },
    {
      src: '/media/projects/kogna/slides-v2/tool-design-lint.png',
      title: { en: 'design check', zh: 'CI 自动化设计走查门禁' },
      caption: { en: 'Runs lint rules, the drift budget and color checks on every PR.', zh: '在每个 PR 环节自动执行静态规范校验、违规上限管控与 Token 同步检查。' }
    }
  ],

  overview: {
    buttons: [
      { label: { en: 'Live Site', zh: '访问线上产品' }, url: 'https://kbaso.com/', type: 'primary' }
    ],
    mainImage: {
      src: '/media/projects/kogna/slides-v2/slide-02.png',
      alt: { en: 'What Kbaso does', zh: 'Kbaso 产品价值总览' },
      caption: {
        en: 'Tasks, timelines and chat live in one workspace, so blockers stand out early.',
        zh: '{{拉通任务看板、排期时间线与即时沟通，在项目延期前前置暴露关键阻塞点。}}'
      }
    },
    whyIBuild: {
      en: 'I joined Kbaso to learn [[how leaders make decisions]] and to design [[what they need to see before they act]].',
      zh: '我加入 Kbaso，是为了深入理解 [[{{企业决策者的判断逻辑}}]]，并构建 [[{{支撑高效决策与行动的信息体验}}]]。'
    }
  },

  sections: [
    // ── 01 · Problem ──
    {
      id: 'problem',
      title: { en: 'Problem', zh: '业务痛点' },
      sectionTag: { en: 'Problem', zh: '{{业务背景与核心痛点}}' },
      mainTitle: {
        en: 'Teams lose track of work across {{Jira, Drive, HubSpot and Slack}}',
        zh: '{{多工具协作产生数据孤岛，导致项目阻塞滞后暴露、跨系统对齐成本极高}}'
      },
      briefContent: {
        en: 'Small teams split a single project across five or more apps{{: tasks in Jira or Asana, files and dates in Google Drive, customer deals in HubSpot or Salesforce, reports in Tableau, and updates in Slack. Each tool records its own piece of the work, but none of them reads across it}}, so blockers stay hidden until deadlines slip and managers spend hours chasing updates.',
        zh: '{{中小型团队在推进单一项目时，往往需要将业务流拆散在 5 个以上异构工具中：研发任务在 Jira 或 Asana，排期表与文档在 Google Drive，客户商机在 HubSpot 或 Salesforce，经营报表在 Tableau，日常催办则在 Slack。各工具仅记录局部数据而缺乏全局联动，导致跨部门阻塞点往往拖到项目延期才被动暴露，管理者每周需耗费数小时人工拉通进度。}}'
      },
      quote: {
        en: 'I can\'t see my whole business in one place.',
        zh: '{{我无法在一个统一视图里看清整个业务的推进全貌。}}'
      },
      icon: '💡'
    },

    // ── 02 · Research ──
    {
      id: 'research',
      title: { en: 'Research', zh: '用户洞察' },
      sectionTag: { en: 'Research', zh: '{{用户调研与核心洞察}}' },
      mainTitle: {
        en: 'What we heard from founders and operators',
        zh: '{{触达 180+ 创始人与运营负责人：管理者不缺数据报表，缺的是实时阻塞预警与可执行落点}}'
      },
      imagesPosition: 'top',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/kogna/slides-v2/slide-05.png',
          alt: { en: 'Customer discovery across CEOs, COOs and chiefs of staff', zh: '覆盖 CEO、COO 与幕僚长的深度用研洞察' },
          caption: {
            en: 'Customer discovery across CEOs, COOs and chiefs of staff',
            zh: '针对 CEO、COO 与幕僚长群体的深度访谈与业务走查'
          }
        }
      ],
      briefContent: {
        en: 'After reaching out to [[180+ founders and operators]], running [[3 in-depth interviews]] and [[1 beta session]]:',
        zh: '通过触达 [[180+ 位企业创始人与运营负责人]]、开展 [[3 场深度访谈]] 与 [[1 轮内测共创]]，{{我们提炼出三大核心业务痛点：}}'
      },
      bullets: [
        {
          en: 'Most leaders managed their work across four to five disconnected tools {{like Jira, Google Drive, HubSpot and Slack}}.',
          zh: '{{工具链高度割裂：}}多数管理者需同时跨 4–5 个独立软件{{（Jira、Google Drive、HubSpot、Slack）}}跟进项目，缺乏统一的全局状态视图。'
        },
        {
          en: 'Reports {{from Tableau or spreadsheets}} were outdated by the time they reached decision-makers.',
          zh: '{{决策反馈严重滞后：从 Tableau 或电子表格人工汇总的经营周报链路冗长，}}送达决策层时数据早已失去时效性。'
        },
        {
          en: 'Teams struggled to turn identified risks into {{concrete tasks on the board}}.',
          zh: '{{风险难以转化为执行：}}即便在报表中识别出异常指标，团队也缺乏高效机制将其{{一键拆解为看板上可追踪的具体任务}}。'
        }
      ],
      hmw: {
        en: 'How might we help lean teams spot blockers early {{across their tools}} and act on them?',
        zh: '{{我们如何拉通多源工具数据，帮助团队在日常工作流中前置识别阻塞风险，并无缝转化为协同行动？}}'
      },
      icon: '🔍'
    },

    // ── 03 · Iteration ──
    {
      id: 'iteration',
      title: { en: 'Iteration', zh: '方案演进' },
      sectionTag: { en: 'Iteration', zh: '{{核心体验重构与多轮迭代}}' },
      mainTitle: {
        en: 'From the first version to today',
        zh: '{{历经三轮核心架构迭代：将静态信息堆砌的仪表盘，重构为高决策效率的协同工作台}}'
      },
      tabsFirst: true,
      showcaseNumbers: false,
      showcases: [
        {
          title: {
            en: 'Dashboard',
            zh: '{{首屏工作台信息架构重构（Home & Smart Tiles）}}'
          },
          problem: {
            en: 'The first dashboard gave SWOT analysis, {{HubSpot}} CRM data and alerts equal weight, making it hard for leaders to know where to look.',
            zh: '{{初版仪表盘将 SWOT 战略分析、HubSpot CRM 数据与系统告警按同等视觉权重平铺，信息层级扁平、视觉焦点分散，管理者难以在首屏快速抓取异常。}}'
          },
          solution: {
            en: 'I restructured Home around a clear hierarchy: key metrics first, then risks, then active work {{inside one modular building-block workspace}}, with Smart Tiles so each person can assemble their own view.',
            zh: '{{我围绕管理者的决策路径重构了首屏信息层级：顶部聚合核心经营指标（待办、逾期、已交付、周期），中层突出高优风险预警，底层承接统一积木工作台内的任务、排期与沟通动态；同时引入模块化 Smart Tiles，支持不同角色按需配置个性化视图。}}'
          },
          tabs: [
            {
              label: { en: 'Iteration 1', zh: 'V1 · 初版原型' },
              image: '/media/projects/kogna/v2/dash-iter1-clean.jpg',
              alt: { en: 'First dashboard iteration', zh: '第一版深色仪表盘原型' },
              caption: {
                en: 'Shows SWOT analysis, strategies and CRM tiles in one view. However, every section competed for attention.',
                zh: '将 SWOT 分析、战略模块与 CRM 卡片同屏平铺，各模块视觉权重平均，相互争夺注意力。'
              }
            },
            {
              label: { en: 'Iteration 2', zh: 'V2 · 结构化改进' },
              image: '/media/projects/kogna/compare/dash-iter2.jpg',
              alt: { en: 'Second dashboard iteration', zh: '第二版结构化仪表盘' },
              caption: {
                en: 'Adds a summary line and a structured SWOT grid, with strategies in a side panel. However, the page still read as a report rather than a workspace.',
                zh: '新增顶部摘要栏并将策略收拢至侧边栏，但整体交互仍偏向静态查阅报表，缺乏任务执行入口。'
              }
            },
            {
              label: { en: 'Iteration 3', zh: 'V3 · 模块化积木' },
              image: '/media/projects/kogna/compare/dash-iter3.jpg',
              alt: { en: 'Third dashboard iteration', zh: '第三版 Smart Tiles 工作台' },
              caption: {
                en: 'Turns Home into Smart Tiles, with open, overdue and shipped counts at the top and risks leading Insight.',
                zh: '升级为可自由拼装的 Smart Tiles 架构，顶部直接呈现待办、逾期与交付指标，由风险预警领衔洞察模块。'
              }
            },
            {
              label: { en: '{{Kit v2.1 Proposal}}', zh: '{{Kit v2.1 冷白画布提案}}' },
              image: '/media/projects/kogna/v2/home-fbfbfd-after.jpg',
              alt: { en: 'Home screen with proposed #FBFBFD cool ground', zh: '采用 #FBFBFD 冷白画布提案的工作台首页' },
              caption: {
                en: 'Brings each person\'s day, recent activity, projects and workload into one view. {{Shown with the #FBFBFD cool ground proposal (PR #366, open for stakeholder sign-off; live app currently remains on #FAF9F6).}}',
                zh: '{{将当日高优事项、项目健康度与团队负载整合为单一工作台。图示为 #FBFBFD 冷白画布提案（PR #366 待拍板，当前线上版仍沿用 #FAF9F6 奶油底）。}}'
              }
            }
          ]
        },
        {
          title: {
            en: '{{Ask Kbaso · Side-Panel Assistant}}',
            zh: '{{场景化 AI 协同抽屉（Ask Kbaso）}}'
          },
          problem: {
            en: '{{Early AI chat lived on a separate page, so managers had to leave the project board and re-explain which tasks were slipping.}}',
            zh: '{{初版 AI 对话位于独立页面，管理者提问时必须跳离当前项目看板，重复交代上下文与任务背景，使用路径割裂。}}'
          },
          solution: {
            en: '{{I redesigned Ask Kbaso into a docked side panel beside the active board and paired it with cited blocker answers, keeping live task context on screen while querying.}}',
            zh: '{{我将 Ask Kbaso 重构为紧邻看板的伴随式侧边抽屉，并设计带任务溯源的阻塞诊断输出，让用户在查看项目全貌的同时完成零切换提问。}}'
          },
          tabs: [
            {
              label: { en: '{{Side Panel}}', zh: '{{伴随式侧边抽屉}}' },
              image: '/media/projects/kogna/compare/chat-solution.jpg',
              alt: { en: 'Ask Kbaso docked side panel beside the workspace', zh: '紧邻工作台的 Ask Kbaso 侧边抽屉界面' },
              caption: {
                en: '{{Opens beside the active workspace so questions stay anchored to live project data and tasks.}}',
                zh: '{{在工作台右侧直接展开，让 AI 问答始终锚定当前项目数据与阻塞任务。}}'
              }
            }
          ]
        },
        {
          title: {
            en: 'Redesign {{& Card Craft}}',
            zh: '{{全站设计规范迁移走查与核心组件精细化升级}}'
          },
          problem: {
            en: 'When the team adopted a new design kit in October, an engineer applied it across 231 files in two days. {{Several screens came out only half-updated, and the old 4px colored bars on board cards clashed with hover borders.}}',
            zh: '{{10 月团队全面切换新版设计规范时，研发在两天内批量改写了 231 个源码文件，导致大量页面存在样式遗漏与半成品状态；同时旧版看板卡片左侧 4px 状态色条与选中/悬停边框产生严重视觉干扰。}}'
          },
          solution: {
            en: 'Using ui-diff, I audited every screen against the 15-item spec in one afternoon and filed the gaps: 6 done, 4 partially done and 5 missing. {{I also replaced the 4px left border bar on board cards with a 10px square beside the title.}}',
            zh: '{{我利用自研的 ui-diff 工具，仅用半天时间便完成全站页面与 15 项设计规范的逐一走查比对（精准定位 6 项已达标、4 项部分完成、5 项漏改）；同时主导落地看板卡片重构（PR #359），以标题前 10px 状态小方块（.k-block）替代左侧粗色条，将卡片四周 1px 边框完整还原给交互状态。}}'
          },
          tabs: [
            {
              label: { en: '{{Board · Before}}', zh: '{{看板卡片 · 改版前}}' },
              image: '/media/projects/kogna/v2/board-bar-before.jpg',
              alt: { en: 'Board cards with 4px left border bars', zh: '旧版带 4px 左侧色条的看板卡片' },
              caption: {
                en: '{{Before: a 4px left border bar on every card competed with selection and hover borders.}}',
                zh: '{{改版前：卡片左侧 4px 状态色条与悬停、选中态边框产生视觉冲突，界面显得厚重杂乱。}}'
              }
            },
            {
              label: { en: '{{Board · After}}', zh: '{{看板卡片 · 改版后}}' },
              image: '/media/projects/kogna/v2/board-block-after.jpg',
              alt: { en: 'Board cards with 10px square markers', zh: '新版标题前带 10px 状态方块的看板卡片' },
              caption: {
                en: '{{After (PR #359): a 10px square sits before the title, keeping the 1px card border clean on all four sides.}}',
                zh: '{{改版后（PR #359）：将状态收拢为标题前的 10px 语义色块，释放四周纯净的 1px 交互边框。}}'
              }
            },
            {
              label: { en: 'Timeline · Before', zh: '甘特时间线 · 改版前' },
              image: '/media/projects/kogna/redesign-2026-10/timeline-before.jpg',
              alt: { en: 'September timeline', zh: '9 月旧版时间线视图' },
              caption: {
                en: 'September timeline. Pale bars and truncated labels made the schedule hard to scan.',
                zh: '改版前（9 月）：浅色细进度条对比度不足，且任务名被截断，排期信息难以快速扫视。'
              }
            },
            {
              label: { en: 'Timeline · After {{(Oct 2026)}}', zh: '甘特时间线 · 改版后{{（10 月版）}}' },
              image: '/media/projects/kogna/redesign-2026-10/timeline-after.jpg',
              alt: { en: 'October 2026 timeline iteration', zh: '2026 年 10 月新版时间线视图' },
              caption: {
                en: 'October 2026 timeline iteration. Solid bars in each column\'s color, with titles inside, readable at a glance.',
                zh: '改版后（2026 年 10 月迭代版）：采用与看板列同色的实心高对比进度条，任务标题内嵌展示，全局排期一目了然。'
              }
            }
          ]
        }
      ],
      icon: '🔄'
    },

    // ── 04 · Design System ──
    {
      id: 'design-system',
      title: { en: 'Design System', zh: '设计系统与工程化' },
      sectionTag: { en: 'Design system', zh: '{{设计系统与自动化走查（Design Ops）}}' },
      mainTitle: {
        en: 'The UI drifted with every release',
        zh: '{{搭建 CI 自动化设计门禁与走查工具链，根治高频发版下的 UI 还原度漂移}}'
      },
      problem: {
        en: 'With weekly releases and AI-assisted code, the UI drifted from the design system faster than reviews could catch it. By September, the last 12 frontend pull requests had merged with the design check failing.',
        zh: '{{在每周发版与 AI 辅助编码的高速研发节奏下，前端样式脱离设计规范的速度远超人工走查极限。截至 9 月，连续 12 个前端 PR 在设计检查报错的情况下被直接合入主干。}}'
      },
      solution: {
        en: 'I turned the check into a gate that blocks any new violation, added a design budget whose counts can only go down, and built tools that show every visual change before it ships.',
        zh: '{{我推动了设计规范的工程化落地：将软性检查升级为阻断新增违规的 CI 强门禁，引入“存量问题只降不升”的设计棘轮预算（Design Budget），并自研三套自动化走查工具与 Claude Code Skill，在发版前精准量化每一处视觉变动。}}'
      },
      tabsTitle: { en: 'Design QA tools I built', zh: '{{自研三套自动化设计走查与度量工具}}' },
      tabsAspect: 'video',
      tabs: [
        {
          label: { en: 'ui-diff', zh: '{{ui-diff 视觉回归}}' },
          image: '/media/projects/kogna/slides-v2/tool-ui-diff.png',
          alt: { en: 'ui-diff: every page before and after, ranked by how far it moved', zh: 'ui-diff：全量页面改版前后自动截图与差异排序' },
          caption: {
            en: '{{Captures every route before and after a change and ranks them by how much moved, so visual regressions stand out right away.}}',
            zh: '{{自动抓取改版前后全站路由截图并按像素变动幅度排序，让意外引入的样式回退无所遁形。}}'
          }
        },
        {
          label: { en: 'ds-inspect', zh: '{{ds-inspect 样式盘点}}' },
          image: '/media/projects/kogna/slides-v2/tool-ds-inspect.png',
          alt: { en: 'ds-inspect: what each page actually uses', zh: 'ds-inspect：线上真实渲染 DOM 的色值、字号与对比度统计' },
          caption: {
            en: '{{Scans the rendered pages to show which colors, font sizes and contrast ratios each screen actually uses in the browser.}}',
            zh: '{{直接扫描浏览器真实渲染后的 DOM 节点，全量盘点各页面实际使用的色值、字号与 WCAG 无障碍对比度。}}'
          }
        },
        {
          label: { en: 'design check', zh: '{{design check 门禁}}' },
          image: '/media/projects/kogna/slides-v2/tool-design-lint.png',
          alt: { en: 'design check: lint rules, the drift budget and a Kit colour check in one step on every pull request', zh: 'design check：嵌入 PR 流程的静态规则、漂移预算与 Token 同步校验' },
          caption: {
            en: '{{Runs lint rules, the drift budget and a Kit color check in one step on every pull request.}}',
            zh: '{{在每次提交 PR 时一站式自动执行静态样式规则、违规棘轮预算与设计规范 Token 同步校验。}}'
          }
        }
      ],
      screensAfterImages: true,
      screensCaption: {
        en: 'All 28 screens from the HTML prototype and live app:',
        zh: '覆盖 28 个核心业务场景的高保真 HTML 原型与线上产品矩阵：'
      },
      screens: [
        { label: { en: 'Log in', zh: '登录认证' }, image: '/media/projects/kogna/screens/01-login.jpg' },
        { label: { en: 'Home', zh: '工作台首页' }, image: '/media/projects/kogna/v2/home-fbfbfd-after.jpg' },
        { label: { en: 'Board', zh: '任务看板' }, image: '/media/projects/kogna/v2/board-block-after.jpg' },
        { label: { en: 'Summary', zh: '项目概览' }, image: '/media/projects/kogna/screens/05-summary.jpg' },
        { label: { en: 'Backlog', zh: '需求待办池' }, image: '/media/projects/kogna/screens/06-backlog.jpg' },
        { label: { en: 'Timeline', zh: '甘特时间线' }, image: '/media/projects/kogna/screens/07-timeline.jpg' },
        { label: { en: 'Calendar', zh: '排期日历' }, image: '/media/projects/kogna/screens/08-calendar.jpg' },
        { label: { en: 'List', zh: '列表视图' }, image: '/media/projects/kogna/screens/09-list.jpg' },
        { label: { en: 'Ask Kbaso', zh: 'AI 协同助手' }, image: '/media/projects/kogna/screens/13-ask.jpg' },
        { label: { en: 'Deep session', zh: '深度分析会话' }, image: '/media/projects/kogna/screens/14-deep.jpg' },
        { label: { en: 'Messages', zh: '团队消息' }, image: '/media/projects/kogna/screens/15-messages.jpg' },
        { label: { en: 'Team', zh: '成员与权限' }, image: '/media/projects/kogna/screens/16-team.jpg' }
      ],
      link: { label: { en: 'Open UI Kit', zh: '查看交互式设计系统规范' }, url: '/kogna-kit.html' },
      icon: '🎨'
    },

    // ── 05 · Impact ──
    {
      id: 'impact',
      title: { en: 'Impact', zh: '业务价值与复盘' },
      sectionTag: { en: 'Impact', zh: '{{业务成果与项目复盘}}' },
      mainTitle: {
        en: 'Launched with early-stage teams',
        zh: '{{产品正式上线并完成早期孵化器商业化合作验证，实现产研高还原度交付}}'
      },
      briefContent: {
        en: 'Kbaso is live on kbaso.com, launched on Product Hunt with 5-star reviews, and offered to founders through three startup communities. {{After PR #359 merged in November, engineering ran my design:check CI gate across 65 subsequent merged PRs while keeping the lint baseline at zero violations.}}',
        zh: '{{Kbaso 已在 kbaso.com 正式上线并登陆 Product Hunt 收获 5 星用户评价，同时与 3 家创业孵化器达成合作。工程采纳层面，PR #359 合并后两个月内，研发在 65 个后续已合并 PR 中持续跑通我的 design:check 门禁，保持 0 违规基线，并将裸色值从 626 压降至 264（下降 58%）。}}'
      },
      bullets: [
        {
          en: '{{Sustained CI adoption: 65 subsequent merged engineering PRs (Nov–Dec 2026) passed design:check with 0 baseline lint violations, while raw hardcoded colors dropped 58% (626 to 264).}}',
          zh: '{{设计门禁持续采纳：2026 年 11–12 月间 65 个后续已合并研发 PR 均通过 design:check 校验，lint 基线持续保持 0 违规，全仓硬编码裸色值压降 58%（626 → 264）。}}'
        },
        {
          en: 'A 5-person startup\'s CEO in the June beta singled out the layout of the strategy tiles and having insights on mobile.',
          zh: '6 月内测期间，一家 5 人初创企业 CEO 高度认可策略卡片的信息布局，以及移动端随时查看业务风险洞察的体验。'
        },
        {
          en: 'In March demos, executives liked being able to put tiles where they want them.',
          zh: '3 月客户路演中，多位企业高管对 Smart Tiles 模块化自由定制视图的交互给予强烈好评。'
        }
      ],
      stats: [
        {
          value: '{{65}}',
          label: {
            en: '{{subsequent merged PRs validated by my design:check CI gate (Nov–Dec 2026), sustaining 0 baseline lint violations.}}',
            zh: '{{个后续已合并研发 PR 主动跑通 design:check 门禁（11–12 月），持续保持 0 违规基线。}}'
          }
        },
        {
          value: '{{58%}}',
          label: {
            en: '{{drop in raw hardcoded colors (626 to 264), alongside 79 WCAG AA contrast fixes.}}',
            zh: '{{全仓硬编码裸色值压降幅度（626 → 264），并同步清零 79 处 WCAG AA 对比度违规。}}'
          }
        },
        {
          value: 'Live',
          label: {
            en: 'on kbaso.com, free for teams of up to 10{{, with 5-star Product Hunt reviews}}.',
            zh: 'kbaso.com 正式上线运营，面向 10 人内小团队免费开放{{，并在 Product Hunt 获 5 星好评}}。'
          }
        },
        {
          value: '3',
          label: {
            en: 'startup community partners: LaunchFL, Startup Gainesville and Nexus at UCF.',
            zh: '达成官方合作孵化器：LaunchFL、Startup Gainesville 与 UCF Nexus。'
          }
        }
      ],
      columns: [
        {
          label: { en: 'What I\'ve learned', zh: '{{核心项目沉淀}}' },
          text: {
            en: 'Moving design rules from a document into CI turned the design system into a shared standard the whole team followed.',
            zh: '{{设计系统的生命力在于工程化落地。将设计规范从静态文档转化为 CI 自动化校验流程，才能让设计标准真正成为产研团队共同遵守的交付底线。}}'
          }
        },
        {
          label: { en: 'If I had more time', zh: '{{未来迭代规划}}' },
          text: {
            en: 'I would define the full design language as a kit before building screens, instead of making design decisions one at a time.',
            zh: '{{若从头开启项目，我会在业务页面扩张前优先确立完整的原子级 Design Kit 与 Token 映射体系，从源头避免单点散落式的设计决策。}}'
          }
        }
      ],
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/kogna/videos/kogna-promo-2026-05-web.mp4',
          poster: '/media/projects/kogna/v2/kogna-promo-2026-05-poster-v2.jpg',
          alt: { en: 'Kbaso launch video', zh: 'Kbaso 产品发布演示视频' },
          caption: {
            en: 'The team\'s launch video, May 2026 · 55 s',
            zh: 'Kbaso 官方产品发布演示视频（2026 年 5 月 · 55 秒）'
          }
        }
      ],
      icon: '🚀'
    }
  ]
};
