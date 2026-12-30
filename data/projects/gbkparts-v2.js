// gbkparts-v2.js
// EN: Natural US product designer voice with 10-20% keyword & ownership polish (yellow {{...}} marks every V1->V2 change)
// ZH: 大厂资深 B端/AI 设计师简历级专业标题 + 文风统一的专业正文 (yellow {{...}} marks every V1->V2 change)

export const gbkpartsV2 = {
  id: 'gbkparts-v2',
  year: '2026',
  featured: false,
  order: 102,

  hoverVideo: '/media/projects/gbkparts/landing-flow.mp4',
  skipTheater: true,

  title: { en: 'GBK Parts · V2', zh: 'GBK Parts · V2' },
  subtitle: {
    en: 'A phone-and-PDF parts supplier, now run on a self-serve B2B website and AI workflows',
    zh: '{{重塑传统重卡配件供应链：从 0 到 1 构建 B2B 自助采购平台、跨渠道经营看板与人机协同 Agent 体系}}',
  },
  categories: ['Product Design', 'UIUX', 'AI', 'E-commerce'],
  tags: [
    'Agentic Workflows',
    'Human-in-the-loop',
    'AI Agents',
    'B2B E-commerce',
    'Data Dashboard',
    'Design System',
  ],
  techTags: ['#Figma', '#Claude Code', '#WooCommerce', '#PHP', '#Python'],

  thumbnail: '/media/projects/gbkparts/gbk-hero-169.png',
  heroImage: '/media/projects/gbkparts/gbk-hero-169.png',
  heroVideo: '/media/projects/gbkparts/gbk-casewalk.mp4',

  brief: {
    en: 'I help traditional businesses [[run on AI]]. At GBK Parts, a truck-parts supplier that sold by phone and PDF price lists, I designed a self-serve B2B website, a decision dashboard across all sales channels, and [[human-approved AI agents]] that run its weekly operations. Wasted ad spend fell from 39% to 20% while ad-driven sales grew 69%.',
    zh: '{{致力于以}} [[{{AI 工作流与数字化体系重构传统供应链业务}}]]。在重卡配件供应商 GBK Parts，我{{独立主导了 B2B 线上自助采购平台、全渠道经营决策看板，以及}} [[{{由人工审批把关的多角色 AI Agent 运营体系}}]] {{的体验设计与研发落地}}。{{成功推动无效广告浪费占比}}从 39% 降至 20%，{{在预算持平下实现}}广告销售额{{逆势}}增长 69%。',
  },

  meta: {
    role: {
      en: '{{Product Designer & Design Engineer}}',
      zh: '{{产品设计师 & 设计工程师}}'
    },
    duration: {
      en: 'Feb 2026 – Present · Full-time',
      zh: '2026.02 – 至今 · 全职'
    },
    team: {
      en: '{{Solo Designer & Builder · With the owner and ops team}}',
      zh: '{{独立负责设计与研发落地 · 协同业务负责人与运营团队}}'
    },
    stack: {
      en: '{{Figma · Claude Code · WooCommerce}}',
      zh: '{{Figma · Claude Code · WooCommerce}}'
    },
  },

  domain: [
    { en: 'B2B Wholesale', zh: 'B2B 供应链电商' },
    { en: 'AI Workflows', zh: 'AI Agent 工作流' },
    { en: 'E-commerce', zh: '全渠道经营' },
  ],
  form: [
    { en: 'Product Design', zh: 'B端产品体验设计' },
    { en: 'Design Engineering', zh: '设计工程与全栈落地' },
    { en: 'AI Workflow Design', zh: '人机协同机制设计' },
  ],
  collaborators: [],

  colors: {
    heroGradient: 'linear-gradient(135deg, #1b1f16 0%, #7cb342 100%)',
    subtitleGradient: 'linear-gradient(135deg, #4a6b28 0%, #7cb342 100%)',
    underlineGradient: 'linear-gradient(135deg, #4a6b28 0%, #7cb342 100%)',
    textHighlightColor: '#7cb342',
    darkColor: '#3f5c22',
    lightColor: '#7cb342',
  },

  overview: {
    buttons: [
      { label: { en: 'Live Site', zh: '访问线上平台' }, url: 'https://gbkparts.com/', type: 'primary' }
    ]
  },

  sections: [
    {
      id: 'problem-1',
      title: { en: 'Problem #01', zh: '痛点 #01' },
      sectionTag: { en: 'Problem #01', zh: '{{痛点 #01 · 传统线下采购链路低效}}' },
      mainTitle: {
        en: 'Every Order Started With a Phone Call',
        zh: '{{强依赖人工电话与 PDF 询价，单一订单需历经多轮线下核查}}',
      },
      briefContent: {
        en: 'GBK Parts supplies heavy-duty truck parts to repair shops, fleets and distributors. [[Each distributor had its own price list and payment terms, kept by hand]]{{, so buyers had to call sales just to match competitor part numbers, check account pricing, and confirm pallet quantities}}.',
        zh: 'GBK Parts 向汽修厂、物流车队及区域经销商供应重卡配件。[[{{由于每家经销商的专属阶梯报价与账期条款均由人工离线维护，采购方必须反复致电销售，才能完成竞品交叉件号匹配、账户专属查价与整托起订量确认。}}]]',
      },
      challenge: {
        en: 'How might we let a buyer find, price and order a part without calling us?',
        zh: '{{如何构建线上自助采购体验，让 B 端买家无需人工介入即可独立完成件号匹配、专属查价与账期结账？}}',
      },
      icon: '💡',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/gbkparts/sections/ps-1-problem.jpg',
          labelInImage: true,
          alt: {
            en: 'Before: PDF price lists, phone calls and email. After: the GBK Parts B2B website with part number search',
            zh: '改版前：依赖 PDF 价目表、电话与邮件询价。改版后：支持交叉件号搜索的 GBK Parts B2B 自助采购平台',
          },
          caption: {
            en: 'Prices on the PDF are blurred.',
            zh: '历史离线 PDF 价目表（敏感商业报价已做脱敏处理）。',
          },
        }
      ]
    },

    {
      id: 'solution-1',
      title: { en: 'Solution #01', zh: '方案 #01' },
      sectionTag: { en: 'Solution #01', zh: '{{方案 #01 · B2B 自助采购平台与自研插件落地}}' },
      mainTitle: {
        en: 'Buyers Order Online, So Sales Spends Less Time on the Phone',
        zh: '{{重构 B2B 线上自助下单全链路，自研两套核心插件释放销售人工成本}}',
      },
      briefContent: {
        en: 'I designed the B2B website\'s design system and ordering experience. On Shopify or WooCommerce, tier pricing and invoicing each cost a separate subscription, so [[I built both as GBK\'s own {{PHP}} plugins with coding agents]].',
        zh: '{{我主导设计了 B2B 采购平台的设计规范与核心交易链路。针对 Shopify 与 WooCommerce 第三方阶梯价及账期插件订阅成本高、无法适配整托计价的痛点，}}[[{{我协同 Coding Agents 独立自研了分级控价与账期结算两套核心 PHP 插件}}]]{{，实现全流程线上闭环。}}',
      },
      icon: '🛒',
      imageDisplayMode: 'single',
      screensAfterImages: true,
      images: [
        {
          src: '/media/projects/gbkparts/v2/ps-1-solution.jpg',
          labelInImage: true,
          alt: {
            en: 'Four steps on the GBK Parts B2B website: search any part number, see your own price, paste a parts list, pay on Net 30',
            zh: 'B2B 平台四步核心采购体验：交叉件号精准检索、专属阶梯与整托报价、采购单批量粘贴匹配、Net 30 信用账期结账',
          },
        }
      ],
      screensCaption: {
        en: '{{All 9 steps of the B2B buying flow:}}',
        zh: '{{B2B 经销商线上自助采购完整 9 步交互链路：}}',
      },
      screens: [
        { label: { en: '01 · Search by part number', zh: '01 · 原厂/竞品交叉件号检索' }, image: '/media/projects/gbkparts/v2/buy-search.jpg' },
        { label: { en: '02 · Guest retail price', zh: '02 · 访客端标准零售报价' }, image: '/media/projects/gbkparts/v2/buy-product.jpg' },
        { label: { en: '03 · Logged-in tier price', zh: '03 · 经销商登录态专属阶梯价' }, image: '/media/projects/gbkparts/v2/buy-tier.jpg' },
        { label: { en: '04 · One-click full pallet', zh: '04 · 整托（72 件）一键批量加购' }, image: '/media/projects/gbkparts/v2/buy-pallet.jpg' },
        { label: { en: '05 · Paste parts list', zh: '05 · Quick Order 采购单批量粘贴' }, image: '/media/projects/gbkparts/v2/buy-paste.jpg' },
        { label: { en: '06 · Matched items', zh: '06 · 交叉件号智能解析与适配校验' }, image: '/media/projects/gbkparts/v2/buy-matched.jpg' },
        { label: { en: '07 · Account approval', zh: '07 · 经销商资质分级与信用账期配置' }, image: '/media/projects/gbkparts/v2/buy-terms.jpg' },
        { label: { en: '08 · Net 30 checkout', zh: '08 · 基于角色权限的 Net 30 账期结算' }, image: '/media/projects/gbkparts/v2/buy-checkout.jpg' },
        { label: { en: '09 · Invoice PDF', zh: '09 · 自动化 PDF 商业账单生成与催款' }, image: '/media/projects/gbkparts/v2/buy-order.jpg' },
      ]
    },

    {
      id: 'problem-2',
      title: { en: 'Problem #02', zh: '痛点 #02' },
      sectionTag: { en: 'Problem #02', zh: '{{痛点 #02 · 多渠道数据孤岛与对账内耗}}' },
      mainTitle: {
        en: 'Our Data Was Spread Across Four Platforms',
        zh: '{{四大销售与财务系统数据割裂，单次库存与漏单核查需耗费数日跨部门会议}}',
      },
      briefContent: {
        en: 'Once sales moved online, the website, Amazon, Walmart and QuickBooks each kept their own numbers {{with no shared SKU map}}. [[Every mismatch took days of cross-department meetings to trace.]]',
        zh: '{{业务线上化后，品牌官网、Amazon、Walmart 与财务系统 QuickBooks 各自形成数据孤岛。}}[[{{任何一处库存偏差或漏单异常，都需要跨部门拉会数日进行人工排查与对账。}}]]',
      },
      icon: '🧩',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/gbkparts/sections/ps-2-problem.jpg',
          labelInImage: true,
          alt: {
            en: 'Three mismatches: one product with stock counts of 18, 18 and 100; 54 of 272 marketplace order lines missing from the books; 39% of Amazon ad spend on searches that never sold. All lead to days of cross-team meetings',
            zh: '三大典型跨渠道数据异常：同一 SKU 在不同平台库存显示为 18、18 与 100；272 笔平台订单中有 54 笔漏记入账；Amazon 39% 广告预算消耗在零转化搜索词上',
          },
          caption: {
            en: 'Stock from the October 12 check. Orders from the July to October reconciliation. Ads from the week before the October 6 rules.',
            zh: '库存数据源自 10 月 12 日盘点；订单差异源自 7–10 月财务对账；广告数据源自 10 月 6 日策略上线前一周基线。',
          },
        }
      ]
    },

    {
      id: 'solution-2',
      title: { en: 'Solution #02', zh: '方案 #02' },
      sectionTag: { en: 'Solution #02', zh: '{{方案 #02 · 跨渠道经营决策与异常分发看板}}' },
      mainTitle: {
        en: 'A Decision Dashboard Brings Every Platform Into One View',
        zh: '{{构建跨平台经营决策看板，实现异常数据实时预警与人机协同分流}}',
      },
      briefContent: {
        en: 'I designed the dashboard {{with Business metrics and an actionable Tasks queue}}. Discrepancies are flagged and routed to {{You decide, Assigned to AI, or Scheduled}}, so [[issues that took days of meetings are now caught within hours]].',
        zh: '{{我主导设计了全渠道经营决策看板。系统自动识别各渠道库存、财务与广告数据偏差，并精准分发至人工决策者或对应 AI Agent，}}[[{{将过去耗时数日的跨部门对账缩短至数小时内闭环}}]]。',
      },
      icon: '📊',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/gbkparts/v2/ps-2-solution.jpg',
          labelInImage: true,
          alt: {
            en: 'Website, Amazon, Walmart and QuickBooks feeding one GBK decision dashboard',
            zh: '拉通官网、Amazon、Walmart 与 QuickBooks 四大渠道数据的 GBK 经营决策看板',
          },
          caption: {
            en: '{{The three alerts are the three mismatches from Problem #02.}} Dollar amounts are blurred.',
            zh: '{{看板底部的三条实时异常工单直接对应痛点 #02 中的三类典型偏差}}（敏感金额已做脱敏处理）。',
          },
        }
      ]
    },

    {
      id: 'problem-3',
      title: { en: 'Problem #03', zh: '痛点 #03' },
      sectionTag: { en: 'Problem #03', zh: '{{痛点 #03 · 纯人工运营低效与 AI 盲目自治风险}}' },
      mainTitle: {
        en: 'Weekly Checks Done by Hand, and Agents That Can Make Costly Mistakes',
        zh: '{{人工周报跑表耗时费力，而缺乏边界的 Agent 自动化极易造成主推品误判与资损}}',
      },
      briefContent: {
        en: 'Handing the weekly reports to AI meant [[an agent could change bids, prices and listings on its own]]. {{In one early run, the ad agent negated "stainless steel exhaust coupler" and hid our own 5-inch clamp ad.}}',
        zh: '{{若将每周繁琐的运营报表直接交由 AI 全权托管，}}[[{{缺乏权限约束的 Agent 极易擅自更改广告出价、商品定价与核心词库}}]]{{（早期试运行中，广告 Agent 便曾误将同义词 "stainless steel exhaust coupler" 列为否定词，导致核心 5 英寸卡箍广告被屏蔽 6 天）。}}',
      },
      icon: '⚠️',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/gbkparts/sections/ps-3-problem.jpg',
          labelInImage: true,
          alt: {
            en: 'A stack of weekly reports done by hand, and a search for stainless steel exhaust coupler where our own clamp ad was hidden because the agent blocked the term',
            zh: '左侧为过去依赖人工导表处理的繁琐周报；右侧为 Agent 误将买家高频同义词 stainless steel exhaust coupler 加入否定词库，导致自家核心卡箍广告被意外屏蔽',
          },
        }
      ]
    },

    {
      id: 'solution-3',
      title: { en: 'Solution #03', zh: '方案 #03' },
      sectionTag: { en: 'Solution #03', zh: '{{方案 #03 · 多 Agent 权限分层与人机协同机制（Human-in-the-Loop）}}' },
      mainTitle: {
        en: 'An Agent Workflow With Human Approval Built In',
        zh: '{{建立“Agent 草案生成 + 确定性代码校验 + 人工审批门禁”的人机协同治理体系}}',
      },
      briefContent: {
        en: 'I designed the workflow {{across 1 dispatcher and 6 role agents (35 skills): routine bid changes (18/27) run automatically, Python code checks block synonym negatives, and prices, stock, or budgets (9/27) pause for approval}}. [[The agents do the legwork, and my time goes to improving the business.]]',
        zh: '{{我设计了这套覆盖 1 个调度中枢与 6 个业务角色 Agent（35 项技能）的协同工作流：18/27 项常规调价自动执行，Python 确定性规则拦截同义词误杀，其余 9/27 项涉及调价、库存与预算的高风险变更强制暂停等待人工审批。}}[[{{由 Agent 承担数据汇总与调优草案拟定，核心精力得以聚焦于业务策略与体验优化。}}]]',
      },
      icon: '🤖',
      demo: 'ad-review',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/gbkparts/v2/ps-3-solution.jpg',
          labelInImage: true,
          alt: {
            en: 'Agents draft, code checks money rules, a human approves prices, stock, ad budgets and payments, then it goes live. A mistake that slips through becomes a new rule',
            zh: '四阶段治理流水线：Agent 拟定优化草案 → 确定性代码校验涉钱红线 → 人工审批价格/库存/预算 → 正式发布上线，并将漏判案例实时沉淀为新拦截规则',
          },
        },
        {
          src: '/media/projects/gbkparts/sections/ps-3-agents.jpg',
          labelInImage: true,
          alt: {
            en: 'A dispatcher hands tasks to six role agents: Amazon Ops, Walmart Ops, Website and Data, SEO and Content, Marketing, Inventory and Finance. Each one stops before uploads, submissions, imports, publishing, sending or stock changes, and I approve prices, stock, ad budgets, payments and anything sent out',
            zh: '1 个中枢 Dispatcher 协同 6 个业务角色 Agent（Amazon 运营、Walmart 运营、网站与数据、SEO 与内容、营销、库存与财务），所有涉及线上写入与资金变动的节点均强制触发人工审批拦截',
          },
        },
        {
          src: '/media/projects/gbkparts/v2/ps-3-approval.jpg',
          labelInImage: true,
          alt: {
            en: 'Three tiers of rules: 18 routine changes run automatically, 9 pause for a person, and dangerous actions are blocked in code',
            zh: '{{三级自治权限矩阵：Tier 1 常规调价自动执行（18/27）、Tier 2 敏感词与预算变更人工审批（9/27）、Tier 3 高危操作代码级硬拦截}}',
          },
        }
      ]
    },

    {
      id: 'design-system',
      title: { en: 'Design Iteration', zh: '设计系统升级' },
      sectionTag: { en: 'Design Iteration', zh: '{{设计系统 · DESIGN.md v2.1 规范落地}}' },
      mainTitle: {
        en: 'From 45 Font Sizes to Four',
        zh: '{{将全站 45 种杂乱字号收敛为 4 级规范，重塑高信息密度的 B2B 视觉语义}}',
      },
      briefContent: {
        en: 'The site had grown to 45 font sizes and 135 colors. I cut it to four sizes {{and nine color tokens (DESIGN.md v2.1)}}, and [[green now means a price, a link or the main button]]. The product and shop pages run on it, and the home and wholesale pages are next.',
        zh: '{{针对历史迭代遗留的 45 种字号与 135 种杂乱色值，我将全站字体层级收拢为 4 级标准字号，并严格定义色彩语义：}}[[{{品牌绿仅用于价格、有效链接与主行动点（CTA）}}]]{{。目前已全面落地商品详情页与商品列表页，后续将覆盖首页与批发专区。}}',
      },
      icon: '🎨',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/gbkparts/v2/design-system.jpg',
          alt: {
            en: 'GBK Parts color tokens, type scale, buttons and product row',
            zh: 'GBK Parts DESIGN.md v2.1 设计系统：色彩 Token、4 级字号阶梯、按钮规范及访客零售态 vs 经销商批发态商品页对比',
          },
          caption: {
            en: 'Tokens from DESIGN.md v2.1, {{shown on retail ($139) and logged-in wholesale ($96) product views}}.',
            zh: '基于 DESIGN.md v2.1 规范落地的{{未登录零售价（$139）与登录经销商阶梯价（$96 + 整托报价）双态对比}}。',
          },
        },
        {
          src: '/media/projects/gbkparts/sections/mobile.jpg',
          alt: {
            en: 'GBK Parts pages on phones',
            zh: '基于同一套设计 Token 适配的 GBK Parts 移动端响应式体验',
          },
          caption: {
            en: 'The same system on phones.',
            zh: '满足汽修车间与仓库主管移动场景高频补货的响应式界面。',
          },
        }
      ]
    },

    {
      id: 'impact',
      title: { en: 'Impact', zh: '业务价值与复盘' },
      sectionTag: { en: 'Impact', zh: '{{业务成果 · 核心经营指标全面提升}}' },
      mainTitle: {
        en: 'Live at gbkparts.com',
        zh: '{{全套体系于 gbkparts.com 正式投产，驱动广告 ROI、自然流量与财务对账全面提效}}',
      },
      briefContent: {
        en: 'Putting every channel in one view surfaced {{54 marketplace order lines}} the books had missed for months{{, while ad rules cut wasted spend from 39% to 20% and grew ad sales 69%}}.',
        zh: '{{全渠道经营看板上线后，不仅实现了广告投放的降本增效，更一次性追溯并找回了财务账目遗漏数月的平台订单。}}',
      },
      icon: '🚀',
      imageDisplayMode: 'single',
      images: [
        {
          src: '/media/projects/gbkparts/sections/impact.jpg',
          alt: {
            en: 'Quantifiable business results. Wasted ad spend 39% to 20%, ACOS across three tuned campaigns 21% to 15%, Amazon ad-driven sales up 69% on flat ad spend, average Google position up 11 places to 9.4, 20% of marketplace orders since July found missing from the books, 18 of 27 changes made by the agent and 9 left for a human to decide',
            zh: '六大核心量化成果：无效广告花费占比从 39% 降至 20%、三大调优活动 ACOS 从 21% 降至 15%、预算持平下广告销售额增长 69%、Google 自然搜索平均排名跃升 11 位至第 9.4 名、追回 20%（54/272）财务漏记订单、实现 18/27 常规运营动作自动执行与 9/27 高危动作人工把关',
          },
          caption: {
            en: 'Ranking from Search Console. Ad numbers compare the week before and after the October 6 rules. Order numbers come from the July to October reconciliation.',
            zh: '搜索排名数据源自 Google Search Console；广告指标对比 10 月 6 日策略上线前后各 7 天；订单数据源自 7–10 月全渠道财务对账。',
          },
        }
      ],
      columns: [
        {
          label: { en: 'What I learned', zh: '{{核心方法论沉淀}}' },
          text: {
            en: 'Designing for agents was mostly deciding what they may change on their own and when they must stop for a person.',
            zh: '{{Agent 体验设计的本质是“权限边界与容错机制设计”：明确界定哪些常规动作允许 AI 自动闭环、哪些高风险节点必须触发人工审批门禁，是建立业务信任的核心。}}',
          },
        },
        {
          label: { en: 'What I\'d do next', zh: '{{后续迭代规划}}' },
          text: {
            en: 'Count how many orders still come in by phone and email. The website is the one part without a number yet.',
            zh: '{{推进线上自助结账漏斗的精细化埋点，量化统计由传统电话/邮件询价迁移至线上全自助下单的订单转化占比。}}',
          },
        }
      ]
    }
  ],
};
