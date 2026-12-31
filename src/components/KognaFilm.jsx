/**
 * KognaFilm — 首页 Selected Work 的 Kbaso
 *
 * 三页轮换:Home → 任务看板 → 营销 dashboard。开场是散开的面板拼成第一页,
 * 之后每次前面那页炸开飞散,后一页换到前面、散开再拼好,一直循环。
 * 看不见时暂停;减少动态效果时只给拼好的画面。
 * canvas 铺满整个区块,碎片可以飞出画框;.kfilm-frame 只用来定位和点击。
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n';
import { trackProjectClick } from './Analytics';
import '../styles/kogna-film.css';

const COPY = {
  en: {
    line: 'Project management for small teams. I lead product design and built the design system behind it.',
    view: 'View project',
    live: 'Live site',
  },
  zh: {
    line: '给小团队用的项目管理工具。我主导产品设计，也搭建了背后的设计系统。',
    view: '查看项目',
    live: '线上版',
  },
};

const SRC = '/media/projects/kogna/film/';
const SHOT = 2880; // 界面截图原宽
const INTRO = 2.7; // 开场:散着 → 第一页拼好
const HOLD = 1.7; // 每页拼好后停多久
const SWAP = 2.6; // 换一页:炸开、退后、下一页拼好
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => x * x * x * (x * (6 * x - 15) + 10);
const settle = (x) => 1 - (1 - x) ** 4;
const seg = (t, a, b, ease = smooth) => ease(clamp((t - a) / (b - a)));
const mix = (a, b, k) => a + (b - a) * k;

// 前后两个位置,单位:画框宽。第三页藏在后面那页底下
const WIDE = 0.86;
const FRONT = { x: 0, y: 0.0875 };
const BACK = { x: 0.14, y: 0 };

// 每页:截图、挖掉碎片后补的底色、碎片 [截图里的 x y w h, 散开时的中心 x y、放大倍数、角度, 单独的底色]
const PAGES = [
  {
    name: 'home',
    fill: '#fbfbfd',
    pieces: [
      [[1304, 498, 752, 824], [0.415, 0.27, 0.95, -6]],
      [[528, 1350, 1140, 410], [0.42, 0.555, 0.92, 5]],
      [[528, 498, 752, 824], [0.11, 0.41, 0.98, 7]],
      [[2080, 498, 752, 824], [0.93, 0.355, 1.06, 8]],
      [[1692, 1350, 1140, 410], [0.76, 0.545, 1.08, -5]],
      [[1110, 270, 558, 200], [0.4, 0.02, 1.3, 6]],
      [[2274, 270, 558, 200], [0.97, 0.06, 1.25, -9]],
      [[528, 270, 558, 200], [0.12, 0.1, 1.5, -8]],
      [[1692, 270, 558, 200], [0.7, 0.12, 1.7, -5]],
    ],
  },
  {
    name: 'board',
    fill: '#ffffff',
    pieces: [
      [[555, 1068, 487, 261], [0.09, 0.59, 1.25, 8], '#feecec'],
      [[1122, 951, 486, 186], [0.33, 0.6, 1.2, -6], '#f2eefd'],
      [[1690, 1101, 487, 186], [0.58, 0.61, 1.3, 5], '#ebf1ff'],
      [[2258, 914, 487, 229], [0.87, 0.6, 1.3, -8], '#ecf8ec'],
      [[555, 781, 487, 262], [0.08, 0.33, 1.3, -7], '#feecec'],
      [[1122, 738, 486, 188], [0.3, 0.36, 1.15, 9], '#f2eefd'],
      [[2258, 704, 487, 187], [1.0, 0.37, 1.25, 10], '#ecf8ec'],
      [[1690, 774, 487, 303], [0.76, 0.34, 1.35, -6], '#ebf1ff'],
      [[1122, 494, 486, 221], [0.37, 0.07, 1.35, -5], '#f2eefd'],
      [[555, 495, 487, 262], [0.13, 0.08, 1.5, 6], '#feecec'],
      [[2258, 494, 487, 187], [0.92, 0.08, 1.4, -9], '#ecf8ec'],
      [[1690, 494, 487, 257], [0.62, 0.13, 1.7, 5], '#ebf1ff'],
    ],
  },
  {
    name: 'market',
    fill: '#faf9f6',
    pieces: [
      [[528, 156, 2304, 88], [0.5, 0.0, 0.8, -3]],
      [[528, 1028, 664, 732], [0.36, 0.5, 0.9, -8]],
      [[2168, 1028, 664, 732], [0.68, 0.53, 0.88, 7]],
      [[528, 268, 664, 732], [0.09, 0.22, 1.0, -7]],
      [[2168, 268, 664, 732], [0.97, 0.2, 1.05, 8]],
      [[1216, 1028, 929, 732], [0.12, 0.53, 0.85, 6]],
      [[1216, 268, 929, 732], [0.56, 0.24, 1.08, -5]],
    ],
  },
];

const loadImage = async (name) => {
  const file = await fetch(`${SRC}${name}.webp`);
  return createImageBitmap(await file.blob()); // 在后台解码,用的时候不用再解一遍
};

const newCanvas = (width, height) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const g = canvas.getContext('2d');
  g.imageSmoothingQuality = 'high';
  return [canvas, g];
};

// 从整页图里切一块,圆角和影子先画好,播放时只贴图。改大小时重做
const bake = (image, [sx, sy, sw, sh], width, radius, blur) => {
  const height = (width * sh) / sw;
  const pad = Math.ceil(blur * 2);
  const [canvas, g] = newCanvas(width + pad * 2, height + pad * 2);
  g.save();
  g.shadowColor = 'rgba(24, 14, 62, .34)';
  g.shadowBlur = blur;
  g.shadowOffsetY = blur * 0.4;
  g.fillStyle = '#fff';
  g.beginPath();
  g.roundRect(pad, pad, width, height, radius);
  g.fill();
  g.restore();
  g.beginPath();
  g.roundRect(pad, pad, width, height, radius);
  g.clip();
  if (sw > width * 2) {
    // 缩得很小时分两步缩,字才不碎
    const [half, q] = newCanvas(width * 2, height * 2);
    q.drawImage(image, sx, sy, sw, sh, 0, 0, half.width, half.height);
    g.drawImage(half, pad, pad, width, height);
  } else {
    g.drawImage(image, sx, sy, sw, sh, pad, pad, width, height);
  }
  return { canvas, pad, width, height };
};

const startFilm = (canvas, frame) => {
  const g = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let images = null;
  let sprites = null; // 每页:full 整页、shell 挖空的页、pieces 碎片
  let box = { x: 0, y: 0, c: 1 }; // 画框在 canvas 里的位置(设备像素)
  let clock = still ? INTRO : 0;
  let last = 0;
  let raf = 0;
  let resting = -1; // 停着的那一页已经画过就不重画
  let visible = false;
  let started = false;
  let dead = false;

  const paint = (sprite, at, alpha = 1) => {
    if (alpha <= 0) return;
    g.globalAlpha = alpha;
    g.drawImage(sprite.canvas, box.x + at.x * box.c - sprite.pad, box.y + at.y * box.c - sprite.pad);
    g.globalAlpha = 1;
  };

  // loose(i):第 i 块散开多少,0 = 在页面上,1 = 完全散开
  const scatter = (index, at, loose, t, alpha = 1) => {
    const rest = WIDE / SHOT;
    g.globalAlpha = alpha;
    PAGES[index].pieces.forEach(([[x, y, w, h], [cx, cy, zoom, turn]], i) => {
      const k = loose(i);
      const sprite = sprites[index].pieces[i];
      const bob = Math.sin(t * 1.5 + i * 1.7) * 0.004 * k;
      const z = (Math.exp(Math.log(zoom) * k) * w * rest * box.c) / sprite.width;
      g.setTransform(1, 0, 0, 1,
        box.x + mix(at.x + (x + w / 2) * rest, cx, k) * box.c,
        box.y + (mix(at.y + (y + h / 2) * rest, cy, k) + bob) * box.c);
      g.rotate((turn * k * Math.PI) / 180);
      g.scale(z, z);
      g.drawImage(sprite.canvas, -sprite.width / 2 - sprite.pad, -sprite.height / 2 - sprite.pad);
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
  };

  const between = (a, b, k) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) });

  const draw = () => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (!sprites) return;
    const t = clock;

    if (t < INTRO) {
      const rise = 0.09 * (1 - seg(t, 0.85, 1.9, settle));
      // 第二页从第一页背后滑出来
      paint(sprites[1].full, between({ x: 0.02, y: 0.075 }, BACK, seg(t, 1.5, 2.6)), seg(t, 1.45, 1.6));
      paint(sprites[0].shell, { x: FRONT.x, y: FRONT.y + rise }, seg(t, 0.85, 1.1));
      scatter(0, FRONT, (i) => 1 - seg(t, 0.4 + i * 0.05, 1.8 + i * 0.05), t);
      return;
    }

    const turn = Math.floor((t - INTRO) / (HOLD + SWAP));
    const u = still ? 0 : t - INTRO - turn * (HOLD + SWAP) - HOLD;
    const a = turn % 3;
    const b = (a + 1) % 3;
    const c = (a + 2) % 3;
    if (u <= 0) {
      paint(sprites[b].full, BACK);
      paint(sprites[a].full, FRONT);
      return;
    }

    // 先走后来:旧页炸开、继续往外飞着淡掉,新页才上前散开、落回来
    const at = between(BACK, FRONT, seg(u, 0.35, 1.3));
    const burst = (i) => seg(u, i * 0.015, 0.6 + i * 0.015, settle) + 0.45 * seg(u, 0.3, 1);
    const open = (i) => Math.min(seg(u, 0.7 + i * 0.012, 1.2 + i * 0.012, settle), 1 - seg(u, 1.05 + i * 0.035, 2.15 + i * 0.035));
    const gone = seg(u, 0.4, 0.85);

    paint(sprites[c].full, BACK, seg(u, 0.4, 0.6));
    if (u < 0.7) {
      paint(sprites[b].full, at);
    } else {
      paint(sprites[b].shell, at);
      scatter(b, at, open, t);
    }
    if (gone < 1) {
      paint(sprites[a].shell, FRONT, 1 - seg(u, 0.08, 0.35));
      scatter(a, FRONT, burst, t, 1 - gone);
    }
  };

  // 按现在的大小重做所有小图。每帧只做几毫秒,做完再一起换上,不让画面顿一下
  let job = 0;
  const size = async () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const outer = canvas.getBoundingClientRect();
    const inner = frame.getBoundingClientRect();
    if (!inner.width) return; // 离开页面时画布已摘下
    const next = { x: (inner.left - outer.left) * dpr, y: (inner.top - outer.top) * dpr, c: inner.width * dpr };
    const width = Math.round(outer.width * dpr);
    const height = Math.round(outer.height * dpr);
    if (sprites && canvas.width === width && canvas.height === height && Math.abs(next.c - box.c) < 0.5) return;
    if (!images) return;

    const mine = ++job;
    let began = performance.now();
    const breathe = async () => {
      if (performance.now() - began < 5) return;
      await new Promise((done) => requestAnimationFrame(done));
      began = performance.now();
    };
    const unit = next.c / 1000;
    const wide = WIDE * next.c;
    const made = [];
    for (let n = 0; n < PAGES.length; n += 1) {
      const { fill, pieces } = PAGES[n];
      const full = bake(images[n], [0, 0, SHOT, 1800], wide, 13 * unit, 34 * unit);
      await breathe();
      // 挖空的页:在整页上把碎片的位置涂掉
      const [empty, q] = newCanvas(full.canvas.width, full.canvas.height);
      const k = wide / SHOT;
      q.drawImage(full.canvas, 0, 0);
      pieces.forEach(([[x, y, w, h], , own]) => {
        q.fillStyle = own || fill;
        q.fillRect(full.pad + (x - 9) * k, full.pad + (y - 7) * k, (w + 18) * k, (h + 18) * k);
      });
      await breathe();
      const cut = [];
      for (const [rect, [, , zoom]] of pieces) {
        const w = rect[2] * k * Math.max(1, zoom);
        cut.push(bake(images[n], rect, w, 28 * (w / rect[2]), 22 * unit));
        await breathe();
        if (dead || mine !== job) return;
      }
      made.push({ full, shell: { ...full, canvas: empty }, pieces: cut });
    }
    canvas.width = width;
    canvas.height = height;
    box = next;
    sprites = made;
    resting = -1;
    draw();
    play();
  };

  const tick = (stamp) => {
    raf = 0;
    if (!visible || dead) return;
    // 切走再回来时不跳
    clock += last ? Math.min((stamp - last) / 1000, 0.05) : 0;
    last = stamp;
    const turn = Math.floor((clock - INTRO) / (HOLD + SWAP));
    const holding = clock >= INTRO && clock - INTRO - turn * (HOLD + SWAP) <= HOLD;
    if (!holding || resting !== turn) draw();
    resting = holding ? turn : -1;
    raf = requestAnimationFrame(tick);
  };

  function play() {
    if (still || !sprites || !visible || raf) return;
    started = true;
    last = 0;
    raf = requestAnimationFrame(tick);
  }

  const fetchAll = async () => {
    const all = await Promise.all(PAGES.map((p) => loadImage(p.name)));
    if (dead) return;
    images = all;
    await size();
  };

  const early = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    early.disconnect();
    fetchAll().catch(() => {});
  }, { rootMargin: '100% 0px' });
  // 第一次露出大半才开场,之后只要还看得见就继续
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= (started ? 0.15 : 0.6);
    play();
  }, { threshold: [0, 0.15, 0.6] });
  const resize = new ResizeObserver(size);
  early.observe(frame);
  seen.observe(frame);
  resize.observe(canvas);

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    early.disconnect();
    seen.disconnect();
    resize.disconnect();
    images?.forEach((image) => image.close());
  };
};

const KognaFilm = ({ to, name, liveUrl }) => {
  const { language } = useLanguage();
  const lang = language === 'zh' ? 'zh' : 'en';
  const copy = COPY[lang];
  const root = useRef(null);
  const canvas = useRef(null);
  const frame = useRef(null);
  const [near, setNear] = useState(false); // 在屏幕中段时,左侧章节导航让开

  useEffect(() => startFilm(canvas.current, frame.current), []);
  useEffect(() => {
    const middle = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '-40% 0px -40% 0px' });
    middle.observe(root.current);
    return () => middle.disconnect();
  }, []);

  const logClick = (target) => trackProjectClick('kogna', name || 'Kbaso', { section: 'selected_work', target });

  return (
    <article ref={root} className="kfilm" data-near={near ? 'yes' : 'no'}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="kfilm-row">
        <div className="kfilm-text" lang={lang}>
          <h3><Link to={to} onClick={() => logClick('title')}>{name}</Link></h3>
          <p className="kfilm-line">{copy.line}</p>
          <p className="kfilm-links">
            <Link to={to} onClick={() => logClick('view_link')}>{copy.view}</Link>
            {liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer">{copy.live}</a>}
          </p>
        </div>
        <Link ref={frame} to={to} className="kfilm-frame" tabIndex={-1} aria-hidden="true" onClick={() => logClick('stage')} />
      </div>
    </article>
  );
};

export default KognaFilm;
