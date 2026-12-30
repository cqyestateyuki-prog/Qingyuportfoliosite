#!/usr/bin/env python3
"""Generate ME OS case study Hero Cover (16:9) and 5 section visuals (2880x1620).

Follows VISUAL-GUIDE.md:
- Brand tokens straight from ME OS Design Kit 4.0 (meos-tokens.css)
- Shared CSS system across all 6 plates
- 1920x1080 logical canvas captured at 2x -> resized cleanly to 2880x1620
- Archives master PNGs to ~/Desktop/作品集项目列表/MEOS/首图素材/
"""
import os
import shutil
import subprocess
from pathlib import Path
from PIL import Image

SHOT_SCRIPT = Path("/Users/qingyu/Desktop/MEOS/.agents/skills/meos-ui/scripts/shot.mjs")
RAW_DIR = Path("/tmp/meos-case-raw")
WORK_DIR = Path("/tmp/meos-visuals-work")
OUT_DIR = Path("/Users/qingyu/Desktop/作品集网站/qingyu-portfolio-v3 claude/public/media/projects/meos")
ARCHIVE_DIR = Path("/Users/qingyu/Desktop/作品集项目列表/MEOS/首图素材")

COMMON_CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --bg-0: #050714;
  --bg-1: #0a0d21;
  --bg-2: #121833;
  --sheet: #0e1229;
  --mist-0: #e8ebf6;
  --mist-1: #f1f3fa;
  --mist-ink: #1b1833;
  --ink: #eff1fb;
  --ink-2: #b5b9d6;
  --ink-3: #8388a8;
  --iris: #a694ff;
  --iris-deep: #6c50b8;
  --aqua: #68e6d4;
  --amber: #ffc47c;
  --sakura: #ff96cd;
  --glacier: #76c6ff;
  --serif: "Iowan Old Style", Georgia, "Songti SC", serif;
  --sans: "Avenir Next", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif;
  --mono: "SF Mono", Menlo, ui-monospace, monospace;
}
html, body {
  width: 1920px; height: 1080px; overflow: hidden;
  font-family: var(--sans); color: var(--ink);
  -webkit-font-smoothing: antialiased;
}
.canvas {
  position: relative; width: 1920px; height: 1080px; overflow: hidden;
  background:
    radial-gradient(960px 760px at 78% 22%, rgba(118, 198, 255, 0.14), transparent 62%),
    radial-gradient(880px 700px at 22% 84%, rgba(166, 148, 255, 0.16), transparent 65%),
    linear-gradient(145deg, #070a1b 0%, #0d122b 52%, #080c1e 100%);
}
.canvas--mist {
  color: var(--mist-ink);
  background:
    radial-gradient(900px 680px at 82% 16%, rgba(146, 122, 246, 0.16), transparent 60%),
    radial-gradient(780px 640px at 14% 88%, rgba(92, 166, 246, 0.14), transparent 62%),
    linear-gradient(145deg, #edf0fa 0%, #f5f6fc 55%, #e7eaf7 100%);
}
.grain {
  position: absolute; inset: 0; pointer-events: none; opacity: 0.04;
  background-image: radial-gradient(rgba(255,255,255,0.6) 0.7px, transparent 0.7px);
  background-size: 16px 16px;
}
.brand-foot {
  position: absolute; left: 76px; bottom: 44px;
  display: inline-flex; align-items: center; gap: 12px;
  font: 600 18px/1 var(--sans); letter-spacing: 0.22em; color: rgba(239,241,251,0.52);
}
.canvas--mist .brand-foot { color: rgba(27,24,51,0.45); }
.brand-dot {
  width: 22px; height: 22px; border-radius: 50%;
  border: 1.8px solid currentColor; position: relative;
}
.brand-dot::after {
  content: ''; position: absolute; left: 50%; top: 50%;
  width: 2px; height: 11px; background: var(--iris);
  transform: translate(-50%, -70%) rotate(38deg); border-radius: 2px;
}
.shot-frame {
  border-radius: 22px; overflow: hidden;
  border: 1px solid rgba(200, 208, 248, 0.22);
  box-shadow: 0 36px 90px rgba(2, 4, 16, 0.62), 0 0 0 1px rgba(255,255,255,0.06) inset;
  background: #0b0f24;
}
.shot-frame img { display: block; width: 100%; height: 100%; object-fit: cover; }
.plate-title {
  font-family: var(--serif); font-weight: 400; font-size: 56px; line-height: 1.12;
  letter-spacing: -0.015em;
}
.plate-title em { font-style: normal; color: var(--iris); }
.canvas--mist .plate-title em { color: var(--iris-deep); }
"""


def page_html(body: str, extra_css: str = "") -> str:
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>{COMMON_CSS}\n{extra_css}</style>
</head>
<body>{body}</body>
</html>"""


def build_pages(raw_uris: dict) -> list[tuple[str, Path, str]]:
    pages = []

    # 1. HERO COVER (VISUAL-GUIDE: only small brand mark + ONE big headline + real product showcase)
    hero_css = """
    .hero-left {
      position: absolute; left: 96px; top: 50%; transform: translateY(-52%);
      width: 660px; z-index: 4;
    }
    .hero-mark {
      display: inline-flex; align-items: center; gap: 14px;
      font: 600 26px/1 var(--sans); letter-spacing: 0.24em; color: rgba(239,241,251,0.82);
      margin-bottom: 42px;
    }
    .hero-mark .brand-dot { width: 28px; height: 28px; border-color: rgba(166,148,255,0.85); }
    .hero-h1 {
      font-family: var(--serif); font-weight: 400; font-size: 112px; line-height: 1.05;
      letter-spacing: -0.025em; color: #f6f7ff;
    }
    .hero-h1 span { color: var(--iris); }
    .hero-sub {
      margin-top: 34px; font: 400 54px/1.2 var(--sans); color: rgba(181,185,214,0.84);
      letter-spacing: -0.01em;
    }
    .hero-stage {
      position: absolute; right: -48px; top: 76px; width: 1120px; height: 930px; z-index: 2;
    }
    .hero-deep {
      position: absolute; right: 56px; top: 18px; width: 970px; height: 610px;
      border-radius: 26px; overflow: hidden;
      border: 1px solid rgba(166, 148, 255, 0.34);
      box-shadow: 0 42px 110px rgba(2, 4, 18, 0.78), 0 0 60px rgba(130, 114, 246, 0.18);
    }
    .hero-mist {
      position: absolute; left: 26px; bottom: 26px; width: 760px; height: 476px;
      border-radius: 24px; overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.55);
      box-shadow: 0 44px 100px rgba(3, 5, 20, 0.68);
    }
    .hero-deep img, .hero-mist img { width: 100%; height: 100%; object-fit: cover; display: block; }
    """
    hero_body = f"""
    <div class="canvas">
      <div class="grain"></div>
      <div class="hero-left">
        <div class="hero-mark"><span class="brand-dot"></span>ME OS</div>
        <h1 class="hero-h1">A personal<br/>AI OS for<br/><span>your worlds.</span></h1>
      </div>
      <div class="hero-stage">
        <div class="hero-deep"><img src="{raw_uris['deep']}" alt="ME OS Deep Space Compass" /></div>
        <div class="hero-mist"><img src="{raw_uris['mist']}" alt="ME OS Morning Mist Compass" /></div>
      </div>
    </div>
    """
    pages.append(("meos-hero", OUT_DIR / "meos-hero.png", page_html(hero_body, hero_css)))

    # 2. s01-problem.png: Three Failures of Personal AI -> Three Invariants
    s01_css = """
    .s01-wrap { padding: 82px 84px; height: 100%; display: flex; flex-direction: column; justify-content: space-between; }
    .s01-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 36px; margin-top: 44px; flex: 1; align-items: stretch; }
    .s01-card {
      background: rgba(16, 21, 48, 0.72); border: 1px solid rgba(200, 208, 248, 0.16);
      border-radius: 26px; padding: 40px 36px; display: flex; flex-direction: column; justify-content: space-between;
      box-shadow: 0 28px 64px rgba(2, 4, 16, 0.45);
    }
    .s01-num { font: 600 20px var(--mono); color: var(--iris); letter-spacing: 0.12em; }
    .s01-h { font-family: var(--serif); font-size: 38px; line-height: 1.18; margin-top: 18px; color: #f6f7ff; }
    .s01-diag {
      margin: 30px 0; padding: 24px; border-radius: 18px;
      background: rgba(8, 11, 28, 0.72); border: 1px solid rgba(200, 208, 248, 0.12);
      display: flex; flex-direction: column; gap: 14px;
    }
    .pill-row { display: flex; flex-wrap: wrap; gap: 10px; }
    .chip {
      padding: 8px 14px; border-radius: 999px; font: 500 17px var(--mono);
      background: rgba(255,255,255,0.06); color: var(--ink-2); border: 1px solid rgba(200,208,248,0.16);
    }
    .chip--bad { background: rgba(255, 128, 150, 0.12); color: #ff9eb0; border-color: rgba(255, 128, 150, 0.32); }
    .chip--ok { background: rgba(118, 230, 190, 0.12); color: #8ff0cc; border-color: rgba(118, 230, 190, 0.34); }
    .inv-box {
      padding-top: 22px; border-top: 1px solid rgba(200, 208, 248, 0.14);
      display: flex; flex-direction: column; gap: 8px;
    }
    .inv-k { font: 600 14px var(--mono); letter-spacing: 0.16em; color: var(--aqua); text-transform: uppercase; }
    .inv-v { font: 500 22px/1.38 var(--sans); color: #eff1fb; }
    """
    s01_body = """
    <div class="canvas">
      <div class="grain"></div>
      <div class="s01-wrap">
        <h2 class="plate-title">Where Personal AI Breaks, and <em>Three Invariants</em></h2>
        <div class="s01-grid">
          <div class="s01-card">
            <div>
              <div class="s01-num">01 · FRAGMENTATION</div>
              <div class="s01-h">Years of Thinking Trapped in Chat Logs</div>
              <div class="s01-diag">
                <div class="pill-row">
                  <span class="chip">ChatGPT ZIP</span><span class="chip">Claude Threads</span>
                  <span class="chip">Notes</span><span class="chip chip--bad">Lost Context</span>
                </div>
                <div style="font:18px var(--mono);color:var(--ink-3);">Linear feeds flatten distinct life domains into one noisy stream.</div>
              </div>
            </div>
            <div class="inv-box">
              <span class="inv-k">ME OS INVARIANT</span>
              <span class="inv-v">Raw transcripts preserved intact, scoped into independent Worlds.</span>
            </div>
          </div>
          <div class="s01-card">
            <div>
              <div class="s01-num">02 · SILENT MEMORY</div>
              <div class="s01-h">AI Rewrites Who You Are Without Consent</div>
              <div class="s01-diag">
                <div class="pill-row">
                  <span class="chip chip--bad">Auto-Saved Summary</span><span class="chip chip--bad">No Source ID</span>
                </div>
                <div style="font:18px var(--mono);color:var(--ink-3);">Model guesses quietly merge into permanent user profiles.</div>
              </div>
            </div>
            <div class="inv-box">
              <span class="inv-k">ME OS INVARIANT</span>
              <span class="inv-v">Model output stays a candidate until reviewed and confirmed by the user.</span>
            </div>
          </div>
          <div class="s01-card">
            <div>
              <div class="s01-num">03 · INTERFACE BLOAT</div>
              <div class="s01-h">Dashboards Compete With Actual Thought</div>
              <div class="s01-diag">
                <div class="pill-row">
                  <span class="chip chip--bad">15 Sidebar Links</span><span class="chip chip--bad">Always-On AI Rail</span>
                </div>
                <div style="font:18px var(--mono);color:var(--ink-3);">Toolbars and prompts crowd out reflection before a thought forms.</div>
              </div>
            </div>
            <div class="inv-box">
              <span class="inv-k">ME OS INVARIANT</span>
              <span class="inv-v">Subtractive interface: one floating compass, AI hidden until summoned.</span>
            </div>
          </div>
        </div>
      </div>
      <div class="brand-foot"><span class="brand-dot"></span>ME OS</div>
    </div>
    """
    pages.append(("s01-problem", OUT_DIR / "sections/s01-problem.png", page_html(s01_body, s01_css)))

    # 3. s02-subtractive.png: Before (v2.7) -> After (Design Kit 4.0)
    s02_css = """
    .s02-wrap { padding: 62px 72px 86px; height: 100%; display: flex; flex-direction: column; justify-content: space-between; }
    .s02-head { display: flex; justify-content: space-between; align-items: center; gap: 24px; }
    .s02-deltas { display: flex; gap: 14px; flex-shrink: 0; }
    .s02-delta {
      padding: 10px 18px; border-radius: 999px; font: 600 17px var(--mono); white-space: nowrap;
      background: rgba(108, 80, 184, 0.12); color: var(--iris-deep);
      border: 1px solid rgba(108, 80, 184, 0.28);
    }
    .s02-cols { display: grid; grid-template-columns: 1fr 64px 1fr; align-items: center; gap: 0; margin-top: 28px; }
    .s02-col { display: flex; flex-direction: column; gap: 16px; }
    .s02-tag {
      display: inline-flex; align-items: center; gap: 10px; align-self: flex-start;
      padding: 8px 18px; border-radius: 999px; font: 600 16px var(--mono); letter-spacing: 0.08em;
    }
    .s02-tag--before { background: rgba(27,24,51,0.08); color: #57526f; }
    .s02-tag--after { background: var(--iris-deep); color: #fff; }
    .s02-frame {
      width: 100%; aspect-ratio: 16 / 10; border-radius: 20px; overflow: hidden;
      border: 1px solid rgba(96, 78, 150, 0.24);
      background: #fff;
    }
    .s02-frame--after { border: 2px solid rgba(108, 80, 184, 0.56); }
    .s02-frame img { width: 100%; height: 100%; object-fit: contain; display: block; }
    .s02-arrow {
      display: flex; align-items: center; justify-content: center;
      font: 600 40px var(--sans); color: var(--iris-deep);
    }
    .s02-cap { font: 500 20px/1.42 var(--sans); color: #433e5c; }
    """
    s02_body = f"""
    <div class="canvas canvas--mist">
      <div class="s02-wrap">
        <div class="s02-head">
          <h2 class="plate-title">Subtractive Design: <em>v2.7 → v4.0</em></h2>
          <div class="s02-deltas">
            <span class="s02-delta">-15 sidebar items</span>
            <span class="s02-delta">0 permanent AI rail</span>
            <span class="s02-delta">1 floating drop nav</span>
          </div>
        </div>
        <div class="s02-cols">
          <div class="s02-col">
            <span class="s02-tag s02-tag--before">BEFORE · v2.7 THREE-COLUMN LAYOUT</span>
            <div class="s02-frame"><img src="{raw_uris['v27']}" alt="v2.7 Dashboard" /></div>
            <div class="s02-cap">Persistent left sidebar, top search bar, feed cards, and right AI rail competing for focus.</div>
          </div>
          <div class="s02-arrow">→</div>
          <div class="s02-col">
            <span class="s02-tag s02-tag--after">AFTER · DESIGN KIT 4.0 WATER-DROP COMPASS</span>
            <div class="s02-frame s02-frame--after"><img src="{raw_uris['mist']}" alt="Design Kit 4.0 Water-Drop Compass" /></div>
            <div class="s02-cap">Single-column calm, orbiting jewel Worlds around ME, daily focus strip, and AI hidden until summoned.</div>
          </div>
        </div>
      </div>
      <div class="brand-foot"><span class="brand-dot"></span>ME OS</div>
    </div>
    """
    pages.append(("s02-subtractive", OUT_DIR / "sections/s02-subtractive.png", page_html(s02_body, s02_css)))

    # 4. s03-memory-trust.png: 4-Layer Truth Pipeline + Explicit Consent Gate + Local-Only Lock
    s03_css = """
    .s03-wrap { padding: 72px 80px 92px; height: 100%; display: flex; flex-direction: column; gap: 36px; }
    .s03-pipe {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px;
    }
    .p-step {
      position: relative; padding: 24px 26px; border-radius: 20px;
      background: rgba(16, 21, 48, 0.78); border: 1px solid rgba(200, 208, 248, 0.18);
    }
    .p-step--gate { border-color: rgba(166, 148, 255, 0.65); background: rgba(30, 24, 72, 0.85); }
    .p-k { font: 600 14px var(--mono); letter-spacing: 0.14em; color: var(--iris); }
    .p-t { font-family: var(--serif); font-size: 28px; margin-top: 8px; color: #fff; }
    .p-d { font: 400 17px/1.45 var(--sans); color: var(--ink-2); margin-top: 8px; }
    .s03-main { display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 34px; flex: 1; min-height: 0; }
    .s03-left { display: flex; flex-direction: column; gap: 14px; }
    .s03-subk { font: 600 15px var(--mono); letter-spacing: 0.14em; color: var(--aqua); }
    .s03-shot { flex: 1; border-radius: 22px; overflow: hidden; border: 1px solid rgba(200,208,248,0.22); }
    .s03-shot img { width: 100%; height: 100%; object-fit: cover; object-position: top; display: block; }
    .mirror {
      border-radius: 26px; padding: 30px 32px; display: flex; flex-direction: column; justify-content: space-between;
      background: linear-gradient(160deg, rgba(22, 27, 58, 0.96), rgba(11, 14, 34, 0.98));
      border: 1px solid rgba(166, 148, 255, 0.42);
      box-shadow: 0 32px 76px rgba(2, 4, 16, 0.65);
    }
    .m-top { display: flex; justify-content: space-between; align-items: center; padding-bottom: 18px; border-bottom: 1px solid rgba(200,208,248,0.14); }
    .m-title { font-family: var(--serif); font-size: 26px; color: #fff; }
    .m-pill { padding: 6px 14px; border-radius: 999px; font: 600 14px var(--mono); background: rgba(118,230,190,0.14); color: var(--aqua); border: 1px solid rgba(118,230,190,0.34); }
    .m-q { align-self: flex-end; margin: 18px 0 16px; padding: 12px 18px; border-radius: 16px; background: rgba(166,148,255,0.18); font: 500 18px var(--sans); color: #f6f7ff; }
    .m-list { display: flex; flex-direction: column; gap: 12px; }
    .m-row {
      display: grid; grid-template-columns: 48px 1fr; gap: 14px; align-items: start;
      padding: 14px 16px; border-radius: 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(200,208,248,0.12);
    }
    .tog {
      width: 44px; height: 24px; border-radius: 999px; position: relative; margin-top: 4px;
      background: rgba(131,136,168,0.35);
    }
    .tog.on { background: var(--iris); }
    .tog::after {
      content: ''; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px;
      border-radius: 50%; background: #fff;
    }
    .tog.on::after { left: 23px; }
    .m-meta { font: 600 14px var(--mono); color: var(--iris); margin-bottom: 4px; }
    .m-meta--off { color: var(--ink-3); }
    .m-txt { font: 400 17px/1.42 var(--sans); color: var(--ink); }
    .m-txt--off { color: var(--ink-3); }
    .m-foot { display: flex; justify-content: space-between; align-items: center; gap: 18px; margin-top: 18px; padding-top: 16px; border-top: 1px solid rgba(200,208,248,0.14); }
    .m-note { font: 400 15px/1.4 var(--sans); color: var(--ink-2); max-width: 340px; }
    .m-btns { display: flex; gap: 12px; flex-shrink: 0; }
    .m-btn { padding: 11px 18px; border-radius: 999px; font: 600 15px var(--sans); white-space: nowrap; border: 1px solid rgba(200,208,248,0.28); color: var(--ink); background: transparent; }
    .m-btn--pri { background: linear-gradient(135deg, #866ef2, #6c50b8); border-color: transparent; color: #fff; }
    """
    s03_body = f"""
    <div class="canvas">
      <div class="grain"></div>
      <div class="s03-wrap">
        <h2 class="plate-title">Four-Layer Memory &amp; <em>Explicit Source Consent</em></h2>
        <div class="s03-pipe">
          <div class="p-step"><div class="p-k">LAYER 01</div><div class="p-t">Raw Transcript</div><div class="p-d">Imported ZIP / JSON preserved verbatim with role, timestamp, and branch ID.</div></div>
          <div class="p-step"><div class="p-k">LAYER 02</div><div class="p-t">Candidate Draft</div><div class="p-d">AI extracts possible memories as editable drafts, never direct facts.</div></div>
          <div class="p-step p-step--gate"><div class="p-k">LAYER 03 · GATE</div><div class="p-t">Human Confirm</div><div class="p-d">User approves, edits, ignores, or revokes; every model call previews sources first.</div></div>
          <div class="p-step"><div class="p-k">LAYER 04</div><div class="p-t">Scoped Citation</div><div class="p-d">Answers bind to exact message IDs inside one World; local_only worlds never leave Mac.</div></div>
        </div>
        <div class="s03-main">
          <div class="s03-left">
            <div class="s03-subk">WORLD PERMISSION MATRIX · HARD LOCAL_ONLY LOCK</div>
            <div class="s03-shot"><img src="{raw_uris['settings']}" alt="Sources and Permissions" /></div>
          </div>
          <div class="mirror">
            <div>
              <div class="m-top">
                <div class="m-title">AI Inspiration Mirror</div>
                <span class="m-pill">SCOPE: AI AGENTS</span>
              </div>
              <div class="m-q">Where did I leave off on memory restraint?</div>
              <div class="m-list">
                <div class="m-row">
                  <div class="tog on"></div>
                  <div><div class="m-meta">YOU · 2026-09-14 · MSG #412</div><div class="m-txt">Good AI should expand what I imagine, not silently overwrite my past intent.</div></div>
                </div>
                <div class="m-row">
                  <div class="tog on"></div>
                  <div><div class="m-meta">YOU · 2026-10-02 · MSG #689</div><div class="m-txt">If a memory is revised, I want to inspect the previous version and source excerpt.</div></div>
                </div>
                <div class="m-row">
                  <div class="tog"></div>
                  <div><div class="m-meta m-meta--off">ASSISTANT · 2026-09-14 · EXCLUDED BY DEFAULT</div><div class="m-txt m-txt--off">Assistant phrasing stays separate so model wording is never mistaken for user facts.</div></div>
                </div>
              </div>
            </div>
            <div class="m-foot">
              <div class="m-note">Only toggled excerpts leave localhost. Other Worlds and local_only vaults remain blocked.</div>
              <div class="m-btns">
                <span class="m-btn">Source Only</span>
                <span class="m-btn m-btn--pri">Confirm &amp; Send</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="brand-foot"><span class="brand-dot"></span>ME OS</div>
    </div>
    """
    pages.append(("s03-memory-trust", OUT_DIR / "sections/s03-memory-trust.png", page_html(s03_body, s03_css)))

    # 5. s04-themes-system.png: Mist & Deep Dual-Theme + Design Kit 4.0 Tokens
    s04_css = """
    .s04-wrap { padding: 56px 76px 84px; height: 100%; display: flex; flex-direction: column; gap: 24px; }
    .s04-screens { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; }
    .s04-card { display: flex; flex-direction: column; gap: 10px; }
    .s04-lbl { font: 600 15px var(--mono); letter-spacing: 0.14em; color: var(--ink-2); }
    .s04-frame { width: 100%; aspect-ratio: 16 / 9.6; border-radius: 20px; overflow: hidden; border: 1px solid rgba(200,208,248,0.26); background: #0a0d21; }
    .s04-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .s04-tokens {
      display: grid; grid-template-columns: 1.15fr 1fr 1fr; gap: 24px; flex: 1; min-height: 0;
    }
    .tok-box {
      padding: 22px 26px; border-radius: 20px;
      background: rgba(16, 21, 48, 0.78); border: 1px solid rgba(200, 208, 248, 0.18);
      display: flex; flex-direction: column; justify-content: center; gap: 16px;
    }
    .tok-k { font: 600 14px var(--mono); letter-spacing: 0.14em; color: var(--iris); }
    .orbs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px 12px; }
    .orb { display: flex; align-items: center; gap: 10px; font: 500 16px var(--sans); color: var(--ink-2); }
    .orb i { width: 24px; height: 24px; border-radius: 50%; display: block; box-shadow: inset 3px 3px 6px rgba(255,255,255,0.65), 0 4px 12px rgba(0,0,0,0.35); }
    .surf-list { display: flex; flex-direction: column; gap: 10px; }
    .surf { display: flex; justify-content: space-between; align-items: center; padding: 10px 15px; border-radius: 13px; background: rgba(255,255,255,0.05); font: 500 16.5px var(--sans); }
    .surf span { font: 500 14.5px var(--mono); color: var(--ink-3); }
    .type-list { display: flex; flex-direction: column; gap: 8px; }
    .t-row { display: flex; justify-content: space-between; align-items: baseline; }
    .t-row b { font-weight: 400; color: #fff; }
    .t-row span { font: 500 14.5px var(--mono); color: var(--ink-3); }
    """
    s04_body = f"""
    <div class="canvas">
      <div class="grain"></div>
      <div class="s04-wrap">
        <h2 class="plate-title">Design Kit 4.0: <em>Morning Mist &amp; Deep Space</em></h2>
        <div class="s04-screens">
          <div class="s04-card">
            <div class="s04-lbl">MIST THEME · DAYLIGHT READING &amp; WRITING</div>
            <div class="s04-frame"><img src="{raw_uris['mist']}" alt="Mist Theme" /></div>
          </div>
          <div class="s04-card">
            <div class="s04-lbl">DEEP SPACE THEME · LATE-NIGHT REFLECTION</div>
            <div class="s04-frame"><img src="{raw_uris['deep']}" alt="Deep Space Theme" /></div>
          </div>
        </div>
        <div class="s04-tokens">
          <div class="tok-box">
            <div class="tok-k">8 WORLD JEWEL TOKENS</div>
            <div class="orbs">
              <div class="orb"><i style="background:radial-gradient(circle at 30% 30%,#c8beff,#7b63e6)"></i>Iris</div>
              <div class="orb"><i style="background:radial-gradient(circle at 30% 30%,#eabaff,#b45ee6)"></i>Orchid</div>
              <div class="orb"><i style="background:radial-gradient(circle at 30% 30%,#b8e4ff,#4aa0e6)"></i>Glacier</div>
              <div class="orb"><i style="background:radial-gradient(circle at 30% 30%,#ffc2e2,#e668a8)"></i>Sakura</div>
              <div class="orb"><i style="background:radial-gradient(circle at 30% 30%,#b4c2ff,#5b72e6)"></i>Tanzanite</div>
              <div class="orb"><i style="background:radial-gradient(circle at 30% 30%,#b0f5ec,#34bfb4)"></i>Aqua</div>
              <div class="orb"><i style="background:radial-gradient(circle at 30% 30%,#ffdfb2,#e69848)"></i>Amber</div>
              <div class="orb"><i style="background:radial-gradient(circle at 30% 30%,#e2e4f8,#8b90c6)"></i>Pearl</div>
            </div>
          </div>
          <div class="tok-box">
            <div class="tok-k">THREE-LAYER SURFACE PHYSICS</div>
            <div class="surf-list">
              <div class="surf">1. Ambient Base <span>Mist / Deep gradient</span></div>
              <div class="surf">2. Paper Sheet <span>28px · 760–860px col</span></div>
              <div class="surf">3. Water Drops <span>999px · top-left spec</span></div>
            </div>
          </div>
          <div class="tok-box">
            <div class="tok-k">4-STEP TYPOGRAPHY + 8PX GRID</div>
            <div class="type-list">
              <div class="t-row"><b style="font-family:var(--serif);font-size:32px;">Display</b><span>clamp 32–52px</span></div>
              <div class="t-row"><b style="font-family:var(--serif);font-size:24px;">Page H1</b><span>clamp 26–34px</span></div>
              <div class="t-row"><b style="font-size:19px;">Section H2</b><span>18px · 1.45</span></div>
              <div class="t-row"><b style="font-size:16px;color:var(--ink-2);">Body / Meta</b><span>15px / 12.5px</span></div>
            </div>
          </div>
        </div>
      </div>
      <div class="brand-foot"><span class="brand-dot"></span>ME OS</div>
    </div>
    """
    pages.append(("s04-themes-system", OUT_DIR / "sections/s04-themes-system.png", page_html(s04_body, s04_css)))

    # 6. s05-engineering.png: Local-First Architecture & Verified Engineering Numbers
    s05_css = """
    .s05-wrap { padding: 72px 84px 96px; height: 100%; display: flex; flex-direction: column; justify-content: center; gap: 44px; }
    .s05-nums { display: grid; grid-template-columns: repeat(4, 1fr); gap: 28px; margin-top: 40px; }
    .n-card {
      padding: 36px 32px; border-radius: 24px;
      background: rgba(16, 21, 48, 0.78); border: 1px solid rgba(200, 208, 248, 0.18);
      display: flex; flex-direction: column; gap: 10px;
    }
    .n-val { font-family: var(--serif); font-size: 92px; line-height: 0.98; color: #f6f7ff; }
    .n-val em { font-style: normal; color: var(--iris); }
    .n-lab { font: 600 20px var(--sans); color: var(--ink); margin-top: 8px; }
    .n-sub { font: 400 17px/1.45 var(--sans); color: var(--ink-2); }
    .arch {
      margin-top: 34px; padding: 36px 40px; border-radius: 26px;
      background: rgba(11, 14, 34, 0.85); border: 1px solid rgba(166, 148, 255, 0.3);
      display: grid; grid-template-columns: 1fr 48px 1fr 48px 1fr; align-items: center; gap: 10px;
    }
    .a-node { padding: 24px 26px; border-radius: 18px; background: rgba(255,255,255,0.04); border: 1px solid rgba(200,208,248,0.16); }
    .a-k { font: 600 14px var(--mono); letter-spacing: 0.14em; color: var(--aqua); }
    .a-t { font-family: var(--serif); font-size: 28px; margin-top: 8px; color: #fff; }
    .a-d { font: 400 17px/1.48 var(--sans); color: var(--ink-2); margin-top: 8px; }
    .a-arr { text-align: center; font: 600 32px var(--mono); color: var(--iris); }
    """
    s05_body = """
    <div class="canvas">
      <div class="grain"></div>
      <div class="s05-wrap">
        <div>
          <h2 class="plate-title">Local-First Engineering &amp; <em>Write-Review Discipline</em></h2>
          <div class="s05-nums">
            <div class="n-card">
              <div class="n-val">359</div>
              <div class="n-lab">Automated Tests</div>
              <div class="n-sub">Synthetic-data unit and security suites gating every core change.</div>
            </div>
            <div class="n-card">
              <div class="n-val">29</div>
              <div class="n-lab">Core Review Docs</div>
              <div class="n-sub">Independent write-review gates before touching storage, retrieval, or auth.</div>
            </div>
            <div class="n-card">
              <div class="n-val">34</div>
              <div class="n-lab">Python Stdlib Modules</div>
              <div class="n-sub">SQLite + vanilla JS/CSS on 127.0.0.1 with zero frontend build step.</div>
            </div>
            <div class="n-card">
              <div class="n-val">16</div>
              <div class="n-lab">Agent Skills + MCP</div>
              <div class="n-sub">Local stdio MCP server and scoped skills enforcing local_only locks.</div>
            </div>
          </div>
        </div>
        <div class="arch">
          <div class="a-node">
            <div class="a-k">LOCAL VAULT · 127.0.0.1</div>
            <div class="a-t">SQLite + Encrypted Backup</div>
            <div class="a-d">700/600 file permissions, AES-256 + HMAC-SHA256 .meosbackup archives, zero cloud sync by default.</div>
          </div>
          <div class="a-arr">⇄</div>
          <div class="a-node">
            <div class="a-k">PERMISSION GUARDRAILS</div>
            <div class="a-t">World Scope &amp; Consent</div>
            <div class="a-d">Pre-send source preview, post-check citation validation, and hard local_only cloud blocking.</div>
          </div>
          <div class="a-arr">⇄</div>
          <div class="a-node">
            <div class="a-k">AGENT INTEROP</div>
            <div class="a-t">Local stdio MCP + Skills</div>
            <div class="a-d">External AI clients read only confirmed, non-locked memory; proposals land as drafts only.</div>
          </div>
        </div>
      </div>
      <div class="brand-foot"><span class="brand-dot"></span>ME OS</div>
    </div>
    """
    pages.append(("s05-engineering", OUT_DIR / "sections/s05-engineering.png", page_html(s05_body, s05_css)))
    return pages


def main():
    shutil.rmtree(WORK_DIR, ignore_errors=True)
    WORK_DIR.mkdir(parents=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "sections").mkdir(parents=True, exist_ok=True)
    ARCHIVE_DIR.mkdir(parents=True, exist_ok=True)

    raw_uris = {
        "mist": (RAW_DIR / "raw-home-mist.png").as_uri(),
        "deep": (RAW_DIR / "raw-home-deep.png").as_uri(),
        "v27": (RAW_DIR / "raw-v27-before.png").as_uri(),
        "settings": (RAW_DIR / "raw-settings-deep.png").as_uri(),
    }

    pages = build_pages(raw_uris)
    cap_lines = ["export default async function (t) {"]
    for name, _, html in pages:
        p = WORK_DIR / f"{name}.html"
        p.write_text(html, encoding="utf-8")
        cap_lines.append(f"  await t.goto('{p.as_uri()}');")
        cap_lines.append("  await t.sleep(350);")
        cap_lines.append(f"  await t.shot('{name}');")
    cap_lines.append("}")
    cap_mjs = WORK_DIR / "render_all.mjs"
    cap_mjs.write_text("\n".join(cap_lines), encoding="utf-8")

    env = {**os.environ, "MEOS_SHOT_DIR": str(WORK_DIR)}
    subprocess.run(["node", str(SHOT_SCRIPT), str(cap_mjs), "1920", "1080"], env=env, check=True)

    for name, dest, _ in pages:
        src_png = WORK_DIR / f"{name}.png"
        im = Image.open(src_png).convert("RGB")
        # Resize 3840x2160 -> crisp 2880x1620 per VISUAL-GUIDE.md
        im_out = im.resize((2880, 1620), Image.LANCZOS)
        im_out.save(dest, "PNG", optimize=True)
        # Also archive master copy per VISUAL-GUIDE.md
        im_out.save(ARCHIVE_DIR / f"{name}-v1.png", "PNG", optimize=True)
        print(f"Saved {dest.relative_to(OUT_DIR)} ({dest.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
