/**
 * GalleryDetail — 美术馆长卷式项目页(项目数据写 layout: 'gallery' 时由 ProjectDetail 转到这里)
 *
 * 结构:开场(标题 / TL;DR / 元信息 / 封面)→ 若干展厅 → 海报墙 → 制作说明 → 下一个项目。
 * 数据:project.gallery = { rooms, posters, workflow },挂法 hang 的取值见 gallery.css。
 *
 * 两条硬约束:
 *  - 滚动和点击路径上不增删节点,只改 data-* 和 src。浏览器翻译插件改写过 DOM 之后,
 *    React 再插节点会抛 insertBefore 并卸掉整棵树。
 *  - 日版每个展厅是自己世界的浅底色,夜版统一走现有深色 token。
 */
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { getNextProject } from '../../data/projects'
import Navbar from '../components/Navbar'
import NextProject from '../components/NextProject'
import Footer from '../components/Footer'
import DecryptedText from '../components/DecryptedText'
import { useLanguage } from '../i18n'
import { getLocalizedText, localizeProject } from '../utils/localization'
import { renderDiffAndHighlight } from '../utils/highlight'
import { thumbSrc, thumbSrcHi } from '../utils/thumbs'
import '../styles/gallery.css'

const UI = {
  en: { fullscreen: 'Full screen', close: 'Close', previous: 'Previous', next: 'Next', enlarge: 'Enlarge', posters: 'Posters', notes: 'Notes', viewer: 'Image viewer', rooms: 'Rooms' },
  zh: { fullscreen: '全屏打开', close: '关闭', previous: '上一张', next: '下一张', enlarge: '放大查看', posters: '海报', notes: '说明', viewer: '看大图', rooms: '展厅' },
}

const prefersStill = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// 高亮色:夜版统一紫,日版用当前展厅自己的强调色
const HIGHLIGHT = 'var(--detail-highlight, var(--wa-accent))'

// 站上图多为 2880 宽,按屏幕给合适的档。缩略图还没生成时 onError 一次性退回原图
const Still = ({ src, alt, sizes, eager = false }) => {
  const ref = useRef(null)
  const isPoster = src.includes('/posters/')
  const srcSet = `${thumbSrc(src)} 900w, ${thumbSrcHi(src)} ${isPoster ? 1800 : 2200}w${isPoster ? '' : `, ${src} 2880w`}`
  return (
    <img
      ref={ref}
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => ref.current?.removeAttribute('srcset')}
    />
  )
}

// 循环短片叠在静帧上:真正开始播了才淡入,文件缺失或播不了时露出下面的静帧。离屏暂停
const LoopVideo = ({ src }) => {
  const ref = useRef(null)
  useEffect(() => {
    const video = ref.current
    if (!video || prefersStill()) return undefined
    const show = () => { video.dataset.ready = 'yes' }
    const hide = () => { video.dataset.ready = 'no' }
    video.muted = true
    video.addEventListener('playing', show)
    video.addEventListener('error', hide)
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!video.getAttribute('src')) video.src = src
        video.play().catch(() => {})
      } else {
        video.pause()
      }
    }, { rootMargin: '20% 0px' })
    observer.observe(video)
    return () => {
      observer.disconnect()
      video.removeEventListener('playing', show)
      video.removeEventListener('error', hide)
      video.pause()
    }
  }, [src])
  return <video ref={ref} data-ready="no" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
}

// 可交互展品。静帧垫底,页面真的载入后才盖上来;路径不存在时站点会回退成首页,那种情况不显示
const LiveFrame = ({ src, title }) => {
  const reveal = (event) => {
    const frame = event.currentTarget
    let ok = true
    try {
      ok = frame.contentDocument?.title !== document.title
    } catch {
      ok = true
    }
    frame.dataset.ready = ok ? 'yes' : 'no'
  }
  return <iframe src={src} title={title} loading="lazy" data-ready="no" onLoad={reveal} allow="fullscreen" />
}

const Placard = ({ code, title, medium, text }) => (
  <figcaption className="wa-placard">
    <span className="wa-code">{code}</span>
    <h3 className="wa-work-title">{title}</h3>
    {medium && <p className="wa-medium">{medium}</p>}
    {text && <p className="wa-text">{text}</p>}
  </figcaption>
)

const SIZES = {
  bleed: '100vw',
  wide: '(max-width: 900px) 100vw, 1360px',
  left: '(max-width: 900px) 100vw, 72vw',
  right: '(max-width: 900px) 100vw, 62vw',
  narrow: '(max-width: 900px) 100vw, 50vw',
  pair: '(max-width: 900px) 100vw, 56vw',
}

const Work = ({ work, hang, tx, ui, onOpen }) => {
  const title = tx(work.title)
  const alt = `${title}. ${tx(work.text)}`
  return (
    <figure className="wa-work wa-reveal" data-hang={hang} data-live={work.live ? 'yes' : 'no'}>
      <div className="wa-media" data-cinema={work.cinema ? 'yes' : 'no'}>
        <Still src={work.src} alt={work.live ? '' : alt} sizes={SIZES[hang]} />
        {work.video && <LoopVideo src={work.video} />}
        {work.live ? (
          <>
            <LiveFrame src={tx(work.live)} title={alt} />
            <a className="wa-fullscreen" href={tx(work.live)} target="_blank" rel="noopener noreferrer">
              {ui.fullscreen}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </>
        ) : (
          <button type="button" className="wa-open" aria-label={`${ui.enlarge}: ${title}`} onClick={() => onOpen(work.src)} />
        )}
      </div>
      <Placard code={work.code} title={title} medium={tx(work.medium)} text={tx(work.text)} />
    </figure>
  )
}

// 看大图。常驻 DOM,用 data-open 开关,翻页只换 src
const Lightbox = ({ slides, index, onClose, onStep, ui }) => {
  const open = index >= 0
  const closeRef = useRef(null)
  const touchX = useRef(null)
  const slide = slides[open ? index : 0]

  useEffect(() => {
    if (!open) return undefined
    const returnTo = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = overflow
      returnTo?.focus?.({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      else if (event.key === 'ArrowLeft') onStep(-1)
      else if (event.key === 'ArrowRight') onStep(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, onStep])

  // 前后各预取一张,翻页不等
  useEffect(() => {
    if (!open) return
    ;[-1, 1].forEach((step) => {
      const image = new Image()
      image.src = slides[(index + step + slides.length) % slides.length].src
    })
  }, [open, index, slides])

  const tab = open ? 0 : -1
  return (
    <div
      className="wa-lightbox"
      data-open={open ? 'yes' : 'no'}
      role="dialog"
      aria-modal="true"
      aria-hidden={!open}
      aria-label={ui.viewer}
      onClick={onClose}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - (touchX.current ?? 0)
        if (Math.abs(dx) > 48) onStep(dx > 0 ? -1 : 1)
      }}
    >
      <img src={open ? slide.src : undefined} alt={open ? slide.title : ''} onClick={(e) => e.stopPropagation()} />
      <p className="wa-lightbox-caption" onClick={(e) => e.stopPropagation()}>
        <span className="wa-code">{slide.code}</span>
        <span>{slide.title}</span>
        <span className="notranslate" translate="no">{(open ? index : 0) + 1} / {slides.length}</span>
      </p>
      <button ref={closeRef} type="button" tabIndex={tab} className="wa-lightbox-close" aria-label={ui.close} onClick={(e) => { e.stopPropagation(); onClose() }}>
        <X aria-hidden="true" />
      </button>
      <button type="button" tabIndex={tab} className="wa-lightbox-step" data-side="previous" aria-label={ui.previous} onClick={(e) => { e.stopPropagation(); onStep(-1) }}>
        <ArrowLeft aria-hidden="true" />
      </button>
      <button type="button" tabIndex={tab} className="wa-lightbox-step" data-side="next" aria-label={ui.next} onClick={(e) => { e.stopPropagation(); onStep(1) }}>
        <ArrowRight aria-hidden="true" />
      </button>
    </div>
  )
}

const GalleryDetail = ({ project }) => {
  const { t, language } = useLanguage()
  const rootRef = useRef(null)
  const [openIndex, setOpenIndex] = useState(-1)
  const ui = UI[language] || UI.en
  const tx = useCallback((value) => getLocalizedText(value, language), [language])
  const { rooms, posters, workflow } = project.gallery

  // 灯箱顺序 = 观展顺序,交互展品不进灯箱
  const slides = useMemo(() => {
    const works = rooms.flatMap((room) => room.works.flatMap((work) => work.items || [work])).filter((work) => !work.live)
    return [
      { src: project.heroImage, code: '00', title: tx(project.title) },
      ...works.map((work) => ({ src: work.src, code: work.code, title: tx(work.title) })),
      ...posters.items.map((poster) => ({ src: poster.src, code: poster.code, title: tx(poster.title) })),
    ]
  }, [project, rooms, posters, tx])

  const open = useCallback((src) => setOpenIndex(slides.findIndex((slide) => slide.src === src)), [slides])
  const close = useCallback(() => setOpenIndex(-1), [])
  const step = useCallback((delta) => setOpenIndex((i) => (i + delta + slides.length) % slides.length), [slides.length])

  // 墙面跟着视口中线所在的展厅换色;作品进入视口时浮现一次。都只写 data-*,不触发重渲染
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const walls = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) root.dataset.room = entry.target.dataset.wall
      })
    }, { rootMargin: '-50% 0px -50% 0px' })
    root.querySelectorAll('[data-wall]').forEach((el) => walls.observe(el))

    const reveals = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.dataset.in = 'yes'
        reveals.unobserve(entry.target)
      })
    }, { rootMargin: '0px 0px -8% 0px' })
    root.querySelectorAll('.wa-reveal').forEach((el) => reveals.observe(el))
    return () => {
      walls.disconnect()
      reveals.disconnect()
    }
  }, [])

  const meta = [
    { label: t('project.metaRole'), value: tx(project.meta.role) },
    { label: t('project.metaDuration'), value: tx(project.meta.duration) },
    { label: t('project.metaTeam'), value: tx(project.meta.team) },
    { label: t('project.metaStack'), value: tx(project.meta.stack) },
  ]
  const stops = [
    ...rooms.map((room) => ({ id: room.id, label: room.number, name: tx(room.name) })),
    { id: posters.id, label: 'P', name: ui.posters },
  ]
  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: prefersStill() ? 'auto' : 'smooth' })

  return (
    <div ref={rootRef} className={`project-detail project-detail--${project.id} wa min-h-screen`} data-room="lobby">
      <Navbar />

      <nav className="wa-stops notranslate" translate="no" aria-label={ui.rooms}>
        {stops.map((stop) => (
          <button key={stop.id} type="button" data-stop={stop.id} aria-label={stop.name} onClick={() => goTo(stop.id)}>
            {stop.label}
          </button>
        ))}
      </nav>

      {/* ---- 开场:版式与通用详情页一致 ---- */}
      <header data-wall="lobby" className="pt-28">
        <div className="wa-lobby relative max-w-5xl mx-auto">
          <span className="hidden md:block absolute -top-4 -left-3 w-5 h-5 border-t border-l pointer-events-none" style={{ borderColor: 'var(--hud-line-strong)' }} aria-hidden="true" />
          <span className="hidden md:block absolute -top-4 -right-3 w-5 h-5 border-t border-r pointer-events-none" style={{ borderColor: 'var(--hud-line-strong)' }} aria-hidden="true" />
          <h1
            className="text-4xl md:text-6xl font-semibold leading-[1.05] tracking-tight mb-5 animate-fade-in"
            style={{ color: 'var(--text-hero)', textShadow: '0 0 40px var(--hud-glow)' }}
          >
            <DecryptedText text={tx(project.title)} className="max-md:!whitespace-normal" />
          </h1>
          <div className="mt-9">
            <p
              className="text-xs md:text-sm lg:text-base font-medium uppercase tracking-[0.3em] mb-3 flex items-center gap-2"
              style={{ color: 'var(--hud-fg-muted)' }}
            >
              <span style={{ color: 'var(--section-tag)' }}>✦</span> TL;DR
            </p>
            <p
              className="text-lg md:text-xl lg:text-2xl leading-[1.6] tracking-[0.01em] text-pretty"
              style={{ color: 'var(--text-hero)' }}
            >
              {renderDiffAndHighlight(tx(project.brief), HIGHLIGHT)}
            </p>
          </div>
          <div className="mt-12 pt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-5" style={{ borderTop: '1px solid var(--hud-line)' }}>
            {meta.map(({ label, value }) => (
              <div key={label}>
                <p
                  className="text-xs md:text-sm lg:text-base font-medium tracking-[0.25em] uppercase mb-1.5"
                  style={{ color: 'var(--hud-fg-muted)' }}
                >
                  {label}
                </p>
                <p className="text-lg md:text-xl font-normal tracking-[0.01em]" style={{ color: 'var(--text-hero)' }}>{value}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="wa-cover wa-media">
          <Still src={project.heroImage} alt={tx(project.title)} sizes="(max-width: 900px) 100vw, 1360px" eager />
          <button type="button" className="wa-open" aria-label={`${ui.enlarge}: ${tx(project.title)}`} onClick={() => open(project.heroImage)} />
        </div>
      </header>

      {/* ---- 展厅 ---- */}
      {rooms.map((room) => (
        <section key={room.id} id={room.id} data-wall={room.id} className="wa-room">
          <div className="wa-grid wa-wall-text">
            <span className="wa-number" aria-hidden="true">{room.number}</span>
            <div className="wa-intro">
              <p className="wa-room-name">{tx(room.name)}</p>
              <h2 className="wa-room-title">{tx(room.title)}</h2>
              <p className="wa-copy">{renderDiffAndHighlight(tx(room.copy), HIGHLIGHT)}</p>
              {room.link && (
                <Link className="wa-link" to={room.link.to}>
                  {tx(room.link.label)}
                  <ArrowRight aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
          {room.works.map((work, i) =>
            work.items ? (
              <div key={`${room.id}-${i}`} className="wa-pair">
                {work.items.map((item) => (
                  <Work key={item.src} work={item} hang="pair" tx={tx} ui={ui} onOpen={open} />
                ))}
              </div>
            ) : (
              <Work key={`${room.id}-${i}`} work={work} hang={work.hang} tx={tx} ui={ui} onOpen={open} />
            )
          )}
        </section>
      ))}

      {/* ---- 海报墙 ---- */}
      <section id={posters.id} data-wall="posters" className="wa-room">
        <div className="wa-grid wa-wall-text">
          <div className="wa-intro wa-intro--start">
            <p className="wa-room-name">{ui.posters}</p>
            <h2 className="wa-room-title">{tx(posters.title)}</h2>
            <p className="wa-copy">{tx(posters.copy)}</p>
            <p className="wa-medium wa-medium--intro">{tx(posters.medium)}</p>
          </div>
        </div>
        <div className="wa-posters wa-reveal">
          {posters.items.map((poster) => (
            <figure key={poster.src}>
              <div className="wa-media wa-media--poster">
                <Still src={poster.src} alt={tx(poster.title)} sizes="(max-width: 900px) 78vw, 440px" />
                <button type="button" className="wa-open" aria-label={`${ui.enlarge}: ${tx(poster.title)}`} onClick={() => open(poster.src)} />
              </div>
              <Placard code={poster.code} title={tx(poster.title)} />
            </figure>
          ))}
        </div>
      </section>

      {/* ---- 制作说明 ---- */}
      <section id={workflow.id} data-wall="lobby" className="wa-grid wa-workflow">
        <div>
          <p className="wa-room-name">{ui.notes}</p>
          <h2 className="wa-note-title">{tx(workflow.title)}</h2>
        </div>
        <div className="wa-note">
          {(workflow.copy[language] || workflow.copy.en).map((paragraph, i) => (
            <p key={i} className="wa-copy">{renderDiffAndHighlight(paragraph, HIGHLIGHT)}</p>
          ))}
        </div>
      </section>

      <NextProject nextProject={localizeProject(getNextProject(project.id), language)} />
      <Footer />

      <Lightbox slides={slides} index={openIndex} onClose={close} onStep={step} ui={ui} />
    </div>
  )
}

export default memo(GalleryDetail)
