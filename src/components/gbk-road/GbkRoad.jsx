/**
 * GbkRoad — 首页 Selected Work 的 GBK Parts
 * 封面是起点,镜头沿着绿色虚线开过网站、设计系统、看板和 AI 流程,再升高看到整套。
 * 画面在 roadEngine.js。没有 WebGL、贴图没到或减少动态效果时,就是一张封面。
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n';
import { createRoad } from './roadEngine';
import '../../styles/gbk-road.css';

const DIR = '/media/projects/gbkparts/road/';
const COPY = {
  en: {
    line: 'I took a truck-parts supplier from phone orders to a full online business: the B2B website, its design system, one dashboard for every sales channel, and AI workflows that run the weekly operations.',
    view: 'View project',
    live: 'Live site',
  },
  zh: {
    line: '一家靠电话接单的卡车配件供应商，我帮他们搭起了一整套线上生意：B2B 网站和它的设计系统、汇总所有销售渠道的看板，还有照看每周运营的 AI 工作流。',
    view: '查看项目',
    live: '线上版',
  },
};

const GbkRoad = ({ to, name, liveUrl }) => {
  const { language } = useLanguage();
  const lang = language === 'zh' ? 'zh' : 'en';
  const copy = COPY[lang];
  const stage = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => createRoad({
    host: stage.current,
    src: DIR + (window.innerWidth < 760 ? 'atlas-s.webp' : 'atlas.webp'),
    still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    onReady: () => setOn(true),
  }) || undefined, []);

  return (
    <article className="groad" data-on={on ? 'yes' : 'no'}>
      <Link to={to} className="groad-stage" tabIndex={-1} aria-hidden="true">
        <img src="/media/projects/gbkparts/road/cover.webp" alt="" loading="lazy" decoding="async" />
        <span ref={stage} />
      </Link>
      <div className="work-text" lang={lang}>
        <h3><Link to={to}>{name}</Link></h3>
        <p className="work-line">{copy.line}</p>
        <p className="work-links">
          <Link to={to}>{copy.view}</Link>
          {liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer">{copy.live}</a>}
        </p>
      </div>
    </article>
  );
};

export default GbkRoad;
