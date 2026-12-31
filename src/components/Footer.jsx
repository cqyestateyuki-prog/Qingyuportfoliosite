import { Heart, ArrowUp } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n';

const COPY = {
  en: {
    name: 'Serena Cao',
    line: 'I am an AI builder and product designer who creates and ships real-world products.',
    links: 'Quick Links', work: 'Work', about: 'About', contact: 'Contact',
    touch: 'Get in Touch', city: 'New York, NY',
    made: ['Made with', 'and lots of coffee.'], built: 'Built with React & Tailwind CSS', top: 'Back to top',
  },
  zh: {
    name: '曹清瑜',
    line: '我是 AI Builder & 产品设计师，将构想落地成真实产品。',
    links: '快速链接', work: '作品', about: '关于', contact: '联系',
    touch: '联系我', city: '纽约',
    made: ['用', '和很多咖啡做成。'], built: '使用 React 和 Tailwind CSS 搭建', top: '回到顶部',
  },
};

const Footer = () => {
  const { language } = useLanguage();
  const lang = language === 'zh' ? 'zh' : 'en';
  const c = COPY[lang];
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // 和导航栏一样:首页里滚过去,别的页面先回首页再滚
  const go = (href) => {
    if (!href.startsWith('#')) navigate(href);
    else if (pathname !== '/') navigate({ pathname: '/', hash: href.slice(1) });
    else document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer
      lang={lang}
      className="site-footer py-12 relative backdrop-blur-sm"
      style={{
        background: 'var(--surface-scrim-strong)',
        borderTop: '1px solid var(--hud-line)',
        color: 'var(--text-hero)',
      }}
    >
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Logo和描述 */}
          <div>
            <h3>
              {c.name}
            </h3>
            <p className="leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {c.line}
            </p>
          </div>

          {/* 快速链接 */}
          <div>
            <h4 className="text-lg font-semibold mb-4">{c.links}</h4>
            <ul className="md:space-y-2">
              {[
                { name: c.work, href: '#work' },
                { name: c.about, href: '/about' },
                { name: c.contact, href: '#contact' }
              ].map((link) => (
                <li key={link.href}>
                  <button
                    onClick={() => go(link.href)}
                    className="py-2 md:py-0 transition-colors duration-300 hover:text-[var(--text-accent)]" style={{ color: 'var(--text-muted)' }}
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* 联系信息 */}
          <div>
            <h4 className="text-lg font-semibold mb-4">{c.touch}</h4>
            <div className="space-y-2" style={{ color: 'var(--text-muted)' }}>
              <p>cqyestateyuki@gmail.com</p>
              <p>{c.city}</p>
            </div>
          </div>
        </div>

        {/* 分割线 */}
        <div className="site-footer-end pt-8" style={{ borderTop: '1px solid var(--card-glass-border)' }}>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center pr-16 md:pr-0">
            <p className="text-sm mb-4 md:mb-0" style={{ color: 'var(--text-muted)' }}>
              © {currentYear} {c.name}{lang === 'zh' ? '。' : '. '}{c.made[0]}{' '}
              <Heart className="inline w-4 h-4 text-red-500 mx-1" />
              {c.made[1]}
            </p>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {c.built}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 返回顶部按钮 */}
      <button
        onClick={scrollToTop}
        aria-label={c.top}
        className="absolute bottom-8 right-8 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 backdrop-blur-sm"
        style={{
          color: 'var(--hud-fg)',
          border: '1px solid var(--hud-line-strong)',
          background: 'var(--card-glass-bg)',
          boxShadow: '0 0 16px var(--hud-glow)',
        }}
      >
        <ArrowUp size={20} />
      </button>
    </footer>
  );
};

export default Footer;

