// The storyboard approval: one rule, used by storyboard.mjs and by core/render/video.mjs. There is no option to skip it.
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// the project's storyboard folder: next to index.html, or one level up when the page has a folder of its own
export const boardDir = film => [film, path.join(film, '..')].map(d => path.resolve(d, 'storyboard')).find(d => fs.existsSync(path.join(d, 'storyboard.json'))) || path.resolve(film, 'storyboard');
// what the user approved: everything in the board but the shots' times, which follow the recorded voice
export const boardHash = board => createHash('sha256').update(JSON.stringify(board, (k, v) => k === 'time' ? undefined : v)).digest('hex').slice(0, 16);
// null when the film may be rendered, otherwise the reason it may not. The library's own demos in styles/ need none.
export function storyboardProblem(film) {
  const real = fs.realpathSync(film), styles = path.join(fs.realpathSync(ROOT), 'styles') + path.sep;
  if ((real + path.sep).startsWith(styles)) return null;
  const dir = boardDir(film), file = path.join(dir, 'storyboard.json'), ok = path.join(dir, 'APPROVED.json');
  if (!fs.existsSync(file)) return `there is no ${file}`;
  if (!fs.existsSync(ok)) return `the user has not approved ${file} yet`;
  let a, b; try { a = JSON.parse(fs.readFileSync(ok, 'utf8')); b = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return `unreadable storyboard or approval: ${e.message}`; }
  if (a.hash !== boardHash(b)) return `${file} changed after the approval of ${a.date}: show the new sheet to the user and ask again`;
  return null;
}
export function requireStoryboard(film) {
  const p = storyboardProblem(film); if (!p) return;
  console.error(`STORYBOARD: ${p}.\nEvery film needs a storyboard approved by the user before it is produced (DIRECTOR.md §4c, core/README.md "Storyboard").`); process.exit(1);
}
