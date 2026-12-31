/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Google Analytics 4 配置
const GA_TRACKING_ID = 'G-83V8ECKPL8';
// Microsoft Clarity 项目 ID（项目：Serena Portfolio，后台 clarity.microsoft.com/projects/view/101gy7wfvk0）
const CLARITY_PROJECT_ID = import.meta.env.VITE_CLARITY_ID || '101gy7wfvk0';

const OPT_OUT_KEY = 'me_analytics_opt_out';
const ATTRIBUTION_KEY = 'portfolio_attribution';
const TRACKING_PARAMS = ['src', 'ref', 'company', 'role', 'me', 'utm_source', 'utm_medium', 'utm_campaign'];
const SCROLL_MILESTONES = [25, 50, 75, 90];

let initialized = false;
let attributionCaptured = false;
let cachedAttribution = null;

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined';

const isLocalHost = () => {
  if (!isBrowser()) return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.endsWith('.local');
};

const isDebugEnabled = () => {
  if (!isBrowser()) return false;
  try {
    return new URLSearchParams(window.location.search).get('analytics_debug') === '1';
  } catch {
    return false;
  }
};

// 解析并清理 ?me=1 / ?me=0 与隐形来源参数（?src=resume&company=stripe 等）
// 必须在 React StrictMode 多次 mount 下保持幂等
export const captureUrlSignals = () => {
  if (!isBrowser()) return null;
  if (attributionCaptured) return cachedAttribution;
  attributionCaptured = true;

  try {
    const url = new URL(window.location.href);
    const params = url.searchParams;

    // 自己浏览器永久屏蔽/恢复统计：访问 /?me=1 屏蔽，/?me=0 恢复
    const meFlag = params.get('me');
    if (meFlag === '1' || meFlag === 'true') {
      localStorage.setItem(OPT_OUT_KEY, '1');
    } else if (meFlag === '0' || meFlag === 'false') {
      localStorage.removeItem(OPT_OUT_KEY);
    }

    const src = (params.get('src') || params.get('ref') || params.get('utm_source') || '').trim();
    const company = (params.get('company') || params.get('utm_campaign') || '').trim();
    const role = (params.get('role') || '').trim();
    const medium = (params.get('utm_medium') || (company ? 'tailored_resume' : src ? 'tagged_link' : '')).trim();

    if (src || company || role) {
      cachedAttribution = {
        source: src || 'direct',
        company: company || '',
        role: role || '',
        medium: medium || 'tagged_link',
        landing_path: url.pathname,
        has_native_utm: Boolean(params.get('utm_source')),
      };
      sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(cachedAttribution));
    } else {
      const saved = sessionStorage.getItem(ATTRIBUTION_KEY);
      if (saved) cachedAttribution = JSON.parse(saved);
    }

    // 清理地址栏里的来源参数，招聘方看到干净的主域名，但保留 hash（如 #work）
    let dirty = false;
    TRACKING_PARAMS.forEach((key) => {
      if (params.has(key)) {
        params.delete(key);
        dirty = true;
      }
    });
    if (dirty && window.history?.replaceState) {
      const cleanSearch = params.toString();
      const cleanUrl = `${url.pathname}${cleanSearch ? `?${cleanSearch}` : ''}${url.hash}`;
      window.history.replaceState(window.history.state, '', cleanUrl);
    }
  } catch {
    // 隐私模式或无权限存储时静默降级
  }

  return cachedAttribution;
};

export const getAttribution = () => {
  if (!attributionCaptured) captureUrlSignals();
  return cachedAttribution;
};

export const isAnalyticsDisabled = () => {
  if (!isBrowser()) return true;
  if (!attributionCaptured) captureUrlSignals();

  if (isDebugEnabled()) return false;
  if (import.meta.env.DEV || isLocalHost()) return true;

  try {
    if (localStorage.getItem(OPT_OUT_KEY) === '1') {
      window[`ga-disable-${GA_TRACKING_ID}`] = true;
      return true;
    }
  } catch {
    // ignore storage error
  }
  return false;
};

const getProjectIdFromPath = (pathname) => {
  const match = String(pathname || '').match(/^\/project\/([^/?#]+)/);
  return match ? match[1] : '';
};

const withAttribution = (params = {}) => {
  const attr = getAttribution();
  if (!attr) return params;
  return {
    visitor_source: attr.source,
    ...(attr.company ? { visitor_company: attr.company } : {}),
    ...(attr.role ? { visitor_role: attr.role } : {}),
    ...params,
  };
};

const sendGA = (eventName, params = {}, options = {}) => {
  if (!isBrowser() || isAnalyticsDisabled()) return;
  const payload = withAttribution({
    ...params,
    ...(options.beacon ? { transport_type: 'beacon' } : {}),
  });
  if (window.gtag) {
    window.gtag('event', eventName, payload);
  }
  if (options.clarityEvent && typeof window.clarity === 'function') {
    window.clarity('event', eventName);
  }
};

// 初始化 Microsoft Clarity（免费热力图 + 录屏）
const initClarity = () => {
  if (!CLARITY_PROJECT_ID || !isBrowser() || isAnalyticsDisabled()) return;
  if (window.clarity) return;

  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r);
    t.async = 1;
    t.src = `https://www.clarity.ms/tag/${i}`;
    y = l.getElementsByTagName(r)[0];
    if (y?.parentNode) y.parentNode.insertBefore(t, y);
    else l.head.appendChild(t);
  })(window, document, 'clarity', 'script', CLARITY_PROJECT_ID);

  const attr = getAttribution();
  if (attr && typeof window.clarity === 'function') {
    if (attr.source) window.clarity('set', 'source', attr.source);
    if (attr.company) window.clarity('set', 'company', attr.company);
    if (attr.role) window.clarity('set', 'role', attr.role);
  }
};

// 初始化 Google Analytics 4 + Clarity
export const initGA = () => {
  if (!isBrowser()) return;
  captureUrlSignals();
  if (isAnalyticsDisabled() || initialized) return;
  initialized = true;

  if (!window.gtag) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    // 关闭默认自动 page_view，由路由追踪器统一上报，避免首屏重复计数并确保 SPA 路由切换准确
    gtag('config', GA_TRACKING_ID, {
      send_page_view: false,
      ...(isDebugEnabled() ? { debug_mode: true } : {}),
    });
  }

  initClarity();
};

// 构造给 GA4 的虚拟 page_location：当链接带 ?src=resume 等短参数时，
// 悄悄映射成 utm_source / utm_medium / utm_campaign，GA4 原生"流量获取"报表直接可见，且地址栏已清干净
const buildAttributedLocation = (pathname, isLanding) => {
  const base = `${window.location.origin}${pathname}`;
  const attr = getAttribution();
  if (!isLanding || !attr || !attr.source) return base;
  const qs = new URLSearchParams();
  qs.set('utm_source', attr.source);
  qs.set('utm_medium', attr.medium || 'tagged_link');
  if (attr.company) qs.set('utm_campaign', attr.company);
  if (attr.role) qs.set('utm_content', attr.role);
  return `${base}?${qs.toString()}`;
};

// 跟踪页面浏览（SPA 每次路由切换）
export const trackPageView = (pathname, { isLanding = false } = {}) => {
  if (!isBrowser() || isAnalyticsDisabled() || !window.gtag) return;
  const projectId = getProjectIdFromPath(pathname);
  window.gtag('event', 'page_view', withAttribution({
    page_title: document.title,
    page_path: pathname,
    page_location: buildAttributedLocation(pathname, isLanding),
    ...(projectId ? { project_id: projectId, content_type: 'case_study' } : { content_type: pathname === '/about' ? 'about' : 'home' }),
  }));

  if (isLanding) {
    const attr = getAttribution();
    if (attr?.source) {
      sendGA('attributed_visit', {
        source: attr.source,
        company: attr.company || '(none)',
        landing_path: pathname,
      }, { clarityEvent: true });
    }
  }
};

// 跟踪项目点击（首页 Selected Work、More Projects、Next Project 统一使用）
export const trackProjectClick = (projectId, projectTitle, { section = 'more_projects', target = 'card' } = {}) => {
  sendGA('project_click', {
    project_id: projectId,
    project_title: projectTitle,
    section,
    click_target: target,
    event_category: 'engagement',
  }, { clarityEvent: true });
};

// 跟踪按钮/筛选/交互点击
export const trackButtonClick = (buttonText, location, extra = {}) => {
  sendGA('button_click', {
    button_text: buttonText,
    location,
    event_category: 'engagement',
    ...extra,
  });
};

// 跟踪简历打开/文件下载
export const trackDownload = (fileName, fileType = 'pdf', location = 'navbar') => {
  sendGA('resume_open', {
    file_name: fileName,
    file_type: fileType,
    location,
    event_category: 'conversion',
  }, { clarityEvent: true });
};

// 跟踪外部链接点击
export const trackExternalLink = (url, linkText = '', extra = {}) => {
  let domain = '';
  try {
    domain = new URL(url).hostname;
  } catch {
    // ignore invalid url
  }
  sendGA('outbound_click', {
    link_url: url,
    link_domain: domain,
    link_text: String(linkText || '').slice(0, 80),
    event_category: 'outbound',
    ...extra,
  });
};

// 跟踪联系动作（复制邮箱 / 发邮件 / GitHub / LinkedIn）
export const trackContactAction = (action, label = '') => {
  sendGA('contact_action', {
    contact_action: action,
    contact_label: label,
    event_category: 'conversion',
  }, { clarityEvent: true });
};

// 跟踪联系表单提交（保留兼容导出）
export const trackFormSubmit = (formName) => {
  sendGA('form_submit', {
    form_name: formName,
    event_category: 'conversion',
  }, { clarityEvent: true });
};

// 跟踪滚动深度里程碑
export const trackScrollDepth = (depth, pathname = '') => {
  const path = pathname || (isBrowser() ? window.location.pathname : '');
  const projectId = getProjectIdFromPath(path);
  sendGA('scroll_depth', {
    percent_scrolled: depth,
    page_path: path,
    ...(projectId ? { project_id: projectId } : {}),
    event_category: 'engagement',
  });
};

// 跟踪单页真实前台停留时间（秒）+ 最大阅读深度
export const trackTimeOnPage = (timeInSeconds, { pathname = '', maxScroll = 0 } = {}) => {
  const seconds = Math.round(timeInSeconds);
  if (seconds < 1) return;
  const path = pathname || (isBrowser() ? window.location.pathname : '');
  const projectId = getProjectIdFromPath(path);
  sendGA('page_engagement', {
    page_path: path,
    ...(projectId ? { project_id: projectId } : {}),
    engagement_seconds: seconds,
    max_scroll_percent: Math.round(maxScroll),
    event_category: 'engagement',
  }, { beacon: true });
};

// 跟踪案例页图片放大查看
export const trackImageZoom = (projectId, imageAlt = '') => {
  sendGA('image_zoom', {
    project_id: projectId,
    image_label: String(imageAlt || '').slice(0, 80),
    event_category: 'engagement',
  });
};

// 跟踪案例页交互演示（如 GBK AdReview）
export const trackDemoInteract = (demoName, step, choice = '') => {
  sendGA('demo_interact', {
    demo_name: demoName,
    demo_step: step,
    ...(choice ? { demo_choice: choice } : {}),
    event_category: 'engagement',
  });
};

// 挂载在 App 顶层的无界面追踪组件：自动记录 SPA 路由浏览、真实停留时长、滚动深度与外链点击
export function AnalyticsTracker() {
  const { pathname } = useLocation();
  const isFirstRoute = useRef(true);

  useEffect(() => {
    initGA();
  }, []);

  // 全局外链 & mailto & PDF 委托监听（跳过已手动埋点的链接）
  useEffect(() => {
    if (!isBrowser()) return undefined;
    const handleClick = (event) => {
      if (isAnalyticsDisabled()) return;
      const anchor = event.target?.closest?.('a[href]');
      if (!anchor || anchor.dataset.trackSkip === '1') return;

      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#')) return;

      const text = (anchor.innerText || anchor.getAttribute('aria-label') || '').trim();
      const path = window.location.pathname;
      const projectId = getProjectIdFromPath(path);

      if (rawHref.startsWith('mailto:')) {
        trackContactAction('mailto', rawHref.slice(7));
        return;
      }

      if (/\.pdf($|\?)/i.test(rawHref)) {
        const fileName = rawHref.split('/').pop()?.split('?')[0] || rawHref;
        trackDownload(fileName, 'pdf', path);
        return;
      }

      try {
        const targetUrl = new URL(rawHref, window.location.origin);
        if (targetUrl.origin !== window.location.origin) {
          trackExternalLink(targetUrl.href, text, {
            page_path: path,
            ...(projectId ? { project_id: projectId } : {}),
          });
        }
      } catch {
        // ignore invalid href
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  // 每个路由独立计时（只计前台可见时间）+ 滚动深度里程碑
  useEffect(() => {
    if (!isBrowser()) return undefined;

    const landing = isFirstRoute.current;
    isFirstRoute.current = false;

    // 略微延后一帧让页面标题同步（如 ProjectDetail 更新标题时）
    const viewTimer = window.setTimeout(() => {
      trackPageView(pathname, { isLanding: landing });
    }, 50);

    let activeMs = 0;
    let visibleSince = document.visibilityState === 'visible' ? performance.now() : null;
    let maxScroll = 0;
    const hitMilestones = new Set();
    let scrollRaf = 0;

    const computeScrollPercent = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return 100;
      return Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)));
    };

    const checkScroll = () => {
      scrollRaf = 0;
      const pct = computeScrollPercent();
      if (pct > maxScroll) maxScroll = pct;
      SCROLL_MILESTONES.forEach((m) => {
        if (pct >= m && !hitMilestones.has(m)) {
          hitMilestones.add(m);
          trackScrollDepth(m, pathname);
        }
      });
    };

    const onScroll = () => {
      if (!scrollRaf) scrollRaf = window.requestAnimationFrame(checkScroll);
    };

    const flushEngagement = () => {
      if (visibleSince !== null) {
        activeMs += performance.now() - visibleSince;
        visibleSince = null;
      }
      if (activeMs >= 1000) {
        trackTimeOnPage(activeMs / 1000, { pathname, maxScroll });
        activeMs = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushEngagement();
      } else if (document.visibilityState === 'visible') {
        visibleSince = performance.now();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', flushEngagement);

    return () => {
      window.clearTimeout(viewTimer);
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', flushEngagement);
      flushEngagement();
    };
  }, [pathname]);

  return null;
}
