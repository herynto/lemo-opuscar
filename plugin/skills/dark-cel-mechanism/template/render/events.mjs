// Writes audio/events_v3.json from the engine itself (run from the library root): node films/engine-four-stroke/render/events.mjs
// window.EVENTS() (engine.js): every grow-in and landing, bench move, cut, sub hit and kick, the running engine, with screen x for pans.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), film = path.dirname(here);
const { browser, page } = await openDemo(path.relative(process.cwd(), film) || '.', { w: 1080, h: 1920 });
const E = await page.evaluate(() => window.EVENTS());
// v16: the opening and the closing cut: every block of the cover as the front passes it [film time, screen x]; the closing ends on a seat
const S = await import('../shots.js'), r = v => +v.toFixed(4); E.cover = [];
for (const [kind, span, open] of [['cut open', S.COVER_T.open, true], ['close', S.COVER_T.shut, false]]) E.cover.push({ kind, t0: r(span[0]), t1: r(span[1]), pops: await page.evaluate(([s, o]) => window.COVERPOPS(s, o), [span, open]), ...(open ? {} : { seat: r(span[1]) }) });
fs.writeFileSync(path.join(film, 'audio/events_v3.json'), JSON.stringify(E, null, 1));
console.log('landings', E.landings.length, 'with grow', E.landings.filter(l => l.grow).length, 'whips', E.whips.length, 'cuts', E.cuts.length, 'bangs', E.bangs.length, 'cover blocks', E.cover.map(c => c.pops.length).join(' + '));
await browser.close(); closeServer();
