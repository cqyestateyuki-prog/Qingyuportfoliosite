// 《伊拉里斯书简》三章选段 · The Letters of Elaris (Three-Chapter Excerpt)
// 单一数据源：供 /elaris 阅读室页面与作品集引用。
// 遵循《世界观总档 Canon Bible v1.0》与 WRITING-GUIDE.md。

export const elarisStory = {
  id: 'elaris',
  title: {
    en: 'The Letters of Elaris',
    zh: '伊拉里斯书简',
  },
  subtitle: {
    en: 'Three chapters from the bridge between a waking city and nine inner realms',
    zh: '从凌晨都市断层到梦循塔冰页 · 三章选段',
  },
  epigraph: {
    en: 'Magic is not a gift handed down from above. It is what stays alive when you still choose what you believe in.',
    zh: '魔法不是被赐予的天赋，而是你仍然愿意为相信的东西做出选择。',
  },
  colophon: {
    en: 'Canon Excerpt · Chapters I, II & V · Serena, Zero & Arthur Lainer',
    zh: '正典选段 · 序幕、灵桥与梦书 II · Serena / Zero / Arthur Lainer',
  },
  cast: [
    {
      name: 'Serena',
      role: { en: 'Waking city / The reluctant wish-bearer', zh: '现实都市 / 尚未承认愿望的人' },
      note: {
        en: 'Sends resumes by day, leaves a half-page novel draft minimized at night.',
        zh: '白天投简历算房租，深夜把写了一半的小说草稿缩在屏幕角落。',
      },
    },
    {
      name: 'Zero',
      role: { en: 'Corridor of light / Origin undisclosed', zh: '光之长廊尽头 / 身份未明' },
      note: {
        en: 'Meets her at the threshold whenever the waking world goes quiet. Never crosses a trial for her.',
        zh: '每次现实世界快塌下来的时候来接她，却从不替她过任何一道试炼。',
      },
    },
    {
      name: 'Arthur Lainer',
      role: { en: 'Bridge of Reverie / Exiled former awakener', zh: '灵桥守门人 / 被愿力放逐者' },
      note: {
        en: 'Carries a fractured wish-crystal, dead at the rim and faintly warm along the break.',
        zh: '掌心握着一枚边缘已死、唯独裂缝里还有余温的愿晶。',
      },
    },
  ],
  chapters: [
    {
      id: 'arrival',
      numeral: 'I',
      label: { en: 'Prologue', zh: '序幕' },
      realm: { en: 'Threshold · Midnight City', zh: '阈限 · 深夜都市' },
      title: {
        en: 'Welcome Back Under Glass',
        zh: '玻璃夜空下的「欢迎回来」',
      },
      epigraph: {
        en: 'The world only splits at the seams when you are too tired to hold them shut.',
        zh: '世界往往在你累到不想再撑住的凌晨，轻轻断掉一拍。',
      },
      image: {
        src: '/media/projects/worlds-and-artifacts/elaris/auralis.jpg',
        alt: {
          en: 'A lone figure standing on a narrow causeway over a mirror lake beneath a misty ring',
          zh: '晨雾与镜湖之间，长堤尽头独自站立的身影',
        },
        caption: {
          en: 'Threshold study: a calm surface before any choice is named.',
          zh: '阈限意象：在愿望还没被喊出名字之前，世界先静下来。',
        },
      },
      paragraphs: {
        en: [
          'The last train smelled of wet wool and burnt brake dust. Serena sat with her forehead against the cold window, watching her own reflection slide across dark tunnel tile.',
          'In her bag, her phone still held fourteen open browser tabs: three job applications marked rejected, one spreadsheet for next month\'s rent, and a blank document titled Chapter One that had stayed at four hundred words since autumn.',
          'Back in her apartment, she set an alarm for seven-thirty and whispered into the dark room, almost without meaning to, "Another day where I built nothing."',
          'Sleep did not arrive gradually. Halfway through a breath, the radiator clanked, missed a beat, and vanished.',
          'She opened her eyes standing barefoot on smooth stone. Pale blue circuit-lines pulsed faintly beneath the surface, stretching into a long corridor with no walls. Above her, instead of a ceiling, curved a night sky made of dark glass.',
          'At the far end of the light, a young man with long silver hair waited with his hands in his coat pockets. When he saw her, he smiled as if she were ten minutes late for dinner.',
          '"Welcome back, Serena."',
          'She stepped back a half-pace. Her heel made no sound on the stone. "Do I know you?"',
          '"You don\'t have to remember," he said evenly. His eyes caught the glass sky overhead, pale silver with a ring of starlight. "Whenever you reach the edge in that city, I come to meet you. You can call me Zero."',
          'Serena looked down at her right thumb. A smudge of blue ink from her train ticket was still printed across the skin. Whatever this place was, she had brought the weight of her own day inside with her.',
        ],
        zh: [
          '末班地铁里全是潮湿的羊毛味和刹车片焦糊气。Serena 把额头抵在冰凉的车窗上，看着自己的倒影从黑漆漆的隧道瓷砖上滑过去。',
          '包里的手机还开着十四个标签页：三封写着遗憾的拒信、一张算下个月房租的表格，还有一份从秋天起就停在四百字的文档，标题叫《第一章》。',
          '回到出租屋，她定好七点半的闹钟，对着黑下来的房间极轻地说了一句：“今天又什么都没做成。”',
          '睡意不是慢慢漫上来的。暖气片响到一半，像是漏掉了一拍，整间屋子安静得断了线。',
          '再睁眼时，她赤脚站在一片微凉的石面上。淡蓝色的电路纹路在脚下极细地流动，一路延伸成没有墙壁的长廊。头顶没有天花板，只有一整片像黑玻璃一样的夜空。',
          '光廊尽头站着一个银白长发的青年，双手插在大衣口袋里。看见她时，他笑了一下，像她只是晚到了十分钟。',
          '“欢迎回来，Serena。”',
          '她退了半步，脚后跟落在石面上，没有声音。“我认识你吗？”',
          '“你不记得我没关系。”他语调很平，抬眼时玻璃夜空的光落在他银灰色的眸子里，“每次你在那边快撑不住的时候，我都会来接你。你可以叫我 Zero。”',
          'Serena 低头看了一眼自己的右手拇指。地铁票根蹭上去的蓝色油墨还留在指腹上。不管这里是哪里，她并不是干干净净地逃过来的，她把白天的重量一并带进了这片夜色。',
        ],
      },
    },
    {
      id: 'bridge',
      numeral: 'II',
      label: { en: 'The Bridge', zh: '灵桥' },
      realm: { en: 'The Bridge of Reverie · Threshold', zh: '灵桥 · 九域门前' },
      title: {
        en: 'The Fractured Crystal',
        zh: '灵桥与破裂的愿晶',
      },
      epigraph: {
        en: 'A bridge does not ask how strong you are. It asks what you stopped wanting on purpose.',
        zh: '灵桥不考你有多强，只问你当年是故意不要了，还是根本不敢要。',
      },
      image: {
        src: '/media/projects/worlds-and-artifacts/elaris/chronavis.jpg',
        alt: {
          en: 'A monumental colonnade lit by a single circular skylight with taut threads descending to a stone plinth',
          zh: '天窗下垂落万千丝线的石柱圣殿',
        },
        caption: {
          en: 'Architectural study: thresholds demand a choice before the next hall opens.',
          zh: '空间意象：跨过门槛之前，人必须先认领自己的选择。',
        },
      },
      paragraphs: {
        en: [
          'Beyond the glass corridor lay open cloud-sea, and across the cloud-sea stretched a narrow bridge of white stone. No towers rose on the far side yet. The mist hid everything past the middle arch.',
          'Zero stopped beside the first stone pillar and leaned his shoulder against it. "I wait here. This crossing belongs to you."',
          '"And if I fall?"',
          '"You won\'t fall from height," he said, watching the mist shift. "You\'ll just wake up on time for work and forget there was ever a door."',
          'Halfway across, someone was already sitting on the low parapet. He looked about twenty-four, with dark brown hair blown across his brow and a long slate-colored coat damp from the clouds. In his palm rested a clear stone split from edge to center by a black hairline crack.',
          '"You\'re late," Arthur Lainer said without looking up. His gold-grey eyes stayed on the crystal. The outer rim had gone dull like dead ash, while the crack inside still held a stubborn thread of heat.',
          '"Who are you?" Serena asked.',
          '"Someone the wish-system threw out." He tossed the crystal once and caught it cleanly. "Don\'t look at me like that. I\'m only here to check whether you actually want through, or whether you came looking for a prettier waiting room."',
          'When he angled the crystal toward her, the fog between them thinned. For two seconds, she heard her own polite voice echoing back: I\'m being realistic. I just need stability first. Anyone would choose the safe route.',
          'Her throat tightened. She wanted to argue that rent was real, that rejection letters were real, that wanting something small and safe was an adult decision.',
          'Instead, she looked straight at the dead rim of his crystal. "I\'m not afraid of failing," she said quietly. "I\'m afraid of giving everything to a book and finding out I\'m ordinary."',
          'Arthur stopped tossing the stone. For the first time, the mockery left his face. He reached into his coat, pulled out an iron key wet with mist, and dropped it into her palm.',
          '"Ordinary people don\'t walk onto a cloud bridge in midnight socks just to keep a dead draft alive," he said, turning back toward the rail. "Go on, then."',
        ],
        zh: [
          '走出光之长廊，脚下是一望无际的云海。一道窄窄的白石长桥横跨过去，桥那头隐在雾里，还看不见任何城墙或塔影。',
          'Zero 在第一根石柱旁停下脚步，靠着石柱看她。“我只送到这里。这座桥归你过。”',
          '“要是我掉下去呢？”',
          '“不会摔死的。”他望着涌动的云雾，声音很淡，“你只会准时在七点半醒过来，去挤地铁，然后彻底忘掉这里有过一扇门。”',
          '走到桥中段时，低矮的石栏上已经坐了个人。他看起来二十四岁上下，深棕色头发被云风吹得有点乱，身上那件黑灰蓝的长外套肩头全是湿气。他掌心托着一块透明的晶体，一道黑裂纹从边缘直劈到中心。',
          '“你来晚了。”Arthur Lainer 头也没抬。他那双金灰色的眼睛一直盯着那道裂纹——愿晶外缘已经灰暗得像熄掉的炭，唯有裂缝最深处还压着一点不肯散的余温。',
          '“你是谁？”',
          '“被愿力放逐的人。”Arthur 把愿晶往空中抛了一下，又稳稳接住，“别这么看着我。我只是这里的考官，负责确认你是真的想过去，还是只想找个好看点的地方继续躲着。”',
          '他把愿晶微微侧向她。桥面上的雾气突然散开了一角，她听见自己平时在人前说得最顺嘴的那些话在风里响起来：我只是比较现实。先稳定下来再说吧。换作谁都会选稳妥的那条路。',
          '喉咙一下子紧得发疼。她很想反驳他——房租是真的，拒信也是真的，想找一份体面工作哪里有错。',
          '可话到嘴边，她盯着那枚外缘彻底死掉的愿晶，忽然说不下去了。她轻声开口：“我不是怕写不出来。我是怕拼尽全力写完之后，发现自己也不过如此。”',
          'Arthur 停下了抛愿晶的动作。他脸上那点带刺的笑意收住，沉默了两秒，从大衣内袋摸出一把被雾水打湿的铁钥匙，放进她手心。',
          '“真正甘心普通的人，不会在凌晨穿着袜子走到云桥上，只为保住一份四百字的草稿。”他转回身面向栏杆，摆了摆手，“去吧。”',
        ],
      },
    },
    {
      id: 'dream-book',
      numeral: 'III',
      label: { en: 'Dream Book II', zh: '梦书 II' },
      realm: { en: 'Realm II · Spire of Memory', zh: '第二域 · 梦循塔' },
      title: {
        en: 'The Crossed-Out Wish',
        zh: '被划掉的志愿表',
      },
      epigraph: {
        en: 'The whole book was frozen solid. Only that one line was still warm to the touch.',
        zh: '一整本书都冻住了。唯独那一行，摸上去还是温的。',
      },
      image: {
        src: '/media/projects/worlds-and-artifacts/elaris/dream-book-night.jpg',
        alt: {
          en: 'An open book encased in frost inside a spiral library tower, one crossed-out line glowing warm gold beneath ice',
          zh: '螺旋书塔之中，覆满霜雪的梦书翻开着，唯独被划掉的那一行在冰下发烫',
        },
        caption: {
          en: 'Spire of Memory, Dream Book II: a frozen page that never fully cooled.',
          zh: '梦循塔 · 梦书 II：整本书都结了冰，只有那道划痕底下还在发热。',
        },
      },
      paragraphs: {
        en: [
          'The iron key opened no gate. It melted into pale mist the moment she stepped off the bridge, and when the mist cleared, bookshelves spiraled upward around her until their upper galleries vanished into moonlight.',
          'Pages drifted down through the tower like dry snow. Only one volume sat open on a stone lectern in the center aisle, its blue linen cover sealed in clear frost.',
          'Serena stepped closer. Inside was no ancient map or incantation. It was a printed university form, three square checkboxes aligned down the right margin, and one line near the middle cut through by two hard strokes of blue ballpoint ink.',
          'The moment her fingers hovered above the ice, the tower fell away into white fluorescent light.',
          'A kitchen table. An afternoon with the window shut against summer heat. Across from her, a quiet voice repeated the sentence she knew by heart: "Find a decent job. Writing novels does not pay the rent."',
          'Her younger hand sat over the paper, holding a cheap ballpoint pen. She did not argue. She simply drew two straight lines across the first box, turned the sheet face down, and learned to nod.',
          'The classroom and kitchen dissolved back into cold blue stone. Frost crept up her knuckles as she laid her thumb directly over the crossed-out row.',
          'Beneath the ice, the paper was warm.',
          'Not hot enough to melt the tower, only warm like a desk lamp left on behind a closed door. The blue scratch did not vanish. Beneath the two strokes, the words she had written years ago stayed clear enough to read: I want to write fiction.',
          'She had surrendered that afternoon. She was not convinced then, only unready to pay what a refusal would cost. So the Spire had kept the page under frost, waiting until she came back for it herself.',
          'Serena closed the heavy book. Frost dusted her sleeves as she walked toward the eastern arch, where morning cloud-light spilled across the floor and a familiar silhouette waited near the railing.',
          'She made no grand vow in the tower. She simply knew which minimized window she was going to open first when her alarm rang at seven-thirty.',
        ],
        zh: [
          '那把铁钥匙并没有打开什么大门。她刚走下灵桥，钥匙就在掌心里化成一阵白雾；雾散去后，四周是顺着月光螺旋升入高空的白色书架，一眼望不到塔顶。',
          '书页像干雪一样从高处缓慢飘落。长廊中央的石台上，只有一本书摊开着，蓝布封面上结了一层透明的薄冰。',
          'Serena 走近看清了里面的东西。那不是古老的咒文，也不是世界地图，而是一张印着方格的志愿表。右侧整齐排着几个勾选框，中间第一栏被人用蓝色圆珠笔重重划掉了。',
          '指尖刚靠近冰面，高塔就退成了刺眼的白炽灯光。',
          '一张餐桌，关紧门窗挡住暑气的下午。对面熟悉的声音再一次落下：“找份体面的工作吧，写小说能当饭吃吗？”',
          '桌前那个年轻一点的自己握着一支廉价圆珠笔。她没有争辩，只是把笔尖落在第一栏，来回划了两道，把表反扣在桌面上，从此学会了点头。',
          '餐桌和日光灯散开，冷蓝的石壁重新围拢回来。Serena 把拇指按上那道划痕，寒气顺着指节往上爬。',
          '隔着一层冰，底下的纸居然是温的。',
          '那点温度化不开整座高塔，却像一扇关紧的门背后还亮着一盏台灯。那两道蓝笔划痕没有消失，可透着光，底下的字迹清清楚楚：我想写小说。',
          '那个下午她确实退让了。不是因为她认输，只是当时的她还扛不起拒绝的代价。于是梦循塔替她把那一页冻了起来，一直留到她自己回来取。',
          'Serena 合上沉重的书页，拍掉袖口的碎冰，朝东侧的拱门走去。晨光正从云海那边漫进来，栏杆旁那个银白发色的身影一直站在那里等她。',
          '她没有在塔里发什么宏愿。她只是很清楚，等七点半闹钟响起来，她醒过来后最先点开哪一个被缩在角落的文档。',
        ],
      },
    },
  ],
};
