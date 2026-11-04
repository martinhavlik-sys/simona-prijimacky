/** Spúšťanie testov – vytvorí reláciu, uloží ju a vráti jej ID. */
import { VERIFIED_QUESTIONS, UNVERIFIED_QUESTIONS, QUESTION_BY_ID } from '../data/questions';
import { findSimulation, SCHOOL_BY_ID } from '../data/schools';
import { SUBJECTS, subjectName, topicName } from '../data/subjects';
import type { Question, SubjectId } from '../data/types';
import { saveSession } from '../db/repo';
import type { AppData } from './AppContext';
import { createRng, dayKey, hashString } from '../lib/random';
import { pickDaily, pickReview, pickSimulation, pickTraining } from '../lib/selection';
import { createSession, createSimulationSession } from '../lib/sessions';
import { topicStats, weakTopics } from '../lib/stats';

export function schoolPool(schoolId: string | null): Question[] {
  const school = schoolId ? SCHOOL_BY_ID.get(schoolId) : undefined;
  if (!school) return VERIFIED_QUESTIONS.filter((q) => q.subject === 'sjl' || q.subject === 'bio');
  return VERIFIED_QUESTIONS.filter((q) => school.examSubjects.includes(q.subject));
}

export async function startTraining(args: {
  data: AppData;
  subject?: SubjectId;
  topic?: string;
  schoolId?: string | null;
  count: number;
}): Promise<string> {
  let pool: Question[];
  let title: string;
  if (args.topic) {
    pool = VERIFIED_QUESTIONS.filter((q) => q.topic === args.topic);
    title = topicName(args.topic);
  } else if (args.subject) {
    pool = VERIFIED_QUESTIONS.filter((q) => q.subject === args.subject);
    title = subjectName(args.subject);
  } else {
    pool = schoolPool(args.schoolId ?? null);
    title = 'Mix podľa cieľovej školy';
  }
  const rng = createRng(hashString(String(Date.now())));
  const questions = pickTraining(pool, args.count, args.data.srs, rng, Date.now());
  const session = createSession({
    mode: 'training',
    title,
    questions,
    filters: { subject: args.subject, topic: args.topic, schoolId: args.schoolId ?? undefined },
  });
  await saveSession(session);
  return session.id;
}

export function planDaily(data: AppData, schoolId: string | null, count: number) {
  const pool = schoolPool(schoolId);
  const school = schoolId ? SCHOOL_BY_ID.get(schoolId) : undefined;
  const weak = weakTopics(topicStats(data.attempts)).filter((t) => pool.some((q) => q.topic === t.topic));
  return pickDaily({
    pool,
    count,
    srs: data.srs,
    weakTopics: weak.slice(0, 3),
    focusTopics: school?.focusTopics ?? [],
    rng: createRng(hashString(dayKey() + '|' + (schoolId ?? ''))),
    now: Date.now(),
  });
}

export async function startDaily(data: AppData, schoolId: string | null, count: number): Promise<string> {
  const plan = planDaily(data, schoolId, count);
  const session = createSession({ mode: 'daily', title: 'Dnešný tréning', questions: plan.questions, filters: { schoolId: schoolId ?? undefined } });
  await saveSession(session);
  return session.id;
}

export async function startReview(data: AppData, count = 15, questionIds?: string[]): Promise<string | null> {
  let questions: Question[];
  if (questionIds) {
    questions = questionIds.map((id) => QUESTION_BY_ID.get(id)).filter((q): q is Question => !!q && q.status === 'active' && q.verificationStatus === 'VERIFIED');
  } else {
    questions = pickReview(VERIFIED_QUESTIONS, count, data.srs, Date.now());
  }
  if (!questions.length) return null;
  const session = createSession({ mode: 'review', title: 'Opakovanie chýb', questions });
  await saveSession(session);
  return session.id;
}

export async function startStarred(data: AppData): Promise<string | null> {
  const questions = data.starred
    .map((s) => QUESTION_BY_ID.get(s.questionId))
    .filter((q): q is Question => !!q && q.status === 'active' && q.verificationStatus !== 'REJECTED');
  if (!questions.length) return null;
  const rng = createRng(hashString(String(Date.now())));
  const session = createSession({ mode: 'starred', title: 'Moje označené otázky', questions: pickTraining(questions, questions.length, new Map(), rng, Date.now()) });
  await saveSession(session);
  return session.id;
}

export async function startSimulation(simId: string): Promise<string> {
  const found = findSimulation(simId);
  if (!found) throw new Error('Simulácia neexistuje');
  const rng = createRng(hashString(simId + Date.now()));
  const questions = pickSimulation(found.sim, VERIFIED_QUESTIONS, rng);
  const session = createSimulationSession({ schoolId: found.school.id, sim: found.sim, questions });
  await saveSession(session);
  return session.id;
}

/**
 * Samostatný režim „Neoverené otázky“ – otázky bez dostatočného overenia podľa zdroja.
 * Výsledky sa ukladajú, ale nezapočítavajú sa do štatistík pripravenosti ani do opakovania.
 */
export async function startUnverified(subject: SubjectId | undefined, count: number): Promise<string | null> {
  const pool = UNVERIFIED_QUESTIONS.filter((q) => !subject || q.subject === subject);
  if (!pool.length) return null;
  const rng = createRng(hashString(String(Date.now())));
  const questions = pickTraining(pool, count, new Map(), rng, Date.now());
  const session = createSession({ mode: 'unverified', title: 'Neoverené otázky', questions, filters: { subject } });
  await saveSession(session);
  return session.id;
}

export const SUBJECT_IDS = SUBJECTS.map((s) => s.id);
