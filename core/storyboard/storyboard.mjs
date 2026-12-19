// Storyboard from plain boxes: node core/storyboard/storyboard.mjs <film>            draw <film>/storyboard/storyboard.json as sheet-1.jpg …
//                              node core/storyboard/storyboard.mjs <film> --approve "<the user's own words>"   only after the user said yes to the sheet
//                              node core/storyboard/storyboard.mjs <film> --check       exit 1 when there is no valid approval
// No model, voice or animation: one screenshot a page. Format: core/README.md, "Storyboard"; example.json is a whole film.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { boardDir, boardHash, requireStoryboard } from './approval.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), [film, mode, words] = process.argv.slice(2);
const stop = (m, c = 2) => { console.error(m); process.exit(c); };
if (!film || film.startsWith('--') || (mode && !['--approve', '--check'].includes(mode))) stop('usage: node core/storyboard/storyboard.mjs <film> [--approve "<the user\'s words>" | --check]');
if (!fs.existsSync(film)) stop(`no folder "${film}"`);
if (mode === '--check') { requireStoryboard(film); console.log('storyboard approved'); process.exit(0); }

const dir = boardDir(film), file = path.join(dir, 'storyboard.json'), drawn = path.join(dir, 'drawn.json');
if (!fs.existsSync(file)) stop(`no ${file}`);
let B; try { B = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { stop(`${file}: ${e.message}`); }
const hash = boardHash(B);
if (mode === '--approve') {
  if (!words?.trim()) stop('--approve needs the user\'s own words, e.g. --approve "ok, shot 3 is fine now"');
  if (!fs.existsSync(drawn) || JSON.parse(fs.readFileSync(drawn, 'utf8')).hash !== hash) stop('the sheet does not show this storyboard.json: draw it again and show it to the user first', 1);
  const d = new Date(), date = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  fs.writeFileSync(path.join(dir, 'APPROVED.json'), JSON.stringify({ date, words, hash }, null, 2) + '\n'); console.log(`approved ${date}`); process.exit(0);
}

// —— check the board ——
const bad = [], num = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
const [W, H] = num(B.frame, 2) ? B.frame : (bad.push('frame: [width, height] in pixels'), [1080, 1920]);
if (!Array.isArray(B.shots) || !B.shots.length) stop(`${file}: "shots" is empty`);
for (const s of B.shots) {
  const at = `shot ${s.id}`, shapes = s.shapes || [];
  for (const k of ['id', 'time', 'see', 'camera']) if (typeof s[k] !== 'string' || !s[k]) bad.push(`${at}: "${k}" is missing`);
  if (!shapes.length) bad.push(`${at}: no shapes`); else if (!shapes.some(o => o.main)) bad.push(`${at}: no shape is marked "main"`);
  for (const o of shapes) {
    if (o.box ? !num(o.box, 6) : o.cyl ? !('xyz'.includes(o.cyl[0]) && num(o.cyl.slice(1), 5)) : !num(o.rect || o.ellipse, 4)) bad.push(`${at}: bad shape ${JSON.stringify(o)}`);
    if ((o.box || o.cyl) && !(num(s.view?.target, 3) && num([s.view.dist, s.view.az, s.view.el], 3))) { bad.push(`${at}: 3D shapes need "view": {target, dist, az, el}`); break; }
  }
  for (const l of s.labels || []) if (!l.text || !num([l.x, l.y], 2) || (l.at && !num(l.at, 2) && !num(l.at, 3))) bad.push(`${at}: bad label ${JSON.stringify(l)}`);
}
const script = path.join(dir, '..', 'SCRIPT.md');   // every shot of the script has a frame
if (fs.existsSync(script)) {
  const have = new Set(B.shots.map(s => parseInt(s.id))), miss = [...fs.readFileSync(script, 'utf8').matchAll(/^### Shot (\d+)/gm)].map(m => +m[1]).filter(n => !have.has(n));
  if (miss.length) bad.push(`no frame for shot ${miss.join(', ')} of SCRIPT.md`);
}
if (bad.length) stop(`${file}:\n- ${bad.join('\n- ')}`, 1);

// —— draw ——
const { openDemo, closeServer } = await import('../render/page.mjs');
const cols = W > H ? 3 : 5, tw = W > H ? 620 : 360, th = Math.round(tw * H / W), rowH = th + 140, rows = Math.max(1, Math.floor(3000 / rowH)), per = cols * rows, pages = Math.ceil(B.shots.length / per);
for (const f of fs.readdirSync(dir)) if (/^sheet-\d+\.jpg$/.test(f)) fs.rmSync(path.join(dir, f));
for (let p = 0; p < pages; p++) {
  const shots = B.shots.slice(p * per, (p + 1) * per), w = 50 + cols * (tw + 30), h = 2 * Math.round((130 + Math.ceil(shots.length / cols) * rowH) / 2);
  const { browser, page } = await openDemo(here, { w, h });
  const warn = await page.evaluate(a => window.draw(a), { ...B, shots, page: pages > 1 ? `${p + 1}/${pages}` : '', cols, tw, th, rowH, w, h });
  const out = path.join(dir, `sheet-${p + 1}.jpg`); await page.screenshot({ path: out, type: 'jpeg', quality: 88 }); await browser.close();
  console.log(out); for (const m of warn) console.log(`  look at: ${m}`);
}
closeServer(); fs.writeFileSync(drawn, JSON.stringify({ hash }) + '\n');
