// Lokálny statický server, ktorý napodobňuje správanie Vercelu podľa vercel.json:
// 1) existujúci súbor z dist/ má prednosť, 2) inak sa uplatní rewrite (SPA → index.html),
// 3) hlavičky (vrátane CSP a Cache-Control) sa pridajú podľa pravidiel "headers".
// Použitie: node scripts/vercel-like-server.mjs [port]
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';

const PORT = Number(process.argv[2] ?? 4173);
const ROOT = join(process.cwd(), 'dist');
const cfg = JSON.parse(readFileSync('vercel.json', 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const toRe = (src) => new RegExp('^' + src.split('(.*)').map(esc).join('(.*)') + '$');
const headerRules = cfg.headers.map((h) => ({ re: toRe(h.source), headers: h.headers }));
const rewrites = cfg.rewrites.map((r) => ({ re: toRe(r.source), dest: r.destination }));

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let path = decodeURIComponent(url.pathname);
  let file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  if (path === '/' ) file = join(ROOT, 'index.html');
  if (!existsSync(file) || statSync(file).isDirectory()) {
    const rw = rewrites.find((r) => r.re.test(path));
    if (!rw) { res.writeHead(404).end('not found'); return; }
    file = join(ROOT, rw.dest);
  }
  for (const rule of headerRules) if (rule.re.test(path)) for (const h of rule.headers) res.setHeader(h.key, h.value);
  if (!res.hasHeader('Content-Type')) res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
  res.writeHead(200);
  res.end(readFileSync(file));
}).listen(PORT, () => console.log(`vercel-like server na http://localhost:${PORT}`));
