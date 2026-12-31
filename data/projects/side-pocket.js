// side-pocket
// 事实出处:Side Pocket 仓库 docs/case_study_facts.md(每条都对过代码和 git log)。
// 所有账户和金额都是虚构的示例数据(Moon Spirit、Lena Koch),正文里也写明了。
export const sidePocket = {
    id: 'side-pocket',
    year: '2026',
    featured: false, order: 0.3, // More Projects 第 3 张(2026-12-31 她定)
    title: 'Side Pocket',
    subtitle: {
      en: 'A Global Side-Income Ledger with a Tax Layer',
      zh: '面向全球自由职业者的多币种副业账本与智能税务分层系统'
    },
    industry: { key: 'fintech', en: 'Personal Finance', zh: '个人财务' }, // key = More Projects 的筛选分类,en/zh = 卡片上的标签
    categories: ['AI', 'Product Design', 'UIUX', 'Design System'],
    tags: ['Product Design', 'Design Engineering', 'Fintech', 'AI Agents', 'Mascot Design', 'Design System'],
    techTags: ['#Claude Code', '#Python', '#FastAPI', '#JavaScript', '#LLM Tool Use', '#Remotion', '#Vercel'],

    thumbnail: '/media/projects/sidepocket/cover-16x10.png', // More Projects 卡片是 16:10;详情页和放映厅仍用 16:9 的 cover.png
    // 2026-10-20 她亲自写的 Product Overview(原文不改,只加高亮):先说产品帮谁、什么价值,再说怎么做到
    brief: {
      en: 'Side Pocket helps people with side income [[understand where their money goes]]. It breaks down each payout into platform fees and actual earnings, then calculates [[how much to set aside for taxes]] based on a rate they choose.',
      zh: 'Side Pocket 致力于帮全球副业者与创作者[[厘清每一笔真实资金流向]]。系统将多平台到账拆解为平台抽成与净收入，依据用户自选税率实时测算[[应预留税款额度]]，并结合确定性代码计算与 AI 辅助解读，确保财务结果零幻觉。'
    },
    heroImage: '/media/projects/sidepocket/cover.png',
    // 作品集短片(61 秒,有声,Remotion 做的,按配乐 134 BPM 卡点)。16MB,moov 在前。
    heroVideo: '/media/projects/sidepocket/side-pocket-film.mp4',

    // domain[0] 是首页卡片上的标签
    domain: [
      { en: 'Finance', zh: '财务' },
      { en: 'Creator & Gig Economy', zh: '创作者与零工经济' },
      { en: 'AI Agent × Deterministic Ledger', zh: 'AI 智能体 × 确定性账本' }
    ],
    form: [
      { en: 'Product Design', zh: '产品设计' },
      { en: 'Design Engineering', zh: '设计工程' },
      { en: 'Mascot & Brand', zh: '吉祥物与品牌' },
      { en: 'AI Integration', zh: 'AI 集成' }
    ],
    collaborators: [],
    meta: {
      role: { en: 'Founder & Product Designer', zh: '发起人 & 产品设计师' },
      duration: { en: 'Oct 2026 · MONEY TALKS Hackathon', zh: '2026.10 · 纽约 MONEY TALKS 黑客松' },
      team: { en: 'Solo, with AI agents for code, copy and art', zh: '个人全栈主导，协同 AI Agents 完成编码与视觉生成' },
      stack: 'Claude Code · LLM Tool Use · Python · FastAPI · JavaScript · Vercel · Remotion',
    },

    colors: {
      heroGradient: 'linear-gradient(135deg, #3F3480 0%, #6B5BC2 55%, #FF7AB6 100%)',
      subtitleGradient: 'linear-gradient(135deg, #6B5BC2 0%, #FF7AB6 100%)',
      underlineGradient: 'linear-gradient(135deg, #6B5BC2 0%, #FF7AB6 100%)',
      textHighlightColor: '#6B5BC2',
      darkColor: '#191A2B',
      lightColor: '#FF7AB6'
    },

    // overview 只放入口按钮;问题陈述在 The Problem
    overview: {
      buttons: [
        { label: 'Live Site', url: 'https://side-pocket-app.vercel.app', type: 'primary' }
      ]
    },

    sections: [
      {
        id: 'the-problem',
        title: { en: 'The Problem', zh: '业务痛点' },
        sectionTag: { en: 'The Problem', zh: '核心痛点 · 跨平台对账成本' },
        mainTitle: {
          en: 'Keeping Track Became a Second Job',
          zh: '多平台、多币种与异构手续费规则导致自由职业者财务对账沦为第二份全职工作'
        },
        briefContent: {
          en: '64 million Americans freelanced in 2023 (Upwork), and 18.5 million work as digital nomads (MBO Partners, 2025). Their income comes from many platforms, each with its own currency, schedule and fees. [[Tracking it, tax included, turns into a second job.]]',
          zh: '面对跨平台、多币种与不透明抽成的碎片化结算格式，个体经营者与创作者难以核算真实净收入，[[手动归集账单与预留税款逐渐演变为高负荷的重复性劳动]]。'
        },
        challenge: {
          en: 'How might we make side income from every platform easy to track, tax included?',
          zh: '如何打造清晰可信的副业收入账本，帮助用户一目了然地拆解多平台净收益与税务预留？'
        },
        icon: '💡',
        imageDisplayMode: 'single',
        images: [
          { src: '/media/projects/sidepocket/sections/problem.jpg', alt: 'Seven platform statements for one month', caption: 'One month of side income, written seven different ways.' }
        ]
      },

      {
        id: 'research',
        title: { en: 'Research', zh: '用户洞察' },
        sectionTag: { en: 'Research', zh: '需求优先级排序' },
        mainTitle: {
          en: 'People Wanted Proof Before Tax',
          zh: '相比自动化报税，用户更迫切需要“实际到账与手续费对齐”的可溯源凭证'
        },
        briefContent: {
          en: 'I read Reddit threads from freelancers and creators and ranked seven pain points. The loudest was [[forms that did not match what landed]], with fees nobody could explain. So the ledger came first, with fees and tax in separate columns. Desk research only.',
          zh: '通过对 Reddit 自由职业者与创作者社区痛点的桌面调研排序，最高频抱怨集中在[[税单金额与实际银行到账始终对不上]]。产品因此确立“先账本后税务”的信息架构，将平台抽成与应税额独立分栏展示。'
        },
        icon: '🔎'
      },

      {
        id: 'iteration',
        title: { en: 'Iteration', zh: '多轮演进' },
        sectionTag: { en: 'Iteration', zh: '六轮产品与可信度迭代' },
        mainTitle: {
          en: 'Six Rounds of Iteration',
          zh: '从财务幻觉拦截、IP 情绪陪伴到隐私脱敏，历经六轮聚焦迭代'
        },
        icon: '🔁',
        // 六轮迭代收在一节里:每轮一两句 + 一行横向对比(showcases 自动编号 01-06)。block.text 不解析 [[ ]]
        showcases: [
          {
            title: 'Trust · The first version made up an exchange rate',
            text: 'PRISM by Block Convey, the hackathon\'s tracing tool, records each step an AI agent takes. In v1 the model did the math and, missing an exchange rate, borrowed another day\'s. I moved the math into code and made a missing rate stop the run: 72/81 became 89/89.',
            tabs: [
              { label: 'Iteration', image: '/media/projects/sidepocket/sections/06-prism-v1-invented-rate.jpg', alt: 'v1 trace using the wrong day\'s rate', caption: 'v1 prices an August 21 record at the August 20 rate. PRISM rated it accurate; my answer checker did not.' },
              { label: 'Solution', image: '/media/projects/sidepocket/sections/07-prism-v2-refusal.jpg', alt: 'v2 trace stopping at the missing rate', caption: 'v2 stops and asks for the missing rate.' },
              { label: 'In the app', image: '/media/projects/sidepocket/sections/ask1.jpg', alt: 'Ask Tilly answer with agent steps', caption: 'Every number links to the step behind it.' }
            ]
          },
          {
            title: 'Colour · The ledger green clashed with the pigeon',
            text: 'Forest green suited a ledger but clashed with the pigeon. I swapped only the colour variables until the product and the bird matched.',
            tabs: [
              { label: 'Iteration 1', image: '/media/projects/sidepocket/sections/palette-a-forest.jpg', alt: 'Forest green Overview', caption: 'Forest green: steady, but wrong next to the pigeon.' },
              { label: 'Iteration 2', image: '/media/projects/sidepocket/sections/palette-d-pink.jpg', alt: 'Hot pink Overview', caption: 'Hot pink: playful, but not serious enough for money.' },
              { label: 'Iteration 3', image: '/media/projects/sidepocket/sections/palette-c-violet.jpg', alt: 'Electric violet Overview', caption: 'Electric violet: the right family, but too purple.' },
              { label: 'Solution', image: '/media/projects/sidepocket/sections/palette-c2-soft.jpg', alt: 'Soft violet Overview', caption: 'Soft violet #6B5BC2 with pink, checked to WCAG AA.' }
            ]
          },
          {
            title: 'Tilly · The first pigeon still looked like Duolingo',
            text: 'I wanted a mascot that reacts to what happens in the product. The 3D drafts read as Duolingo and blurred at small sizes, so Tilly became a flat sticker with a pose for each state.',
            tabs: [
              { label: 'Iteration 1', image: '/media/projects/sidepocket/sections/tilly-1-3d-drafts.jpg', alt: 'Six 3D mascot drafts', caption: 'Inspired by Duolingo\'s owl and Pop Mart\'s blind-box toys. The round eyes still read as Duolingo.' },
              { label: 'Iteration 2', image: '/media/projects/sidepocket/sections/tilly-2-flat-sticker.jpg', alt: 'Flat sticker pigeon in four moods', caption: 'A flat sticker with crescent eyes, clear at 40 px. Four moods were not enough.' },
              { label: 'Solution', image: '/media/projects/sidepocket/sections/04-tilly-poses.jpg', alt: 'Tilly pose candidates with picks outlined', caption: '16 poses picked from 29, one for each state.' },
              { label: 'App icon', image: '/media/projects/sidepocket/sections/logo-options.jpg', alt: 'Four app icon options', caption: 'The pigeon head became the app icon.' }
            ]
          },
          {
            title: 'Your data · How would anyone know the numbers were right?',
            text: 'After the pitch, someone asked how they could trust the numbers. Now you can use your own statements: they stay in your browser, accounts become four-digit labels, and the AI only sees totals.',
            tabs: [
              { label: 'Four-digit labels', image: '/media/projects/sidepocket/sections/mydata.jpg', alt: 'Imported statements with four-digit account labels', caption: 'Each account shows only as a four-digit label.' },
              { label: 'ECB rates', image: '/media/projects/sidepocket/sections/18-ledger-cny-ecb.jpg', alt: 'CNY ledger with ECB rate labels', caption: 'Every conversion shows its ECB rate and date.' }
            ]
          },
          {
            title: 'All side income · From a tax tool back to every gig',
            text: 'The hackathon demo was about tax. Version 1.4 turned it back to all side income: entries you add yourself, expenses, a monthly goal and milestone badges.',
            tabs: [
              { label: 'Iteration', image: '/media/projects/sidepocket/sections/palette-c2-soft.jpg', alt: 'Hackathon Overview', caption: 'The hackathon Overview led with tax.' },
              { label: 'Solution', image: '/media/projects/sidepocket/sections/overview.jpg', alt: 'Overview in v1.4', caption: 'Income first, with the monthly goal.' },
              { label: 'Milestones', image: '/media/projects/sidepocket/sections/milestones.jpg', alt: 'Milestones', caption: '7 of 8 badges earned.' }
            ]
          },
          {
            title: 'Review · The shorter label said the opposite',
            text: 'Agents wrote the code and GPT-6 Astra the copy, so my job was review. One shortened label, "Highest fee share", meant the opposite of the original, so I reverted it. Screens lost extra text and buttons.',
            tabs: [
              { label: 'Ledger · before', image: '/media/projects/sidepocket/sections/14-ledger-before.jpg', alt: 'Ledger in kit v1.1' },
              { label: 'Ledger · now', image: '/media/projects/sidepocket/sections/ledger.jpg', alt: 'Ledger now' },
              { label: 'My data · before', image: '/media/projects/sidepocket/sections/12-mydata-before.jpg', alt: 'My data before the trim' },
              { label: 'My data · now', image: '/media/projects/sidepocket/sections/mydata-empty.jpg', alt: 'My data now' },
              { label: 'Tax · before', image: '/media/projects/sidepocket/sections/16-tax-before.jpg', alt: 'Tax before the copy pass' },
              { label: 'Tax · now', image: '/media/projects/sidepocket/sections/tax.jpg', alt: 'Tax now' }
            ]
          }
        ]
      },

      {
        id: 'outcome',
        title: { en: 'Outcome', zh: '交付成果' },
        sectionTag: { en: 'Outcome', zh: '工程校验与黑客松上线' },
        mainTitle: {
          en: 'Built in a Day, Checked Against 89 Answers',
          zh: '单日完成从首行提交至 v1.4 上线，确定性数学改造使 89 项基准测试准确率提升至 100%'
        },
        briefContent: {
          en: 'Submitted to the MONEY TALKS hackathon in New York. v1.4 went live the same night. All data is fictional.',
          zh: '项目提交于纽约 MONEY TALKS 黑客松并在当晚完成 v1.4 全量上线（演示账单均为脱敏模拟数据）。'
        },
        icon: '🚀',
        stats: [
          { value: '89/89', label: { en: 'answers correct once the math moved into code, up from 72/81.', zh: '将数值核算下沉至确定性代码后，准确率由 72/81 跃升至 89/89 满分' } },
          { value: '73', label: { en: 'design decisions logged in the kit.', zh: 'Design Kit 中沉淀 73 项可复用界面设计决策' } },
          { value: '129', label: { en: 'automated tests passing.', zh: '全链路通过 129 项自动化测试校验' } },
          { value: '1 day', label: { en: 'from first commit to v1.4 live.', zh: '从首次提交到 v1.4 生产环境上线仅耗时 1 天' } }
        ]
      },

      {
        id: 'reflection',
        title: { en: 'Reflection', zh: '项目复盘' },
        sectionTag: { en: 'Reflection', zh: '人机边界复盘' },
        mainTitle: { en: 'What I Learned', zh: 'AI 编码时代的设计师核心职责：划定边界与严守审核门禁' },
        icon: '💭',
        columns: [
          {
            label: { en: 'What I learned', zh: '核心收获' },
            text: { en: 'With agents doing the building, my job was setting limits and reviewing. That review changed the architecture and caught a reversed label.', zh: '当 AI 承担高频编码与文案生成后，产品与设计的核心护城河在于定义规则边界与严格审查：这不仅直接重构了账本计算架构，也在验收中及时拦截了语义完全相反的界面文案错误。' }
          },
          {
            label: { en: 'If I had more time', zh: '后续迭代规划' },
            text: { en: 'Test all eight statement formats against real exports, then connect the platforms that have APIs.', zh: '基于真实导出数据压测 8 类主流平台对账单解析器，并推进开放 API 平台的自动化直连同步。' }
          }
        ]
      }
    ]
  };
