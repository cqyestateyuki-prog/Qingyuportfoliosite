"""LinkedIn Featured 卡(1.91:1):python3 scripts/visuals/linkedin/build.py [portfolio|gbk]
出图到 ~/Desktop/作品集项目列表/LinkedIn Featured/;portfolio 会同时更新网站分享图 public/media/common/og-wall.jpg"""
import json, re, subprocess, sys, tempfile
from datetime import date
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = Path.home() / 'Desktop/作品集项目列表/LinkedIn Featured'
TMP = Path(tempfile.mkdtemp())
MEDIA = HERE.parents[2] / 'public/media'


def small(m):
    """原图三四千像素宽,直接让浏览器缩进倾斜的小卡会出锯齿,先缩到 960 再拼"""
    im = Image.open(MEDIA / m[1]).convert('RGB'); w, h = im.size; t = w * 9 // 16
    dst = TMP / (m[1].replace('/', '_') + '.jpg')
    im.crop((0, (h - t) // 2, w, (h - t) // 2 + t)).resize((960, 540), Image.LANCZOS).save(dst, quality=92)
    return dst.as_uri()


def shoot(steps, name):
    f = TMP / 's.json'; f.write_text(json.dumps(steps))
    print(subprocess.run(['node', str(CAP), str(f)], capture_output=True, text=True, timeout=55).stdout)
    OUT.mkdir(parents=True, exist_ok=True)
    im = Image.open(TMP / 'x.png').convert('RGB').resize((2000, 1045), Image.LANCZOS)
    dst = OUT / f'{name}-{date.today():%Y%m%d}.png'; im.save(dst); print(dst)
    return im


CAP = HERE.parent / 'capture.mjs'
SIZES = {'portfolio': [1200, 627, 2], 'gbk': [1920, 1004, 1.25]}
if __name__ == '__main__':
    for name in [a for a in sys.argv[1:] if a in SIZES] or SIZES:
        html = (HERE / f'{name}.html').read_text().replace('{{GBK}}', (HERE.parent / 'gbk-hero/out').as_uri())
        html = re.sub(r'\{\{MEDIA\}\}/([^"]+)', small, html)
        (TMP / 'x.html').write_text(html)
        im = shoot([{'viewport': SIZES[name]}, {'go': (TMP / 'x.html').as_uri(), 'settle': 3000}, {'shot': str(TMP / 'x.png')}], name)
        if name == 'portfolio':
            im.resize((1206, 630), Image.LANCZOS).crop((3, 0, 1203, 630)).save(MEDIA / 'common/og-wall.jpg', quality=90)
