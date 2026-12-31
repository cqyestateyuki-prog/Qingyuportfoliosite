import { useState, useEffect, useRef } from 'react';
import { Mail, MapPin, Copy, Check, ArrowUpRight, Github, Linkedin } from 'lucide-react';
import MoonIcon from '../hud/MoonIcon';
import { useLanguage } from '../i18n';
import { trackContactAction } from './Analytics';

const EMAIL = 'cqyestateyuki@gmail.com';

const Contact = () => {
  const { t, language } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      // 阈值 0:移动端区块高于视口时也能可靠触发淡入(避免标题/卡片卡在 opacity-0)
      { threshold: 0 }
    );

    const section = document.querySelector('#contact');
    if (section) {
      observer.observe(section);
    }

    return () => {
      observer.disconnect();
      clearTimeout(copyTimer.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      // Fallback: ignore if clipboard API unavailable
    }
    trackContactAction('copy_email', EMAIL);
    setCopied(true);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  const socialLinks = [
    {
      icon: <Github className="w-5 h-5" />,
      name: 'GitHub',
      url: 'https://github.com/cqyestateyuki-prog',
    },
    {
      icon: <Linkedin className="w-5 h-5" />,
      name: 'LinkedIn',
      url: 'https://www.linkedin.com/in/serena-cao-b1421b175/',
    },
  ];

  const isZh = language === 'zh';

  return (
    <section id="contact" className="py-20 overflow-x-clip">
      <div className="container mx-auto px-6 md:px-20 lg:px-28">
        {/* 标题 */}
        <div className={`text-center mb-12 transition-all duration-1000 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}>
          {/* HUD 区块标签(与 Work 章节统一) */}
          <p
            className="text-[11px] font-medium tracking-[0.3em] uppercase mb-4"
            style={{ color: 'var(--section-tag)' }}
          >
            <MoonIcon /> 03 · {t('chapters.contact')} ✦
          </p>
          <h2
            className="text-4xl md:text-5xl font-normal mb-6"
            style={{ color: 'var(--text-hero)' }}
          >
            {t('contact.title')}
          </h2>
          <p className="text-xl max-w-2xl mx-auto" style={{ color: 'var(--text-body)' }}>
            {t('contact.subtitle')}
          </p>
        </div>

        <div className={`max-w-2xl mx-auto transition-all duration-1000 delay-200 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}>
          <div
            className="rounded-xl p-4 sm:p-8 md:p-10 backdrop-blur-md space-y-6"
            style={{
              background: 'var(--surface-scrim)',
              border: '1px solid var(--card-glass-border)',
            }}
          >
            {/* 邮箱主卡片 */}
            <div
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-lg backdrop-blur-sm"
              style={{
                background: 'var(--card-glass-bg)',
                border: '1px solid var(--card-glass-border)',
              }}
            >
              <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
                <div
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex-shrink-0 flex items-center justify-center text-white"
                  style={{ backgroundColor: 'var(--custom-purple)' }}
                >
                  <Mail className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    {t('contact.email')}
                  </h4>
                  <a
                    href={`mailto:${EMAIL}`}
                    data-track-skip="1"
                    onClick={() => trackContactAction('mailto_text', EMAIL)}
                    className="text-[clamp(13px,3.9vw,18px)] font-medium hover:text-[var(--text-accent)] transition-colors break-all"
                    style={{ color: 'var(--text-hero)' }}
                  >
                    {EMAIL}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:opacity-85"
                  style={{
                    color: 'var(--text-hero)',
                    background: 'var(--card-glass-bg)',
                    border: '1px solid var(--card-glass-border)',
                  }}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? (isZh ? '已复制' : 'Copied') : (isZh ? '复制邮箱' : 'Copy')}
                </button>
                <a
                  href={`mailto:${EMAIL}`}
                  data-track-skip="1"
                  onClick={() => trackContactAction('mailto_button', EMAIL)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium text-white transition-all duration-200 hover:opacity-90"
                  style={{ backgroundColor: 'var(--custom-purple)' }}
                >
                  {isZh ? '发邮件' : 'Email me'}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* 地点 + 社交链接 */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
              <div className="flex items-center space-x-3" style={{ color: 'var(--text-body)' }}>
                <MapPin className="w-5 h-5" style={{ color: 'var(--custom-purple)' }} />
                <span>New York, NY</span>
              </div>

              <div className="flex items-center gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    data-track-skip="1"
                    onClick={() => trackContactAction('social_click', social.name)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--text-accent)] backdrop-blur-sm"
                    style={{
                      color: 'var(--text-body)',
                      background: 'var(--card-glass-bg)',
                      border: '1px solid var(--card-glass-border)',
                    }}
                  >
                    {social.icon}
                    <span>{social.name}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;

