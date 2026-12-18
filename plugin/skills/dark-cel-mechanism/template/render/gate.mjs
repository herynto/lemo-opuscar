// The gate before the full render (run from the library root): node films/<name>/render/gate.mjs [--stills | --subs | --passed]
//   stills   full-size frames of the moments where faults hide, in look/gate/ : look at them at full size, not shrunk
//   subs     subtitle contrast over the whole film, four times a second: white text against what is really behind it, its own shadow included
//   --passed what build.sh asks: is look/gate/REVIEW.md there, newer than the picture's source, and is every finding closed?
// Without an option: stills and subs. Exit 1 on a failure.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const film = path.dirname(path.dirname(fileURLToPath(import.meta.url))), out = path.join(film, 'look/gate'), review = path.join(out, 'REVIEW.md'), a = process.argv.slice(2);

if (a.includes('--passed')) {
  const stop = m => { console.error(`GATE: ${m}\nRun render/gate.mjs, look at look/gate/*.jpg at full size, fix what you find, then write look/gate/REVIEW.md: one line per finding, "- [x] fixed: ..." or "- [x] left: ... because ...". No full render before that.`); process.exit(1); };
  if (!fs.existsSync(review)) stop('look/gate/REVIEW.md is missing');
  const src = fs.readdirSync(film).filter(f => /\.(js|html)$/.test(f)), late = src.filter(f => fs.statSync(path.join(film, f)).mtimeMs > fs.statSync(review).mtimeMs);
  if (late.length) stop(`the picture changed after the review: ${late.join(', ')}`);
  const L = fs.readFileSync(review, 'utf8').split('\n').filter(l => /^\s*- \[/.test(l)), open = L.filter(l => !/^\s*- \[x\] (fixed|left|none):/i.test(l)), bare = L.filter(l => /\] left:/i.test(l) && !/because/i.test(l));
  if (!L.length) stop('REVIEW.md lists nothing ("- [x] none: ..." if there was nothing to fix)');
  if (open.length) stop(`open findings:\n${open.join('\n')}`); if (bare.length) stop(`left without a reason:\n${bare.join('\n')}`);
  console.log(`gate passed: ${L.length} findings closed`); process.exit(0);
}

const { openDemo, closeServer } = await import('../../../core/render/page.mjs'), S = await import('../shots.js'), FR = 1 / S.FPS, DUR = S.DUR;
const { browser, page } = await openDemo(path.relative(process.cwd(), film), { w: 1080, h: 1920 }); let bad = 0; fs.mkdirSync(out, { recursive: true });

if (!a.includes('--subs')) {
  const mid = ([x, y]) => (x + y) / 2, { open, shut } = S.COVER_T, end = S.STRIP_T.end;
  const T = { '01-frame0': 0, '02-cut-open': mid(open), '03-cut-open-done': open[1] + FR, '04-strip-middle': mid([S.STRIP_T.start, end]), '05-strip-last': end - FR, '06-stage-empty': end, '07-stage-empty-next': end + FR,
    '08-cut-shut': mid(shut), '09-cut-shut-done': shut[1] + FR, '10-last-frame': DUR - FR };
  // every shot's middle as well, when shots.js names its shots
  const shots = Array.isArray(S.SHOTS) ? S.SHOTS : []; shots.forEach((s, k) => { const [x, y] = Array.isArray(s) ? s.slice(-2) : [s.t0, s.t1]; if (y > x) T[`shot${String(s.id ?? k + 1).padStart(2, '0')}`] = (x + y) / 2; });
  for (const f of fs.readdirSync(out)) if (f.endsWith('.jpg')) fs.rmSync(path.join(out, f));
  for (const [n, t] of Object.entries(T)) { await page.evaluate(t => window.render(t), t); 
    for (const [h, y] of [['top', 0], ['bottom', 960]]) await page.screenshot({ path: path.join(out, `${n}_${t.toFixed(2)}_${h}.jpg`), type: 'jpeg', quality: 60, clip: { x: 0, y, width: 1080, height: 960 } }); }
  console.log(`${Object.keys(T).length} full-size stills (two halves each) in ${path.relative(process.cwd(), out)}${shots.length ? '' : ' (no SHOTS in shots.js: add the middle of every shot by hand)'}`);
}

if (!a.includes('--stills')) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-')), L = [];
  for (const c of S.SUBS) for (let t = c.t0 + FR; t < c.t1; t += .25) {
    const box = await page.evaluate(t => { window.render(t); const r = [...document.querySelectorAll('.sub span')].map(n => n.getBoundingClientRect()); return r.length ? [Math.min(...r.map(b => b.left)), Math.min(...r.map(b => b.top)), Math.max(...r.map(b => b.right)), Math.max(...r.map(b => b.bottom))] : null; }, t);
    if (!box) { console.log(`no subtitle drawn at ${t.toFixed(2)}`); bad++; continue; }
    const x = Math.max(0, Math.floor(box[0]) - 8), y = Math.floor(box[1]) - 8, clip = { x, y, width: Math.min(1080, Math.ceil(box[2]) + 8) - x, height: Math.ceil(box[3]) + 8 - y }, p = path.join(tmp, `${L.length}`);
    await page.screenshot({ path: p + 'a.png', clip }); await page.evaluate(() => document.querySelectorAll('.sub').forEach(n => { n.style.color = 'transparent'; })); await page.screenshot({ path: p + 'b.png', clip }); L.push([p, t, x, c.text.replace(/\n/g, ' ')]);
  }
  fs.writeFileSync(path.join(tmp, 'l.json'), JSON.stringify(L));
  // round every letter: what share of the pixels gives white less than 3:1 (WCAG's floor for large text)? The worst 110 px of a line (a short word) counts.
  // MAX: the approved engine film v17 reaches 38 %, the elevator v2's white doors behind the hook 42 %.
  try { execFileSync(path.join(process.cwd(), '.venv/bin/python'), ['-c', `
import json,sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, uniform_filter1d
MAX=.40; W=110; worst={}
for p,t,x0,text in json.load(open(sys.argv[1])):
    A,B=(np.asarray(Image.open(p+s+'.png').convert('RGB')).astype(float)/255 for s in 'ab')
    ink=np.abs(A-B).max(2)>.02; near=binary_dilation(ink,iterations=5)
    lin=np.where(B<=.04045,B/12.92,((B+.055)/1.055)**2.4); weak=1.05/(lin@[.2126,.7152,.0722]+.05)<3
    h=len(B)//2 if len(B)>90 else len(B)                                       # one or two lines
    for k in range(0,len(B)-h+1,h):
        n=uniform_filter1d(near[k:k+h].sum(0).astype(float),W,mode='constant'); w=uniform_filter1d((near&weak)[k:k+h].sum(0).astype(float),W,mode='constant')
        s=np.where(n>n.max()*.4,w/np.maximum(n,1e-9),0); i=int(s.argmax())
        if s[i]>worst.get(text,(0,))[0]: worst[text]=(float(s[i]),t,x0+i)
bad=[(v,k) for k,v in worst.items() if v[0]>MAX]
for v,k in sorted(((v,k) for k,v in worst.items()),reverse=True)[:max(5,len(bad))]: print('%s %3.0f %% weak at %.2f s, x %d: %s'%('FAIL' if v[0]>MAX else 'ok  ',v[0]*100,v[1],v[2],k))
print('subtitle contrast: %d of %d lines fail (limit %.0f %% of the pixels round a short word under 3:1)'%(len(bad),len(set(l[3] for l in json.load(open(sys.argv[1])))),MAX*100))
sys.exit(1 if bad else 0)`, path.join(tmp, 'l.json')], { stdio: 'inherit' }); } catch { bad++; }
  fs.rmSync(tmp, { recursive: true });
}
await browser.close(); closeServer(); process.exit(bad ? 1 : 0);
