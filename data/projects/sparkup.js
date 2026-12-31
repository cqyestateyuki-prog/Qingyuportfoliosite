// sparkup
export const sparkup = {
    id: 'sparkup',
    featured: false, order: 0.1, // More Projects 第一排第一张(2026-10-26 她定)
    // 碎片墙:成品图(Diagnostic / Forge / Validation)要连着排在 04-06,
    // UI Kit 别插在中间,往后排到最后一格
    artifactSlot: 6,
    title: 'Spark Up',
    year: '2026',
    subtitle: {
      en: 'Where Ideas Get Their First Spark',
      zh: '让创意迸发第一道火花'
    },
    industry: { key: 'ai', en: 'Startup Tools', zh: '创业工具' }, // key = More Projects 的筛选分类,en/zh = 卡片上的标签
    categories: ['AI', 'Product Design', 'UIUX', 'Research'],
    tags: ['Product Strategy', 'UX Design', 'UI Design', 'Figma Make', 'Google AI Studio', 'Next.js', 'Tailwind CSS', 'FastAPI', 'Firebase', 'OpenAI API', 'AWS', 'JTBD', 'Kano Model'],
    techTags: ['#Figma Make', '#Google AI Studio', '#Next.js', '#Tailwind CSS', '#FastAPI', '#Firebase', '#OpenAI API', '#AWS'],

    thumbnail: '/media/projects/sparkup/hero-first-spark-16x10.jpg',
    brief: {
      en: 'An AI platform that diagnoses startup readiness, generates personalized business ideas, and validates them through community feedback.',
      zh: '面向准创业者的 AI 创业可行性诊断与创意孵化平台：通过六维准备度评估、条件约束式 AI 创意生成与社区反馈验证，实现从 0 到 1 商业闭环。'
    },
    // Product Hunt 宣图 "Where ideas get their First Spark"
    heroImage: '/media/projects/sparkup/hero-first-spark.jpg',
    heroVideo: null,

    domain: [
      { en: 'AI Product', zh: 'AI 产品' },
      { en: 'Startup Mentorship', zh: '创业辅导' },
      { en: 'B2B SaaS', zh: 'B2B SaaS' }
    ],
    form: [
      { en: 'Product Strategy', zh: '产品策略' },
      { en: 'UX/UI Design', zh: 'UX/UI 设计' },
      { en: 'Design System', zh: '设计系统' },
      { en: 'User Research', zh: '用户研究' }
    ],
    collaborators: ['Yi Bao (Team Lead)', 'Serena Cao (Designer)', 'Peixin Gao (Developer)', 'Jinjing Yi (Developer)'],

    role: {
      sectionTag: '4-person team · 3 months',
      title: 'Product Lead & Design Lead',
      responsibilities: [
        'Led product strategy: user research (151 surveys, 10+ interviews), JTBD / Four Forces / Kano analysis, and the pivot from community platform to AI-first diagnostic',
        'Owned end-to-end UX/UI: Figma sketches → Figma Make for prototyping and iteration → Google AI Studio for finalizing the component library and design system',
        'Defined the Two-Tier Diagnostic framework (Lite 10Q + Enhanced 30Q+) and Guest-to-User conversion flow',
        'Designed the Spark Forge interaction: constrained AI generation with drag-and-drop Idea Seeds, budget/scope inputs, and Forging animation',
      ]
    },

    colors: {
      heroGradient: 'linear-gradient(135deg, #0f172a 0%, #0081d4 100%)',
      subtitleGradient: 'linear-gradient(135deg, #0081d4 0%, #0081d4 100%)',
      underlineGradient: 'linear-gradient(135deg, #0081d4 0%, #0081d4 100%)',
      textHighlightColor: '#0081d4',
      darkColor: '#1a1a2e',
      lightColor: '#0081d4'
    },

    overview: {
      mainTitle: {
        en: 'A Reality Check for People With Startup Anxiety',
        zh: '从盲目焦虑到客观量化：打造低心理门槛的创业准备度诊断工作台'
      },
      briefContent: {
        en: '**SparkUp** is an [[AI-powered pre-entrepreneurship platform]] that [[diagnoses startup readiness, generates personalized business ideas, and validates them through community feedback]]. It targets a specific audience: people who scroll through startup success stories on social media and feel a mix of envy and anxiety, wondering, "Could I do this too?" Rather than hand out generic encouragement, SparkUp gives users an [[honest diagnostic of where they stand]] across six dimensions, then uses AI to [[forge business ideas tailored to their strengths and constraints]]. The core loop is simple: diagnose your readiness, forge ideas with AI, and validate them with the community.',
        zh: '**SparkUp** 是一款聚焦创业前期阶段的 [[AI 创业评估与创意孵化平台]]，围绕[[六维准备度诊断、约束式 AI 创意锻造与社区可行性验证]]构建完整闭环。针对社交媒体创业叙事引发的“能否入局”自我怀疑，产品摒弃泛泛的鸡汤式鼓励，提供基于六大维度的[[客观可行性诊断]]，并依据个人优势与资源约束利用 AI [[定制可落地的商业方案]]。'
      },
      challenge: {
        en: 'How might we help people with vague startup ambitions get an honest, low-pressure read on their readiness without discouraging them or wasting their time?',
        zh: '如何帮助带有模糊创业意向的群体，在低心理压力下获得客观、可信且可直接指导行动的创业准备度评估？'
      },
      challenges: [
        'How might we help people with vague startup ambitions get an honest read on their readiness without discouraging them?',
        'How might we make a diagnostic assessment feel low-stakes enough for cold traffic to complete?',
        'How might we bridge the gap between "I want to start something" and "Here is something concrete I could start"?',
        'How might we design around AI latency so wait time feels productive, not frustrating?'
      ],
      buttons: [
        { label: 'Live Site', url: 'https://willinghood-core-wwmhkbgzea-uc.a.run.app/', type: 'primary' }
      ]
    },

    sections: [
      {
        id: 'the-problem',
        title: { en: 'The Problem', zh: '业务痛点' },
        sectionTag: { en: 'The Problem', zh: '业务背景与核心痛点' },
        mainTitle: {
          en: '"Am I Even Capable?" Was the Question No One Answered',
          zh: '现有工具聚焦“如何执行”，却无人回答用户最前序的“是否具备条件”决策焦虑'
        },
        briefContent: {
          en: 'Our JTBD research surfaced a core tension. When people see startup stories on social media, their first question isn\'t "Who can help me?" It\'s [["Am I even capable?"]] Existing tools skip past this and jump straight to networking, pitch decks, or motivational content. But the real anxiety is personal: people want to know, at low cost, whether the whole thing is even worth pursuing. The [[Four Forces model]] made it concrete. The push was income ceilings and a loss of meaning at work; the pull was a wish for honest self-knowledge instead of guesswork; the anxiety was the fear of wasting time on an unvalidated path; the habit was endless research with no structured self-reflection. So the design problem was clear: build a tool that [[replaces vague self-doubt with a structured, honest readiness picture]].',
          zh: 'JTBD 调研揭示了关键认知断层：用户在接触创业内容时，首要疑问并非资源对接，而是[["我是否具备入局能力？"]]。现有平台直接跳过这一评估前序节点，导致用户在缺乏客观依据时陷入无限调研内耗。基于[[推拉焦虑习惯四力模型]]，核心设计目标确立为：用[[结构化、可量化的能力评估图谱替代模糊自我怀疑]]。'
        },
        icon: '💡',
        imageDisplayMode: 'single',
        images: [
          {
            src: '/media/projects/sparkup/problemstatement.png',
            alt: 'Problem Statement',
            caption: '90% of aspiring founders never launch. The biggest hurdle is the lack of structured guidance.'
          }
        ]
      },

      {
        id: 'process-research',
        title: { en: 'Research', zh: '用研与转向' },
        sectionTag: { en: 'Research', zh: '用户洞察与战略转向' },
        mainTitle: {
          en: '151 Surveys Killed Our First Idea, Then Gave Us a Better One',
          zh: '151 份用研数据推翻初版社区方案，确立 AI 准备度诊断核心赛道与无墙转化流'
        },
        // 2026-10-20 压短:调研数字和 JTBD/Kano 图里有,Two-Tier 细节在 Final Solution,工具链在 Role,这里只讲转向
        briefContent: {
          en: 'The research I led showed that people [[did not know whether they were ready to start a business]], so our team dropped the community platform we had spent months on and rebuilt Spark Up around an AI diagnostic. In the Kano survey, people rated a sign-up wall before seeing any result as a negative, so I let guests finish the [[10-question Lite Diagnostic]] first and sign up only to save their score.',
          zh: '我主导的 151 份定量调研与 10+ 深度访谈证实，[[多数潜在创业者甚至无法判断自身是否做好准备]]，团队据此果断舍弃打磨数月的纯社区模式，全面转向 AI 诊断引擎。同时依据 Kano 模型结果（结果前置注册墙为强负向体验），我重构了转化为“先完成 [[10 题轻量诊断]] 拿结果，仅在保存报告时触发注册”的低阻漏斗。'
        },
        icon: '🔍',
        imageDisplayMode: 'alternating',
        images: [
          {
            src: '/media/projects/sparkup/marketresearch.png',
            alt: 'Market Research',
            caption: '72% of Americans and 73% of Chinese consumers are engaged in or considering side hustles.'
          },
          {
            src: '/media/projects/sparkup/userresearch.png',
            alt: 'User Research',
            caption: '151 surveys and 10+ interviews revealed the core pain: not knowing whether they are ready.'
          }
        ]
      },

      {
        id: 'process-design',
        title: { en: 'Iteration', zh: '体验演进' },
        sectionTag: { en: 'Iteration', zh: '交互与视觉体系迭代' },
        mainTitle: {
          en: 'From Boring Survey to 3D Command Deck',
          zh: '从传统静态问卷，演进为高沉浸感的创业能力实验室与 Spark Forge 交互工作台'
        },
        briefContent: {
          en: '**Phase 1 (Dashboard)**: flat layout → [["Future Lab"]] style with Bento Grid, Glassmorphism cards, and 3D parallax mouse tracking. **Phase 2 (AI Diagnostic)**: Google Forms survey → [[3D grid background]] with radar-scan iconography and Quick/Full dual-path selection. **Phase 3 (Idea Bank → Spark Forge)**: static card grid → [[Spark Forge]] where users drag seeds, set constraints, and Ignite to generate ideas.',
          zh: '**第一阶段（工作台重构）**：告别扁平列表，确立结合 Bento 网格与玻璃拟态的 [["Future Lab"]] 视觉语言；**第二阶段（诊断体验升级）**：将传统表单转化为搭载动态雷达扫描的双路径评估矩阵；**第三阶段（Spark Forge 交互创新）**：以“种子拖拽 + 预算约束 + 一键点燃”的可控式生成体验，取代千篇一律的文本对话框。'
        },
        icon: '🎨',
        // Iteration 配图先撤下,待新图定稿后再补。
        // UI Kit 直接在页内跑,默认不吃鼠标,点一下才能滚动翻看;
        // link 会挂到 embed 右上角,想看全屏的从那里跳出去
        embed: {
          src: '/sparkup-ui-kit/index.html',
          title: 'Spark Up UI Kit',
          ratio: '16 / 10',
          activateLabel: 'Click to browse the kit',
          caption: 'Every screen that shipped, in one board: the diagnostic, the forge, and the dashboard.'
        },
        link: {
          label: 'View the UI Kit',
          url: '/sparkup-ui-kit/index.html',
        }
      },

      {
        id: 'process-tech',
        title: { en: 'Technical', zh: '工程架构' },
        sectionTag: { en: 'Technical', zh: '全栈技术与部署交付' },
        mainTitle: {
          en: 'Next.js + AWS, Delivered in 3 Months',
          zh: '4 人产研团队历时 3 个月完成全栈开发与 AWS 云原生部署上线'
        },
        briefContent: {
          en: 'The project was [[delivered in 3 months]] by a 4-person team. Tech stack: **Next.js** + **TypeScript** + **Tailwind CSS** for the frontend, **FastAPI (Python)** for the backend, **Firebase** for auth and data, **OpenAI API** for AI features, and **AWS** (ECR + App Runner + Terraform) for deployment. Bilingual i18n (EN/ZH); mobile-first responsive design.',
          zh: '4 人敏捷团队历时 [[3 个月完成从 0 到 1 全栈交付]]：前端基于 **Next.js + TypeScript + Tailwind CSS** 构建双语响应式系统，后端采用 **FastAPI + Firebase + OpenAI API**，并通过 **Docker + Terraform + GitHub Actions CI/CD** 稳定部署于 AWS 云环境。'
        },
        icon: '💻',
        buttons: [],
        features: [
          {
            name: 'Next.js + Tailwind CSS',
            description: 'Frontend & UI',
            detail: 'Next.js + TypeScript; Tailwind CSS + Radix UI components; bilingual i18n (EN/ZH); mobile-first responsive design'
          },
          {
            name: 'FastAPI + Firebase + OpenAI',
            description: 'Backend & AI',
            detail: 'Python FastAPI backend; Firebase Auth + Firestore for persistence; OpenAI API for diagnostic analysis, idea generation, business plans, and challenge paths'
          },
          {
            name: 'AWS Deployment',
            description: 'Infrastructure & CI/CD',
            detail: 'Docker → AWS ECR → AWS App Runner; Terraform for infrastructure; GitHub Actions CI/CD with version-tag triggered deploys'
          }
        ]
      },

      {
        id: 'the-solution',
        title: { en: 'Final Solution', zh: '核心方案' },
        sectionTag: { en: 'Final Solution', zh: '核心功能闭环方案' },
        mainTitle: {
          en: 'Diagnose → Forge → Validate: One Continuous Journey',
          zh: '诊断 → 锻造 → 验证：构建全链路连续式创业决策体验（已上线 Product Hunt）'
        },
        briefContent: {
          en: 'Three capabilities, one continuous flow: [[Diagnose]] your readiness, [[Forge]] personalized ideas with AI, and [[Validate]] them through community feedback. Launched on [[Product Hunt]].',
          zh: '三大核心引擎串联无缝用户动线：以[[能力诊断]]定位短板，以[[约束式 AI 锻造]]生成定制方案，以[[社区反馈]]完成真实需求校验，全站已正式上线 [[Product Hunt]]。'
        },
        icon: '🚀',
        featureDisplayMode: 'stacked',
        // 01/02/03 文字在上、通栏配图在下,逐条交错排列
        features: [
          {
            name: 'AI Readiness Diagnostic',
            detail: 'Lite (10Q) + Enhanced (30Q+) across 6 dimensions with smart routing. Radar Chart makes strengths and gaps actionable at a glance.',
            image: '/media/projects/sparkup/final-ignite-dashboard.jpg',
            imageCaption: 'Diagnostic dashboard: Total Readiness score, 6-dimension radar, and recommended next steps'
          },
          {
            name: 'Spark Forge',
            detail: 'Set keywords, budget, and scope, optionally drag in an Idea Seed, and AI generates business ideas matched to your diagnostic profile.',
            // 这里以前挂的是 hero 那张 Product Hunt 宣图,和顶部大图重复,
            // 碎片墙也因为去重把这一格整个跳掉了,换成产品里真实的 Forge 界面
            image: '/media/projects/sparkup/final-spark-forge.jpg',
            imageCaption: 'Spark Forge: drag in Idea Seeds, set budget and scope, and let AI forge ideas matched to your profile'
          },
          {
            name: 'Validation & Dashboard',
            detail: 'Publish ideas to Spark Square for community feedback. Dashboard ties it together: Readiness Score, radar breakdown, Spark Stash, and recommendations.',
            image: '/media/projects/sparkup/final-spark-card.jpg',
            imageCaption: 'A generated Spark Card: pain point, AI solution, cost budget, and time investment at a glance'
          }
        ]
      },

      {
        id: 'impact-reflection',
        title: { en: 'Impact & Reflection', zh: '价值与复盘' },
        sectionTag: { en: 'Impact & Reflection', zh: '产品成果与项目复盘' },
        mainTitle: {
          en: 'Trusting Data Over Instinct, Honesty Over Empty Encouragement',
          zh: '用 151 份用研实证校准产品方向，确立北极星转化指标与容错兜底机制'
        },
        briefContent: {
          en: '[[151 survey responses]] drove a complete product pivot, from community matching to an AI-first diagnostic and ideation tool. Our North Star metric was **Readiness-to-Action Conversion** (a user completes the Enhanced Diagnostic and forges at least one personalized idea). Design targets: Lite completion rate >70%, Lite→Enhanced conversion >40%, ideas forged per user >3, community share rate >50%. The lesson that stuck with me: the best products don\'t always push people to act. Sometimes they encourage [[honest reflection]] instead. SparkUp doesn\'t tell everyone "You can do this!" It asks [["Are you ready?"]] and backs the answer with evidence. In a space crowded with "just start" advice, we built something that helps people start [[with clarity]].',
          zh: '[[151 份真实调研数据]]推动产品果断完成战略转向。团队围绕北极星指标 **诊断转行动率（Readiness-to-Action Conversion）** 设定了明确的体验目标（轻量版完测率 >70%、深度版转化 >40%、人均生成创意 >3 条、社区分享率 >50%）。这一项目让我深刻理解：真正有价值的决策产品从不盲目制造“立刻行动”的躁动，而是以客观数据支撑用户[["带着清晰认知出发"]]。'
        },
        icon: '💭',
        content: [
          '**Impact**:',
          '- **Research**: 151 responses validated the "honest readiness check" positioning and killed the original community-matching concept; age cohort differences (18–27, 28–34, 35+) informed roadmap priorities.',
          '- **Design**: AI-augmented pipeline (Figma sketches → Figma Make for prototyping → Google AI Studio for component library and design system). Radar Chart, Forge Engine drag-and-drop, and Forging animation were all validated in user testing.',
          '- **Team**: Evidence-based decision culture; achievable success criteria; reusable 6-dimensional diagnostic framework.',
          '',
          '**Reflection**:',
          '- **Pivot courage**: Throwing away months of community-platform work was painful; 151 surveys don\'t lie. Data trumps intuition.',
          '- **Honesty + encouragement**: Always pair critique with actionable next steps (e.g. "Your Market score is low → Take Market Research Challenge").',
          '- **Edge cases**: Fallback UI when AI fails; encouraging messaging for low scores; Idea Seeds as scaffolding when users have no starting point.',
          '- **If I had more time**: Longitudinal study (6 months post-diagnostic); AI model iteration from idea-quality feedback; deeper community features (cautiously); content marketing (Xiaohongshu, Product Hunt).'
        ]
      }
    ]
  };
