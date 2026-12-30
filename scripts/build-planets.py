"""首页月亮里的小星球图:从每个项目的封面原图裁一块圆形能看清的内容。
换了封面或加了新项目,在 FOCUS 里写好位置再跑一次;没写的项目网页会直接用封面缩略图。
FOCUS:中心 x%、中心 y%、直径占图宽的 %。"""
import os
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'media')
FOCUS = {
    'sparkup': ('sparkup/sections/final-dashboard', 39, 26, 30),
    'wishflow': ('wishflow/wishflow-hero', 80, 47, 37),
    'vhay': ('vhay/vhay-hero-16x10', 25, 41, 45),
    'worldexecute': ('worldexecute/hero', 50, 50, 56),
    'side-pocket': ('sidepocket/cover-16x10', 88.5, 83, 20),
    'worlds-and-artifacts': ('worlds-and-artifacts/worlds-and-artifacts-hero', 68, 52, 21),
    'stumbldoor': ('stumbldoor/hero/stumbldoor-hero', 76, 47, 42),
    'petiboxy': ('petiboxy/petiboxy-hero', 78, 50, 40),
    'ai-community-platform': ('aicommunity/community-hero', 71.5, 50, 54),
}
out = os.path.join(ROOT, 'hero-moon', 'planets')
os.makedirs(out, exist_ok=True)
for pid, (src, x, y, d) in FOCUS.items():
    path = next(p for e in ('png', 'jpg', 'jpeg', 'webp') if os.path.exists(p := os.path.join(ROOT, 'projects', f'{src}.{e}')))
    im = Image.open(path).convert('RGB')
    r = im.width * d / 200
    cx, cy = im.width * x / 100, im.height * y / 100
    im.crop([round(v) for v in (cx - r, cy - r, cx + r, cy + r)]).resize((400, 400), Image.LANCZOS).save(os.path.join(out, f'{pid}.webp'), quality=86)
    print(pid, im.size, os.path.getsize(os.path.join(out, f'{pid}.webp')) // 1024, 'KB')
