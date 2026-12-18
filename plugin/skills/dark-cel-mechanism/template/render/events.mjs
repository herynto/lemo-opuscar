// Writes audio/events_v3.json from the engine itself (run from the library root): node films/dark-cel-mechanism-test/render/events.mjs
// window.EVENTS() (engine.js): every grow-in and landing, bench move, cut, sub hit and kick, the running engine, with screen x for pans.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), film = path.dirname(here);
const { browser, page } = await openDemo(path.relative(process.cwd(), film) || '.', { w: 1080, h: 1920 });
const E = await page.evaluate(() => window.EVENTS());
fs.writeFileSync(path.join(film, 'audio/events_v3.json'), JSON.stringify(E, null, 1));
console.log('landings', E.landings.length, 'with grow', E.landings.filter(l => l.grow).length, 'whips', E.whips.length, 'cuts', E.cuts.length, 'bangs', E.bangs.length);
await browser.close(); closeServer();
