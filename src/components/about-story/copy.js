// /about 全部文案(中英两份,各自不混另一种语言;品牌名 HexaEdge / GBK Parts / Kbaso / Forestar / Elaris / Claude 保留原文)。
// 事实都来自简历和 data/projects/*.js,改数字前先核对。
// 对外英文:不用破折号、不用 AI 高频词(见 WRITING-GUIDE.md)。

const LINKS = { gbk: '/project/gbkparts', kbaso: '/project/kogna', hexaedge: '/project/hexaedge' };

export const STORY = {
  en: {
    lang: 'en',
    name: 'Serena Cao',
    stmtR: 'I bridge the gap between\ndesign and engineering.',
    stmtZ: 'I focus on launching real products\nin fast-moving environments.',
    factsR: [
      ['Judgment over optimization', "I know what's worth doing, not just what's possible."],
      ['User intuition', 'I understand what people need beyond what they say.'],
      ['Taste', 'I recognize quality and can distinguish "technically correct" from "actually good."'],
    ],
    factsZ: [
      ['Contextual understanding', 'I process complex, ambiguous information quickly.'],
      ['Adaptive execution', 'I adjust direction mid-work based on what I learn.'],
      ['From UX to production', 'I design intuitive UX, solve complex problems, and ship inside production codebases.'],
    ],

    headL: "Where I've been.",
    headR: 'What I built.',
    lines: [
      { org: 'Alibaba', year: '2020', tag: 'Product Designer · 60k+ community · 85% sell-through',
        desc: 'Led concept-to-launch anime and gaming merchandise with 200+ independent artists, building the brand behind a 60,000+ collector community with 85% sell-through.' },
      { org: 'Parsons', year: '2022', tag: 'M.F.A. Design & Tech · UF CS minor',
        desc: 'Completed M.F.A. in Design and Technology after a UF B.A. and CS minor, moving from static Figma handoffs to shipping web, 3D, and AI products in code.' },
      { org: 'Forestar', year: '2025', tag: 'E-commerce Ops · GMV +20% · retention +15%',
        desc: 'Owned TikTok Shop livestream UI and ran A/B tests across visual treatments, lifting viewer retention 15%, growing GMV 20%, and lifting CTR 12%.' },
      { org: 'GBK Parts', year: '2026', tag: 'B2B platform & AI ops · ad waste 39% → 20%',
        desc: 'Designed the B2B ordering site, cross-channel dashboard, and human-approved AI ops workflows, cutting wasted ad spend 39% to 20% and growing ad sales 69%.', link: LINKS.gbk },
      { org: 'Kbaso', year: '2026', tag: 'Design system · React / Next.js · CI design QA',
        desc: 'Led product UX and the design system for Kbaso Insights, turning fragmented data into Smart Tiles and shipping React UI with automated design QA.', link: LINKS.kbaso },
      { org: 'HexaEdge', year: '2026', tag: 'Solo AI SaaS · Next.js, FastAPI, RAG',
        desc: 'Designed, engineered, and launched an AI decision product at hexaedge.co with paid plans, pairing deterministic Liuyao rules with a 333-link RAG case graph.', link: LINKS.hexaedge },
    ],
    guaKicker: (n) => `Hexagram ${n}`,
    reading: {
      gloss: 'I believe the AI age rewards taste, judgment, and the will to build. I want to build alongside people who share those values, and turn technology toward good.',
    },
    caseStudy: 'Case study',

    deskTitle: 'My desk, 2026.',
    desk: {
      meos: {
        tag: 'ME OS · Personal AI System',
        story: 'A human possibility system built around thought, memory, learning, and creation. Instead of folders and apps, it pairs traceable memory with agents to expand what I imagine and build.',
      },
      gbk: {
        tag: 'GBK Parts · Work Station',
        story: 'B2B ordering platform, cross-channel dashboard, and human-approved AI ops that cut wasted ad spend from 39% to 20% and lifted ad sales 69%.',
      },
      kbaso: {
        tag: 'Kbaso · Design Project',
        story: 'Product UX and design system for Kbaso Insights, turning fragmented data into Smart Tiles and shipping React UI with automated design QA.',
      },
      photo: {
        cap: 'NYC Hackathon',
        story: 'Shipping with teammates at the XRP Ledger Hackathon in New York.',
      },
      ip: {
        tag: 'Serena & Elaris Personal IP',
        story: 'My original virtual IP and Elaris universe, connecting character art, music, and interactive storytelling.',
      },
      hexaedge: {
        tag: 'HexaEdge · Personal Brand',
        story: 'My solo AI metaphysics brand, turning classical Liuyao into deterministic rules and a 333-link case graph.',
      },
      quant: {
        kicker: 'QUANT SYSTEMS · W0–W6',
        title: 'Seven-Agent Trading Desk',
        stats: ['610+ blind audits', '8,913 tests', '-94% alert noise'],
        story: 'A seven-role multi-agent trading organization separating AI judgment from deterministic code, with cross-model blind review and fail-closed human veto gates.',
      },
    },

    castTag: 'Act IV · Your turn',
    castTitle: 'Cast one yourself.',
    castSub: 'Hold a question in mind and toss three coins, six times. Typing it is optional, and nothing you type leaves this page.',
    placeholder: 'What should I build next?',
    toss: (k) => `Toss three coins · ${k} of 6`,
    tossing: 'Tossing…',
    kinds: { 6: 'old yin, will change', 7: 'young yang', 8: 'young yin', 9: 'old yang, will change' },
    resultTitle: 'Your hexagram',
    becomes: 'Changing into',
    noMoving: 'No moving lines. The reading stays as it is.',
    fullReading: 'Want the full reading? HexaEdge writes one from the same three-coin cast.',
    openHexaedge: 'Open HexaEdge',
    orEmail: 'Or skip the oracle and talk to me:',
    copyEmail: 'Copy email', copied: 'Copied', resume: 'Resume',
    again: 'Cast again',
  },

  zh: {
    lang: 'zh',
    name: '曹清瑜',
    stmtR: '我打通设计与工程\n之间的间隙，',
    stmtZ: '专注于在快节奏环境中\n推出真正的产品。',
    factsR: [
      ['判断优先于优化', '知道什么值得做，而不只是什么能做。'],
      ['用户直觉', '理解人们言语之外的真实需要。'],
      ['品味', '能分辨「技术上正确」与「真正好」的区别。'],
    ],
    factsZ: [
      ['语境理解', '快速消化复杂、模糊的信息。'],
      ['自适应执行', '依据过程中学到的东西，随时调整方向。'],
      ['从体验到上线', '设计直觉的用户体验、解决复杂问题，并在生产代码库中直接交付。'],
    ],

    headL: '六段经历。',
    headR: '六份产出。',
    lines: [
      { org: '阿里巴巴', year: '2020', tag: '产品设计师 · 6 万+ 社区 · 售罄率 85%',
        desc: '联合 200+ 独立艺术家完成动漫与游戏衍生品从概念到上市全链路设计，搭建 6 万+ 收藏社区品牌视觉，售罄率达 85%。' },
      { org: '帕森斯', year: '2022', tag: '设计与技术硕士 · 计算机辅修背景',
        desc: '在佛罗里达大学数字艺术与计算机辅修基础上完成设计与技术硕士，从静态交稿转向亲手交付网页、三维与人工智能产品。' },
      { org: 'Forestar', year: '2025', tag: '电商运营 · 成交额 +20% · 留存 +15%',
        desc: '主导 TikTok Shop 直播间界面视觉与对照实验迭代，观众留存提升 15%，商品页与内容优化带动成交额增长 20%、点击率提升 12%。' },
      { org: 'GBK Parts', year: '2026', tag: 'B2B 平台与智能体 · 无效广告 39% → 20%',
        desc: '主导自助 B2B 订货网站、多渠道销售看板与带人工审批门禁的智能体流程，无效广告占比由 39% 降至 20%，广告销售额增长 69%。', link: LINKS.gbk },
      { org: 'Kbaso', year: '2026', tag: '设计系统 · 前端交付 · 自动化走查',
        desc: '主导 Kbaso Insights 信息架构与设计系统，将多工具数据整合为卡片式看板，直接在生产代码交付界面并搭建自动化设计走查工具。', link: LINKS.kbaso },
      { org: 'HexaEdge', year: '2026', tag: '独立全栈产品 · 已上线并开放付费',
        desc: '独立完成产品定义、设计系统与全栈开发并上线 hexaedge.co，结合确定性六爻规则引擎与 333 条案例图谱，支持付费导出完整报告。', link: LINKS.hexaedge },
    ],
    guaKicker: (n) => `第 ${n} 卦`,
    reading: {
      gloss: '我相信 AI 时代奖励的是品味、判断力和动手做的勇气。也想和价值观相近的人并肩，把技术用在向善的地方。',
    },
    caseStudy: '查看案例',

    deskTitle: '我的桌面，2026。',
    desk: {
      meos: {
        tag: 'ME OS · 个人计算系统',
        story: '围绕人的意图、思想、学习与创造打造的个人计算系统。不止于文件夹和聊天框，它用可追溯记忆与智能体拓展想象，帮我把想法变成真实世界里的作品。',
      },
      gbk: {
        tag: 'GBK Parts · 工作站',
        story: '主导自助 B2B 订货站、多渠道看板与带人工审批门禁的智能体流程，无效广告占比从 39% 降至 20%，广告销售额增长 69%。',
      },
      kbaso: {
        tag: 'Kbaso · 设计项目',
        story: '主导 Kbaso Insights 信息架构与设计系统，将分散数据整合成卡片式看板，直接在生产代码交付界面并搭建自动化走查工具。',
      },
      photo: {
        cap: '纽约黑客松',
        story: '在纽约黑客松现场和队友一起从零把产品做出来。',
      },
      ip: {
        tag: 'Serena & Elaris 个人 IP',
        story: '我的原创个人 IP 与 Elaris 愿力世界，将角色设定、音乐与交互叙事串在一起。',
      },
      hexaedge: {
        tag: 'HexaEdge · 个人玄学品牌',
        story: '我的个人玄学人工智能品牌，把传统六爻写成确定性规则与 333 条案例图谱，独立开发上线。',
      },
      quant: {
        kicker: '量化多智能体 · W0–W6',
        title: '七角色量化交易工作台',
        stats: ['610+ 盲审', '8,913 项测试', '-94% 告警噪音'],
        story: '七角色多智能体量化协作架构：严格切分智能体判断与确定性代码，配跨模型盲审与强阻断人工审批门禁。',
      },
    },

    castTag: '第四幕 · 轮到你',
    castTitle: '你也起一卦。',
    castSub: '心里想一个问题，摇三枚铜钱，共六次。问题可以不写；写了也不会离开这个页面。',
    placeholder: '我下一步该做什么？',
    toss: (k) => `摇三枚铜钱 · 第 ${k} / 6 次`,
    tossing: '摇卦中…',
    kinds: { 6: '老阴，会变', 7: '少阳', 8: '少阴', 9: '老阳，会变' },
    resultTitle: '你的卦',
    becomes: '变为',
    noMoving: '没有动爻，卦象不变。',
    fullReading: '想看完整解读？HexaEdge 用同样的三钱法，为你写一份。',
    openHexaedge: '打开 HexaEdge',
    orEmail: '或者不问卦，直接找我：',
    copyEmail: '复制邮箱', copied: '已复制', resume: '简历',
    again: '再起一卦',
  },
};
