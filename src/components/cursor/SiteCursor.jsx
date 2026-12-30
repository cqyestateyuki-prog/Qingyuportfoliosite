/**
 * SiteCursor — 全站一套光标:一枚小月亮
 *
 * 圆点永远是准确位置,月亮用弹簧跟上。月相就是状态:
 *   none  没事可做   细月牙,亮的一边朝移动的方向,停下来转回左上(和首页月亮同一个光向)
 *   tap   能点       月牙变满圆,绕着它的小星加快
 *   enter 大图       月亮张大,里面出字,全站只有两个:
 *                    Enter = 会跳进项目(点下去月亮张开铺满画面,把人带进去);View = 在原地打开图片、视频
 *   go    去别处     箭头:右上 = 新窗口,下 = 下载或往下滚
 *   text  读文字     收成一根竖线
 * 指着按钮、链接这类小东西时,四个角从光标飞出去把它框住;换到旁边的,框直接滑过去。
 * 小星平时绕着走;附近有能点的东西时,它停下来指过去。
 * 星空跟着反应(SceneManager 的 focus / pulse):附近的星变亮、靠过来,点击荡开一圈。
 * 输入框、内嵌网页用它们自己的光标。触屏不出现。
 * 自动判断不对的地方,在元素上写 data-cue="enter|view|tap|out|down|none|native"。
 */
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../i18n';
import { useCosmos } from '../../cosmos/CosmosProvider';

const TAU = Math.PI * 2, SZ = 120, MID = SZ / 2, RING = 13, LINE = 1.7;
const WORDS = { en: { view: 'View', enter: 'Enter' }, zh: { view: '查看', enter: '进入' } };
const KINDS = ['tap', 'enter', 'go', 'text'];
const OUT = -Math.PI / 4, DOWN = Math.PI / 2, LIT = -Math.PI * 0.75;
const NATIVE = 'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]),textarea,select,[contenteditable=true],iframe,video[controls]';
const PRESSABLE = 'a[href],button,summary,label,[role=button],[role=tab],[role=slider],[role=menuitem],input,.cursor-pointer,.ktab,.shatter';
const to = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k));
const turn = (a, b, k, dt) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * (1 - Math.exp(-dt * k));
// 四个角:左上、右上、右下、左下
const SIDE = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const ARROW = { 1: 'M15 11L23 3M16.5 3H23V9.5', 2: 'M20 10V22M15 17L20 22L25 17' }; // 框住时箭头站在角上,不压字
const CORNER = 'M2 11V6.5A4.5 4.5 0 0 1 6.5 2H11';

// 指着的东西能做什么
function read(target) {
  if (!(target instanceof Element)) return { kind: 'none' };
  const say = target.closest('[data-cue]')?.dataset.cue;
  if (say === 'out') return { kind: 'go', dir: OUT, el: target.closest('[data-cue]') };
  if (say === 'down') return { kind: 'go', dir: DOWN };
  if (say === 'enter' || say === 'view') return { kind: 'enter', word: say, el: target.closest('[data-cue]') };
  if (say) return { kind: say };
  if (target.closest(NATIVE)) return { kind: 'native' };
  if (target.closest('.cursor-zoom-in,.wa-open,img.cursor-pointer')) return { kind: 'enter', word: 'view' };
  const el = target.closest(PRESSABLE);
  if (el) {
    if (el.matches('.moon-hero:not(.is-on) .mh-hit')) return { kind: 'none' }; // 月亮还没照出作品
    const tall = el.getBoundingClientRect().height > 120;
    if (tall && el.matches('a[href^="/project/"]')) return { kind: 'enter', word: 'enter', el };
    if (tall && el.matches('button') && el.querySelector('img,video')) return { kind: 'enter', word: 'view', el };
    if (el.matches(':disabled,[aria-disabled=true]')) return { kind: 'none' };
    if (el.matches('a[download]')) return { kind: 'go', dir: DOWN, el };
    if (el.matches('a[target=_blank]')) return { kind: 'go', dir: OUT, el };
    return { kind: 'tap', el };
  }
  if (target.closest('p,h1,h2,h3,h4,h5,li,blockquote,figcaption,td,pre')) return { kind: 'text' };
  return { kind: 'none' };
}

// 从 (x, y) 张开一轮月亮,铺满后执行 go,再淡开
let diving = false;
function dive(x, y, r, go) {
  if (diving) return;
  diving = true;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.12;
  const el = document.createElement('div');
  el.className = 'qy-dive';
  el.style.cssText = `left:${x - R}px;top:${y - R}px;width:${R * 2}px;height:${R * 2}px`;
  document.body.append(el);
  const end = () => { diving = false; el.remove(); };
  el.animate([{ transform: `scale(${r / R})`, opacity: 0.75 }, { opacity: 1, offset: 0.25 }, { transform: 'scale(1)', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.6, 0, .3, 1)', fill: 'forwards' }).finished
    .catch(() => {})
    .then(() => {
      go();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }).finished.then(end, end);
      }));
    });
}

function start(sky, say, travel) {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const box = document.createElement('div');
  box.className = 'qy-moon';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = SIDE.map((_, i) => `<svg viewBox="0 0 26 26" width="26" height="26"><g transform="rotate(${i * 90} 13 13)"><path class="e" d="${CORNER}"/><path class="c" d="${CORNER}"/></g>${ARROW[i] ? `<g class="arrow"><path class="e" d="${ARROW[i]}"/><path class="c" d="${ARROW[i]}"/></g>` : ''}</svg>`).join('') + '<canvas></canvas>';
  document.body.append(box);
  const el = box.lastChild, g = el.getContext('2d');
  const corners = [...box.querySelectorAll('svg')].map((node, i) => ({ node, sx: SIDE[i][0], sy: SIDE[i][1], x: 0, y: 0, vx: 0, vy: 0, stiff: [330, 270, 230, 290][i] })); // 快慢略有不同,飞出去才像活的

  const w = { tap: 0, enter: 0, go: 0, text: 0 };
  let x = 0, y = 0, ox = 0, oy = 0, ovx = 0, ovy = 0, r = RING, rv = 0, a = 0, on = 0, dir = OUT, t = 0;
  let light = LIT, speed = 0, head = LIT, full = 0, orbit = 0, lock = 0, focus = -1, word = 'enter';
  let near = null, point = 0, sought = 0; // near = 小星指着的方向
  let cue = { kind: 'none' }, target = null, down = false, inside = false, rips = [];
  let raf = 0, last = 0, moved = 0, timer = 0;

  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  // 小东西才框;大卡片和月亮用满月就够了
  function frameOf() {
    if (!cue.el?.isConnected || (cue.kind !== 'tap' && cue.kind !== 'go')) return null;
    const b = cue.el.getBoundingClientRect();
    if (!b.width || b.width > 440 || b.height > 120) return null;
    const px = b.height < 34 ? 9 : 6, py = b.height < 34 ? 5 : 6, m = 4;
    const lx = (x - b.left - b.width / 2) * 0.035, ly = (y - b.top - b.height / 2) * 0.07; // 框跟着鼠标微微偏一点
    return {
      l: Math.max(m, b.left - px + lx), r: Math.min(innerWidth - m, b.right + px + lx),
      t: Math.max(m, b.top - py + ly), b: Math.min(innerHeight - m, b.bottom + py + ly),
    };
  }

  // 附近最近的、能点的东西在哪个方向
  function seek() {
    sought = performance.now(); near = null;
    if (cue.kind !== 'none') return;
    let best = 190;
    for (const node of document.querySelectorAll(PRESSABLE)) {
      const b = node.getBoundingClientRect();
      if (b.width < 8 || b.height < 8 || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
      const dx = Math.max(b.left - x, 0, x - b.right), dy = Math.max(b.top - y, 0, y - b.bottom), l = Math.hypot(dx, dy);
      if (l < 1 || l >= best || (node.checkVisibility && !node.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) continue;
      best = l; near = Math.atan2(Math.min(b.bottom, Math.max(b.top, y + (b.top + b.bottom - 2 * y) * 0.25)) - y, Math.min(b.right, Math.max(b.left, x + (b.left + b.right - 2 * x) * 0.25)) - x);
    }
  }

  function draw() {
    const d = Math.min(devicePixelRatio || 1, 2), n = Math.round(SZ * d);
    if (el.width !== n) el.width = el.height = n;
    el.style.transform = `translate3d(${(x - MID).toFixed(2)}px,${(y - MID).toFixed(2)}px,0)`;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, SZ, SZ);
    g.lineCap = g.lineJoin = 'round';
    // 夜:月白配深边;日:深紫配白边。压在什么颜色上都看得清
    const day = root.classList.contains('light');
    const core = day ? '74,54,168' : '247,243,255', edge = day ? '255,255,255' : '20,16,54', glow = day ? '122,96,226' : '190,170,255';
    const line = (path, op, width = LINE) => {
      op = Math.min(1, op * a);
      if (op < 0.01) return;
      g.beginPath(); path();
      g.lineWidth = width + 2; g.strokeStyle = `rgba(${edge},${op * 0.5})`; g.stroke();
      g.lineWidth = width; g.strokeStyle = `rgba(${core},${op})`; g.stroke();
    };
    const cx = MID + ox, cy = MID + oy, R = Math.max(2, r);
    const moon = a * (1 - w.text) * (1 - lock);

    if (moon > 0.01) {
      g.save();
      g.translate(cx, cy);
      // 走得快时顺着方向拉长一点
      const pull = calm.matches ? 0 : Math.min(0.14, speed * 0.00009);
      g.rotate(head); g.scale(1 + pull, 1 - pull); g.rotate(-head);
      // 整圈的暗边和微光,月牙没照到的那半也看得出是个圆
      g.beginPath(); g.arc(0, 0, R, 0, TAU);
      g.lineWidth = 3; g.strokeStyle = `rgba(${edge},${0.34 * moon})`; g.stroke();
      g.lineWidth = 1; g.strokeStyle = `rgba(${core},${(0.26 + 0.3 * full) * moon})`; g.stroke();
      // 点进去:月亮张大,里面铺一层夜色,好写字
      if (w.enter > 0.02) { g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = `rgba(${edge},${0.93 * w.enter * moon})`; g.fill(); }
      // 月牙:外圆减去一个往背光面挪的内圆。full = 1 时两圆同心,就是满圆
      const wide = w.enter, thick = 1.5 - 0.55 * full + 0.9 * wide, shift = 1.55 * (1 - full) + 0.12 * full + 1.1 * wide;
      g.beginPath();
      g.arc(0, 0, R + 0.7, 0, TAU);
      g.arc(-Math.cos(light) * shift, -Math.sin(light) * shift, Math.max(0.5, R + 0.7 - thick), 0, TAU, true);
      g.shadowColor = `rgba(${glow},${0.9 * moon})`; g.shadowBlur = (5 + 5 * full) * d;
      g.fillStyle = `rgba(${core},${moon})`; g.fill('evenodd');
      g.shadowBlur = 0;
      g.restore();
      // 小星:绕着月亮走
      const s = 2.6 + 1.1 * full + 1.7 * point, far = R + 5.5 + 3 * point + (calm.matches ? 0 : 1.6 * point * Math.sin(t * 5)), qx = cx + Math.cos(orbit) * far, qy = cy + Math.sin(orbit) * far, k = s * 0.2;
      // 指路:星前面跟着两个越来越淡的点
      for (let i = 1; i < 3; i++) { g.beginPath(); g.arc(cx + Math.cos(orbit) * (far + 2 + i * 6), cy + Math.sin(orbit) * (far + 2 + i * 6), 1.5 - i * 0.3, 0, TAU); g.fillStyle = `rgba(${core},${point * moon * (0.95 - 0.3 * i)})`; g.fill(); }
      g.beginPath();
      for (let i = 0; i < 8; i++) { const q = (i * TAU) / 8, l = i % 2 ? k * 1.5 : s; g.lineTo(qx + Math.cos(q) * l, qy + Math.sin(q) * l); }
      g.closePath();
      g.shadowColor = `rgba(${glow},${moon})`; g.shadowBlur = 5 * d;
      g.fillStyle = `rgba(${core},${moon * (1 - w.go)})`; g.fill();
      g.shadowBlur = 0;
    }
    if (w.enter > 0.3) {
      const zh = say(word).charCodeAt(0) > 255;
      g.font = `500 ${zh ? 15 : 14.5}px Poppins, 'PingFang SC', sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = `rgba(${core},${a * Math.min(1, (w.enter - 0.3) * 1.6)})`;
      g.fillText(say(word), cx, cy + 0.5);
    }
    if (w.go > 0.02) line(() => {
      const slide = calm.matches ? 1.5 : 3.5 * (0.5 - 0.5 * Math.cos(t * 3.2));
      const c = Math.cos(dir), s = Math.sin(dir), from = R + 5, tip = from + 10 + slide * (1 - 0.6 * on);
      const px = cx + c * tip, py = cy + s * tip;
      g.moveTo(cx + c * from, cy + s * from); g.lineTo(px, py);
      for (const e of [-0.72, 0.72]) { g.moveTo(px - Math.cos(dir + e) * 6, py - Math.sin(dir + e) * 6); g.lineTo(px, py); }
    }, w.go * (1 - lock));
    for (const p of rips) {
      const e = 1 - Math.pow(1 - p, 3);
      line(() => g.arc(MID, MID, 6 + 34 * e, 0, TAU), (1 - p) * (1 - p) * 0.8, 1.7 - 1.1 * p);
    }
    if (w.text > 0.02) line(() => { const h = 11 * w.text; g.moveTo(MID, MID - h); g.lineTo(MID, MID + h); }, w.text, 2.2);
    const dot = (2.3 + 0.7 * on + 0.5 * lock) * (1 - w.text) * (1 - w.enter);
    if (dot < 0.3) return;
    g.beginPath(); g.arc(MID, MID, dot + 1.4, 0, TAU); g.fillStyle = `rgba(${edge},${0.6 * a})`; g.fill();
    g.beginPath(); g.arc(MID, MID, dot, 0, TAU); g.fillStyle = `rgba(${core},${a})`; g.fill();
  }

  function frame(now) {
    const dt = Math.min(0.04, Math.max(0.001, (now - last) / 1000));
    last = now; t += dt;
    const still = calm.matches, show = inside && cue.kind !== 'native';
    a = show ? 1 : to(a, 0, 26, dt); // 出现要立刻,不能有找不到鼠标的一瞬间
    on = to(on, down ? 1 : 0, 18, dt);
    for (const k of KINDS) w[k] = to(w[k], cue.kind === k ? 1 : 0, 14, dt);
    if (cue.dir !== undefined) dir = w.go < 0.1 ? cue.dir : turn(dir, cue.dir, 10, dt);

    const goal = show ? frameOf() : null, able = cue.kind === 'tap' || cue.kind === 'go' || cue.kind === 'enter';
    full = to(full, able ? 1 : 0, 9, dt);
    lock = to(lock, goal ? 1 : 0, goal ? 15 : 11, dt);

    // 光:走的时候朝前,停下来慢慢转回左上
    speed *= Math.exp(-dt * 9);
    light = turn(light, speed > 90 ? head : LIT, speed > 90 ? 7 : 2.6, dt);
    point = to(point, near !== null && cue.kind === 'none' ? 1 : 0, 9, dt);
    if (near !== null && cue.kind === 'none') orbit = turn(orbit, near, 10, dt);
    else if (!still) orbit += dt * (0.7 + 2.6 * full);

    const size = cue.kind === 'text' ? 5 : (able ? (cue.kind === 'enter' ? 34 : 18) : RING) - (down ? 5 : 0);
    if (still) { r = size; ox = oy = 0; } else {
      // 小步走,弹簧在掉帧时也不会乱跳
      for (let i = 0, h = dt / 4; i < 4; i++) {
        rv += ((size - r) * 420 - 25 * rv) * h; r += rv * h;
        ovx += (-ox * 520 - 34 * ovx) * h; ovy += (-oy * 520 - 34 * ovy) * h;
        ox += ovx * h; oy += ovy * h;
      }
      const l = Math.hypot(ox, oy); if (l > 8) { ox *= 8 / l; oy *= 8 / l; } // 圆点始终在月亮里
    }
    for (const c of corners) {
      const q = 0.7 * (r + 3), gx = goal ? (c.sx < 0 ? goal.l + 13 : goal.r - 13) - c.sx * 3 * on : x + ox + c.sx * q, gy = goal ? (c.sy < 0 ? goal.t + 13 : goal.b - 13) - c.sy * 3 * on : y + oy + c.sy * q;
      if (still || (!goal && lock < 0.03)) { c.x = gx; c.y = gy; c.vx = c.vy = 0; } else {
        for (let i = 0, h = dt / 4; i < 4; i++) {
          c.vx += ((gx - c.x) * c.stiff - 1.55 * Math.sqrt(c.stiff) * c.vx) * h; c.vy += ((gy - c.y) * c.stiff - 1.55 * Math.sqrt(c.stiff) * c.vy) * h;
          c.x += c.vx * h; c.y += c.vy * h;
        }
      }
      c.node.style.transform = `translate3d(${(c.x - 13).toFixed(2)}px,${(c.y - 13).toFixed(2)}px,0) scale(${(0.55 + 0.45 * lock).toFixed(3)})`;
      c.node.style.opacity = (lock * a).toFixed(3);
    }
    box.dataset.go = goal && cue.kind === 'go' ? (cue.dir === OUT ? 'out' : 'down') : '';
    rips = rips.map((p) => p + dt / 0.7).filter((p) => p < 1);

    const want = show && able ? 1 : 0;
    if (want !== focus) { focus = want; sky('focus', want); }
    el.style.visibility = a > 0.01 ? 'visible' : 'hidden';
    draw();
    // 鼠标在页面里就一直有小星在转;离开、内嵌网页里、减少动态时停稳了就不画
    const busy = a > 0.01 && !show || rips.length || Math.abs(size - r) + Math.abs(rv) * 0.01 > 0.05 || Math.abs(lock - (goal ? 1 : 0)) + Math.abs(full - (able ? 1 : 0)) + Math.abs(on - (down ? 1 : 0)) > 0.01 || Math.abs(Math.atan2(Math.sin(light - LIT), Math.cos(light - LIT))) > 0.02;
    raf = (show && !still) || busy ? requestAnimationFrame(frame) : 0;
  }

  const look = (node) => {
    target = node; cue = read(node);
    const fs = document.fullscreenElement;
    if (cue.word) word = cue.word;
    const host = fs && !fs.matches('iframe,video') ? fs : document.body;
    if (box.parentNode !== host) host.append(box);
  };
  // 停在首屏或 /about 可继续往下翻的画面空白处不动:箭头朝下,可以往下滚
  const idle = () => {
    const canScroll = document.getElementById('vision') || document.querySelector('.as-page.is-deck[data-can-scroll="true"]');
    if (inside && !down && scrollY < 40 && (cue.kind === 'none' || cue.kind === 'text') && canScroll) { cue = { kind: 'go', dir: DOWN }; wake(); }
  };
  const move = (e) => {
    if (e.pointerType === 'touch') { inside = false; root.classList.remove('qy-cursor'); wake(); return; }
    const now = performance.now(), dx = e.clientX - x, dy = e.clientY - y, l = Math.hypot(dx, dy);
    if (!inside) { ox = oy = ovx = ovy = 0; root.classList.add('qy-cursor'); } else if (l > 0) {
      if (!calm.matches) { ox -= dx; oy -= dy; const m = Math.hypot(ox, oy); if (m > 8) { ox *= 8 / m; oy *= 8 / m; } }
      speed = speed * 0.6 + 0.4 * Math.min(2600, (l / Math.max(6, now - moved)) * 1000);
      if (l > 1.5) head = Math.atan2(dy, dx);
    }
    inside = true; x = e.clientX; y = e.clientY; if (l > 0) moved = now;
    look(e.target);
    if (cue.kind !== 'none') near = null; else if (now - sought > 110) seek();
    clearTimeout(timer); timer = setTimeout(idle, 2200);
    wake();
  };
  const press = (e) => {
    if (e.pointerType === 'touch') return;
    down = true; rips.push(0); if (!calm.matches) { rv -= 120; sky('pulse', [e.clientX / innerWidth, 1 - e.clientY / innerHeight]); }
    wake();
  };
  // 点项目:月亮从光标处张开,铺满了再换页
  const enter = (e) => {
    const link = e.target instanceof Element && e.target.closest('a[href^="/project/"]');
    if (!link || !e.detail || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !inside || calm.matches || link.target === '_blank' || read(e.target).kind === 'none' || read(e.target).word === 'view') return;
    e.preventDefault(); e.stopPropagation();
    travel(link.getAttribute('href'), e.clientX, e.clientY, cue.kind === 'enter' ? 34 : 14);
  };
  const lift = () => { if (down && !calm.matches) rv += 60; down = false; wake(); };
  const leave = (e) => { if (!e.relatedTarget) { inside = false; down = false; clearTimeout(timer); wake(); } };
  // 页面在鼠标底下滚动或换了内容,指着的东西也变了
  const recheck = () => {
    if (!inside || performance.now() - moved < 60) return;
    const node = document.elementFromPoint(x, y);
    if (node !== target || cue.dir === DOWN) { look(node); wake(); }
  };
  const poll = setInterval(() => { if (inside && !document.hidden && target && !target.isConnected) recheck(); }, 250);

  const pass = { passive: true, capture: true };
  const ears = [[document, 'pointermove', move], [document, 'pointerover', move], [document, 'pointerdown', press], [document, 'click', enter], [document, 'pointerup', lift], [document, 'pointercancel', lift], [document, 'dragend', lift], [document, 'pointerout', leave], [window, 'scroll', recheck], [window, 'blur', lift]];
  for (const [n, k, f] of ears) n.addEventListener(k, f, k === 'click' ? true : pass);
  return () => {
    for (const [n, k, f] of ears) n.removeEventListener(k, f, true);
    cancelAnimationFrame(raf); clearInterval(poll); clearTimeout(timer);
    root.classList.remove('qy-cursor'); box.remove(); sky('focus', 0);
  };
}

export default function SiteCursor() {
  const { set: sky } = useCosmos();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const lang = useRef(language), nav = useRef(navigate);
  useEffect(() => { lang.current = language; nav.current = navigate; }, [language, navigate]);
  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    let stop = null;
    const set = () => { stop?.(); stop = fine.matches ? start(sky, (k) => (WORDS[lang.current] || WORDS.en)[k], (to_, x, y, r) => dive(x, y, r, () => nav.current(to_))) : null; };
    set();
    fine.addEventListener('change', set);
    return () => { fine.removeEventListener('change', set); stop?.(); };
  }, [sky]);
  return null;
}
