/**
 * Showcase — 首页 Selected Work
 *
 * Kbaso、GBK Parts、Elaris 各有自己的画面;其余精选项目(现在是 HexaEdge)走 WorkPanel:
 * 大图在上,标题、简介、链接在下。边线和字号四个共用,见 styles/work-grid.css。
 * 点大图:有宣传片先放片,放完碎成案例页,九张一页。
 */
import { Fragment, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MoonIcon from '../hud/MoonIcon';
import { useLanguage } from '../i18n';
import { getLocalizedText } from '../utils/localization';
import { stripHighlightMarkers } from '../utils/highlight';
import ShatterGrid from './ShatterGrid';
import ElarisWall from './ElarisWall';
import GbkRoad from './gbk-road/GbkRoad';
import KognaFilm from './KognaFilm';
import { countProjectPages } from '../utils/projectSlides';
import { trackProjectClick } from './Analytics';
import '../styles/work-grid.css';

const COPY = {
  en: { view: 'View project', live: 'Live site', close: 'Close', prev: 'Previous page', next: 'Next page' },
  zh: { view: '查看项目', live: '线上版', close: '收起', prev: '上一页', next: '下一页' },
};

const liveUrlOf = (project) => {
  const buttons = project.overview?.buttons || [];
  return (buttons.find((b) => b.type === 'primary') || buttons[0])?.url;
};

const WorkPanel = ({ project }) => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const lang = language === 'zh' ? 'zh' : 'en';
  const copy = COPY[lang];
  const to = `/project/${project.id}`;
  const title = getLocalizedText(project.title, language);
  const live = liveUrlOf(project);
  const total = countProjectPages(project, language);
  const at = Math.min(page, total - 1);
  const turn = (d) => setPage((at + d + total) % total);
  const logClick = (target) => trackProjectClick(project.id, title, { section: 'selected_work', target });

  return (
    <article className="work-panel">
      <ShatterGrid
        project={project}
        language={language}
        expanded={open}
        page={at}
        onToggle={setOpen}
        onTileClick={() => {
          logClick('tile');
          navigate(to);
        }}
      />
      {/* 只切 hidden,不增删节点(浏览器翻译插件改过 DOM 后插节点会崩) */}
      <div className="work-tools" hidden={!open}>
        <button type="button" onClick={() => setOpen(false)}>{copy.close}</button>
        <span hidden={total < 2}>
          <button type="button" onClick={() => turn(-1)} aria-label={copy.prev}>←</button>
          <span>{`${at + 1} / ${total}`}</span>
          <button type="button" onClick={() => turn(1)} aria-label={copy.next}>→</button>
        </span>
      </div>
      <div className="work-text" lang={lang}>
        <h3><Link to={to} onClick={() => logClick('title')}>{title}</Link></h3>
        <p className="work-line">
          {stripHighlightMarkers(getLocalizedText(project.brief, language) || getLocalizedText(project.subtitle, language))}
        </p>
        <p className="work-links">
          <Link to={to} onClick={() => logClick('view_link')}>{copy.view}</Link>
          {live && <a href={live} target="_blank" rel="noopener noreferrer">{copy.live}</a>}
        </p>
      </div>
    </article>
  );
};

const Showcase = ({ projects }) => {
  const { t, language } = useLanguage();
  if (!projects?.length) return null;

  return (
    <div className="py-24 px-6 md:px-20 lg:px-28 relative">
      {/* HUD 区块标签 + 标题 */}
      <div className="text-center mb-20">
        <p
          className="text-[11px] font-medium tracking-[0.3em] uppercase mb-4"
          style={{ color: 'var(--section-tag)' }}
        >
          <MoonIcon /> 02 · {t('chapters.work')} ✦
        </p>
        <h2 className="text-4xl md:text-5xl font-normal" style={{ color: 'var(--text-hero)' }}>
          {t('portfolio.title')}
        </h2>
      </div>

      <div className="max-w-7xl mx-auto space-y-28 relative">
        {projects.map((project, index) => {
          const own = { name: getLocalizedText(project.title, language), liveUrl: liveUrlOf(project) };
          return (
            <Fragment key={project.id}>
              {project.id === 'kogna' ? <KognaFilm to="/project/kogna" {...own} />
                : project.id === 'gbkparts' ? <GbkRoad to="/project/gbkparts" {...own} />
                  : <WorkPanel project={project} />}
              {/* 最后换一种节奏:整屏宽的九扇窗(2026-12-28 她定,Elaris 排在 HexaEdge 后面) */}
              {index === projects.length - 1 && <ElarisWall to="/project/elaris" />}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default Showcase;
