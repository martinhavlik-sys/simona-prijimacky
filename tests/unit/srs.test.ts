import { describe, expect, it } from 'vitest';
import { DAY_MS, isDue, isProblem, updateSrs, reviewPriority } from '../../src/lib/srs';

const NOW = Date.UTC(2026, 10, 3, 12);

describe('opakovanie (Leitner)', () => {
  it('správna odpoveď na novú otázku posunie do boxu 2 s opakovaním o 3 dni', () => {
    const s = updateSrs(undefined, 'q1', true, NOW);
    expect(s.box).toBe(2);
    expect(s.dueAt).toBe(NOW + 3 * DAY_MS);
    expect(isProblem(s)).toBe(false);
  });
  it('chyba vráti otázku do boxu 1 a je hneď na opakovanie', () => {
    let s = updateSrs(undefined, 'q1', true, NOW);
    s = updateSrs(s, 'q1', false, NOW + DAY_MS);
    expect(s.box).toBe(1);
    expect(isDue(s, NOW + DAY_MS)).toBe(true);
    expect(isProblem(s)).toBe(true);
  });
  it('po chybe otázka zostáva problémová, kým nie je zvládnutá (box 3)', () => {
    let s = updateSrs(undefined, 'q1', false, NOW);
    s = updateSrs(s, 'q1', true, NOW + DAY_MS); // box 2
    expect(isProblem(s)).toBe(true);
    s = updateSrs(s, 'q1', true, NOW + 5 * DAY_MS); // box 3
    expect(isProblem(s)).toBe(false);
  });
  it('box je maximálne 5', () => {
    let s = updateSrs(undefined, 'q1', true, NOW);
    for (let i = 0; i < 10; i++) s = updateSrs(s, 'q1', true, NOW + i * DAY_MS);
    expect(s.box).toBe(5);
  });
  it('priorita: čerstvá chyba > stará správna odpoveď', () => {
    const wrong = updateSrs(undefined, 'a', false, NOW);
    const ok = updateSrs(undefined, 'b', true, NOW - 10 * DAY_MS);
    expect(reviewPriority(wrong, NOW)).toBeGreaterThan(reviewPriority(ok, NOW));
  });
});
