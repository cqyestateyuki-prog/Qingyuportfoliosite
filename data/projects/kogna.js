// kogna
export const kogna = {
    id: 'kogna',
    year: '2026',
    featured: true, order: 1, // Selected Work · 第 1 位
    pageStyle: 'calm', // 纯色背景,不透星空(见 cosmos-theme.css .project-detail--calm)
    title: 'Kbaso',
    subtitle: {
      en: 'Designing a Building-Block Project Hub & AI Workspace for Lean Teams',
      zh: '为精益团队设计积木式项目中心与 AI 工作空间'
    },
    categories: ['AI', 'Product Design', 'UIUX', 'Design System'],
    tags: ['Design System', 'UI Design', 'Product Design', 'SaaS', 'B2B', 'AI Platform', 'Dark Mode', 'Component Library'],
    techTags: ['#Design System', '#Next.js', '#Tailwind CSS', '#React', '#TypeScript', '#Dark Mode', '#Design Tooling', '#AI Workflow'],

    thumbnail: '/media/projects/kogna/slides/slide-01.png',
    // 2026-10-20 按 WRITING-GUIDE 的 TL;DR 格式:第一句产品帮谁做成什么,第二句我怎么做到。价值句取自 The Problem / Overview 原文
    brief: {
      // 工具句是她的原话,只删了重复语义("check and review" 和后面的 reviewing、QA 重复)。"省了多少时间"案例里没有实测数字,只写作用
      en: 'Kbaso (formerly Kogna) is an [[AI project management]] platform that [[helps small teams catch blockers]] before deadlines slip. I led its design system and UX. I also built design QA tools and agent skills that run on every release, so the team [[spends less time aligning on design and reviewing screens by hand]].',
      zh: 'Kbaso（原名 Kogna）是一个[[AI 项目管理]]平台，在截止日期被拖垮之前[[帮小团队发现卡点]]。我主导了它的设计系统和体验设计，还搭建了设计 QA 工具和 agent skills，每次发布自动运行，让团队[[少花时间对齐设计、少靠人工逐屏检查]]。'
    },
    heroImage: '/media/projects/kogna/slides/slide-01.png', // the deck cover (Oct 2026: title + the live Home dashboard), same image as the card thumbnail
    heroVideo: null,

    domain: [
      { en: 'AI Platform', zh: 'AI 平台' },
      { en: 'B2B SaaS', zh: 'B2B SaaS' },
      { en: 'Project Management', zh: '项目管理' }
    ],
    form: [
      { en: 'Design System', zh: '设计系统' },
      { en: 'UI/UX Design', zh: 'UI/UX 设计' },
      { en: 'Frontend', zh: '前端开发' }
    ],
    collaborators: [],
    meta: {
      role: 'Product Designer & Design Engineer',
      duration: 'Feb 2026 – Present',
      team: 'Remote, with frontend and backend engineers',
      stack: 'Figma · Claude Code · Next.js · React · TypeScript · Tailwind CSS · Playwright · Supabase',
    },

    colors: {
      heroGradient: 'linear-gradient(135deg, #0B0716 0%, #0a1628 50%, #0D3B66 100%)',
      subtitleGradient: 'linear-gradient(135deg, #0D5FC2 0%, #0D8CE2 100%)',
      underlineGradient: 'linear-gradient(135deg, #0D5FC2 0%, #0D8CE2 100%)',
      textHighlightColor: '#6B3FC4',
      darkColor: '#140826',
      lightColor: '#0D3B66'
    },

        // 全站规范:overview 只承载"产品全貌图 + 入口 + Why I'm building"，
    // 问题陈述一律独立成 The Problem 章节(见 sections[0])。
    // 2026-10-20 删了 mainTitle 和 briefContent:和新 TL;DR 重复(都在说"AI 项目管理平台、尽早发现卡点")
    overview: {
      sectionTag: 'Overview',
      buttons: [
        { label: 'Live Site', url: 'https://kbaso.com/', type: 'primary' }
      ],
      mainImage: {
        src: '/media/projects/kogna/slides/slide-02.png',
        alt: 'TL;DR · What Kbaso Does'
      },
      // Why I'm building this:压成 hero 题注一句
      whyIBuild: 'I joined Kbaso to learn [[how leaders make decisions]] and to design [[what they need to see before they act]].'
    },

    sections: [
      {
        id: 'my-role',
        title: 'My Role',
        sectionTag: 'My role',
        mainTitle: 'From the design system to the shipped frontend',
        briefContent: 'Kbaso is a team project I work on alongside my full-time job. I built the design system, designed the experience for Insight, Smart Tiles and Ask Kbaso, and shipped their frontend.\n\nI joined customer discovery to identify key pain points, and built design QA tools and a Claude Code skill that keep the UI consistent across weekly releases. In June and July I made the app work on phones.',
      },

      {
        id: 'design-system',
        title: 'Design System',
        sectionTag: 'Design system',
        mainTitle: 'The UI drifted with every release',
        problem: 'With weekly releases and AI-assisted code, the UI drifted from the design system faster than reviews could catch it. By September, the last 12 frontend pull requests had merged with the design check failing.',
        solution: 'I turned the check into a gate that blocks any new violation, added a design budget whose counts can only go down, and built tools that show every visual change before it ships.',
        tabsFirst: true,
        screensCaption: 'All 28 screens from the HTML prototype.',
        screens: [
          { label: 'Log in', image: '/media/projects/kogna/screens/01-login.jpg' },
          { label: 'Home', image: '/media/projects/kogna/screens/02-home.jpg' },
          { label: 'Board', image: '/media/projects/kogna/screens/03-board.jpg' },
          { label: 'Drag a card', image: '/media/projects/kogna/screens/04-drag.jpg' },
          { label: 'Summary', image: '/media/projects/kogna/screens/05-summary.jpg' },
          { label: 'Backlog', image: '/media/projects/kogna/screens/06-backlog.jpg' },
          { label: 'Timeline', image: '/media/projects/kogna/screens/07-timeline.jpg' },
          { label: 'Calendar', image: '/media/projects/kogna/screens/08-calendar.jpg' },
          { label: 'List', image: '/media/projects/kogna/screens/09-list.jpg' },
          { label: 'Project settings', image: '/media/projects/kogna/screens/10-psettings.jpg' },
          { label: 'New task', image: '/media/projects/kogna/screens/11-newtask.jpg' },
          { label: 'Edit task', image: '/media/projects/kogna/screens/12-edittask.jpg' },
          { label: 'Ask Kbaso', image: '/media/projects/kogna/screens/13-ask.jpg' },
          { label: 'Deep session', image: '/media/projects/kogna/screens/14-deep.jpg' },
          { label: 'Messages', image: '/media/projects/kogna/screens/15-messages.jpg' },
          { label: 'Team', image: '/media/projects/kogna/screens/16-team.jpg' },
          { label: 'Tutorial', image: '/media/projects/kogna/screens/17-tutorial.jpg' },
          { label: 'Tile Store', image: '/media/projects/kogna/screens/18-store.jpg' },
          { label: 'Templates', image: '/media/projects/kogna/screens/19-templates.jpg' },
          { label: 'Pro', image: '/media/projects/kogna/screens/20-pro.jpg' },
          { label: 'Template', image: '/media/projects/kogna/screens/21-template.jpg' },
          { label: 'Connectors', image: '/media/projects/kogna/screens/22-connectors.jpg' },
          { label: 'Inbox', image: '/media/projects/kogna/screens/23-inbox.jpg' },
          { label: 'Updates', image: '/media/projects/kogna/screens/24-updates.jpg' },
          { label: 'Toasts', image: '/media/projects/kogna/screens/25-toasts.jpg' },
          { label: 'Notification settings', image: '/media/projects/kogna/screens/26-notify.jpg' },
          { label: 'Settings', image: '/media/projects/kogna/screens/27-settings.jpg' },
          { label: 'Security', image: '/media/projects/kogna/screens/28-security.jpg' }
        ],
        tabsTitle: 'Design QA tools I built',
        tabsAspect: 'video',
        tabs: [
          { label: 'ui-diff', image: '/media/projects/kogna/slides/tool-ui-diff.png', alt: 'ui-diff: every page before and after, ranked by how far it moved' },
          { label: 'ds-inspect', image: '/media/projects/kogna/slides/tool-ds-inspect.png', alt: 'ds-inspect: what each page actually uses' },
          { label: 'design check', image: '/media/projects/kogna/slides/tool-design-lint.png', alt: 'design check: lint rules, the drift budget and a Kit colour check in one step on every pull request' }
        ],
      },

      {
        id: 'problem',
        title: 'Problem',
        sectionTag: 'Problem',
        mainTitle: 'Teams lose track of work across tools',
        briefContent: 'Small teams split a single project across five or more apps, so blockers stay hidden until deadlines slip and managers spend hours chasing updates.',
        quote: 'I can\'t see my whole business in one place.',
      },

      {
        id: 'research',
        title: 'Research',
        sectionTag: 'Research',
        mainTitle: 'What we heard from founders and operators',
        briefContent: 'After reaching out to [[180+ founders and operators]], running [[3 in-depth interviews]] and [[1 beta session]]:',
        bullets: [
          'Most leaders managed their work across four to five disconnected tools.',
          'Reports were outdated by the time they reached decision-makers.',
          'Teams struggled to turn identified risks into action.'
        ],
        hmw: 'How might we help lean teams spot blockers early and act on them?',
        imagesPosition: 'top',
        imageDisplayMode: 'single',
        images: [
          { src: '/media/projects/kogna/slides/slide-05.png', alt: 'Customer discovery', caption: 'Customer discovery across CEOs, COOs and chiefs of staff' }
        ],
      },

      {
        id: 'iteration',
        title: 'Iteration',
        sectionTag: 'Iteration',
        mainTitle: 'From the first version to today',
        showcaseNumbers: false,
        showcases: [
          {
            title: 'Dashboard',
            problem: 'The first dashboard gave SWOT analysis, CRM data and alerts equal weight, making it hard for leaders to know where to look.',
            solution: 'I restructured Home around a clear hierarchy: key metrics first, then risks, then work, with Smart Tiles so each person can build their own view.',
            tabs: [
              { label: 'Iteration 1', image: '/media/projects/kogna/compare/dash-iter1.jpg', caption: 'Shows SWOT analysis, strategies and CRM tiles in one view. However, every section competed for attention.' },
              { label: 'Iteration 2', image: '/media/projects/kogna/compare/dash-iter2.jpg', caption: 'Adds a summary line and a structured SWOT grid, with strategies in a side panel. However, the page still read as a report rather than a workspace.' },
              { label: 'Iteration 3', image: '/media/projects/kogna/compare/dash-iter3.jpg', caption: 'Turns Home into Smart Tiles, with open, overdue and shipped counts at the top and risks leading Insight.' },
              { label: 'Solution', image: '/media/projects/kogna/redesign-2026-10/kit-home.jpg', caption: 'Brings each person\'s day, recent activity, projects and workload into a single view.' }
            ]
          },
          {
            title: 'AI chat',
            problem: 'Ask Kbaso lived on a separate page, so users lost context every time they asked a question about their work.',
            solution: 'I moved Ask Kbaso out of its own page into a side panel, so people can ask about their work without leaving it.',
            tabs: [
              { label: 'Iteration 1', image: '/media/projects/kogna/compare/chat-iter1.jpg', caption: 'Places the assistant on its own page. However, users had to leave the dashboard to ask anything.' },
              { label: 'Iteration 2', image: '/media/projects/kogna/compare/chat-iter2.jpg', caption: 'Adds reasoning steps and sources so users can see how the AI reached an answer. However, it was still a separate page. Workspace data blurred.' },
              { label: 'Solution', image: '/media/projects/kogna/compare/chat-solution.jpg', caption: 'Opens Ask Kbaso beside the board, where it reads the project and suggests next steps.' },
              { label: 'Deep session', image: '/media/projects/kogna/compare/chat-deep.jpg', caption: 'Expands the side panel into a full session while keeping the same conversation.' }
            ]
          },
          {
            title: 'Redesign',
            text: 'When the team adopted a new design kit in October, an engineer applied it across 231 files in two days. Using ui-diff, I audited every screen against the 15-item spec in one afternoon and filed the gaps: 6 done, 4 partially done and 5 missing.',
            tabs: [
              { label: 'Iteration 1', image: '/media/projects/kogna/redesign-2026-10/timeline-before.jpg', caption: 'September timeline. Pale bars and truncated labels made the schedule hard to scan.' },
              { label: 'Iteration 2', image: '/media/projects/kogna/redesign-2026-10/timeline-after.jpg', caption: 'October timeline. Solid bars in each column\'s color, with titles inside, readable at a glance.' },
              { label: 'The kit', image: '/media/projects/kogna/redesign-2026-10/kit-board.jpg', caption: 'The design kit\'s board screen, the reference for the audit.' }
            ]
          }
        ],
      },

      {
        id: 'impact',
        title: 'Impact',
        sectionTag: 'Impact',
        mainTitle: 'Launched with early-stage teams',
        briefContent: 'Kbaso is live and free for small teams. Three startup communities offer it to their founders, and our first pilot teams told us what worked:',
        bullets: [
          'A 5-person startup\'s CEO in the June beta singled out the layout of the strategy tiles and having insights on mobile.',
          'In March demos, executives liked being able to put tiles where they want them.'
        ],
        stats: [
          { value: 'Live', label: 'on kbaso.com, free for teams of up to 10.' },
          { value: '3', label: 'startup community partners: LaunchFL, Startup Gainesville and Nexus at UCF.' },
          { value: '2', label: 'pilot teams in the first beta, May 2026.' }
        ],
        imagesPosition: 'top',
        imageDisplayMode: 'single',
        images: [
          {
            src: '/media/projects/kogna/videos/kogna-promo-2026-05-web.mp4',
            poster: '/media/projects/kogna/videos/kogna-promo-2026-05-poster.jpg',
            alt: 'Kbaso launch video',
            caption: 'The team\'s launch video, May 2026 · 55 s'
          }
        ],
        columns: [
          { label: 'What I\'ve learned', text: 'Moving design rules from a document into CI turned the design system into a shared standard the whole team followed.' },
          { label: 'If I had more time', text: 'I would define the full design language as a kit before building screens, instead of making design decisions one at a time.' }
        ],
      }
    ]
  };
