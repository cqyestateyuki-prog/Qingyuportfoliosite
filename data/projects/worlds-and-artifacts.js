// worlds-and-artifacts — 视觉概念画廊(More Projects · Creative Design)
// 页面不走通用案例模板:layout: 'gallery' → src/pages/GalleryDetail.jsx + src/styles/gallery.css
// 来源 brief:~/Desktop/worlds-and-artifacts-brief.md

/**
 * 伊拉里斯两域的名字,全站只在这里写一次。
 * 按《世界观总档 Canon Bible v1.0》的正式域名显示(2026-12-22 Serena 定)。
 * 'brief' 那套 Auralis / Chronavis 是旧名,只留作灵感档案。画面里没有烧字。
 */
const REALM_SOURCE = 'canon';

const REALM_SETS = {
  brief: {
    first: { en: 'Auralis', zh: '灵栖之境 Auralis' },
    sixth: { en: 'Chronavis', zh: '因果织廊 Chronavis' },
  },
  canon: {
    first: { en: 'Ring of Dawn', zh: '晨曦之环 Ring of Dawn' },
    sixth: { en: 'Weaving of Threads', zh: '命轨廊 Weaving of Threads' },
  },
};

export const REALM_NAMES = REALM_SETS[REALM_SOURCE];

const M = '/media/projects/worlds-and-artifacts';

export const worldsAndArtifacts = {
  id: 'worlds-and-artifacts',
  year: '2026',
  featured: false,
  order: 0.9, // More Projects 第 9 张(2026-12-31 她定)
  layout: 'gallery',

  // 卡片悬停放循环短片;点击直接进画廊,不进放映厅
  hoverVideo: `${M}/loop/hover-loop.mp4`,
  skipTheater: true,

  title: { en: 'Worlds & Artifacts', zh: '世界与器物 · 视觉概念实验' },
  subtitle: {
    en: 'Three visual worlds extended from my own products and stories',
    zh: '自有产品与原创世界观的视觉延伸',
  },
  industry: { key: 'media', en: '3D & Art Direction', zh: '3D 与美术指导' }, // key = More Projects 的筛选分类,en/zh = 卡片上的标签
  categories: ['Creative Design'],
  tags: ['Art Direction', '3D', 'Creative Coding', 'Poster'],
  techTags: ['#Blender', '#Cycles', '#Python', '#WebGL', '#GLSL'],

  thumbnail: `${M}/worlds-and-artifacts-hero.png`,
  heroImage: `${M}/worlds-and-artifacts-hero.png`,

  brief: {
    en: 'Stills, live pieces and posters built from three of my own worlds. [[Each work translates a software philosophy or an original story into space, water and light]]. The stills are 3D scenes rendered in Blender, and two of the pieces run live in the browser.',
    zh: '基于我自己的两个产品与一个原创世界观延展出的视觉概念实验，涵盖电影感静帧、可交互展品与海报。[[每组作品都将抽象的软件理念或叙事设定转译为可感知的空间、水与光影]]。静帧均为 Blender 三维场景渲染，另有两件可在浏览器中实时交互。',
  },

  domain: [{ en: 'Visual Concept', zh: '视觉概念' }],
  form: [{ en: 'Art Direction', zh: '美术指导' }],
  collaborators: [],
  meta: {
    role: { en: 'Art Direction, Visual Concept', zh: '美术指导 · 视觉概念' },
    duration: '2026',
    team: { en: 'Solo, with AI writing scene code', zh: '个人项目，AI 协作编写场景代码' },
    stack: 'Blender · Python · WebGL · GLSL',
  },

  colors: {
    heroGradient: 'linear-gradient(135deg, #14233A 0%, #243E66 55%, #8880D7 100%)',
    subtitleGradient: 'linear-gradient(135deg, #243E66 0%, #8880D7 100%)',
    underlineGradient: 'linear-gradient(135deg, #243E66 0%, #8880D7 100%)',
    textHighlightColor: '#243E66',
    darkColor: '#14233A',
    lightColor: '#8880D7',
  },

  overview: { buttons: [] },
  sections: [],

  gallery: {
    // 中文标题里的 \u200b 是允许折行的位置,别处不折,免得把词拆成两行
    // 两个展厅。hang = 挂法:bleed 满宽 / wide 整栏 / left、right 偏挂,展签在另一侧 / narrow 窄幅留白 / pair 错落双图
    rooms: [
      {
        id: 'meos',
        number: '01',
        name: { en: 'ME OS', zh: 'ME OS' },
        title: { en: 'What Calm Intelligence Feels Like', zh: '克制智能的情绪质地\u200b与人机距离' },
        copy: {
          en: 'Most AI visuals lean on glowing blue brains and crowded HUDs. ME OS starts from the opposite premise: [[the interface should step back so your own thinking stays in front]]. These studies look for it in a single drop of water.',
          zh: '当下多数 AI 视觉偏向发光神经网络与高密度科幻界面，而 ME OS 的出发点恰恰相反：[[界面应当退居幕后，让人的思考留在前方]]。这组视觉研究借一滴水的光学折射，具象化界面隐去之后留下的清晰。',
        },
        works: [
          {
            hang: 'wide',
            code: '01-A',
            title: { en: 'Disappearing Interface', zh: '界面隐去，思考显形' },
            medium: { en: 'Live piece. GLSL refraction', zh: '实时交互 · GLSL 光学折射' },
            text: {
              en: 'Move the droplet across the page. The words are clear only underneath it.',
              zh: '移动水滴划过纸面，文字仅在水滴之下清晰可读。',
            },
            live: '/worlds/droplet/index.html',
            src: `${M}/meos/droplet-macro.jpg`,
          },
          {
            hang: 'right',
            code: '01-A',
            title: { en: 'Droplet, Macro', zh: '水滴微距' },
            medium: { en: '3D still. Blender, Cycles', zh: '三维静帧 · Blender 建模，Cycles 渲染' },
            text: {
              en: 'The same idea held still. One drop of water on one line of type.',
              zh: '同一概念的静帧版本：一滴水停驻于一行文字之上，仅水滴之下的字形清晰可读。',
            },
            src: `${M}/meos/droplet-macro.jpg`,
          },
        ],
      },
      {
        id: 'elaris',
        number: '02',
        name: { en: 'Elaris', zh: 'Elaris · 伊拉里斯' },
        title: { en: 'When Anything Can Be Generated, What Do You Still Want?', zh: '当一切都能被生成，\u200b人还想要什么' },
        copy: {
          en: 'Elaris is an original story world built around nine inner realms. People used to give up on a wish because they could not carry it out. AI has made that part much easier, and a different problem has shown up: it is hard to say what you want, and easy to let something else choose for you. [[When making things is no longer the hard part, wanting is the one magic you cannot hand off.]] I directed the realms as spaces of stone and light, one for each stage of losing a wish and finding it again.',
          zh: '伊拉里斯是我原创的九域叙事世界观。过去，愿望多半败给“做不到”。AI 把执行的门槛降下来以后，每条路看起来都走得通，人却说不清自己想要什么，有时连选择也顺手交了出去。[[当执行不再稀缺，唯一不能外包的魔法，就是人的愿力]]。我将九域导演为由石材与光线构成的建筑空间，对应人失去愿望、又重新找回愿望的九种处境。',
        },
        works: [
          {
            hang: 'bleed',
            cinema: true,
            code: '02-A',
            title: REALM_NAMES.first,
            medium: { en: '3D still and loop, 2.39:1. Blender, Cycles', zh: '三维静帧与循环短片 · 2.39:1 · Blender，Cycles 渲染' },
            text: {
              en: 'Realm I. Monumental forms over a lake with no far shore, built for scale and stillness.',
              zh: '第一域。无边镜湖之上的纪念碑式体量，以建筑留白建立静谧尺度。',
            },
            src: `${M}/elaris/auralis.jpg`,
            video: `${M}/elaris/auralis.mp4`,
          },
          {
            hang: 'left',
            code: '02-B',
            title: REALM_NAMES.sixth,
            medium: { en: '3D still. Blender, Cycles', zh: '三维静帧 · Blender 建模，Cycles 渲染' },
            text: {
              en: 'Every thread here is a life someone could have had. Choosing one means living with it. The others stay in sight, and they go on without you.',
              zh: '每一根丝，都是一种可能的人生。选定一根，就要自己承担。其余的仍在四周，只是不再与这个人有关。',
            },
            src: `${M}/elaris/chronavis.jpg`,
          },
          {
            hang: 'wide',
            code: '02-B',
            title: { en: 'Weaving of Threads, Live', zh: '命轨廊 · 互动版' },
            medium: { en: 'Live piece, click a thread. WebGL', zh: '实时交互，可点选丝线 · WebGL' },
            text: {
              en: 'AI makes every path look open, and that makes it harder to know which one you want. Realm VI is about that. The threads are all the same until someone wants one, and only then does it have a color. Fate here comes down to what you want, and nobody else can choose it for you.',
              zh: 'AI 让每条路看起来都走得通，人反而更难说清自己想要什么。第六域写的就是这件事。丝线原本没有分别，人想要哪一根，哪一根才有颜色。命运在这里由愿望决定，没有谁能代选。',
            },
            live: { en: '/worlds/threads/index.html', zh: '/worlds/threads/index.html?lang=zh' },
            src: `${M}/elaris/thread-room.jpg`,
          },
        ],
      },
    ],

    posters: {
      id: 'posters',
      title: { en: 'Three Sheets, One Grid', zh: '三张海报，\u200b一套网格' },
      copy: {
        en: 'One poster per world. The grid and the type sizes stay where they are, and the image does the changing.',
        zh: '每个世界对应一张海报，网格与字阶保持一致，由主视觉区分各自气质。',
      },
      medium: { en: 'Poster, 3:4. Image and type drawn in code', zh: '海报 · 3:4 · 图像与排版均由代码绘制' },
      items: [
        { src: `${M}/posters/poster-hexaedge.jpg`, code: 'P-01', title: { en: 'HexaEdge', zh: 'HexaEdge · 点卦' } },
        { src: `${M}/posters/poster-meos.jpg`, code: 'P-02', title: { en: 'ME OS', zh: 'ME OS' } },
        { src: `${M}/posters/poster-elaris.jpg`, code: 'P-03', title: { en: 'Elaris', zh: 'Elaris · 伊拉里斯' } },
      ],
    },

    workflow: {
      id: 'workflow',
      title: { en: 'How These Were Made', zh: '制作说明' },
      copy: {
        en: [
          'Different ideas call for different tools. The stills are Blender scenes, built by Python scripts and rendered in Cycles. The live pieces run on WebGL and GLSL. The posters are drawn and typeset in code.',
          '[[AI wrote the scene code from my direction.]] I wrote the brief, set the palettes and the things each world must never look like, and chose what stayed on the wall. No image generator was used, so every word you can read here is real type.',
        ],
        zh: [
          '不同概念需要匹配不同的实现媒介。静帧为 Blender 三维场景，由 Python 脚本搭建、Cycles 渲染；交互展品基于 WebGL 与 GLSL 实时运行；海报的图像与排版由代码绘制。',
          '[[场景代码由 AI 依据我的方向协作完成]]，我负责撰写创意方案、制定各世界的色板与审美红线，并完成成品筛选。全部画面未使用生图模型，可读文字均为真实排版。',
        ],
      },
    },
  },
};
