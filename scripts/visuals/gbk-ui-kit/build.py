"""GBK 设计系统展示页的素材：从网站主题里抽出真实样式，压缩改前改后截图。
用法：python3 build.py <主题文件夹> [截图文件夹]
  <主题文件夹>  gbkparts-2026 源码（style.css 和 assets/custom.css）
  [截图文件夹]  里面有 before/ 和 after/，各有 desktop/、mobile/，文件名 = 页面名.jpg；不给就只更新样式
输出到 public/gbk-ui-kit/：system.css（自动生成，别手改）、shots/*.webp
主题改了样式就重跑一次，展示页跟着更新。需要 pillow。"""
import pathlib, re, sys
OUT = pathlib.Path(__file__).resolve().parents[3] / "public/gbk-ui-kit"
T = pathlib.Path(sys.argv[1])
KEEP = re.compile(r"^(:root|\.gbk-btn(-primary|-outline-dark|-sm)?(?![\w-])|\.gbk-btn-sm\.gbk-btn|\.gbk-buy__row--pallet \.gbk-pallet-box__btn(?![\w-])"
                  r"|\.gbk-quote-(form|grid|submit|thanks)|\.gbk-status(--\w+)?$|\.gbk-stock-badge(--\w+)?$|\.gbk-help__(ok|err)$|\.gbk-card-cross-ref"
                  r"|\.woocommerce ul\.products li\.product(\.gbk-in-cart)?(?!\.)|\.gbk-qty-stepper__(?!label)|\.gbk-ocard__status|:where\(a, button)")
STATE = [(":hover", ".is-hover"), (":focus-visible", ".is-focus"), (":focus", ".is-focus")]

def split(sel):
    out, depth, cur = [], 0, ""
    for ch in sel:
        depth += (ch == "(") - (ch == ")")
        if ch == "," and not depth: out.append(cur); cur = ""
        else: cur += ch
    return [" ".join(s.split()) for s in out + [cur]]

def rules(css):
    """逐条给出 (外层 @media 或空, 选择器, 声明)。"""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S); i = 0; stack = []
    while True:
        m = re.compile(r"[{}]").search(css, i)
        if not m: return
        head = css[i:m.start()].strip()
        if m[0] == "}": stack and stack.pop(); i = m.end(); continue
        if head.startswith(("@media", "@supports")): stack.append(head); i = m.end(); continue
        end = css.index("}", m.end())
        if head.startswith("@"):          # @keyframes、@font-face 不要
            depth, j = 1, m.end()
            while depth: depth += {"{": 1, "}": -1}.get(css[j], 0); j += 1
            i = j; continue
        yield " ".join(stack), head, " ".join(css[m.end():end].split()); i = end + 1

out = ["/* 由 scripts/visuals/gbk-ui-kit/build.py 从 gbkparts-2026 主题生成，别手改 */"]; n = 0
for f in ("style.css", "assets/custom.css"):
    for media, head, body in rules((T / f).read_text(encoding="utf-8")):
        if "print" in media or not body: continue
        sels = [s for s in split(head) if KEEP.search(s)]
        if not sels: continue
        for s in list(sels):
            for a, b in STATE:
                if a in s:
                    sels.append(b if s.startswith(":where") else s.replace(a, b)); break
        rule = "%s { %s }" % (", ".join(dict.fromkeys(sels)), body); n += 1
        out.append("%s { %s }" % (media, rule) if media else rule)
(OUT / "system.css").write_text("\n".join(out) + "\n", encoding="utf-8")
print("system.css %d 条规则 %.0f KB" % (n, (OUT / "system.css").stat().st_size / 1024))

if len(sys.argv) > 2:
    from PIL import Image
    S = pathlib.Path(sys.argv[2])
    for name in ("home", "wholesale", "catalog", "about"):
        for dev, w, h in (("desktop", 1366, 960), ("mobile", 562, 1100)):
            for when in ("before", "after"):
                im = Image.open(S / when / dev / (name + ".jpg")).convert("RGB").crop((0, 0, w, h))
                p = OUT / "shots" / ("%s-%s-%s.webp" % (name, dev, when)); im.save(p, quality=82, method=6)
    print("截图", sum(p.stat().st_size for p in (OUT / "shots").glob("*.webp")) // 1024, "KB")
