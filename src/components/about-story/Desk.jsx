/**
 * Desk — 第三幕:我的桌面。全部用真素材(6 件,排成 2 行,桌面端刚好落在一屏 100svh 内)。
 * 悬停 / 聚焦 / 点击一件东西,弹出它的故事;第二行卡片的故事向上弹,防止被视口底边裁掉。
 */
import { useState } from 'react';

const ITEMS = [
  { k: 'me', kind: 'polaroid', src: '/files/profile picture/profile_picture3.jpg', span: 3, r: -3.5, row: 1 },
  { k: 'claude', kind: 'shot', src: '/files/profile picture/claude-max-usage.png', span: 5, r: 1.5, pos: 'top', row: 1 },
  { k: 'note', kind: 'sticky', span: 4, r: -2, row: 1 },
  { k: 'hexaedge', kind: 'shot', src: '/media/about/hexaedge.webp', span: 4, r: 2, row: 2 },
  { k: 'ticket', kind: 'ticket', span: 4, r: -2, row: 2 },
  { k: 'agents', kind: 'shot', src: '/media/about/agents.webp', span: 4, r: 1.5, row: 2 },
];

const Desk = ({ c }) => {
  const [open, setOpen] = useState(null);
  return (
    <section className="as-desk" aria-labelledby="as-desk-title">
      <header className="as-desk-head">
        <p className="as-tag">{c.deskTag}</p>
        <h2 id="as-desk-title">{c.deskTitle}</h2>
        <p>{c.deskSub}</p>
      </header>
      <div className="as-desk-grid">
        {ITEMS.map((it) => {
          const d = c.desk[it.k];
          return (
            <button
              type="button"
              key={it.k}
              className={`as-obj as-obj--${it.kind}${it.row === 2 ? ' is-up' : ''}${open === it.k ? ' is-open' : ''}`}
              style={{ '--r': `${it.r}deg`, '--span': it.span }}
              aria-expanded={open === it.k}
              onClick={() => setOpen((o) => (o === it.k ? null : it.k))}
            >
              {it.kind === 'polaroid' && (
                <>
                  <img src={it.src} alt="" />
                  <span className="cap">{d.cap}</span>
                </>
              )}
              {it.kind === 'shot' && <img src={it.src} alt="" style={{ objectPosition: it.pos || 'center' }} />}
              {it.kind === 'sticky' && <span className="as-sticky-text">{d.text}</span>}
              {it.kind === 'ticket' && (
                <span className="as-ticket-in">
                  <small>{d.top}</small>
                  <b>{d.title}</b>
                  <small>{d.sub}</small>
                </span>
              )}
              <span className="as-story" role="note">{d.story}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default Desk;
