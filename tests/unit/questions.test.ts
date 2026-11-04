/**
 * Dátová validácia databázy otázok. Automatická validácia NIE JE odborné overenie.
 */
import { describe, expect, it } from 'vitest';
import { ALL_QUESTIONS, ACTIVE_QUESTIONS, VERIFIED_QUESTIONS } from '../../src/data/questions';
import AUDIT from '../../src/data/questions/audit.json';
import { SUBJECTS, topicSubject } from '../../src/data/subjects';
import { SCHOOLS } from '../../src/data/schools';
import { isAnswerCorrect, normalizeText } from '../../src/lib/scoring';
import { orderedOptions } from '../../src/lib/optionOrder';
import stableIds from './stable-ids.json';

describe('databáza otázok', () => {
  it('má jedinečné ID v správnom tvare', () => {
    const ids = ALL_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^(sjl|bio|mat|jaz)-[a-z]+-\d{3}$/);
  });

  it('ID sa nestratili (stabilita ID pri aktualizáciách)', () => {
    const current = new Set(ALL_QUESTIONS.map((q) => q.id));
    const missing = (stableIds as string[]).filter((id) => !current.has(id));
    // otázky sa nemažú – vyraďujú sa cez status: 'retired'
    expect(missing).toEqual([]);
  });

  it('každá otázka má platnú štruktúru', () => {
    for (const q of ALL_QUESTIONS) {
      const ctx = q.id;
      expect(q.question.trim().length, ctx).toBeGreaterThan(5);
      expect(q.explanation.trim().length, ctx).toBeGreaterThan(10);
      expect(q.curriculumRef.trim().length, ctx).toBeGreaterThan(5);
      expect([1, 2, 3], ctx).toContain(q.difficulty);
      expect(topicSubject(q.topic), ctx).toBe(q.subject);
      expect(q.correctAnswers.length, ctx).toBeGreaterThan(0);
      expect(q.teacherReviewed, ctx).toBe(false); // učiteľ ich zatiaľ neskontroloval
      expect(['VERIFIED', 'PARTIALLY_VERIFIED', 'UNVERIFIED', 'REJECTED'], ctx).toContain(q.verificationStatus);
      // žiadna vytvorená otázka nesmie byť označená ako autentická
      if (q.sourceType === 'generated') expect(q.origin, ctx).not.toBe('authentic');
      if (q.type === 'text-input') {
        expect(q.options, ctx).toBeUndefined();
        for (const a of q.correctAnswers) expect(isAnswerCorrect(q, [a]), `${ctx}: ${a}`).toBe(true);
      } else {
        const opts = q.options ?? [];
        expect(opts.length, ctx).toBeGreaterThanOrEqual(3);
        const optIds = new Set(opts.map((o) => o.id));
        expect(optIds.size, ctx).toBe(opts.length);
        for (const c of q.correctAnswers) expect(optIds.has(c), ctx).toBe(true);
        const texts = opts.map((o) => normalizeText(o.text, true));
        expect(new Set(texts).size, `${ctx}: duplicitné možnosti`).toBe(texts.length);
        if (q.type === 'single-choice') expect(q.correctAnswers.length, ctx).toBe(1);
        if (q.type === 'multiple-choice') {
          expect(q.correctAnswers.length, ctx).toBeGreaterThan(1);
          expect(q.correctAnswers.length, ctx).toBeLessThan(opts.length);
          expect(q.question, `${ctx}: zadanie musí upozorniť na viac odpovedí`).toMatch(/všetky správne/i);
        }
        if (q.type === 'single-choice') {
          expect(q.question, `${ctx}: single-choice nesmie žiadať viac odpovedí`).not.toMatch(/všetky správne/i);
        }
      }
    }
  });

  it('nemá duplicitné znenia otázok (pri rovnakom texte ukážky)', () => {
    const seen = new Map<string, string>();
    for (const q of ALL_QUESTIONS) {
      const opts = (q.options ?? []).map((o) => o.text).sort().join('|');
      const key = normalizeText((q.passage ?? '') + '|' + q.question + '|' + opts, true);
      expect(seen.has(key), `duplicita: ${q.id} a ${seen.get(key)}`).toBe(false);
      seen.set(key, q.id);
    }
  });

  it('každá téma má aspoň 5 aktívnych otázok', () => {
    for (const s of SUBJECTS) {
      for (const t of s.topics) {
        const n = ACTIVE_QUESTIONS.filter((q) => q.topic === t.id).length;
        expect(n, t.id).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it('simulácie majú dostatok overených otázok pre každú sekciu', () => {
    for (const school of SCHOOLS) {
      for (const sim of school.simulations) {
        if (school.criteriaStatus !== 'verified') expect(sim.official, `${sim.id}: neoverené parametre musia byť modelové`).toBe(false);
        for (const sec of sim.sections) {
          const n = VERIFIED_QUESTIONS.filter((q) => q.subject === sec.subject && (!sec.topics || sec.topics.includes(q.topic))).length;
          expect(n, `${sim.id}/${sec.subject}`).toBeGreaterThanOrEqual(sec.questionCount);
        }
      }
    }
  });

  it('audit pokrýva všetky otázky a VERIFIED má dôkaz', () => {
    const audit = AUDIT as Record<string, { verificationStatus: string; evidence: unknown[] }>;
    for (const q of ALL_QUESTIONS) {
      expect(audit[q.id], `${q.id} chýba v audite`).toBeDefined();
      if (q.verificationStatus === 'VERIFIED') {
        expect(q.evidence.length, q.id).toBeGreaterThan(0);
        expect(q.verifiedAt, q.id).toBeTruthy();
      }
    }
    expect(VERIFIED_QUESTIONS.every((q) => q.verificationStatus === 'VERIFIED')).toBe(true);
  });

  it('po premiešaní v aplikácii nie je správna odpoveď systematicky na rovnakej pozícii', () => {
    const counts = [0, 0, 0, 0, 0];
    const single = ALL_QUESTIONS.filter((q) => q.type === 'single-choice');
    for (const q of single) {
      const pos = orderedOptions(q, 'session-xyz').findIndex((o) => o.id === q.correctAnswers[0]);
      counts[pos]++;
    }
    // pri 4 možnostiach očakávame ~25 % na každej pozícii
    for (const n of counts.slice(0, 4)) expect(n / single.length).toBeLessThan(0.4);
  });
});
