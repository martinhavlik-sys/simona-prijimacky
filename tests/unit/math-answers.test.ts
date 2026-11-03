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
