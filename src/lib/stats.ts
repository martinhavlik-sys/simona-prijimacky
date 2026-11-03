/**
 * Štatistiky z histórie odpovedí. Úspešnosť v tréningu NIE JE pravdepodobnosť prijatia.
 */
import type { Attempt, Session } from '../db/db';
import type { SubjectId } from '../data/types';
import { dayKey } from './random';

export type TopicStat = {
  topic: string;
  subject: SubjectId;
  attempts: number;
  correct: number;
  accuracy: number; // 0–1
  /** úspešnosť z posledných 10 odpovedí – citlivejšia na zlepšenie */
  recentAccuracy: number;
  lastAt: number;
};

export function topicStats(attempts: Attempt[]): TopicStat[] {
  const map = new Map<string, Attempt[]>();
  for (const a of attempts) {
    const list = map.get(a.topic) ?? [];
    list.push(a);
    map.set(a.topic, list);
  }
  return [...map.entries()].map(([topic, list]) => {
    const sorted = list.slice().sort((a, b) => a.answeredAt - b.answeredAt);
    const correct = sorted.filter((a) => a.correct).length;
    const recent = sorted.slice(-10);
    return {
      topic,
      subject: sorted[0].subject,
      attempts: sorted.length,
      correct,
      accuracy: correct / sorted.length,
      recentAccuracy: recent.filter((a) => a.correct).length / recent.length,
      lastAt: sorted[sorted.length - 1].answeredAt,
    };
  });
}

/** Slabé témy: aspoň 3 odpovede a nedávna úspešnosť pod 70 %, od najslabšej. */
export function weakTopics(stats: TopicStat[], minAttempts = 3, threshold = 0.7): TopicStat[] {
  return stats
    .filter((s) => s.attempts >= minAttempts && s.recentAccuracy < threshold)
    .sort((a, b) => a.recentAccuracy - b.recentAccuracy || b.attempts - a.attempts);
}

export type SubjectStat = { subject: SubjectId; attempts: number; correct: number; accuracy: number };

export function subjectStats(attempts: Attempt[]): SubjectStat[] {
  const map = new Map<SubjectId, { attempts: number; correct: number }>();
  for (const a of attempts) {
    const s = map.get(a.subject) ?? { attempts: 0, correct: 0 };
    s.attempts++;
    if (a.correct) s.correct++;
    map.set(a.subject, s);
  }
  return [...map.entries()].map(([subject, s]) => ({ subject, ...s, accuracy: s.correct / s.attempts }));
}

export type DayStat = { day: string; attempts: number; correct: number; accuracy: number };

/** Časový vývoj po dňoch (posledných `days` dní s aktivitou). */
export function dailyTimeline(attempts: Attempt[], days = 30): DayStat[] {
  const map = new Map<string, { attempts: number; correct: number }>();
  for (const a of attempts) {
    const k = dayKey(new Date(a.answeredAt));
    const s = map.get(k) ?? { attempts: 0, correct: 0 };
    s.attempts++;
    if (a.correct) s.correct++;
    map.set(k, s);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-days)
    .map(([day, s]) => ({ day, ...s, accuracy: s.correct / s.attempts }));
}

export type MistakeStat = { questionId: string; wrong: number; total: number; lastWrongAt: number };

/** Najčastejšie chyby – otázky s najviac nesprávnymi odpoveďami. */
export function frequentMistakes(attempts: Attempt[], limit = 10): MistakeStat[] {
  const map = new Map<string, MistakeStat>();
  for (const a of attempts) {
    const s = map.get(a.questionId) ?? { questionId: a.questionId, wrong: 0, total: 0, lastWrongAt: 0 };
    s.total++;
    if (!a.correct) {
      s.wrong++;
      s.lastWrongAt = Math.max(s.lastWrongAt, a.answeredAt);
    }
    map.set(a.questionId, s);
  }
  return [...map.values()]
    .filter((s) => s.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong || b.lastWrongAt - a.lastWrongAt)
    .slice(0, limit);
}

/** Počet po sebe idúcich dní s tréningom (končiac dnes alebo včera). */
export function streakDays(attempts: Attempt[], now = new Date()): number {
  const days = new Set(attempts.map((a) => dayKey(new Date(a.answeredAt))));
  let streak = 0;
  const d = new Date(now);
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export type SectionResult = {
  subject: SubjectId;
  total: number;
  correct: number;
  points: number;
  maxPoints: number;
};

/** Výsledok relácie, pri simulácii aj po sekciách (predmetoch) s bodmi. */
export function sessionResult(session: Session) {
  const sections = new Map<SubjectId, SectionResult>();
  let correct = 0;
  let points = 0;
  let maxPoints = 0;
  for (const qid of session.questionIds) {
    const snap = session.snapshots[qid];
    const subject = snap?.subject ?? 'sjl';
    const ppq = session.pointsPerQuestion?.[qid] ?? 1;
    const sec = sections.get(subject) ?? { subject, total: 0, correct: 0, points: 0, maxPoints: 0 };
    sec.total++;
    sec.maxPoints += ppq;
    maxPoints += ppq;
    if (session.answers[qid]?.correct) {
      sec.correct++;
      sec.points += ppq;
      correct++;
      points += ppq;
    }
    sections.set(subject, sec);
  }
  const answered = session.questionIds.filter((id) => session.answers[id]?.given.length).length;
  return { total: session.questionIds.length, answered, correct, points, maxPoints, sections: [...sections.values()] };
}
