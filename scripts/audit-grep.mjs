// Pomocník pre audit: vypíše úryvky zo zdroja okolo hľadaného výrazu.
// Vstup (stdin): riadky "qid|srcId|regex"
import { readFileSync, existsSync } from 'node:fs';
const lines = readFileSync(0, 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#'));
for (const line of lines) {
  const [qid, src, ...rest] = line.split('|');
  const re = rest.join('|');
  const file = `.cache/sources/${src.replace(/[^\w.-]+/g, '_')}.txt`;
  if (!existsSync(file)) { console.log(`${qid} [${src}] CHÝBA ZDROJ`); continue; }
  const text = readFileSync(file, 'utf8');
  const m = new RegExp(re, 'i').exec(text);
  if (!m) { console.log(`${qid} [${src}] NENÁJDENÉ /${re}/`); continue; }
  const s = Math.max(0, m.index - 40), e = Math.min(text.length, m.index + m[0].length + 40);
  console.log(`${qid} [${src}] …${text.slice(s, e)}…`);
}
