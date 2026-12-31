/**
 * ElarisWall — 首页 Selected Work 里的整屏宽九扇窗
 *
 * 九域并排,每扇窗里都看得见那个人。指到哪一扇,那一扇推开,其余的退成月光蓝。
 * 和故事页(九扇窗)是同一套设计。手机上改成横着滑。
 * 开合只改 class,不增删节点(浏览器翻译插件改过 DOM 后插节点会崩)。
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n';
import { ELARIS_WALL } from '../../data/elarisWall';
import { STAR, STAR_ZH, TITLE, TITLE_ZH } from '../../data/elarisTitle';
import { trackProjectClick } from './Analytics';
import '../styles/elaris-wall.css';

const COPY = {
  en: {
    title: 'Elaris',
    meta: 'Nine realms built around willforce',
    about: 'An interactive story across nine spaces of white stone, water, and light. I wrote the world, directed the 3D scenes, and built the WebGL interactions.',
    line: 'AI hands out the tools to build. Willforce decides the world I build with them.',
  },
  zh: {
    title: '伊拉里斯',
    meta: '伊拉里斯九域 · 互动世界',
    about: '一个穿行在白石、水面与天光里的九域故事。世界观、美术指导和实时交互都是我做的。',
    line: 'AI 把造世界的工具交到人手里，愿力决定我要造什么。',
  },
};

const ElarisWall = ({ to }) => {
  const { language } = useLanguage();
  const lang = language === 'zh' ? 'zh' : 'en';
  const copy = COPY[lang];
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [near, setNear] = useState(false); // 窗在屏幕中段时,左侧章节导航让开
  const [open, setOpen] = useState(-1);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setSeen(true); observer.disconnect(); } },
      { threshold: 0.2 }
    );
    const middle = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '-40% 0px -40% 0px' });
    observer.observe(ref.current);
    middle.observe(ref.current);
    return () => { observer.disconnect(); middle.disconnect(); };
  }, []);

  const logClick = (target) => trackProjectClick('elaris', copy.title, { section: 'selected_work', target });

  return (
    <article ref={ref} className="elaris" data-seen={seen ? 'yes' : 'no'} data-near={near ? 'yes' : 'no'} data-open={open >= 0 ? 'yes' : 'no'}>
      <header className="elaris-head">
        <h3 lang={lang}><Link to={to} aria-label={copy.title} onClick={() => logClick('title')}><svg className="elaris-title" viewBox="96 98 708 344" aria-hidden="true"><path d={lang === 'zh' ? TITLE_ZH : TITLE} /><path className="elaris-star" d={lang === 'zh' ? STAR_ZH : STAR} /></svg></Link></h3>
        <div className="elaris-text" lang={lang}>
          <p className="elaris-meta">{copy.meta}</p>
          <p>{copy.about}</p>
          <p>{copy.line}</p>
        </div>
      </header>

      {/* 键盘和读屏走标题,九扇窗不再重复九遍同一个链接 */}
      <div className="elaris-wall" onMouseLeave={() => setOpen(-1)} aria-hidden="true">
        {ELARIS_WALL.map((realm, i) => (
          <Link
            key={realm.src}
            to={`${to}#${realm.id}`}
            tabIndex={-1}
            className="elaris-window"
            data-on={open === i ? 'yes' : 'no'}
            style={{ '--at': realm.x, '--at-open': realm.open, '--i': i }}
            onMouseEnter={() => setOpen(i)}
            onClick={() => logClick(`realm:${realm.id}`)}
          >
            <img src={realm.src} alt="" width="1600" height="900" loading="lazy" decoding="async" />
          </Link>
        ))}
      </div>
    </article>
  );
};

export default ElarisWall;
