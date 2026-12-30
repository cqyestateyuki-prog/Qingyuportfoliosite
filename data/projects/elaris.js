/**
 * Elaris 项目页(layout: 'elaris' → src/pages/ElarisDetail.jsx)
 * 九域叙事：从现实里被划掉的愿望出发，穿过九重空间拿回愿力，和 AI 一起把想住的世界造出来。
 */
const IMG = '/media/projects/elaris/realms';

// hang: 字放在画面哪块空处(src/styles/elaris-detail.css);tone: 深字还是浅字;x: 裁切时看哪里(0–100)
const realms = [
  { id: 'dawn', hang: 'foot', tone: 'light', x: 50, name: { en: 'Ring of Dawn', zh: '晨曦之环' },
    ask: { en: 'Before dawn, one ember stays lit.', zh: '破晓之前，那一点火还没灭。' },
    text: { en: 'Before anyone told you what was practical, you already wanted something. Hold the light, and watch it climb the ring until morning opens.', zh: '在学会衡量划不划算之前，心里早就有一件想做的事。按住那一点微光，看它沿着长环爬上天际。' } },
  { id: 'memory', hang: 'low-right', tone: 'light', x: 38, name: { en: 'Spire of Memory', zh: '梦循塔' },
    ask: { en: 'Only one page is still warm.', zh: '坠落的书页里，只有一页还在发烫。' },
    text: { en: 'Wishes rarely fade on their own. Most were crossed out under fluorescent light to stay sensible. Rub the ink away, and the figure on the paper flies back up through the tower.', zh: '当年为了体面、房租或别人的眼光划掉的愿望，并没有死。抹去那几道笔痕，纸上的小人会自己飞起来，把整座书塔一层层点亮。' } },
  { id: 'isles', hang: 'low-left', tone: 'light', x: 50, name: { en: 'Isles of Hope', zh: '未竟群岛' },
    ask: { en: 'Finished at last, with a partner.', zh: '停在草图里的桥，这一次接上了。' },
    text: { en: 'Half-built towers used to stall in the fog when one pair of hands ran out of time. Now the stone arches leap from shore to shore.', zh: '过去一个人怎么也搭不完的高塔，只能留在雾里。如今手里的工具跟上了脚步，石拱会一跨接一跨连上对岸。' } },
  { id: 'threads', hang: 'window', tone: 'ink', x: 50, name: { en: 'Weaving of Threads', zh: '命轨廊' },
    ask: { en: 'Hold one thread and claim it.', zh: '握住那一根，它才会有颜色。' },
    text: { en: 'A thousand routes hang overhead, all pale until you reach for one. Choosing narrows the hall, and turns one life unmistakably yours.', zh: '成千上万种可能垂在天光里，不选的时候全都一样白。真正伸手握住哪几根，整座廊柱才跟着你的选择拧出形状。' } },
  { id: 'abyss', hang: 'window', tone: 'light', x: 47, name: { en: 'Abyss of Fear', zh: '幻魇渊' },
    ask: { en: 'Walk past the noise at the top.', zh: '穿过台阶上的喧闹，往下走。' },
    text: { en: 'Above, everyone argues about replacement and fear. Down by the ember, one plain wish remains: let machines take the chores, and leave the making to us.', zh: '上头每一级台阶都挤满了争吵和恐慌。走到最底端，那颗暖光底下其实只剩一个朴素的念头：让机器去做杂活，把创作还给人。' } },
  { id: 'mirrors', hang: 'window', tone: 'light', x: 50, name: { en: 'Tower of Reflections', zh: '镜影塔' },
    ask: { en: 'Clear the glass until the door opens.', zh: '把借来的角色抹掉，门才会亮。' },
    text: { en: 'Ten mirrors hold ten polished versions of you built for other people. Sweep them clear one by one, and the real silhouette walks through.', zh: '十面镜子里站着十个为了迎合别人而演出来的你。一格一格把标准答案擦掉，站回自己的轮廓里，尽头那扇门就会打开。' } },
  { id: 'silence', hang: 'sky-left', tone: 'ink', x: 50, name: { en: 'Silence Wastes', zh: '空响荒野' },
    ask: { en: 'When the rush stops, the desert answers.', zh: '停下来不追赶风声，荒原才会回应。' },
    text: { en: 'Moving fast only stirs sand and swallows your voice. Stand still for a moment, and the listening dishes turn back one by one.', zh: '越急着喊、越跟着风跑，声音越会被沙子吞掉。只有真正站定，听见自己那一圈很轻的脉冲，一排巨碟才会依次亮起回音。' } },
  { id: 'farewells', hang: 'low-left', tone: 'light', x: 68, name: { en: 'Garden of Farewells', zh: '陨愿庭' },
    ask: { en: 'Open your hand so new growth starts.', zh: '松开攥紧的旧梦，新芽才会长出来。' },
    text: { en: 'Clenching keeps the ghost of an old tree standing in petals. Let the spark drop to the stump, and a small shoot casts a full canopy across the stone.', zh: '死死攥着，花瓣只会短暂拼出旧树的幻影。愿意松手把光交给树桩，刚冒头的新芽才会在石庭上投出大树的影子。' } },
  { id: 'core', hang: 'last', tone: 'light', x: 50, name: { en: 'Core of Elaris', zh: '愿核之源' },
    ask: { en: 'Now light the core yourself.', zh: '这一次，自己把愿核点亮。' },
    text: { en: 'Every shard from the nine realms returns to your own hand. Send the light home, and walk back into the waking city ready to build.', zh: '走过九域捡回来的碎片，最后全回到你自己掌心。把光送进晶核，然后带着这股亮堂，回到现实里把想住的世界造出来。' } },
].map((r) => ({ ...r, src: `${IMG}/${r.id}.webp`, live: `/worlds/nine/${r.id}/index.html` }));

export const elaris = {
  id: 'elaris',
  year: '2026',
  featured: false,
  homeWall: true, // 首页用九扇窗展示(Showcase 里的 ElarisWall),不进 More Projects
  layout: 'elaris',
  title: { en: 'Elaris', zh: '伊拉里斯' },
  subtitle: { en: 'Nine realms built around willforce', zh: '把想住的世界画出来，再造出来' },
  categories: ['Creative Design'],
  tags: ['Art Direction', 'Interactive', '3D', 'Storytelling'],
  techTags: ['#Blender', '#Cycles', '#Python', '#WebGL', '#GLSL'],
  thumbnail: '/media/projects/elaris/elaris-hero.jpg',
  heroImage: '/media/projects/elaris/elaris-hero.jpg',
  brief: {
    en: 'Elaris is a story about willforce: the choice to keep building what you believe in.',
    zh: '伊拉里斯写的是愿力：明知现实有代价，仍然愿意为相信的东西动手。',
  },
  meta: {
    role: { en: 'Story, Art Direction, Interaction', zh: '故事 · 美术指导 · 交互' },
    duration: '2026',
    team: { en: 'Solo, with AI writing scene code', zh: '个人项目，AI 协作编写场景代码' },
    stack: 'Blender · Python · WebGL · GLSL',
  },
  colors: { heroGradient: 'linear-gradient(135deg, #15183A 0%, #4a4fa6 100%)', subtitleGradient: 'linear-gradient(135deg, #15183A 0%, #8880D7 100%)', underlineGradient: 'linear-gradient(135deg, #15183A 0%, #8880D7 100%)', textHighlightColor: '#4a4fa6', darkColor: '#15183A', lightColor: '#8880D7' },
  overview: { buttons: [] },
  sections: [],
  elaris: {
    // 《伊拉里斯书简》总档核心句
    quote: { en: 'A wish stays real even before you find a way to build it.', zh: '愿望不是因为尚未实现，就等于虚假。' },
    by: { en: 'The Letters of Elaris', zh: '《伊拉里斯书简》' },
    intro: { en: 'Daily life crosses out half the things we mean to build. In Elaris, those shelved wishes wait across nine spaces of white stone and mist until you walk back to claim them. [[AI hands ordinary people the tools to build, and willforce decides the world you make with them.]]', zh: '现实会把人的愿望一道道划掉。在伊拉里斯，那些被收起来的梦并没有死，它们落在白石、云海和镜湖之间，等主人自己走回来认领。[[AI 第一次把造世界的工具交到普通人手里，而愿力决定你拿它去造什么。]]' },
    realms,
    epilogue: {
      title: { en: 'The world I choose to build', zh: '我想造的世界' },
      copy: { en: ['Most talk about AI sounds like an obituary, and most of the art looks like neon ruins. For the first time, ordinary builders actually have leverage.', '[[Taste decides whether you use that leverage to render ruins or a world you want to live in.]] Elaris trades dark alleys for white stone, high clouds, and clear daylight. With AI as a partner, I can finally build the world I picture.'], zh: ['外面一聊 AI 全是被取代的恐慌，画出来的未来清一色是暗黑废墟。可这明明是普通人第一次手里握住造世界的杠杆。', '[[审美决定你拿这股力量去造废墟，还是造自己想住的世界。]] 所以伊拉里斯里没有黑雨和霓虹，只有白石、云海和透亮的光。既然能和 AI 联手往前冲，就先把真正想活进去的世界画出来，再一点点把它做出来。'] },
    },
    making: {
      title: { en: 'How it was made', zh: '制作说明' },
      copy: { en: ['The stills are Blender scenes, built by Python scripts and rendered in Cycles. The live pieces run on WebGL and GLSL.', '[[AI wrote the scene code from my direction.]] I wrote the story, set the palette and decided what stayed. No image generator was used.'], zh: ['静帧是 Blender 三维场景，由 Python 脚本搭建、Cycles 渲染。互动部分用 WebGL 和 GLSL 实时运行。', '[[场景代码由 AI 按我的方向编写]]，故事、配色和取舍由我决定。全程没有使用生图模型。'] },
    },
    credits: {
      title: { en: 'Real voices in this piece', zh: '作品里引用的真人原话' },
      posts: [{"label": "@GenelJumalon", "url": "https://x.com/GenelJumalon/status/1564651635602853889"}, {"label": "@LaurenWalshArt", "url": "https://x.com/LaurenWalshArt/status/1558794225117954048"}, {"label": "@alexutopia", "url": "https://x.com/alexutopia/status/2040710618794098798"}, {"label": "@Fransuchus", "url": "https://x.com/Fransuchus/status/1760006116736405986"}, {"label": "@Blyndtwit", "url": "https://x.com/Blyndtwit/status/2106215056023425417"}, {"label": "@BigMikeMW", "url": "https://x.com/BigMikeMW/status/2043641782932504843"}, {"label": "@EllyTwitch", "url": "https://x.com/EllyTwitch/status/2083069169801527755"}, {"label": "@_saylessbr0", "url": "https://x.com/_saylessbr0/status/2124835516256272608"}, {"label": "@DXFromYT", "url": "https://x.com/DXFromYT/status/2115290071976849635"}, {"label": "@ESYudkowsky", "url": "https://x.com/ESYudkowsky/status/1706119619399090222"}, {"label": "@DanielVavra", "url": "https://x.com/DanielVavra/status/2001337278229279169"}, {"label": "@geoffreyhinton", "url": "https://x.com/geoffreyhinton/status/1719443704098804136"}, {"label": "@SajuGraphics", "url": "https://x.com/SajuGraphics/status/1777028833004167246"}, {"label": "@SamiZayn", "url": "https://x.com/SamiZayn/status/1967615019832725760"}, {"label": "@wondermeg_", "url": "https://x.com/wondermeg_/status/1949869067910730240"}, {"label": "@erixnol", "url": "https://x.com/erixnol/status/2133762618167058470"}, {"label": "@EddCoates", "url": "https://x.com/EddCoates/status/2024780686440226827"}, {"label": "@YedIin", "url": "https://x.com/YedIin/status/1929890360471204056"}, {"label": "@eptwts", "url": "https://x.com/eptwts/status/1906023941757624706"}, {"label": "@Mortezabihzadeh", "url": "https://x.com/Mortezabihzadeh/status/2071543274607718643"}, {"label": "@RaziaAliani", "url": "https://x.com/RaziaAliani/status/1938940838668607633"}, {"label": "@writemeganwrite", "url": "https://x.com/writemeganwrite/status/2037522429757567209"}, {"label": "@AuthorJMac", "url": "https://x.com/AuthorJMac/status/1773679197631701238"}],
      pages: [{"label": "my songs lived only in a notebook", "url": "https://www.hypebot.com/i-waited-30-years-to-hear-my-songs-that-was-just-the-start/"}, {"label": "play chess with his grandfather in China", "url": "https://news.ycombinator.com/item?id=45392053"}, {"label": "a short film made by me", "url": "https://www.hollywoodreporter.com/movies/movie-features/ai-films-face-mother-love-robert-gaudette-runway-1236624039/"}, {"label": "I loved to draw. And suddenly I couldn't.", "url": "https://mayawolf.substack.com/p/stop-judging-disabled-people-for"}, {"label": "the book I'd been carrying around for decades", "url": "https://lastreporter.substack.com/p/the-book-ive-been-trying-to-write"}, {"label": "I've tried at least 11 times to make a game", "url": "https://tealrobot.substack.com/p/thirty-years-of-almost-making-a-game"}, {"label": "record the song in honour of my father", "url": "https://past.jamaica-gleaner.com/article/letters/20260202/day-ai-made-me-cry"}, {"label": "a place to sit down for a while", "url": "https://news.ycombinator.com/item?id=50888793"}, {"label": "create anything nice or artistic for them", "url": "https://www.cbc.ca/news/canada/first-person-ai-art-1.7432023"}, {"label": "my childhood dream to make an rts", "url": "https://news.ycombinator.com/item?id=46708335"}, {"label": "building my own point-and-click adventure", "url": "https://plainenglish.io/artificial-intelligence/from-c64-to-claude-how-ai-finally-let-me-build-my-dream-game"}, {"label": "a project I'd put in a drawer twenty years earlier", "url": "https://continentalwire.substack.com/p/i-made-a-short-film-in-ten-days"}],
    },
  },
};
