/// <reference types="node" />
/**
 * Zostavenie auditu otázok (spúšťa sa: npm run audit:build).
 * 1. načíta audit/evidence.txt a audit/sources.json,
 * 2. overí, že každý citát sa skutočne nachádza v stiahnutom texte zdroja (.cache/sources),
 * 3. určí stav overenia a pôvod otázky,
 * 4. zapíše src/data/questions/audit.json (pre aplikáciu) a audit/question-audit.json (úplný strojový audit).
 * Citát, ktorý sa v zdroji nenájde, otázku automaticky zníži na UNVERIFIED.
 */
import { it } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { ALL_QUESTIONS } from '../../src/data/questions';

const AUDIT_DATE = '2026-11-04';
type Src = { url: string; publisher: string; title: string; year?: number };
type Entry = { kind: 'V' | 'P' | 'U' | 'R'; src: string; text: string; ok?: boolean };

const norm = (s: string) =>
  s.normalize('NFC').replace(/[“”„"]/g, '"').replace(/[‘’']/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();

/** Kategória podľa rozsahu oficiálnych skúšok (kritériá SZŠ 2026/27, 2027/28; špecifikácia T9 2027). */
function originOf(id: string, topic: string): 'curriculum-original' | 'general-practice' {
  if (topic.startsWith('sjl-')) return 'curriculum-original';
  if (topic.startsWith('mat-')) return id === 'mat-tel-005' ? 'general-practice' : 'curriculum-original';
  const humanBio = ['bio-opora', 'bio-obeh', 'bio-dychanie', 'bio-travenie', 'bio-vylucovanie', 'bio-riadenie', 'bio-rozmnozovanie', 'bio-zdravie'];
  if (humanBio.includes(topic)) return 'curriculum-original';
  return 'general-practice';
}

const METHOD: Record<string, string> = {
  CALC: 'independent-calculation',
  TASK: 'task-derivation',
  TEXT: 'task-derivation',
  SPEC: 'specification',
};

it.runIf(process.env.AUDIT_BUILD === '1')('zostavenie auditu', () => {
  const sources: Record<string, Src> = JSON.parse(readFileSync('audit/sources.json', 'utf8'));
  const byQ = new Map<string, { entries: Entry[]; notes: string[]; fixes: string[] }>();
  const textCache = new Map<string, string>();
  const srcText = (id: string) => {
    if (!textCache.has(id)) {
      const f = `.cache/sources/${id.replace(/[^\w.-]+/g, '_')}.txt`;
      textCache.set(id, existsSync(f) ? norm(readFileSync(f, 'utf8')) : '');
    }
    return textCache.get(id)!;
  };
  for (const raw of readFileSync('audit/evidence.txt', 'utf8').split('\n')) {
    if (!raw.trim() || raw.startsWith('#')) continue;
    const [qid, kind, src, ...rest] = raw.split('|');
    const rec = byQ.get(qid) ?? { entries: [], notes: [], fixes: [] };
    if (kind === 'NOTE') rec.notes.push([src, ...rest].join('|'));
    else if (kind === 'FIX') rec.fixes.push([src, ...rest].join('|'));
    else rec.entries.push({ kind: kind as Entry['kind'], src, text: rest.join('|') });
    byQ.set(qid, rec);
  }
  const unknown = [...byQ.keys()].filter((id) => !ALL_QUESTIONS.some((q) => q.id === id));
  if (unknown.length) throw new Error('Evidencia pre neexistujúce otázky: ' + unknown.join(', '));

  const app: Record<string, unknown> = {};
  const full: unknown[] = [];
  const missingQuotes: string[] = [];
  for (const q of ALL_QUESTIONS) {
    const rec = byQ.get(q.id) ?? { entries: [], notes: [], fixes: [] };
    for (const e of rec.entries) {
      if (METHOD[e.src]) e.ok = true;
      else {
        if (!sources[e.src]) throw new Error(`${q.id}: neznámy zdroj ${e.src}`);
        e.ok = srcText(e.src).includes(norm(e.text));
        if (!e.ok) missingQuotes.push(`${q.id} [${e.src}] „${e.text}“`);
      }
    }
    const valid = rec.entries.filter((e) => e.ok);
    let status: string;
    if (rec.entries.some((e) => e.kind === 'R')) status = 'REJECTED';
    else if (!valid.length) status = 'UNVERIFIED';
    else if (valid.every((e) => e.kind === 'V') && rec.entries.every((e) => e.ok)) status = 'VERIFIED';
    else if (valid.some((e) => e.kind === 'V' || e.kind === 'P')) status = 'PARTIALLY_VERIFIED';
    else status = 'UNVERIFIED';
    const notes = [...rec.notes];
    if (rec.entries.some((e) => !e.ok)) notes.push('Niektorý citát sa v zdroji nenašiel – stav bol znížený.');
    if (!rec.entries.length) notes.push('Pre otázku sa v rámci auditu nenašiel dostupný dôveryhodný zdroj.');
    const evidence = valid.map((e) =>
      METHOD[e.src]
        ? { title: e.src === 'CALC' ? 'Nezávislý výpočet' : 'Odvodenie zo zadania', publisher: 'audit SIMONA', method: METHOD[e.src], quote: e.text }
        : {
            title: sources[e.src].title,
            url: sources[e.src].url,
            publisher: sources[e.src].publisher,
            year: sources[e.src].year,
            quote: e.text,
            method: 'source-quote',
          },
    );
    const methods = [...new Set(evidence.map((e) => e.method))];
    const primary = evidence.find((e) => 'url' in e && e.url) as { title: string; url: string; publisher: string; year?: number } | undefined;
    const entry = {
      origin: originOf(q.id, q.topic),
      verificationStatus: status,
      verificationMethod: methods.join('+') || 'none',
      verifiedAt: status === 'UNVERIFIED' ? undefined : AUDIT_DATE,
      sourceTitle: primary?.title,
      sourceUrl: primary?.url,
      sourcePublisher: primary?.publisher,
      sourceYear: primary?.year,
      evidence,
      auditNotes: [...notes, ...rec.fixes.map((f) => 'Oprava: ' + f)],
    };
    app[q.id] = entry;
    full.push({ id: q.id, revision: q.revision, subject: q.subject, topic: q.topic, ...entry, corrected: rec.fixes.length > 0 });
  }
  writeFileSync('src/data/questions/audit.json', JSON.stringify(app) + '\n');
  writeFileSync('audit/question-audit.json', JSON.stringify({ auditDate: AUDIT_DATE, questions: full }, null, 1) + '\n');
  const count = (s: string) => full.filter((x) => (x as { verificationStatus: string }).verificationStatus === s).length;
  console.log(
    JSON.stringify({ total: full.length, VERIFIED: count('VERIFIED'), PARTIALLY_VERIFIED: count('PARTIALLY_VERIFIED'), UNVERIFIED: count('UNVERIFIED'), REJECTED: count('REJECTED') }),
  );
  if (missingQuotes.length) console.log('NENÁJDENÉ CITÁTY:\n' + missingQuotes.join('\n'));
});
