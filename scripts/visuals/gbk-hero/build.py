#!/usr/bin/env python3
"""
重做 GBK Parts 首图:从 gbkparts.com 线上现抓页面 → 裁切 → 填模板合成 → 出图。

用法:
  python3 scripts/visuals/gbk-hero/build.py            只出图,放进 out/ 和桌面素材文件夹,先看
  python3 scripts/visuals/gbk-hero/build.py --install  看满意了再跑这句,换到站上并重生成缩略图

网站改版后直接重跑就是新页面。跑完会打印线上搜索下拉的真实内容,
和下面 RESULT 对一下:零件名、交叉号变了就改 RESULT,再跑一次。
说明见同目录 README.md;视觉规矩见 VISUAL-GUIDE.md。
"""

import html
import json
import shutil
import subprocess
import sys
import urllib.request
from datetime import date
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = HERE / 'out'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
SITE = 'https://gbkparts.com'

# 搜索框里展示的例子。要换零件就改这一组,和线上下拉对得上
SEARCH = '3922X'
RESULT = {
    'sku': 'GD3000',
    'name': 'GBK Brake Drum, 16.5″ × 7″, 10-Hole, Balanced',
    # 线上下拉有五个交叉号,图里只放前四个,一行放得下
    'xref': ['3600A/3922X', '56864B', 'TF1657BXN', '151.6726BA'],
    'image': f'{SITE}/wp-content/uploads/2026/04/GD3000.png',
}
LOGO_URL = 'https://i0.wp.com/gbkparts.com/wp-content/uploads/2026/03/cropped-GBK-LOGO.png?fit=512%2C512&ssl=1'

# 截哪些页面。改版后页面地址变了就改这里;模板里每张卡片用 c-<名字>.jpg
PAGES = {
    'home': f'{SITE}/',
    'category': f'{SITE}/product-category/brake-drums/',
    'product': f'{SITE}/product/bd3012-gbk-brake-drum-16-5-x-6-10-hole-balanced/',
    'quick': f'{SITE}/quick-order/',
    'wholesale': f'{SITE}/wholesale/',
    'catalog': f'{SITE}/catalog/',
}
# 截图是 1440×900 视口、1.5 倍,整张 2160×1350;这两张只要其中一块
CROPS = {'search': (0, 0, 2160, 560), 'shopby': (130, 230, 2030, 1350)}

# newsletter 弹窗和全屏遮罩会盖住页面,每次截图前藏掉
HIDE_POPUPS = """(()=>{
 const nl=document.getElementById('gbk-nl-email'); let n=nl;
 while(n&&n!==document.body){ if(getComputedStyle(n).position==='fixed'){n.style.setProperty('display','none','important');break} n=n.parentElement }
 document.querySelectorAll('body *').forEach(e=>{const s=getComputedStyle(e);
   if(s.position==='fixed'&&e.offsetWidth>=innerWidth-5&&e.offsetHeight>=innerHeight-5&&e.id!=='gbk-cart-drawer'&&s.backgroundColor!=='rgba(0, 0, 0, 0)')
     e.style.setProperty('display','none','important')});
 document.documentElement.style.overflow='auto'; document.body.style.overflow='auto'; return 'popups hidden'})()"""

READ_DROPDOWN = """(()=>{
 const c=[...document.querySelectorAll('body *')].filter(e=>e.offsetParent&&/CROSS REF/i.test(e.innerText||'')&&/VIEW ALL/i.test(e.innerText||''));
 c.sort((a,b)=>a.innerText.length-b.innerText.length);
 return c[0]?c[0].innerText:'(没找到搜索下拉)'})()"""


def capture_steps():
    raw = OUT / 'raw'
    steps = [{'viewport': [1440, 900, 1.5, False]}]
    for name, url in PAGES.items():
        steps += [{'go': url, 'settle': 8000}, {'js': HIDE_POPUPS}, {'shot': str(raw / f'{name}.png')}]
    # 搜索下拉:要真实逐字输入才会弹出
    steps += [
        {'go': f'{SITE}/', 'settle': 8000}, {'js': HIDE_POPUPS},
        {'js': "(()=>{const i=document.getElementById('gbk-search-keyword'); i.focus(); i.click(); return 'focused'})()"},
        {'insert': SEARCH}, {'wait': 4500}, {'js': READ_DROPDOWN}, {'js': HIDE_POPUPS},
        {'shot': str(raw / 'search.png')},
        {'js': "(()=>{document.activeElement.blur(); const h=[...document.querySelectorAll('h1,h2,h3')].find(e=>/shop by parts/i.test(e.textContent)&&e.offsetParent);"
               " document.scrollingElement.scrollTop=h.getBoundingClientRect().top+scrollY-230; return 'scrolled'})()"},
        {'wait': 1500}, {'js': HIDE_POPUPS}, {'shot': str(raw / 'shopby.png')},
        {'js': "(()=>{scrollTo(0,document.body.scrollHeight); return 'bottom'})()"},
        {'wait': 1500}, {'js': HIDE_POPUPS}, {'shot': str(raw / 'footer.png')},
    ]
    return steps


def fetch(url, dest):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=60) as r:
        dest.write_bytes(r.read())


def render(src, dest, height):
    """Chrome 无头截 1920×height 的页面,2 倍出图"""
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--window-size=1920,{height}', '--virtual-time-budget=8000',
                    f'--screenshot={dest}', src.as_uri()],
                   capture_output=True, timeout=180)
    im = Image.open(dest).convert('RGB')
    assert im.size == (3840, height * 2), im.size
    return im


def main():
    install = '--install' in sys.argv
    (OUT / 'raw').mkdir(parents=True, exist_ok=True)

    print('1/4 截线上页面(约两分钟)…')
    steps_file = OUT / 'steps.json'
    steps_file.write_text(json.dumps(capture_steps(), ensure_ascii=False))
    run = subprocess.run(['node', str(ROOT / 'scripts/visuals/capture.mjs'), str(steps_file)],
                         capture_output=True, text=True, timeout=600)
    if run.returncode != 0:
        sys.exit(run.stderr)
    for line in run.stdout.splitlines():
        if 'CROSS REF' in line or '没找到' in line:
            print('   线上搜索下拉:', json.loads(line).replace('\n', ' | '))

    print('2/4 裁切、下载 logo 和零件图…')
    for name in [*PAGES, 'search', 'shopby', 'footer']:
        im = Image.open(OUT / 'raw' / f'{name}.png').convert('RGB')
        if name in CROPS:
            im = im.crop(CROPS[name])
        im.save(OUT / f'c-{name}.jpg', quality=90)
    fetch(LOGO_URL, OUT / 'logo.png')
    Image.open(OUT / 'logo.png').convert('RGBA').save(OUT / 'logo.png')
    fetch(RESULT['image'], OUT / 'result.png')

    print('3/4 填模板、渲染 16:10(3840×2400)和 16:9(3840×2160)…')
    xref = ', '.join(html.escape(x) for x in RESULT['xref'])
    xref = xref.replace(html.escape(SEARCH), f'<mark>{html.escape(SEARCH)}</mark>')
    page = (HERE / 'hero.html').read_text()
    for key, val in {'SEARCH': html.escape(SEARCH), 'SKU': html.escape(RESULT['sku']),
                     'NAME': html.escape(RESULT['name']), 'XREF': xref}.items():
        page = page.replace('{{' + key + '}}', val)
    (OUT / 'hero.html').write_text(page)
    (OUT / 'hero-169.html').write_text(page.replace('<html>', '<html class="w169">', 1))
    # 16:10 给 More Projects 卡片,16:9 给 Selected Work 大卡(VISUAL-GUIDE 的尺寸表)
    im = render(OUT / 'hero.html', OUT / 'gbk-hero-3840.png', 1200)
    wide = render(OUT / 'hero-169.html', OUT / 'gbk-hero-169-3840.png', 1080)

    desk = Path.home() / 'Desktop/作品集项目列表/GBK首图素材'
    desk.mkdir(parents=True, exist_ok=True)
    keep = desk / f'gbk-首图-{date.today():%Y%m%d}.png'
    im.save(keep, optimize=True)
    keep_wide = desk / f'gbk-首图-16x9-{date.today():%Y%m%d}.png'
    wide.save(keep_wide, optimize=True)
    print('   大图:', keep, keep_wide)

    if not install:
        print('4/4 跳过。看过满意再加 --install 换到站上')
        return
    print('4/4 换到站上并重生成缩略图…')
    dest = ROOT / 'public/media/projects/gbkparts/gbk-hero.png'
    im.resize((2880, 1800), Image.LANCZOS).save(dest, optimize=True)
    dest_wide = ROOT / 'public/media/projects/gbkparts/gbk-hero-169.png'
    wide.resize((2880, 1620), Image.LANCZOS).save(dest_wide, optimize=True)
    subprocess.run([sys.executable, str(ROOT / 'scripts/build-thumbs.py')], check=True, capture_output=True)
    print('   已更新', dest.relative_to(ROOT), dest_wide.relative_to(ROOT), '(还没提交)')


if __name__ == '__main__':
    main()
