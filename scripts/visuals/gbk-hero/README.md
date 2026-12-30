# GBK Parts 首图怎么重做

首页 GBK Parts 卡片那张图：深橄榄绿颗粒底，九张 gbkparts.com 线上页面截图铺在一条带绿色车道线的倾斜路面上，左边是大标题 "A complete B2B e-commerce solution."、网站自己的交叉号搜索框（GBK PARTS · 3922X → GD3000）和 `gbkparts.com`。

页面截图都是从线上站现抓的，**网站改版后重跑一遍就是新样子**，不用手工再拼。

## 一条命令

```bash
python3 scripts/visuals/gbk-hero/build.py            # 先出图看看
python3 scripts/visuals/gbk-hero/build.py --install  # 满意了再换到站上
```

每次出两张：16:10 给 More Projects 卡片，16:9 给 Selected Work 大卡（GBK 2026-10-20 起在 Selected Work 第二位，站上用的是 16:9 那张）。16:9 版是同一份模板，`<html>` 加了 `w169`，画布 1920×1080，纵向位置在 `hero.html` 末尾那几行。

第一句只出图：大图存进 `~/Desktop/作品集项目列表/GBK首图素材/gbk-首图-<日期>.png` 和 `gbk-首图-16x9-<日期>.png`，站上的图不动。
第二句把两张缩成 2880×1800 / 2880×1620，写进 `public/media/projects/gbkparts/gbk-hero.png` / `gbk-hero-169.png`，并重生成缩略图。之后照常提交推送。

要求：本机装了 Chrome、Node（自带 WebSocket 的版本）、Python 的 Pillow。全程约三分钟。

## 网站改了以后要看什么

脚本每次都会打印线上搜索 `3922X` 时下拉里的真实内容，拿来和 `build.py` 顶部对一下：

| 网站的变化 | 改哪里 |
|---|---|
| 页面样子变了 | 什么都不用改，重跑 |
| 搜索下拉里的零件名、交叉号变了 | `build.py` 里的 `RESULT` |
| 想换一个零件当例子 | `build.py` 里的 `SEARCH` 和 `RESULT`（图片地址在商品页里找原图） |
| 某个页面的地址变了 | `build.py` 里的 `PAGES` |
| logo 换了 | `build.py` 里的 `LOGO_URL` |
| 首页 "Shop by parts" 标题改名了 | `build.py` 里滚动那一步的正则 |
| 订阅弹窗换了实现，截图里又出现弹窗 | `build.py` 里的 `HIDE_POPUPS` |
| 想调排版、颜色、标题 | `hero.html`（卡片位置都写在 style 里） |

改完排版先不加 `--install` 跑一次，打开桌面上的大图看，按 `VISUAL-GUIDE.md` 第六节的自查清单过一遍。

## 文件

- `build.py`：截图 → 裁切 → 下载 logo 和零件图 → 填模板 → 渲染。
- `hero.html`：版式模板。`{{SEARCH}}` 这类占位符由 `build.py` 填。
- `out/`：每次跑的中间文件，不进 git。
- 截图工具是共用的 `scripts/visuals/capture.mjs`。
