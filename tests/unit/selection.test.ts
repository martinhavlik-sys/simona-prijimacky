import { describe, expect, it } from 'vitest';
import { ACTIVE_QUESTIONS, VERIFIED_QUESTIONS } from '../../src/data/questions';
import { SCHOOLS } from '../../src/data/schools';
import { createRng } from '../../src/lib/random';
import { pickDaily, pickReview, pickSimulation, pickTraining } from '../../src/lib/selection';
import { updateSrs, type SrsState } from '../../src/lib/srs';

const NOW = Date.UTC(2026, 10, 3, 12);

describe('výber otázok', () => {
  it('je deterministický pri rovnakom seede', () => {
    const a = pickTraining(ACTIVE_QUESTIONS, 10, new Map(), createRng(42), NOW).map((q) => q.id);
    const b = pickTraining(ACTIVE_QUESTIONS, 10, new Map(), createRng(42), NOW).map((q) => q.id);
    expect(a).toEqual(b);
    expect(new Set(a).size).toBe(10);
  });

  it('denný tréning obsahuje chybné otázky a nové otázky', () => {
    const pool = ACTIVE_QUESTIONS.filter((q) => q.subject === 'bio');
    const srs = new Map<string, SrsState>();
    for (const q of pool.slice(0, 3)) srs.set(q.id, updateSrs(undefined, q.id, false, NOW - 1000));
    const plan = pickDaily({ pool, count: 10, srs, weakTopics: [], focusTopics: [], rng: createRng(1), now: NOW });
    expect(plan.questions).toHaveLength(10);
    expect(plan.composition.review).toBe(3);
    expect(plan.composition.fresh).toBe(7);
    const ids = plan.questions.map((q) => q.id);
    for (const q of pool.slice(0, 3)) expect(ids).toContain(q.id);
  });

  it('opakovanie chýb vracia iba problémové otázky', () => {
    const srs = new Map<string, SrsState>();
    const [w1, w2, ok] = ACTIVE_QUESTIONS;
    srs.set(w1.id, updateSrs(undefined, w1.id, false, NOW));
    srs.set(w2.id, updateSrs(undefined, w2.id, false, NOW));
    srs.set(ok.id, updateSrs(undefined, ok.id, true, NOW));
    const ids = pickReview(ACTIVE_QUESTIONS, 20, srs, NOW).map((q) => q.id);
    expect(ids.sort()).toEqual([w1.id, w2.id].sort());
  });

  it('simulácia má správny počet otázok podľa sekcií a pokrýva viac tém', () => {
    for (const school of SCHOOLS) {
      for (const sim of school.simulations) {
        const qs = pickSimulation(sim, VERIFIED_QUESTIONS, createRng(7));
        const expected = sim.sections.reduce((s, x) => s + x.questionCount, 0);
        expect(qs).toHaveLength(expected);
        expect(new Set(qs.map((q) => q.id)).size).toBe(expected);
        for (const sec of sim.sections) {
          const inSec = qs.filter((q) => q.subject === sec.subject);
          expect(inSec).toHaveLength(sec.questionCount);
          if (sec.topics) expect(inSec.every((q) => sec.topics!.includes(q.topic))).toBe(true);
          expect(new Set(inSec.map((q) => q.topic)).size).toBeGreaterThanOrEqual(Math.min(3, sec.questionCount));
          expect(inSec.every((q) => q.verificationStatus === 'VERIFIED')).toBe(true);
        }
      }
    }
  });
});
