import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../i18n';

/**
 * 回到顶部。首页和案例页共用。
 *
 * 常驻 DOM,只切 class:条件渲染会在滚动时插入节点,浏览器翻译改写过页面后会抛
 * insertBefore 错误并卸载整棵树。
 * 手机上只在往回滑时出现,往下读的时候不压正文;页脚自带一个,滚到页脚就收起来。
 */
const BackToTop = () => {
  const [show, setShow] = useState(false);
  const { language } = useLanguage();

  useEffect(() => {
    let last = window.scrollY;
    let up = false;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 6) { up = y < last; last = y; }
      const narrow = window.innerWidth < 768;
      const footer = document.querySelector('.site-footer');
      const atFooter = footer ? footer.getBoundingClientRect().bottom < window.innerHeight + 120 : false;
      setShow(y > 400 && !atFooter && (!narrow || up));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      translate="no"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`notranslate fixed bottom-4 right-4 p-3 md:bottom-8 md:right-8 md:p-4 rounded-full transition-all duration-300 hover:scale-110 z-50 group backdrop-blur-sm ${
        show ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      style={{
        color: 'var(--hud-fg)',
        border: '1px solid var(--hud-line-strong)',
        background: 'var(--card-glass-bg)',
        boxShadow: '0 0 16px var(--hud-glow)',
      }}
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      aria-label={language === 'zh' ? '回到顶部' : 'Back to top'}
    >
      <ArrowUp className="w-5 h-5 md:w-6 md:h-6 group-hover:-translate-y-1 transition-transform" />
    </button>
  );
};

export default BackToTop;
