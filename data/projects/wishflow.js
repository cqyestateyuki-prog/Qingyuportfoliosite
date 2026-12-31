// wishflow — Passion Project(不占 Selected Work 的位, 但详情页按 featured 的深度做)
export const wishflow = {
  id: 'wishflow',
  year: '2026',
  featured: false,
  order: 0.4, // More Projects 第 4 张(2026-12-31 她定)

  // 卡片直接开线上站,不进站内详情页。
  // sections 里的案例内容留着不动:直接访问 /project/wishflow 仍然打得开,
  // 哪天想让它走详情页,把这一行删掉就行
  externalUrl: 'https://wishflow-ruddy.vercel.app',

  // 首页卡片 hover 时播这段(录屏,静音循环)。移开就卸载,不让它在后台一直解码
  hoverVideo: '/media/projects/wishflow/landing-flow.mp4',
  title: { en: 'Wishflow', zh: '愿航' },
  subtitle: { en: 'A Life-long Wish Navigator', zh: '一生级愿望导航' },
  industry: { key: 'consumer', en: 'Wellness Tech', zh: '身心健康' }, // key = More Projects 的筛选分类,en/zh = 卡片上的标签
  categories: ['Product Design', 'UIUX'],
  tags: ['Product Design', 'Design System', 'Generative Art', 'Bilingual'],
  techTags: ['#NextJS', '#Supabase', '#Claude', '#Capacitor'],

  thumbnail: '/media/projects/wishflow/wishflow-hero.png',
  brief: {
    en: 'A wish keeper for people who go quiet when tools start counting.',
    zh: '给那些一被打卡就沉默的人，做一个替他们保管愿望的地方。',
  },

  heroImage: '/media/projects/wishflow/wishflow-hero.png',
  heroVideo: '/media/projects/wishflow/full-flow.mp4',
  liveUrl: 'https://wishflow-ruddy.vercel.app',

  domain: [
    { en: 'Personal Wellbeing', zh: '个人成长' },
    { en: 'Generative Art', zh: '生成艺术' },
  ],
  form: [
    { en: 'Product & Visual Design', zh: '产品与视觉设计' },
    { en: 'Full-stack Build', zh: '全栈实现' },
  ],
  collaborators: [],
  meta: {
    role: { en: 'Product & Visual Designer', zh: '产品与视觉设计师' },
  },

  colors: {
    heroGradient: 'linear-gradient(135deg, #917fb9 0%, #cdc2e4 100%)',
    subtitleGradient: 'linear-gradient(135deg, #7c6aaa 0%, #a794d0 100%)',
    underlineGradient: 'linear-gradient(135deg, #7c6aaa 0%, #cdc2e4 100%)',
  },

  overview: {
    mainTitle: { en: 'Let wishes slowly take shape', zh: '让愿望，慢慢成形' },
    briefContent: {
      en: 'Every goal app I tried assumed the same user: someone who responds to streaks, progress bars and a red badge. [[Wishflow is built for the person that model loses]] — the one who stops opening the app the week they fall behind. So it keeps no streaks, shows no failures, and never asks you to catch up. A wish is [[a relationship, not a project]]: it does not need to be completed to have been worth having.',
      zh: '试过的目标类应用都默认同一种用户——会被连续打卡、进度条和小红点驱动的人。[[愿航是给那套模型留不住的人做的]]：一旦落下就再也不打开的人。所以它不记连续天数、不展示失败、也从不催你补回来。愿望是[[一段关系，不是一个项目]]——它不需要被完成，才算值得拥有。',
    },
    challenge: {
      en: 'How do you keep something alive across ten years without ever measuring it?',
      zh: '一样东西要陪一个人十年，却不能拿任何指标去量它——那要靠什么把它留住？',
    },
  },

  sections: [
    {
      id: 'principles',
      title: { en: 'Design Principles', zh: '设计原则' },
      sectionTag: { en: 'Design Principles', zh: '设计原则与边界' },
      mainTitle: { en: 'One question decides every screen', zh: '一个核心标尺，决定每一屏的取舍' },
      briefContent: {
        en: 'The whole design system answers to a single test: [[on your worst day, would you still dare to open this?]] If a screen could make someone feel behind, it does not ship.',
        zh: '整套设计系统只服从同一条准入标尺：[[在你状态最差的那一天，是否依然敢打开这款应用？]]凡是可能让用户产生“掉队感”的界面与提醒机制，一律不予上线。',
      },
      icon: '🌙',
      content: {
        en: "The four principles are ordered, not listed — when they conflict, the earlier one wins. Low stimulation: soft colour, no flashing contrast, no sudden motion. No pressure: no check-ins, no failure states, no comparison. Gentle company: the system carries the structure so the user only has to show up and feel. Continuously visible: a wish stays legible across decades and never expires.\n\nThat ordering is what made the hard calls easy. A streak counter would have been the single most engaging feature to add, and it is exactly what principle two forbids. The daily screen therefore counts nothing — it offers one wish worth two minutes, and treats two minutes as a complete answer.",
        zh: '四条核心设计原则按优先级严格排序，当体验发生冲突时，前者绝对优先：第一，低刺激（柔和色彩，克制对比与动效）；第二，零压迫（无连续打卡、无失败判定、无横向攀比）；第三，温和陪伴（由系统承担整理结构，用户只需上线感受）；第四，长期可见（愿望跨越数年依然清晰可辨、永不过期）。\n\n正是这一优先级排序让关键产品决策变得清晰。连胜统计原本是最容易拉升短期留存的功能，却正被第二条原则明确禁止。因此“今日页”不做任何数值统计，只呈现一个值得停留两分钟的愿望，并将这两分钟视为完整的陪伴闭环。',
      },
      imageDisplayMode: 'two-column',
      images: [
        { src: '/media/projects/wishflow/home-en.jpg', alt: { en: 'Landing — let wishes slowly take shape', zh: '落地页 · 让愿望慢慢成形' } },
        { src: '/media/projects/wishflow/phone-home-en.jpg', alt: { en: 'The same landing on phone', zh: '移动端首页体验' } },
      ],
    },
    {
      id: 'generative',
      title: { en: 'AI as an Illustrator', zh: '生成式视觉陪伴' },
      sectionTag: { en: 'Generative Art', zh: '生成式插画体验' },
      mainTitle: { en: 'The AI draws, it does not advise', zh: 'AI 只负责作画具象，从不对人说教' },
      briefContent: {
        en: 'Write a wish in one sentence and the model returns [[a hand-drawn flowing line]] — not a plan, not a breakdown, not five recommended next actions. The wish gets a face before it gets a schedule.',
        zh: '用户写下一句话愿望，模型返回的不是待办拆解或行动清单，而是[[一幅随心流淌的手绘矢量线条]]。让愿望在进入日程之前，先拥有属于自己的视觉形态。',
      },
      content: {
        en: "Most AI features in this category generate advice. Advice is a form of pressure: it implies there is a correct next move you have not made yet. So the model here is pointed somewhere else entirely — it reads the sentence, classifies the life domain and mood, and produces an SVG in the product's single visual motif: one trembling line walking through time.\n\nThe practical benefit is that the artefact is small, vector, and yours. Each wish carries its own drawing, so a gallery of four wishes already feels like a personal collection rather than a list of rows.",
        zh: '同类情感与目标产品的 AI 往往热衷输出“建议”，而建议本身会隐含一种压力——暗示你还有某件正确的事没去做。因此这里的模型完全转向另一种陪伴逻辑：理解语义背后的生活象限与情绪基调，并生成一段以唯一核心视觉母题（一条随时间微颤前行的线条）构成的 SVG 作品。\n\n这种轻量级矢量资产完全属于用户个人，只需四个愿望，展厅就会像私人画廊而非冷冰冰的任务清单。',
      },
      images: [
        { src: '/media/projects/wishflow/try-en.jpg', alt: { en: 'Describe a wish, AI draws it', zh: '输入一句愿望，由 AI 为它绘制专属线条' } },
      ],
    },
    {
      id: 'threeviews',
      title: { en: 'Three Ways to Look', zh: '多维视角切换' },
      sectionTag: { en: 'Wish Gallery', zh: '愿望展厅视角' },
      mainTitle: { en: 'Same wishes, three ways to look', zh: '同一组愿望，三种截然不同的关系视角' },
      briefContent: {
        en: 'Board, Galaxy and River are [[not filters]] — they are three different relationships with the same set of wishes: what I have, where they sit in my life, and how they drift.',
        zh: '画板（Board）、星系（Galaxy）与长河（River）[[并非普通筛选视图]]，而是人与同一组愿望建立的三种关系：此刻我拥有什么、它们在生命尺度中处于何处、以及它们如何随时间流转。',
      },
      content: {
        en: "Board is the everyday view: pinned paper, closest to a desk. Galaxy places each wish on an age ring around a core marked You — the wish is not on a deadline, it is at a distance. River lays the same wishes along a life timeline with paper cranes at the age markers, so the eye reads them as movement rather than as a backlog.\n\nSwitching views is the cheapest way to change how a wish feels without changing a single word of it. That is the whole argument of the screen.",
        zh: '画板视图贴近日常桌面便签；星系视图以“你”为圆心，按人生年龄环安放愿望——它没有截止日期，只有心理距离；长河视图则沿生命时间轴展开愿望并标记千纸鹤节点，让视线将其读作流动的生命叙事，而非积压的待办池。\n\n无需修改愿望文字，仅切换空间隐喻即可重塑用户的情绪感受，这正是多视图架构的核心设计主张。',
      },
      imageDisplayMode: 'grid',
      images: [
        { src: '/media/projects/wishflow/wishes-board-en.jpg', alt: { en: 'Board — pinned paper', zh: '画板视图 · 日常桌面便签' } },
        { src: '/media/projects/wishflow/wishes-galaxy-en.jpg', alt: { en: 'Galaxy — wishes on age rings around You', zh: '星系视图 · 围绕自我的年龄环' } },
        { src: '/media/projects/wishflow/wishes-river-en.jpg', alt: { en: 'River — a life timeline', zh: '长河视图 · 生命时间轴' } },
      ],
    },
    {
      id: 'shipping',
      title: { en: 'Shipping', zh: '技术架构与交付' },
      sectionTag: { en: 'Build', zh: '工程架构与端到端上线' },
      mainTitle: { en: 'Bilingual, local-first, and packaged as an app', zh: '原生双语、本地优先架构与跨端全栈上线' },
      briefContent: {
        en: 'Wishes live [[on the device first]] and only sync when you sign in — so the product works, and reads as complete, before anyone has an account.',
        zh: '所有愿望数据优先沉淀在[[本地设备端]]，仅在登录时云端同步——让用户在零注册门槛下即刻体验完整的产品闭环。',
      },
      content: {
        en: "Next.js on Vercel, Supabase for auth and sync, Claude for classification and the SVG, Capacitor for the iOS and Android shells. Both languages are hand-written rather than machine-translated, down to the small differences in tone: the Chinese copy is softer and shorter, the English carries more rhythm.\n\nThe local-first choice is a design decision more than a technical one. Asking someone to create an account before they can write their first wish is exactly the kind of small pressure the product exists to avoid.",
        zh: '技术栈采用 Next.js（Vercel 部署）、Supabase 鉴权与同步、Claude 完成语义分类与矢量绘线，并通过 Capacitor 打包为 iOS/Android 移动应用。全站中英双语文案均针对语言语感独立撰写（中文更温润凝练，英文注重节奏留白）。\n\n选择 Local-First（本地优先）不仅是技术选型，更是关键体验决策：绝不让用户在写下第一个愿望前就被迫面对注册登录墙的打断与心理压力。',
      },
      imageDisplayMode: 'two-column',
      images: [
        { src: '/media/projects/wishflow/daily-en.jpg', alt: { en: 'Today — a mood, and one wish worth two minutes', zh: '今日情绪与两分钟愿望陪伴' } },
        { src: '/media/projects/wishflow/phone-gallery-en.jpg', alt: { en: 'Wish gallery on phone', zh: '移动端愿望展厅' } },
      ],
    },
  ],
};
