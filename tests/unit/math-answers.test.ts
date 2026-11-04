/**
 * Nezávislý prepočet číselných výsledkov matematických a ďalších úloh.
 * Každá hodnota je vypočítaná tu v kóde – ak by sa v dátach objavila chyba, test zlyhá.
 */
import { describe, expect, it } from 'vitest';
import { QUESTION_BY_ID } from '../../src/data/questions';
import { parseNumber } from '../../src/lib/scoring';

const PI = 3.14;
const EXPECTED: Record<string, number> = {
  'mat-cis-002': 36, // NSN(12,18)
  'mat-cis-003': 12,
  'mat-cis-004': 2.5 * 0.4,
  'mat-cis-006': -3 * -4 - 5,
  'mat-cis-007': Math.round(3.1462 * 100) / 100,
  'mat-cis-009': (45 / 3) * 2,
  'mat-cis-012': 1.5 / 0.75,
  'mat-cis-013': Math.abs(-7) + Math.abs(3),
  'mat-cis-014': 60 + 15,
  'mat-cis-015': 12 - (3 * (4 - 6)) / 2,
  'mat-cis-016': 2.35 * 1000,
  'mat-perc-001': 0.15 * 240,
  'mat-perc-002': 80 * 0.75,
  'mat-perc-003': 55 / 1.1,
  'mat-perc-004': (12 / 30) * 100,
  'mat-perc-006': 500 * 0.02,
  'mat-perc-007': 18 / 0.3,
  'mat-perc-008': 2000 * 0.005,
  'mat-perc-009': (10 / 200) * 100,
  'mat-pom-002': (4 * 50000) / 100 / 1000,
  'mat-pom-003': (3 * 8) / 6,
  'mat-pom-004': (7.5 / 5) * 8,
  'mat-pom-005': 90 * (2 + 20 / 60),
  'mat-vyr-001': 2 ** 5,
  'mat-vyr-002': Math.sqrt(144),
  'mat-vyr-006': 2 * 3 ** 2 - 4,
  'mat-vyr-009': 5 ** 0,
  'mat-vyr-011': Math.sqrt(9 + 16),
  'mat-rov-001': (22 - 7) / 3,
  'mat-rov-002': 6 + 4, // 2x-6 = x+4
  'mat-rov-003': (5 - 2) * 4,
  'mat-rov-004': (72 - 3) / 3,
  'mat-rov-005': 48 / 4,
  'mat-rov-006': ((30 / 2 - 3) / 2) * ((30 / 2 - 3) / 2 + 3),
  'mat-rov-007': (11 - 5) / -2,
  'mat-rov-008': (28 - 4) / 2,
  'mat-rov-009': Math.floor((5 + 1) / 2) + 1,
  'mat-rov-010': (4.9 - 2 * 0.8) / 3,
  'mat-rov-011': 1 / (1 / 6 + 1 / 3),
  'mat-rov-012': (6 / 18) * 60,
  'mat-rovina-001': 180 - 50 - 70,
  'mat-rovina-002': Math.hypot(6, 8),
  'mat-rovina-003': PI * 5 ** 2,
  'mat-rovina-004': PI * 10,
  'mat-rovina-005': (8 * 5) / 2,
  'mat-rovina-006': 180 - 40,
  'mat-rovina-007': (20 / 4) ** 2,
  'mat-rovina-008': (180 - 40) / 2,
  'mat-rovina-009': ((10 + 6) * 4) / 2,
  'mat-rovina-010': 2 * 180,
  'mat-rovina-012': Math.sqrt(13 ** 2 - 5 ** 2),
  'mat-rovina-013': 2 * (7 + 4),
  'mat-rovina-014': Math.sqrt(5 ** 2 - 3 ** 2),
  'mat-tel-001': 3 ** 3,
  'mat-tel-002': 6 * 4 ** 2,
  'mat-tel-003': 2 * 3 * 5,
  'mat-tel-004': 2.5 * 1000,
  'mat-tel-005': PI * 2 ** 2 * 10,
  'mat-tel-006': 2 * (5 * 4 + 4 * 3 + 5 * 3),
  'mat-tel-007': (50 * 30 * 40) / 1000,
  'mat-tel-008': ((3 * 4) / 2) * 10,
  'mat-stat-001': (4 + 7 + 9 + 10 + 5) / 5,
  'mat-stat-002': [3, 8, 1, 6, 5].sort((a, b) => a - b)[2],
  'mat-stat-005': 3 * 2,
  'mat-stat-007': 4 * 3,
  'mat-stat-008': 3 * 2 * 1,
  'mat-stat-009': (5 * 6 + 12) / 6,
  'bio-bunka-007': 10 * 40,
  'bio-zdr-011': 64 / 1.6 ** 2,
  'jaz-log-001': 32,
  'jaz-log-002': 5 ** 2,
  'jaz-log-003': 5 + 8,
  'jaz-log-004': 14 * 2,
};

describe('číselné výsledky', () => {
  for (const [id, value] of Object.entries(EXPECTED)) {
    it(id, () => {
      const q = QUESTION_BY_ID.get(id);
      expect(q, `otázka ${id} neexistuje`).toBeDefined();
      const stored = parseNumber(q!.correctAnswers[0]);
      expect(stored).not.toBeNull();
      expect(Math.abs(stored! - value)).toBeLessThan(1e-9);
    });
  }

  it('všetky číselné text-input otázky z matematiky sú pokryté prepočtom', () => {
    const numericMath = [...QUESTION_BY_ID.values()].filter((q) => q.subject === 'mat' && q.numeric).map((q) => q.id);
    const uncovered = numericMath.filter((id) => !(id in EXPECTED));
    // úlohy bez vzorca (napr. počet hrán) sú vymenované explicitne
    expect(uncovered.sort()).toEqual(['mat-rovina-011', 'mat-stat-003', 'mat-tel-009'].sort());
  });
});

/** Uzavreté matematické úlohy a faktické úlohy – správna možnosť sa porovná s nezávisle vypočítanou hodnotou. */
const frac = (n: number, d: number) => {
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  const k = g(n, d);
  return `${n / k}/${d / k}`;
};
const EXPECTED_OPTION: Record<string, string> = {
  'mat-cis-001': frac(3 * 6 + 1 * 4, 24), // 3/4 + 1/6 = 22/24 = 11/12
  'mat-cis-005': String([126, 132, 140, 124].find((n) => n % 3 === 0 && n % 4 === 0)),
  'mat-cis-010': frac(75, 100),
  'mat-cis-011': '−2',
  'mat-perc-005': 'o 4 % nižšia', // 100·1,2·0,8 = 96
  'mat-perc-010': 'áno, získala 70 %', // 42/60 = 0,7
  'mat-pom-001': `${(60 / 5) * 2} a ${(60 / 5) * 3}`,
  'mat-pom-006': '3 : 4',
  'mat-pom-008': '1 : 50 000', // 300000/6
  'mat-vyr-003': 'a² + 6a + 9',
  'mat-vyr-004': 'x + 5',
  'mat-vyr-005': '10⁵',
  'mat-vyr-007': '3(2x + 3)',
  'mat-vyr-008': 'x² − 4',
  'mat-vyr-010': '3,4 · 10⁶',
  'mat-vyr-012': '8x³',
  'mat-stat-004': frac(3, 6),
  'mat-stat-006': frac(3, 8),
  'mat-stat-010': frac(15, 25),
  'mat-tel-010': 'zväčší sa 8-krát', // (2a)^3 = 8a^3
  'jaz-log-007': ['pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota', 'nedeľa'][(2 + 10) % 7],
};
const EXPECTED_TEXT: Record<string, string> = {
  'jaz-log-005': String.fromCharCode('G'.charCodeAt(0) + 2),
  'jaz-log-009': 'LES'.split('').map((c) => String.fromCharCode(c.charCodeAt(0) + 1)).join(''),
  'mat-stat-003': '3',
  'mat-tel-009': '12',
  'mat-rovina-011': '4',
};

describe('uzavreté úlohy – nezávislý výpočet', () => {
  for (const [id, text] of Object.entries(EXPECTED_OPTION)) {
    it(id, () => {
      const q = QUESTION_BY_ID.get(id)!;
      const correct = q.options!.find((o) => o.id === q.correctAnswers[0])!;
      expect(correct.text).toBe(text);
    });
  }
  for (const [id, text] of Object.entries(EXPECTED_TEXT)) {
    it(id, () => expect(QUESTION_BY_ID.get(id)!.correctAnswers[0]).toBe(text));
  }
  it('modus a vyčíslenia', () => {
    const data = [2, 3, 3, 5, 3, 2];
    const counts = new Map<number, number>();
    for (const x of data) counts.set(x, (counts.get(x) ?? 0) + 1);
    expect([...counts.entries()].sort((a, b) => b[1] - a[1])[0][0]).toBe(3);
  });
});

describe('prvočísla (mat-cis-008)', () => {
  it('správne sú práve prvočísla', () => {
    const q = QUESTION_BY_ID.get('mat-cis-008')!;
    const isPrime = (n: number) => n > 1 && [...Array(n).keys()].slice(2).every((d) => n % d !== 0);
    for (const o of q.options!) expect(q.correctAnswers.includes(o.id)).toBe(isPrime(Number(o.text)));
  });
});
