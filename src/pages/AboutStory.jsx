/**
 * AboutStory — /about 正式页:一页四幕
 * 桌面端(>=960px 且未开启减少动效):同屏原位切换,滚轮一格进下一幕(第一幕↔第二幕原位折叠,第二↔第三↔第四同位淡换)。
 * 窄屏 / 减少动效:保留自然纵向滚动,防止触屏卡住或内容裁切。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useLanguage } from '../i18n';
import { useCosmos } from '../cosmos/CosmosProvider';
import SplitStage from '../components/about-story/SplitStage';
import Desk from '../components/about-story/Desk';
import CastYourOwn from '../components/about-story/CastYourOwn';
import { STORY } from '../components/about-story/copy';
import '../styles/about-story.css';

const ACT_COUNT = 4;
const ACT_LABELS = {
  en: ['Overview', 'My desk', 'Timeline', 'Cast one'],
  zh: ['关于我', '我的桌面', '经历', '起一卦'],
};

const useMedia = (query) => {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
};

const AboutStory = () => {
  const { language } = useLanguage();
  const lang = language === 'zh' ? 'zh' : 'en';
  const c = STORY[lang];
  const { set } = useCosmos();
  const wide = useMedia('(min-width: 960px)');
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const deckMode = wide && !reduced;

  const [act, setAct] = useState(0);
  const lockUntil = useRef(0);
  const wheelAcc = useRef(0);
  const wheelReset = useRef(null);

  const stepAct = useCallback((dir) => {
    const now = performance.now();
    if (now < lockUntil.current) return;
    setAct((prev) => {
      const next = Math.max(0, Math.min(ACT_COUNT - 1, prev + dir));
      if (next !== prev) lockUntil.current = now + 820;
      return next;
    });
  }, []);

  // 等宽与宋体只有这一页用,进页面再加载
  useEffect(() => {
    const id = 'as-fonts';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Noto+Serif+SC:wght@400;600&display=swap';
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    set('arc', 1);
    set('shape', 'scatter');
    set('disperse', 0.85);
    return () => {
      set('arc', 1);
      set('scroll', 0);
    };
  }, [set]);

  // 切幕时让底层真实 WebGL 星空微微视差移动
  useEffect(() => {
    if (!deckMode) return;
    set('scroll', act / (ACT_COUNT - 1));
  }, [act, deckMode, set]);

  // 桌面端同屏四幕:滚轮与方向键直接切换下一幕/上一幕,屏蔽触控板惯性连跳
  useEffect(() => {
    if (!deckMode) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onWheel = (e) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const now = performance.now();
      if (now < lockUntil.current) {
        wheelAcc.current = 0;
        return;
      }
      wheelAcc.current += e.deltaY;
      clearTimeout(wheelReset.current);
      wheelReset.current = setTimeout(() => { wheelAcc.current = 0; }, 160);
      if (Math.abs(wheelAcc.current) >= 24) {
        const dir = wheelAcc.current > 0 ? 1 : -1;
        wheelAcc.current = 0;
        stepAct(dir);
      }
    };

    const onKey = (e) => {
      if (e.target?.closest?.('input, textarea, select')) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        stepAct(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        stepAct(-1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      clearTimeout(wheelReset.current);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
    };
  }, [deckMode, stepAct]);

  const labels = ACT_LABELS[lang];

  return (
    <div className={`as-page${deckMode ? ' is-deck' : ''}`} lang={lang} data-can-scroll={act < ACT_COUNT - 1 ? 'true' : undefined}>
      <Navbar />

      {deckMode ? (
        <main className="as-deck" aria-live="polite">
          <div className={`as-panel${act === 0 ? ' is-on' : ' is-above'}`} aria-hidden={act !== 0}>
            <SplitStage c={c} mode="act1" reduced={reduced} />
          </div>

          <div className={`as-panel${act === 1 ? ' is-on' : act < 1 ? ' is-below' : ' is-above'}`} aria-hidden={act !== 1}>
            <Desk c={c} />
          </div>

          <div className={`as-panel${act === 2 ? ' is-on' : act < 2 ? ' is-below' : ' is-above'}`} aria-hidden={act !== 2}>
            <SplitStage c={c} mode="act2" reduced={reduced} />
          </div>

          <div className={`as-panel${act === 3 ? ' is-on' : ' is-below'}`} aria-hidden={act !== 3}>
            <CastYourOwn c={c} reduced={reduced} />
          </div>

          <nav
            className="chapter-nav as-chapter-nav fixed right-0 top-1/2 -translate-y-1/2 z-40 flex flex-col"
            aria-label={lang === 'zh' ? '章节切换' : 'Acts'}
          >
            <div className="as-chapter-list">
              <span className="chapter-rail" aria-hidden="true">
                <i style={{ transform: `scaleY(${(act + 1) / ACT_COUNT})`, transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }} />
              </span>
              {labels.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  aria-current={act === idx ? 'true' : undefined}
                  aria-label={label}
                  onClick={() => { lockUntil.current = performance.now() + 400; setAct(idx); }}
                >
                  <span className="chapter-label">{label}</span>
                  <span className="chapter-tick" aria-hidden="true" />
                </button>
              ))}
            </div>
            {act < ACT_COUNT - 1 && (
              <button
                type="button"
                className="as-nav-scroll"
                data-cue="down"
                aria-label={lang === 'zh' ? '向下滚动切换下一幕' : 'Scroll to next section'}
                onClick={() => stepAct(1)}
              >
                <span className="as-nav-scroll-fly" aria-hidden="true" />
                <span className="as-nav-scroll-label">{lang === 'zh' ? '向下滚动' : 'SCROLL'}</span>
                <span className="as-nav-scroll-track" aria-hidden="true"><i /></span>
                <span className="as-nav-scroll-chevs" aria-hidden="true"><i /><i /></span>
              </button>
            )}
          </nav>
        </main>
      ) : (
        <>
          <SplitStage c={c} mode="act1" horizontal={!wide} reduced={reduced} />
          <Desk c={c} />
          <SplitStage c={c} mode="act2" reduced={reduced} />
          <CastYourOwn c={c} reduced={reduced} />
          <Footer />
        </>
      )}
    </div>
  );
};

export default AboutStory;
