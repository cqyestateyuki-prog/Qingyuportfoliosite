/**
 * ChapterNav — 右缘章节导航,同时就是滚动进度
 * 平时只有四道小刻度,不压内容;鼠标放上去或键盘选中才出字。< md 隐藏
 */

import { motion } from 'framer-motion';

const ChapterNav = ({ chapters, activeId, progress }) => {
  const scrollToChapter = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      className="chapter-nav hidden md:flex fixed right-0 top-1/2 -translate-y-1/2 z-40 flex-col"
      aria-label="Chapter navigation"
    >
      <span className="chapter-rail" aria-hidden="true">
        <motion.i style={{ scaleY: progress }} />
      </span>
      {chapters.map((ch) => {
        const isActive = ch.id === activeId;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => scrollToChapter(ch.id)}
            aria-current={isActive ? 'true' : undefined}
          >
            <span className="chapter-label">{ch.label}</span>
            <span className="chapter-tick" aria-hidden="true" />
          </button>
        );
      })}
    </nav>
  );
};

export default ChapterNav;
