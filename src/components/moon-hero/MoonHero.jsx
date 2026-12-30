/**
 * MoonHero — 首页开头:一个月亮
 * 左边是名字和一句话,右边的月亮轮流照出四个作品;点月亮进项目。
 * 第五站是 More Projects:月亮里变成一片星空,每个项目一颗小星球,数量跟着项目表走。
 * 换图:public/media/hero-moon/;换文字:下面的 COPY。画面在 moonEngine.js。
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { useLanguage } from '../../i18n';
import { useCosmos } from '../../cosmos/CosmosProvider';
import { createMoon } from './moonEngine';
import { moreProjects } from '../../../data/projects/index.js';
import { getLocalizedText } from '../../utils/localization';
import { thumbSrc } from '../../utils/thumbs';
import '../../styles/moon-hero.css';

const RESUME = '/files/Qingyu_Cao_Resume.pdf';
let seen = false; // 只在站内跳走再回来时缩短开场;刷新、新打开都完整放
const IMG = '/media/hero-moon/';

const WORKS = [
  { id: 'kogna', name: 'Kbaso', img: `${IMG}kbaso.webp` },
  { id: 'gbkparts', name: 'GBK Parts', img: `${IMG}gbk.webp` },
  { id: 'hexaedge', name: 'HexaEdge', img: `${IMG}hexaedge.webp` },
  { id: 'elaris', name: 'Elaris', img: `${IMG}elaris.webp` },
];
const MORE = WORKS.length;
const IMAGES = [...WORKS.map((w) => w.img), `${IMG}more.webp`];

// 第一个项目在正中最大,其余绕着它一圈;多一个少一个项目都会自己排匀。远近大小错开一点
const PLANETS = moreProjects.map((p, i, all) => {
  if (i === 0) return { p, x: 0, y: 0, d: 0.58 };
  const step = (Math.PI * 2) / (all.length - 1);
  const a = (i - 1) * step - 1.9;
  const r = i % 2 ? 0.7 : 0.63;
  const d = Math.min(0.46, r * step * [0.92, 0.72, 0.84, 0.66][i % 4]);
  return { p, x: r * Math.cos(a), y: r * Math.sin(a), d };
});

const toMore = (e) => {
  e.preventDefault();
  window.history.replaceState(window.history.state, '', '#projects');
  window.dispatchEvent(new HashChangeEvent('hashchange')); // HomePage 负责对齐
};

const COPY = {
  en: {
    name: 'Serena Cao',
    line: 'I am a product designer who builds and ships AI products.',
    work: 'Work',
    resume: 'Resume',
    more: ['More', ' Projects'],
    count: (n) => `${n} projects`,
    works: [
      'A project hub that helps small teams catch blockers early, built on my design system.',
      'A parts supplier went from phone orders to a B2B site and AI agents, and wasted ad spend fell from 39% to 20%.',
      'An AI decision tool I took from idea to live product with paid plans, on my own.',
      'Nine interactive 3D worlds about what people still want when AI can do the work.',
    ],
  },
  zh: {
    name: '曹清瑜',
    line: '我是产品设计师，能把 AI 产品从头做到上线。',
    work: '作品',
    resume: '简历',
    more: ['更多', '项目'],
    count: (n) => `${n} 个项目`,
    works: [
      '给小团队用的项目中心，帮大家早点发现卡点，用的是我做的设计系统。',
      '一家靠电话接单的配件供应商，用上了 B2B 网站和 AI agent，浪费的广告费从 39% 降到 20%。',
      '一个 AI 决策工具，从想法到上线收费，都是我一个人做的。',
      '九个可以互动的 3D 世界，讲 AI 能替人干活以后，人还想要什么。',
    ],
  },
};

const MoonHero = () => {
  const { language } = useLanguage();
  const { resolvedTheme } = useTheme();
  const { set } = useCosmos();
  const c = COPY[language] || COPY.en;
  const root = useRef(null);
  const stage = useRef(null);
  const moon = useRef(null);
  const swipe = useRef({ x: null, moved: false });
  const [idx, setIdx] = useState(0);
  const [on, setOn] = useState(false);
  const [plain, setPlain] = useState(false);
  const [near, setNear] = useState(null); // 指着的那颗小星球
  const more = idx === MORE;
  const day = resolvedTheme === 'light' ? 1 : 0;
  const dayRef = useRef(day);

  useEffect(() => {
    dayRef.current = day;
    moon.current?.setDay(day);
  }, [day]);

  useEffect(() => {
    // 全站星空自带的那道月牙先藏起来,一屏只留一个月亮;滚下去由 HomePage 放回来
    set('arc', 0, true);
    moon.current = createMoon({
      host: stage.current,
      images: IMAGES,
      stay: MORE,
      still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      quick: seen,
      day: dayRef.current,
      onTravel: (v) => set('rem', v),
      onLayout: ({ x, y, R }) => {
        const st = root.current?.style;
        if (!st) return;
        st.setProperty('--mx', `${x}px`);
        st.setProperty('--my', `${y}px`);
        st.setProperty('--mr', `${R}px`);
      },
      onChange: (i) => {
        setIdx(i);
        setNear(null);
        setOn(true);
        seen = true;
      },
    });
    if (!moon.current) { setPlain(true); setOn(true); }
    return () => {
      moon.current?.destroy();
      moon.current = null;
      set('arc', 1);
      set('rem', 0);
    };
  }, [set]);

  const choose = (i) => (moon.current ? moon.current.pick(i) : setIdx(i));
  const down = (e) => { swipe.current = { x: e.clientX, moved: false }; };
  const up = (e) => {
    const { x } = swipe.current;
    if (e.pointerType === 'touch' && x !== null && Math.abs(e.clientX - x) > 36) {
      swipe.current.moved = true;
      moon.current?.shift(e.clientX < x ? 1 : -1);
    }
  };

  return (
    <section id="vision" ref={root} className={`moon-hero${on ? ' is-on' : ''}`}>
      <div ref={stage} className="mh-stage" aria-hidden="true">
        {plain && <img className="mh-plain" src={IMAGES[idx]} alt="" />}
      </div>

      <div className="mh-text">
        <h1>{c.name}</h1>
        <p>{c.line}</p>
        <div className="mh-go">
          <a href="#work" onClick={(e) => { e.preventDefault(); document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' }); }}>{c.work}</a>
          <a href={RESUME} target="_blank" rel="noopener noreferrer">{c.resume}</a>
        </div>
      </div>

      <Link
        className="mh-hit"
        to={more ? '/#projects' : `/project/${WORKS[idx].id}`}
        data-cue={more ? 'down' : undefined}
        aria-hidden="true"
        tabIndex={-1}
        draggable={false}
        onPointerDown={down}
        onPointerUp={up}
        onClick={(e) => { if (swipe.current.moved || !on) e.preventDefault(); else if (more) toMore(e); }}
      />

      {on && (
        <div className={`mh-planets${more ? ' is-open' : ''}`} inert={!more} onPointerDown={down} onPointerUp={up}>
          <div>
            {PLANETS.map(({ p, x, y, d }, i) => {
              const title = getLocalizedText(p.title, language);
              const out = p.externalUrl;
              const To = out ? 'a' : Link;
              return (
                <To
                  key={p.id}
                  {...(out ? { href: out, target: '_blank', rel: 'noopener noreferrer' } : { to: `/project/${p.id}` })}
                  data-cue={out ? 'out' : 'enter'}
                  aria-label={title}
                  draggable={false}
                  style={{ '--x': x, '--y': y, '--d': d, '--i': i }}
                  onPointerEnter={(e) => e.pointerType !== 'touch' && setNear(title)}
                  onPointerLeave={() => setNear(null)}
                  onFocus={() => setNear(title)}
                  onBlur={() => setNear(null)}
                  onClick={(e) => { if (swipe.current.moved) e.preventDefault(); }}
                >
                  <span><img src={`${IMG}planets/${p.id}.webp`} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = thumbSrc(p.thumbnail || p.heroImage); }} alt="" draggable={false} decoding="async" /></span>
                </To>
              );
            })}
          </div>
        </div>
      )}

      <div className="mh-names">
        {WORKS.map((w, i) => {
          const a = (i - 2) * 0.24;
          return (
            <Link
              key={w.id}
              to={`/project/${w.id}`}
              aria-current={i === idx}
              style={{ '--c': Math.cos(a), '--s': Math.sin(a), '--i': i }}
              onPointerEnter={(e) => e.pointerType !== 'touch' && choose(i)}
              onFocus={() => choose(i)}
            >
              {w.name}
            </Link>
          );
        })}
        <a
          href="#projects"
          data-cue="down"
          aria-current={more}
          style={{ '--c': Math.cos(0.48), '--s': Math.sin(0.48), '--i': MORE }}
          onPointerEnter={(e) => e.pointerType !== 'touch' && choose(MORE)}
          onFocus={() => choose(MORE)}
          onClick={toMore}
        >
          {c.more[0]}<span>{c.more[1]}</span>
        </a>
      </div>
      <p className="mh-line" key={idx}>{more ? near || c.count(PLANETS.length) : c.works[idx]}</p>
    </section>
  );
};

export default MoonHero;
