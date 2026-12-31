"""首页月亮里的小星球图。画面在 scripts/visuals/planets/planets.html:一颗星球一个主体,不放字(名字由网页写在下面)。
改了画面或加了新项目(在 HTML 里加一格、在 ORDER 里加 id)就再跑一次:python3 scripts/build-planets.py
没做图的项目,网页会直接用封面缩略图。"""
import functools, http.server, json, os, subprocess, tempfile, threading
from PIL import Image

ORDER = ['sparkup', 'wishflow', 'vhay', 'worldexecute', 'side-pocket', 'worlds-and-artifacts', 'stumbldoor', 'petiboxy', 'ai-community-platform']
SIZE = 640
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'public', 'media', 'hero-moon', 'planets')


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=os.path.join(HERE, 'visuals', 'planets')))
threading.Thread(target=srv.serve_forever, daemon=True).start()
rows = -(-len(ORDER) // 3)
with tempfile.TemporaryDirectory() as tmp:
    shot, steps = os.path.join(tmp, 'all.png'), os.path.join(tmp, 'steps.json')
    with open(steps, 'w') as f:
        json.dump([{'viewport': [SIZE * 3, SIZE * rows, 1]}, {'go': f'http://127.0.0.1:{srv.server_port}/planets.html', 'settle': 2500}, {'shot': shot}], f)
    subprocess.run(['node', os.path.join(HERE, 'visuals', 'capture.mjs'), steps], check=True)
    sheet = Image.open(shot).convert('RGB')
os.makedirs(OUT, exist_ok=True)
for i, pid in enumerate(ORDER):
    x, y = i % 3 * SIZE, i // 3 * SIZE
    path = os.path.join(OUT, f'{pid}.webp')
    sheet.crop((x, y, x + SIZE, y + SIZE)).save(path, quality=88)
    print(pid, os.path.getsize(path) // 1024, 'KB')
