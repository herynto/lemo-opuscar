"""Review stills cut from the finished film, not from the page (run from the library root): .venv/bin/python films/engine-four-stroke/render/review.py <film.mp4> <out dir>
sheet_NN.jpg: 4 frames each (480 px wide); seam.jpg: the last frame beside the first; crop_*.jpg: full-resolution crops of dense moments."""
import os, subprocess, sys
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont
V, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True); N = 2064; f = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', 22)
def fr(n): return Image.open(BytesIO(subprocess.run(['ffmpeg', '-v', 'error', '-ss', '%.5f' % max(0, n / 24 - .01), '-i', V, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True, check=True).stdout)).convert('RGB')
def sheet(ns, p):
    S = Image.new('RGB', (480 * len(ns), 854))
    for k, n in enumerate(ns): S.paste(fr(n).resize((480, 854), Image.LANCZOS), (480 * k, 0)); ImageDraw.Draw(S).text((480 * k + 8, 826), '%.2f s' % (n / 24), fill=(255, 255, 0), font=f)
    S.save(p, quality=60)
T = [.5, 2.1, 2.9, 5, 7, 8.6, 10.8, 12.3, 14.4, 16, 17.4, 18.9, 22.2, 24.8, 26.4, 28, 30.6, 31.9, 34.3, 37.6, 40.4, 43, 46.4, 48.2, 50, 52.8, 55.4, 57.2, 60, 66.3, 72.4, 73.3, 74.2, 75, 77.8, 80.5, 83, 84.5, 84.9, 85.6]
for i in range(0, len(T), 4): sheet([round(t * 24) for t in T[i:i + 4]], '%s/sheet_%02d.jpg' % (O, i // 4 + 1))
sheet([N - 1, 0], O + '/seam.jpg')
for nm, t, y in [('cut', 2.5, 300), ('big_end', 24.75, 700), ('kits', 73.3, 300), ('numbers', 80.5, 280)]: fr(round(t * 24)).crop((0, y, 1080, y + 900)).save('%s/crop_%s.jpg' % (O, nm), quality=80)
