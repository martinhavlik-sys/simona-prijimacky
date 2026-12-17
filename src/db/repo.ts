import { getDb, DEFAULT_SETTINGS, type Attempt, type Session, type Settings, type Starred, type T9Result } from './db';
import { updateSrs, type SrsState } from '../lib/srs';
import { isAnswerCorrect } from '../lib/scoring';
import { newId } from '../lib/random';
import type { Question } from '../data/types';

/* ---------- nastavenia ---------- */

export async function getSettings(): Promise<Settings> {
  const db = await getDb();
  const s = (await db.get('kv', 'settings')) as Partial<Settings> | undefined;
  return { ...DEFAULT_SETTINGS, ...(s ?? {}) };
}

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  const db = await getDb();
  const current = await getSettings();
  const next: Settings = { ...current, ...patch };
  if (!next.createdAt) next.createdAt = Date.now();
  await db.put('kv', next, 'settings');
  return next;
}

/* ---------- relácie (testy) ---------- */

export async function saveSession(session: Session): Promise<void> {
  const db = await getDb();
  await db.put('sessions', { ...session, updatedAt: Date.now() });
}

export async function getSession(id: string): Promise<Session | undefined> {
  const db = await getDb();
  return db.get('sessions', id);
}

export async function listSessions(): Promise<Session[]> {
  const db = await getDb();
  const all = await db.getAll('sessions');
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function listInProgress(): Promise<Session[]> {
  const db = await getDb();
  const all = await db.getAllFromIndex('sessions', 'byStatus', 'in-progress');
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteSession(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('sessions', id);
}

/**
 * Zaznamená odpoveď. V tréningu sa hneď uloží pokus aj stav opakovania.
 * V simulácii sa uloží iba do relácie (vyhodnotí sa až po skončení).
 */
export async function answerQuestion(
  session: Session,
  question: Question,
  given: string[],
  timeMs: number,
  now = Date.now(),
): Promise<Session> {
  const correct = isAnswerCorrect(question, given);
  const next: Session = {
    ...session,
    answers: { ...session.answers, [question.id]: { given, correct, answeredAt: now, timeMs } },
    updatedAt: now,
  };
  const db = await getDb();
  if (session.mode === 'simulation') {
    await db.put('sessions', next);
    return next;
  }
  const tx = db.transaction(['sessions', 'attempts', 'srs'], 'readwrite');
  const prevSrs = await tx.objectStore('srs').get(question.id);
  const writes: Promise<unknown>[] = [
    tx.objectStore('sessions').put(next),
    tx.objectStore('attempts').put(makeAttempt(next, question, given, correct, now, timeMs)),
  ];
  // neoverené otázky neovplyvňujú plán opakovania
  if (session.mode !== 'unverified') writes.push(tx.objectStore('srs').put(updateSrs(prevSrs, question.id, correct, now)));
  await Promise.all([...writes, tx.done]);
  return next;
}

function makeAttempt(
  session: Session,
  question: Question,
  given: string[],
  correct: boolean,
  now: number,
  timeMs: number,
): Attempt {
  return {
    id: newId('a'),
    sessionId: session.id,
    mode: session.mode,
    questionId: question.id,
    questionRev: question.revision,
    subject: question.subject,
    topic: question.topic,
    correct,
    given,
    answeredAt: now,
    timeMs,
  };
}

/**
 * Ukončí reláciu. Pri simulácii zapíše všetky odpovede do histórie a opakovania
 * (nezodpovedané otázky sa rátajú ako nesprávne).
 */
export async function finishSession(
  session: Session,
  questionsById: Map<string, Question>,
  opts: { timedOut?: boolean } = {},
  now = Date.now(),
): Promise<Session> {
  const db = await getDb();
  const finished: Session = { ...session, status: 'finished', finishedAt: now, updatedAt: now, timedOut: opts.timedOut };
  if (session.mode !== 'simulation') {
    await db.put('sessions', finished);
    return finished;
  }
  const answers = { ...finished.answers };
  for (const qid of finished.questionIds) {
    if (!answers[qid]) answers[qid] = { given: [], correct: false, answeredAt: now, timeMs: 0 };
  }
  finished.answers = answers;
  const tx = db.transaction(['sessions', 'attempts', 'srs'], 'readwrite');
  const srsStore = tx.objectStore('srs');
  const attemptStore = tx.objectStore('attempts');
  for (const qid of finished.questionIds) {
    const question = questionsById.get(qid);
    if (!question) continue;
    const a = answers[qid];
    await attemptStore.put(makeAttempt(finished, question, a.given, a.correct, a.answeredAt, a.timeMs));
    const prev = await srsStore.get(qid);
    await srsStore.put(updateSrs(prev, qid, a.correct, a.answeredAt));
  }
  await tx.objectStore('sessions').put(finished);
  await tx.done;
  return finished;
}

/* ---------- história a opakovanie ---------- */

export async function getAllAttempts(): Promise<Attempt[]> {
  const db = await getDb();
  return db.getAllFromIndex('attempts', 'byTime');
}

export async function getAllSrs(): Promise<Map<string, SrsState>> {
  const db = await getDb();
  const all = await db.getAll('srs');
  return new Map(all.map((s) => [s.questionId, s]));
}

/* ---------- hviezdičky ---------- */

export async function listStarred(): Promise<Starred[]> {
  const db = await getDb();
  const all = await db.getAll('starred');
  return all.sort((a, b) => b.starredAt - a.starredAt);
}

export async function isStarred(questionId: string): Promise<boolean> {
  const db = await getDb();
  return !!(await db.get('starred', questionId));
}

export async function toggleStar(questionId: string): Promise<boolean> {
  const db = await getDb();
  const existing = await db.get('starred', questionId);
  if (existing) {
    await db.delete('starred', questionId);
    return false;
  }
  await db.put('starred', { questionId, starredAt: Date.now() });
  return true;
}

/* ---------- celé dáta (zálohy) ---------- */

/* ---------- Testovanie 9 ---------- */

export async function listT9Results(): Promise<T9Result[]> {
  const db = await getDb();
  const all = await db.getAll('t9Results');
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveT9Result(r: T9Result): Promise<T9Result> {
  const db = await getDb();
  const next = { ...r, updatedAt: Date.now() };
  await db.put('t9Results', next);
  return next;
}

export async function deleteT9Result(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('t9Results', id);
}

export type AllData = {
  settings: Settings;
  sessions: Session[];
  attempts: Attempt[];
  srs: SrsState[];
  starred: Starred[];
  /** od verzie úložiska 2; staršie zálohy ho nemajú */
  t9Results?: T9Result[];
};

export async function readAllData(): Promise<AllData> {
  const db = await getDb();
  const [settings, sessions, attempts, srs, starred, t9Results] = await Promise.all([
    getSettings(),
    db.getAll('sessions'),
    db.getAll('attempts'),
    db.getAll('srs'),
    db.getAll('starred'),
    db.getAll('t9Results'),
  ]);
  return { settings, sessions, attempts, srs, starred, t9Results };
}

/** Nahradí všetky lokálne dáta (po potvrdení používateľom). Atomicky v jednej transakcii. */
export async function replaceAllData(data: AllData): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['kv', 'sessions', 'attempts', 'srs', 'starred', 't9Results'], 'readwrite');
  await Promise.all([
    tx.objectStore('sessions').clear(),
    tx.objectStore('attempts').clear(),
    tx.objectStore('srs').clear(),
    tx.objectStore('starred').clear(),
    tx.objectStore('t9Results').clear(),
  ]);
  await tx.objectStore('kv').put({ ...DEFAULT_SETTINGS, ...data.settings }, 'settings');
  for (const s of data.sessions) await tx.objectStore('sessions').put(s);
  for (const a of data.attempts) await tx.objectStore('attempts').put(a);
  for (const s of data.srs) await tx.objectStore('srs').put(s);
  for (const s of data.starred) await tx.objectStore('starred').put(s);
  for (const r of data.t9Results ?? []) await tx.objectStore('t9Results').put(r);
  await tx.done;
}

export async function clearAllData(): Promise<void> {
  await replaceAllData({ settings: { ...DEFAULT_SETTINGS }, sessions: [], attempts: [], srs: [], starred: [], t9Results: [] });
}
