// Stiahne všetky zdroje z audit/sources.json do .cache/sources/<id>.txt (čistý text) a vypíše stav.
// Použitie: node scripts/audit-fetch.mjs [--only <prefix>] [--force]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
const sources = JSON.parse(readFileSync('audit/sources.json', 'utf8'));
const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const force = args.includes('--force');
mkdirSync('.cache/sources', { recursive: true });
const status = {};
function toText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, ' ').trim();
}
const ids = Object.keys(sources).filter((id) => !only || id.startsWith(only));
let i = 0;
async function worker() {
  while (i < ids.length) {
    const id = ids[i++];
    const file = `.cache/sources/${id.replace(/[^\w.-]+/g, '_')}.txt`;
    if (!force && existsSync(file)) { status[id] = 'cached'; continue; }
    try {
      if (process.env.DELAY) await new Promise((r) => setTimeout(r, Number(process.env.DELAY)));
      // curl rešpektuje proxy prostredia (HTTPS_PROXY)
      const { stdout } = await run('curl', ['-sSL', '--max-time', '40', '-A', 'Mozilla/5.0 (SIMONA source audit)', '-w', '\n%{http_code}', sources[id].url], { maxBuffer: 50 * 1024 * 1024 });
      const code = stdout.slice(stdout.lastIndexOf('\n') + 1);
      const text = toText(stdout.slice(0, stdout.lastIndexOf('\n')));
      if (code !== '200' || text.length < 1500) { status[id] = `FAIL ${code} len=${text.length}`; continue; }
      writeFileSync(file, text);
      status[id] = `ok ${text.length}`;
    } catch (e) {
      status[id] = 'FAIL ' + e.message;
    }
  }
}
await Promise.all(Array.from({ length: Number(process.env.CONC ?? 6) }, worker));
const fails = Object.entries(status).filter(([, s]) => s.startsWith('FAIL'));
for (const [id, s] of fails) console.log(id, s);
console.log(`${ids.length - fails.length}/${ids.length} zdrojov OK`);
