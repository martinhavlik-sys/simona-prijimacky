import type { Question } from '../data/types';

/**
 * Pravidlá hodnotenia (zobrazené aj v aplikácii):
 * - single-choice: správne, ak je vybraná práve správna možnosť
 * - multiple-choice: správne IBA vtedy, ak sú vybrané všetky správne možnosti
 *   a žiadna nesprávna (hodnotenie „všetko alebo nič“, ako na väčšine prijímačiek)
 * - text-input: porovnanie po normalizácii (medzery, pri bežných otázkach
 *   aj veľkosť písmen; diakritika sa VŽDY rozlišuje). Číselné odpovede
 *   akceptujú desatinnú čiarku aj bodku.
 */

export function normalizeText(s: string, caseSensitive = false): string {
  const t = s.normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[.!]+$/, '');
  return caseSensitive ? t : t.toLocaleLowerCase('sk');
}

export function parseNumber(s: string): number | null {
  const t = s.trim().replace(/\s+/g, '').replace(',', '.');
  if (!/^[-+−]?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t.replace('−', '-'));
}

export function isAnswerCorrect(question: Question, given: string[]): boolean {
  if (question.type === 'text-input') {
    const raw = given[0] ?? '';
    if (!raw.trim()) return false;
    if (question.numeric) {
      const n = parseNumber(raw);
      if (n === null) return false;
      return question.correctAnswers.some((a) => {
        const c = parseNumber(a);
        return c !== null && Math.abs(c - n) < 1e-9;
      });
    }
    const norm = normalizeText(raw, question.caseSensitive);
    return question.correctAnswers.some((a) => normalizeText(a, question.caseSensitive) === norm);
  }
  const set = new Set(given);
  if (set.size !== question.correctAnswers.length) return false;
  return question.correctAnswers.every((c) => set.has(c));
}

export function formatCorrectAnswer(question: Question): string {
  if (question.type === 'text-input') return question.correctAnswers[0] ?? '';
  return (question.options ?? [])
    .filter((o) => question.correctAnswers.includes(o.id))
    .map((o) => o.text)
    .join(' · ');
}

export function formatGivenAnswer(question: Question, given: string[]): string {
  if (question.type === 'text-input') return given[0]?.trim() || '—';
  if (!given.length) return '—';
  return (question.options ?? [])
    .filter((o) => given.includes(o.id))
    .map((o) => o.text)
    .join(' · ');
}

export function percent(correct: number, total: number): number {
  if (!total) return 0;
  return Math.round((correct / total) * 100);
}
