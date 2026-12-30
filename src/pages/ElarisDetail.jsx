/**
 * ElarisDetail — 伊拉里斯项目页(layout: 'elaris')
 * 开场 → 九域(每域一种挂法)→ 尾声 → 制作说明与出处。
 * 每一域都是活的,不用点开。同一时间只跑一个,省内存。
 */
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { Maximize2, X } from 'lucide-react'
import { getNextProject } from '../../data/projects'
import Navbar from '../components/Navbar'
import NextProject from '../components/NextProject'
import Footer from '../components/Footer'
import ElarisOpening from '../components/ElarisOpening'
import { useLanguage } from '../i18n'
import { getLocalizedText, localizeProject } from '../utils/localization'
import { renderDiffAndHighlight } from '../utils/highlight'
import '../styles/elaris-detail.css'

const UI = {
  en: { full: 'Full screen', leave: 'Leave', posts: 'Posts on X', pages: 'Pages in the Spire of Memory' },
  zh: { full: '全屏', leave: '离开', posts: 'X 上的帖子', pages: '梦循塔里的纸页' },
}
const MARK = 'var(--el-mark)'

// 图和实时作品叠在同一个 16:9 的画面里。滑到这一域,画面自己活过来,指上去就能玩;
// 竖着裁的几张,指上去会横着推开。换地址用 location.replace,不往浏览器的后退记录里塞东西
const Realm = ({ realm, live, lang, tx, ui, onFull, onPoint }) => {
  const frameRef = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return undefined
    setReady(false)
    const timer = setTimeout(() => {
      frame.contentWindow?.location.replace(live ? `${realm.live}?lang=${lang}` : 'about:blank')
    }, live ? 0 : 700)
    return () => clearTimeout(timer)
  }, [live, lang, realm.live])

  const loaded = () => {
    const here = frameRef.current?.contentWindow?.location.pathname || ''
    if (live && here.startsWith('/worlds/')) setReady(true)
  }

  return (
    <section id={realm.id} className="el-realm" data-hang={realm.hang} data-tone={realm.tone} style={{ '--x': realm.x / 100 }} onMouseEnter={onPoint}>
      <div className="el-image" data-realm={realm.id} data-live={ready ? 'yes' : 'no'}>
        <div className="el-scene">
          <img src={realm.id === 'dawn' ? '/media/projects/elaris/realms/dawn-night.webp' : realm.src} alt={tx(realm.name)} loading="lazy" decoding="async" />
          <iframe ref={frameRef} title={tx(realm.name)} onLoad={loaded} allow="fullscreen; autoplay" />
        </div>
      </div>
      {/* 字放在画面本来就空着的地方,不挡鼠标 */}
      <div className="el-words">
        <h2 className="el-ask">{tx(realm.ask)}</h2>
        <div className="el-body">
          <p>{tx(realm.text)}</p>
          <p className="el-name">{tx(realm.name)}</p>
        </div>
      </div>
      <button type="button" className="el-full" aria-label={`${ui.full}: ${tx(realm.name)}`} title={ui.full} onClick={() => onFull(realm)}>
        <Maximize2 aria-hidden="true" />
      </button>
    </section>
  )
}

const ElarisDetail = ({ project }) => {
  const { language } = useLanguage()
  const lang = language === 'zh' ? 'zh' : 'en'
  const ui = UI[lang]
  const tx = useCallback((value) => getLocalizedText(value, language), [language])
  const [inside, setInside] = useState(null)
  const [near, setNear] = useState('') // 正在看的那一域
  const [pointed, setPointed] = useState('') // 三扇窗里被指着的那一扇
  const rootRef = useRef(null)
  const fullRef = useRef(null)
  const closeRef = useRef(null)
  const { quote, by, intro, realms, epilogue, making, credits } = project.elaris

  // 命轨廊、幻魇渊、镜影塔并排成一组,其余各占一屏
  const rows = [realms.slice(0, 1), realms.slice(1, 2), realms.slice(2, 3), realms.slice(3, 6), realms.slice(6, 7), realms.slice(7, 8), realms.slice(8)]

  // 从首页某扇窗点进来,直接到那一域。等详情页自己的回到顶部先跑完
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return undefined
    // 上面的图和字体到了会把页面撑高,头一秒多一直对准;人一滚动就松手
    const t0 = performance.now()
    let raf = 0
    const stop = () => cancelAnimationFrame(raf)
    const hold = () => {
      const el = document.getElementById(id)
      const t = performance.now() - t0
      if (el && t > 120 && Math.abs(el.getBoundingClientRect().top) > 1) el.scrollIntoView({ behavior: 'instant' })
      if (t < 1600) raf = requestAnimationFrame(hold)
    }
    raf = requestAnimationFrame(hold)
    const ways = ['wheel', 'touchstart', 'keydown', 'pointerdown']
    ways.forEach((w) => window.addEventListener(w, stop, { passive: true }))
    return () => {
      stop()
      ways.forEach((w) => window.removeEventListener(w, stop))
    }
  }, [])

  // 图露出过半、停留片刻才启动,快速滑过时不加载
  useEffect(() => {
    const seen = new Map()
    let timer
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.dataset.realm, e.isIntersecting ? e.intersectionRect.height / Math.min(e.boundingClientRect.height, window.innerHeight) : 0))
      const [id, share] = [...seen].sort((a, b) => b[1] - a[1])[0]
      clearTimeout(timer)
      timer = setTimeout(() => setNear((now) => (share > 0.5 ? id : (seen.get(now) || 0) > 0.05 ? now : '')), 260)
    }, { threshold: [0, 0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1] })
    rootRef.current?.querySelectorAll('[data-realm]').forEach((el) => observer.observe(el))
    return () => { clearTimeout(timer); observer.disconnect() }
  }, [])

  const leave = useCallback(() => setInside(null), [])
  useEffect(() => {
    fullRef.current?.contentWindow?.location.replace(inside ? `${inside.live}?lang=${lang}` : 'about:blank')
  }, [inside, lang])
  useEffect(() => {
    if (!inside) return undefined
    const returnTo = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (event) => { if (event.key === 'Escape') leave() }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      returnTo?.focus?.({ preventScroll: true })
    }
  }, [inside, leave])

  return (
    <div ref={rootRef} className="project-detail project-detail--elaris el min-h-screen" lang={lang}>
      <Navbar />

      <header className="el-open">
        <ElarisOpening lang={lang} />
        <h1 className="el-sr">{tx(project.title)}</h1>
        <p className="el-brief">{tx(project.brief)}</p>
      </header>
      <section className="el-why">
        <figure className="el-quote">
          <blockquote>{`“${tx(quote)}”`}</blockquote>
          <figcaption>{tx(by)}</figcaption>
        </figure>
        <p className="el-intro">{renderDiffAndHighlight(tx(intro), MARK)}</p>
      </section>

      {rows.map((row) => (
        <div key={row[0].id} className={row.length > 1 ? 'el-trio' : 'el-solo'}>
          {row.map((realm) => {
            const current = row.length > 1 && row.some((r) => r.id === near) && row.some((r) => r.id === pointed) ? pointed : near
            return <Realm key={realm.id} realm={realm} live={current === realm.id && !inside} lang={lang} tx={tx} ui={ui} onFull={setInside} onPoint={row.length > 1 ? () => setPointed(realm.id) : undefined} />
          })}
        </div>
      ))}

      <section className="el-epilogue">
        <h2>{tx(epilogue.title)}</h2>
        {epilogue.copy[lang].map((p) => <p key={p}>{renderDiffAndHighlight(p, MARK)}</p>)}
      </section>

      <section className="el-making">
        <div>
          <h2>{tx(making.title)}</h2>
          <p>{tx(project.meta.role)}</p>
          <p>{tx(project.meta.team)}</p>
          <p>{project.year}</p>
        </div>
        <div>
          {making.copy[lang].map((p) => <p key={p}>{renderDiffAndHighlight(p, MARK)}</p>)}
          <details>
            <summary>{tx(credits.title)}</summary>
            {['posts', 'pages'].map((kind) => (
              <div key={kind}>
                <h3>{ui[kind]}</h3>
                <ul>{credits[kind].map((c) => <li key={c.url + c.label}><a href={c.url} target="_blank" rel="noopener noreferrer">{c.label}</a></li>)}</ul>
              </div>
            ))}
          </details>
        </div>
      </section>

      <NextProject nextProject={localizeProject(getNextProject(project.id), language)} />
      <Footer />

      <div className="el-inside" data-open={inside ? 'yes' : 'no'} role="dialog" aria-modal="true" aria-hidden={!inside} aria-label={inside ? tx(inside.name) : ''}>
        <iframe
          ref={fullRef}
          title={inside ? tx(inside.name) : ''}
          tabIndex={inside ? 0 : -1}
          allow="fullscreen; autoplay"
        />
        <button ref={closeRef} type="button" tabIndex={inside ? 0 : -1} onClick={leave}>
          <X aria-hidden="true" /> {ui.leave}
        </button>
      </div>
    </div>
  )
}

export default memo(ElarisDetail)
