// vhay
// 事实出处:Vhay 路演 PPT(Vhay_AI & Fintech XRPL NYC Hackathon_10.25.26)、她在团队仓库的三个提交
// (252e2c1 筛选和卖家信息、92a9948 颜色对比度和玻璃外壳、23dd848 侧栏玻璃四选一),
// 以及 ~/Desktop/Vhay-portfolio-2026-10-25 的前后对比截图(同一 dev server、同一窗口 1314x924)。
// 她的分工只写 Marketplace 功能优化和整个产品的 UI redesign;agent 流程、路演和视频不是她做的。
// 首图是她 2026-10-25 定的 cover-a3(源文件在作品集素材文件夹,大图存档在 ~/Desktop/作品集项目列表/Vhay/首图素材/)。
export const vhay = {
    id: 'vhay',
    year: '2026',
    featured: false, order: 0.2, // More Projects 第 2 张(2026-12-31 她定)
    title: 'Vhay',
    subtitle: {
      en: 'Marketplace and UI Redesign for an On-chain B2B Marketplace',
      zh: '链上 B2B 交易市场搜索筛选架构重塑与可读性系统升级'
    },
    industry: { key: 'fintech', en: 'B2B Marketplace', zh: 'B2B 交易平台' }, // key = More Projects 的筛选分类,en/zh = 卡片上的标签
    categories: ['Product Design', 'UIUX', 'Design System'],
    tags: ['Product Design', 'UI Redesign', 'Design System', 'Fintech', 'Web3'],
    techTags: ['#Claude Code', '#React', '#TypeScript', '#XRP Ledger'],

    thumbnail: '/media/projects/vhay/vhay-hero-16x10.png', // More Projects 卡片是 16:10;详情页用 16:9
    brief: {
      en: 'Vhay helps companies buy and sell goods in one app, in place of paper RFQs, purchase orders, bank wires, escrow agents and financing applications. Each order is minted on the XRP Ledger, and payment sits in escrow until the agreed conditions are met. [[The order becomes an asset]] that can be verified and financed.',
      zh: 'Vhay 基于 XRP Ledger 构建企业级链上 B2B 采购与资金托管平台，取代传统纸质询价单、电汇与人工托管链路，使[[每一笔贸易订单均成为可验证、可融资的链上资产]]。我在纽约黑客松期间主导重构了商品市场多维筛选体系、卖家信用层级与全站高可读性 UI 系统，并向团队主仓库提交了完整 PR。'
    },
    heroImage: '/media/projects/vhay/vhay-hero.png',
    heroVideo: null,

    // domain[0] 是首页卡片上的标签
    domain: [
      { en: 'Fintech', zh: '金融科技' },
      { en: 'B2B Marketplace', zh: 'B2B 交易平台' },
      { en: 'XRP Ledger', zh: 'XRP Ledger 区块链' }
    ],
    form: [
      { en: 'Product Design', zh: '产品设计' },
      { en: 'UI Redesign', zh: '界面改版' },
      { en: 'Design Engineering', zh: '设计工程' }
    ],
    collaborators: [],
    meta: {
      role: { en: 'Product Designer · Marketplace & UI redesign', zh: '产品设计师 · 交易市场与界面体系重构' },
      duration: { en: 'Oct 2026 · AI & Fintech XRP Ledger Hackathon', zh: '2026.10 · 纽约 AI & Fintech XRPL 黑客松' },
      team: { en: 'Founder William Murphy and the Vhay team', zh: '与创始人 William Murphy 及 Vhay 核心研发团队协作' },
      stack: 'Claude Code · React · TypeScript · XRP Ledger',
    },

    // 只用 Vhay 自己的 token:深金 #8a580f(焦点环和选中字色)、香槟金按钮 #fff0c8 → #efc068、品牌金 #f3b744、墨色 #1d1608
    colors: {
      heroGradient: 'linear-gradient(135deg, #8a580f 0%, #efc068 55%, #fff0c8 100%)',
      subtitleGradient: 'linear-gradient(135deg, #8a580f 0%, #efc068 100%)',
      underlineGradient: 'linear-gradient(135deg, #8a580f 0%, #efc068 100%)',
      textHighlightColor: '#8a580f',
      darkColor: '#1d1608',
      lightColor: '#f3b744'
    },

    // 团队仓库是私有的,所以只放线上站
    overview: {
      buttons: [
        { label: 'Live Site', url: 'https://vhay.app', type: 'primary' }
      ]
    },

    sections: [
      {
        id: 'the-problem',
        title: { en: 'The Problem', zh: '业务痛点' },
        sectionTag: { en: 'The Problem', zh: '核心痛点 · 采购效率瓶颈' },
        mainTitle: {
          en: 'A Live Product That Shopped Like a Spreadsheet',
          zh: '链上结算链路已通，但 B2B 选品界面仍停留在静态表格形态、缺乏卖家信用锚点'
        },
        briefContent: {
          en: 'Vhay had been live on XRPL mainnet since July when I joined its team at the hackathon. The ledger side worked. The marketplace was one table with a single category dropdown and a Create PO button on every row, and each seller showed little more than a name. [[A buyer could not narrow the list or see who they were buying from.]]',
          zh: '我介入黑客松协作时，Vhay 已上线 XRPL 主网，但交易大厅仅包含一张仅支持单分类下拉框的数据表，行级缺乏关键属性筛选与卖家资质背书，[[采购方既无法高效收敛选品范围，也难以建立跨境交易信任]]。'
        },
        challenge: {
          en: 'How might we make an on-chain marketplace as easy to shop as any catalogue, and show who stands behind each product?',
          zh: '如何在不增加链上认知负担的前提下，让 B2B 采购市场具备成熟目录筛选效率与清晰的卖家信任背书？'
        },
        icon: '💡',
        imageDisplayMode: 'single',
        images: [
          { src: '/media/projects/vhay/sections/before-01-marketplace.jpg', alt: 'Vhay marketplace before the redesign', caption: 'Before: one dropdown, and a Create PO button on every row.' }
        ]
      },

      {
        id: 'marketplace',
        title: { en: 'Marketplace', zh: '交易市场重构' },
        sectionTag: { en: 'Marketplace', zh: '交易市场筛选与信息架构' },
        mainTitle: {
          en: 'Filtering by What Buyers Ask First',
          zh: '围绕采购核心决策链路重构多维筛选器与卖家信任卡片，坚守真实数据底线'
        },
        briefContent: {
          en: 'I rebuilt the catalogue around what a purchasing manager asks first. Category, country, price, stock, brand, product family and unit became dropdown filters, with removable chips and a sort. The detail panel gained an About the seller block, read from the seller\'s public listing.\n\nLive stock, minimum order and lead time stayed out. The storefronts do not carry them yet, so [[the stock column shows a dash instead of a guess]]. I wrote them up as 14 optional seller fields for a later release.',
          zh: '我将品类、产地国家、单价区间、库存状态、品牌、产品系列与计价单位重构为可组合下拉筛选标签与排序控件，并在详情抽屉内补齐卖家公开资质档案。\n\n面对后端尚无实时库存与起订量接口的约束，[[我坚决拒绝渲染虚假占位数字]]，转而以规范短横线标示空态，同时向团队输出 14 项卖家拓展字段规格说明书以便后续演进。'
        },
        icon: '🔎',
        tabsTitle: 'Marketplace, before and after',
        tabs: [
          { label: 'Before', image: '/media/projects/vhay/sections/before-01-marketplace.jpg', alt: 'Marketplace before: one category dropdown and a Create PO button per row' },
          { label: 'After', image: '/media/projects/vhay/sections/after-01-marketplace.jpg', alt: 'Marketplace after: dropdown filters, seller and country per row, Get Quote as the main action' }
        ]
      },

      {
        id: 'ui-redesign',
        title: { en: 'UI Redesign', zh: '界面体系升级' },
        sectionTag: { en: 'UI Redesign', zh: '视觉语义与无障碍可读性重构' },
        mainTitle: {
          en: 'The Team Wanted Glass. The Tables Had to Stay Readable.',
          zh: '兼顾团队偏好的玻璃拟态质感与金融表格高可读性：外框拟态、内容纯白与 WCAG AA 收敛'
        },
        icon: '🎨',
        showcases: [
          {
            title: 'Surface · Glass on the shell, solid where you read',
            text: 'The team wanted Apple-style frosted glass. Glass behind a dense table makes it hard to read, so the glass went on the top bar, the sidebar, toggles and sheets. Content cards stayed plain white. I could not settle the sidebar from a mockup, so I put four versions into the running app and picked one there.',
            tabs: [
              { label: 'Before', image: '/media/projects/vhay/sections/before-02-action-queue.jpg', alt: 'Action queue before the redesign' },
              { label: 'After', image: '/media/projects/vhay/sections/after-02-action-queue.jpg', alt: 'Action queue after: frosted top bar, sand glass sidebar, solid content cards' }
            ]
          },
          {
            title: 'Navigation · Buy / Sell moved next to the workspace',
            text: 'The Buy / Sell switch sat in the top bar, far from the sidebar it changes. It now lives in the sidebar header beside Purchasing or Sales & Stock. A segmented toggle and a role card were tried and dropped; the card nested one box too many.',
            tabs: [
              { label: 'Before', image: '/media/projects/vhay/sections/before-03-inventory-stock.jpg', alt: 'Seller inventory before, with Buy / Sell in the top bar' },
              { label: 'After', image: '/media/projects/vhay/sections/after-03-inventory-stock.jpg', alt: 'Seller inventory after, with the switch in the sidebar header' }
            ]
          },
          {
            title: 'Contrast · 50 line colours became 7 tokens',
            text: 'Muted text measured 3.9:1 on the page background, below AA. I lifted it to 5.6:1, made the status colours safe for colour-blind users and set an 11px floor. Line colours went from 50 values to 7 tokens the team can change in one place.',
            tabs: [
              { label: 'Before', image: '/media/projects/vhay/sections/before-04-profile.jpg', alt: 'Profile before the contrast pass' },
              { label: 'After', image: '/media/projects/vhay/sections/after-04-profile.jpg', alt: 'Profile after the contrast pass' },
              { label: 'New item', image: '/media/projects/vhay/sections/after-05-inventory-intake.jpg', alt: 'New item form in the redesigned style' }
            ]
          }
        ]
      },

      {
        id: 'outcome',
        title: { en: 'Outcome', zh: '交付成果' },
        sectionTag: { en: 'Outcome', zh: '交付成果与质量校验' },
        mainTitle: {
          en: 'Two Days, One Pull Request',
          zh: '48 小时内完成线框、实码调优与自动化校验，向产品主仓库提交生产级 PR'
        },
        briefContent: {
          en: 'Built at the AI & Fintech XRP Ledger Hackathon in New York, Agentic Finance track, and opened as a pull request on the Vhay team repo.',
          zh: '于纽约 AI & Fintech XRP Ledger 黑客松（Agentic Finance 赛道）期间主导落地，完整变更已作为生产级 Pull Request 提交至 Vhay 团队主仓库。'
        },
        icon: '🚀',
        stats: [
          { value: '50 → 7', label: { en: 'line colours, now design tokens.', zh: '线条色值从 50 处散落定义收敛为 7 个设计 Token' } },
          { value: '5.6:1', label: { en: 'muted text contrast, up from 3.9:1.', zh: '次要文字对比度由 3.9:1 提升至 5.6:1，全面符合 WCAG AA 标准' } },
          { value: '11', label: { en: 'automated checks on the filter module.', zh: '筛选交互模块通过 11 项自动化校验用例' } },
          { value: '4', label: { en: 'sidebar versions compared in the live app.', zh: '在真实运行环境中完成 4 版侧边导航方案对比选型' } }
        ]
      },

      {
        id: 'reflection',
        title: { en: 'Reflection', zh: '项目复盘' },
        sectionTag: { en: 'Reflection', zh: '方法论沉淀' },
        mainTitle: { en: 'What I Learned', zh: '线上实景调优与真实数据边界的价值' },
        icon: '💭',
        columns: [
          {
            label: { en: 'What I learned', zh: '核心收获' },
            text: { en: 'Designing inside the running product made each call faster, and the real data told me which fields to leave out.', zh: '直接在真实运行的应用上下文中验证导航与毛玻璃层级，大幅压缩了决策周期；同时依据真实后端字段做减法，守住了金融 B2B 产品的专业可信度。' }
          },
          {
            label: { en: 'If I had more time', zh: '后续迭代规划' },
            text: { en: 'Ship the 14 optional seller fields, so live stock, minimum order and lead time can show real numbers.', zh: '联合后端上线已梳理的 14 项卖家可选字段规格，打通实时库存、最小起订量与交货周期的真实数据展示。' }
          }
        ]
      }
    ]
  };
