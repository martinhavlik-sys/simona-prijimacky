/**
 * Inteligentné opakovanie – jednoduchý deterministický Leitnerov systém.
 *
 * Každá otázka má „priečinok“ (box) 0–5:
 *   0 = ešte nezodpovedaná
 *   správna odpoveď => box + 1 (z 0 rovno na 2), ďalšie opakovanie o INTERVAL_DAYS[box] dní
 *   nesprávna odpoveď => box = 1, otázka je na opakovanie hneď (v ďalšom tréningu)
 * Otázka v boxe >= 3 sa považuje za zvládnutú.
 */

export const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30] as const;
export const MASTERED_BOX = 3;
export const DAY_MS = 24 * 60 * 60 * 1000;

export type SrsState = {
  questionId: string;
  box: number;
  dueAt: number;
  lastAnsweredAt: number;
  timesCorrect: number;
  timesWrong: number;
  lastCorrect: boolean;
};

export function initialSrs(questionId: string): SrsState {
  return { questionId, box: 0, dueAt: 0, lastAnsweredAt: 0, timesCorrect: 0, timesWrong: 0, lastCorrect: false };
}

export function updateSrs(prev: SrsState | undefined, questionId: string, correct: boolean, now: number): SrsState {
  const s = prev ?? initialSrs(questionId);
  if (correct) {
    const box = s.box === 0 ? 2 : Math.min(s.box + 1, 5);
    return {
      ...s,
      box,
      dueAt: now + INTERVAL_DAYS[box] * DAY_MS,
      lastAnsweredAt: now,
      timesCorrect: s.timesCorrect + 1,
      lastCorrect: true,
    };
  }
  return {
    ...s,
    box: 1,
    dueAt: now,
    lastAnsweredAt: now,
    timesWrong: s.timesWrong + 1,
    lastCorrect: false,
  };
}

/** Je otázka problematická (patrí do „Opakovania chýb“)? */
export function isProblem(s: SrsState): boolean {
  return s.timesWrong > 0 && (!s.lastCorrect || s.box < MASTERED_BOX);
}

export function isDue(s: SrsState, now: number): boolean {
  return s.box > 0 && s.dueAt <= now;
}

/**
 * Priorita na opakovanie – vyššie číslo = skôr.
 * Kombinuje chybovosť, poslednú chybu a dobu po termíne opakovania.
 */
export function reviewPriority(s: SrsState, now: number): number {
  const attempts = s.timesCorrect + s.timesWrong;
  const errorRate = attempts ? s.timesWrong / attempts : 0;
  const overdueDays = Math.max(0, (now - s.dueAt) / DAY_MS);
  return (s.lastCorrect ? 0 : 2) + errorRate * 2 + Math.min(overdueDays, 30) / 10 + (5 - s.box) * 0.1;
}
