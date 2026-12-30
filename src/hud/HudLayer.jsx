/**
 * HudLayer — 游戏 HUD 组合层(fixed, z-40, Navbar z-50 之下)
 *
 * 首页:角框 + 右缘章节导航(兼滚动进度)
 * 其他路由:只保留角框(进入项目详情时世界感不消失)
 */

import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import HudFrame from './HudFrame';
import ChapterNav from './ChapterNav';
import { useLanguage } from '../i18n';

const CHAPTER_IDS = ['vision', 'work', 'projects', 'contact'];

const HudLayer = () => {
  const { pathname } = useLocation();
  const { t } = useLanguage();
  const isHome = pathname === '/';
  const [activeId, setActiveId] = useState('vision');

  // 滚动进度;past = 月亮已经滚走大半
  const [past, setPast] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setPast(y > window.innerHeight * 0.8));
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  // 章节激活检测:视口中带命中哪个 section
  useEffect(() => {
    if (!isHome) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: '-40% 0px -40% 0px' }
    );
    // section 由路由内容渲染,等一帧再绑定
    const bind = () => {
      CHAPTER_IDS.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    };
    const raf = requestAnimationFrame(bind);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [isHome, pathname]);

  const chapters = [
    { id: 'vision', label: t('chapters.vision') },
    { id: 'work', label: t('chapters.work') },
    { id: 'projects', label: t('chapters.projects') },
    { id: 'contact', label: t('chapters.contact') },
  ];

  return (
    <>
      <HudFrame />

      {isHome && (
        <>
          {/* 月亮那一屏右边是作品名,滚过去再出现 */}
          {past && <ChapterNav chapters={chapters} activeId={activeId} progress={progress} />}
        </>
      )}
    </>
  );
};

export default HudLayer;
