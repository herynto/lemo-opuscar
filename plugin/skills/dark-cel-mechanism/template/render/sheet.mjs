// Stills on one sheet (run from the library root): node films/engine-four-stroke/render/sheet.mjs <out.jpg> <t,t,...> [--w 480] [--cols 4] [--ends] [--nosub]
// --ends: for every time also the frames half a swing away in angle only (the sway's two ends put on the same moment, window.TEST.sway = -1 / +1).
import { execFileSync } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const film = path.dirname(path.dirname(fileURLToPath(import.meta.url))), a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
const out = a[0], T = a[1].split(',').map(Number), w = +opt('--w', 480), cols = +opt('--cols', 4), ends = a.includes('--ends') ? [-1, 1] : [undefined];
const { browser, page } = await openDemo(path.relative(process.cwd(), film), { w: 1080, h: 1920 }), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-')), L = [];
for (const t of T) for (const s of ends) { await page.evaluate(([t, s]) => { window.TEST = s == null ? undefined : { sway: s }; window.render(t); }, [t, s]); const f = path.join(tmp, `${L.length}.jpg`); await page.screenshot({ path: f, type: 'jpeg', quality: 88 }); L.push([f, t.toFixed(2) + (s ? (s < 0 ? ' L' : ' R') : '')]); }
await browser.close(); closeServer();
fs.writeFileSync(path.join(tmp, 'l.json'), JSON.stringify(L));
execFileSync('python3', ['-c', `
import json,sys
from PIL import Image, ImageDraw, ImageFont
L=json.load(open(sys.argv[1])); w=int(sys.argv[3]); cols=int(sys.argv[4]); h=w*16//9; rows=-(-len(L)//cols)
S=Image.new('RGB',(w*cols,h*rows))
f=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',max(14,w//18))
for k,(p,s) in enumerate(L):
    S.paste(Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS),(k%cols*w,k//cols*h)); ImageDraw.Draw(S).text((k%cols*w+6,k//cols*h+h-w//14),s,fill=(255,255,0),font=f)
S.save(sys.argv[2],quality=72)`, path.join(tmp, 'l.json'), out, String(w), String(cols)], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true }); process.exit(0);
