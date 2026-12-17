/**
 * Testovanie 9 – oficiálne testy NIVAM.
 *
 * AUTORSKÉ PRÁVA: testy a kľúče T9 sú dielom NIVAM (vyhlásenie o autorstve: https://www2.nucem.sk/dl/5342/).
 * Bez súhlasu ich je možné rozmnožovať len na didaktické nekomerčné účely na školách. Aplikácia preto
 * NEOBSAHUJE znenie úloh ani kľúče – iba odkazy na oficiálne PDF, celoslovenské priemery z tlačových
 * správ NIVAM a vlastné orientačné zaradenie úloh k témam aplikácie (na odporúčanie, čo precvičiť).
 *
 * Zaradenie úloh k témam urobil autor aplikácie podľa obsahu úloh (stav 17. 12. 2026) – je orientačné.
 */
import type { SubjectId } from './types';

/** Riadny termín T9 2027 (NIVAM): 17. 3. 2027 matematika a SJL; náhradný 7.–8. 4. 2027. */
export const T9_DATE = '2027-03-17';
export const T9_DATE_NOTE = 'Riadny termín Testovania 9 2027: 17. marca 2027 (matematika a slovenský jazyk a literatúra).';

export type T9Test = {
  id: string;
  year: number;
  subject: Extract<SubjectId, 'mat' | 'sjl'>;
  title: string;
  tasks: number;
  minutes: number;
  testUrl: string;
  keyUrl: string;
  /** celoslovenská priemerná úspešnosť v % (tlačová správa NIVAM), ak je známa */
  nationalAverage?: number;
  /** orientačné zaradenie úloh 1–30 k témam aplikácie (null = bez zaradenia) */
  taskTopics?: (string | null)[];
};

const DL = 'https://www2.nucem.sk/dl/';

// 2026 – matematika: zaradenie podľa obsahu úloh 1–30
const MAT_2026 = [
  'mat-statistika', 'mat-percenta', 'mat-rovina', 'mat-rovina', 'mat-cisla', 'mat-rovina', 'mat-pomer', 'mat-statistika', 'mat-cisla', 'mat-pomer',
  'mat-pomer', 'mat-statistika', 'mat-vyrazy', 'mat-statistika', 'mat-rovina', 'mat-rovina', 'mat-telesa', 'jaz-logika', 'mat-rovina', 'mat-rovnice',
  'mat-statistika', 'mat-cisla', 'mat-rovnice', 'mat-rovina', 'mat-pomer', 'mat-telesa', 'mat-vyrazy', 'mat-rovnice', 'mat-cisla', 'mat-telesa',
];
const MAT_2025 = [
  'mat-vyrazy', 'mat-pomer', 'mat-statistika', 'jaz-logika', 'mat-statistika', 'mat-rovina', 'mat-pomer', 'mat-cisla', 'mat-pomer', 'mat-cisla',
  'mat-telesa', 'mat-rovina', 'mat-rovina', 'mat-telesa', 'mat-statistika', 'mat-percenta', 'mat-cisla', 'mat-vyrazy', 'mat-rovnice', 'mat-cisla',
  'mat-rovina', 'jaz-logika', 'mat-rovnice', 'mat-statistika', 'mat-statistika', 'mat-rovina', 'mat-rovina', 'mat-rovnice', 'mat-percenta', 'mat-pomer',
];
const SJL_2026 = [
  'sjl-citanie', 'sjl-citanie', 'sjl-citanie', 'sjl-skladba', 'sjl-pravopis', 'sjl-lexikologia', 'sjl-lexikologia', 'sjl-citanie', 'sjl-citanie', 'sjl-literatura',
  'sjl-tvaroslovie', 'sjl-tvaroslovie', 'sjl-tvaroslovie', 'sjl-tvaroslovie', 'sjl-citanie', 'sjl-citanie', 'sjl-literatura', 'sjl-skladba', 'sjl-tvaroslovie', 'sjl-zvukova',
  'sjl-pravopis', 'sjl-skladba', 'sjl-literatura', 'sjl-pravopis', 'sjl-pravopis', 'sjl-tvaroslovie', 'sjl-citanie', 'sjl-lexikologia', 'sjl-citanie', 'sjl-citanie',
];
const SJL_2025 = [
  'sjl-citanie', 'sjl-citanie', 'sjl-citanie', 'sjl-lexikologia', 'sjl-tvaroslovie', 'sjl-lexikologia', 'sjl-pravopis', 'sjl-citanie', 'sjl-citanie', 'sjl-citanie',
  'sjl-pravopis', 'sjl-pravopis', 'sjl-tvaroslovie', 'sjl-literatura', 'sjl-citanie', 'sjl-citanie', 'sjl-sloh', 'sjl-literatura', 'sjl-tvaroslovie', 'sjl-lexikologia',
  'sjl-pravopis', 'sjl-citanie', 'sjl-tvaroslovie', 'sjl-tvaroslovie', 'sjl-tvaroslovie', 'sjl-skladba', 'sjl-literatura', 'sjl-lexikologia', 'sjl-citanie', 'sjl-tvaroslovie',
];

export const T9_TESTS: T9Test[] = [
  {
    id: 't9-2026-mat', year: 2026, subject: 'mat', title: 'Testovanie 9 2026 – matematika', tasks: 30, minutes: 90,
    testUrl: DL + '6484/Testovanie%209%202026%20%E2%80%93%20test%20z%20matematiky.pdf',
    keyUrl: DL + '6503/K%C4%BE%C3%BA%C4%8D%20spr%C3%A1vnych%20odpoved%C3%AD%20k%20testu%20T9%202026%20%E2%80%93%20matematika.pdf',
    nationalAverage: 55.9, taskTopics: MAT_2026,
  },
  {
    id: 't9-2026-sjl', year: 2026, subject: 'sjl', title: 'Testovanie 9 2026 – slovenský jazyk a literatúra', tasks: 30, minutes: 70,
    testUrl: DL + '6487/Testovanie%209%202026%20%E2%80%93%20test%20zo%20slovensk%C3%A9ho%20jazyka%20a%20literat%C3%BAry.pdf',
    keyUrl: DL + '6502/K%C4%BE%C3%BA%C4%8D%20spr%C3%A1vnych%20odpoved%C3%AD%20k%20testu%20T9%202026%20%E2%80%93%20slovensk%C3%BD%20jazyk%20a%20literat%C3%BAra.pdf',
    nationalAverage: 58.4, taskTopics: SJL_2026,
  },
  {
    id: 't9-2025-mat', year: 2025, subject: 'mat', title: 'Testovanie 9 2025 – matematika', tasks: 30, minutes: 90,
    testUrl: DL + '6179/ZAK24004_S_TZ-RT-Mat-SJ-fA_3311.pdf',
    keyUrl: DL + '6195/K%C4%BE%C3%BA%C4%8D%20spr%C3%A1vnych%20odpoved%C3%AD%20k%20testu%20T9%202025%20%E2%80%93%20matematika.pdf',
    nationalAverage: 57.4, taskTopics: MAT_2025,
  },
  {
    id: 't9-2025-sjl', year: 2025, subject: 'sjl', title: 'Testovanie 9 2025 – slovenský jazyk a literatúra', tasks: 30, minutes: 70,
    testUrl: DL + '6181/ZAK24004_S_TZ-RT-SJL-fA_1005.pdf',
    keyUrl: DL + '6196/K%C4%BE%C3%BA%C4%8D%20spr%C3%A1vnych%20odpoved%C3%AD%20k%20testu%20T9%202025%20%E2%80%93%20slovensk%C3%BD%20jazyk%20a%20literat%C3%BAra.pdf',
    nationalAverage: 60.0, taskTopics: SJL_2025,
  },
  {
    id: 't9-2024-mat', year: 2024, subject: 'mat', title: 'Testovanie 9 2024 – matematika', tasks: 30, minutes: 90,
    testUrl: DL + '5874/ZAK23008_S_TZ-RT-Mat-SJ-fA_1000.pdf',
    keyUrl: DL + '5887/K%C4%BE%C3%BA%C4%8D%20spr%C3%A1vnych%20odpoved%C3%AD%20k%20testu%20T9%202024%20-%20matematika.pdf',
  },
  {
    id: 't9-2024-sjl', year: 2024, subject: 'sjl', title: 'Testovanie 9 2024 – slovenský jazyk a literatúra', tasks: 30, minutes: 70,
    testUrl: DL + '5875/ZAK23008_S_TZ-RT-SJL-fA_2020.pdf',
    keyUrl: DL + '5885/K%C4%BE%C3%BA%C4%8D%20spr%C3%A1vnych%20odpoved%C3%AD%20k%20testu%20T9%202024%20%E2%80%93%20slovensk%C3%BD%20jazyk%20a%20literat%C3%BAra.pdf',
  },
  {
    id: 't9-2023-mat', year: 2023, subject: 'mat', title: 'Testovanie 9 2023 – matematika', tasks: 30, minutes: 90,
    testUrl: DL + '5554/RT-Mat-SJ-fA_1022.pdf',
    keyUrl: DL + '5572/K%C4%BE%C3%BA%C4%8D%20spr%C3%A1vnych%20odpoved%C3%AD%20k%20testu%20T9%202023%20-%20matematika.pdf',
  },
  {
    id: 't9-2023-sjl', year: 2023, subject: 'sjl', title: 'Testovanie 9 2023 – slovenský jazyk a literatúra', tasks: 30, minutes: 70,
    testUrl: DL + '5552/RT-SJL-fA_2111.pdf',
    keyUrl: DL + '5574/K%C4%BE%C3%BA%C4%8D%20spr%C3%A1vnych%20odpoved%C3%AD%20k%20testu%20T9%202023%20%E2%80%93%20slovensk%C3%BD%20jazyk%20a%20literat%C3%BAra.pdf',
  },
];

export const T9_BY_ID = new Map(T9_TESTS.map((t) => [t.id, t]));

/** Prepočet na body SZŠ Záhradnícka 2027/2028: percentuálna úspešnosť / 100 × 20 (na 2 desatinné miesta). */
export function zahradnickaPoints(percent: number): number {
  return Math.round((percent / 100) * 20 * 100) / 100;
}

/** SZŠ Strečnianska (kritériá 2026/2027): úspešnosť aspoň 80 % v KAŽDOM predmete T9 = prijatie bez prijímacej skúšky. */
export const STRECNIANSKA_T9_THRESHOLD = 80;

export function daysUntil(dateIso: string, now = new Date()): number {
  const target = new Date(dateIso + 'T00:00:00');
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}
