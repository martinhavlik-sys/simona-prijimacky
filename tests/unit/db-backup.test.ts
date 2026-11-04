/**
 * IndexedDB, priebežné ukladanie, obnovenie rozpracovaného testu, zálohy a „aktualizácia“ (nové otvorenie DB).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { closeDbForTests } from '../../src/db/db';
import {
  answerQuestion, finishSession, getAllAttempts, getAllSrs, getSession, getSettings, listInProgress,
  saveSession, saveSettings, toggleStar, listStarred,
} from '../../src/db/repo';
import { createBackup, needsBackupReminder, restoreBackup, validateBackup } from '../../src/db/backup';
import { createSession, createSimulationSession } from '../../src/lib/sessions';
import { ACTIVE_QUESTIONS, QUESTION_BY_ID } from '../../src/data/questions';
import { SCHOOLS } from '../../src/data/schools';

beforeEach(async () => {
  await closeDbForTests();
  globalThis.indexedDB = new IDBFactory();
});

const qs = ACTIVE_QUESTIONS.filter((q) => q.type === 'single-choice').slice(0, 5);

describe('lokálne úložisko', () => {
  it('tréning: odpoveď sa hneď uloží do relácie, histórie aj opakovania', async () => {
    let s = createSession({ mode: 'training', title: 'T', questions: qs });
    await saveSession(s);
    s = await answerQuestion(s, qs[0], qs[0].correctAnswers, 1200);
    s = await answerQuestion(s, qs[1], ['zzz'], 800);
    const stored = await getSession(s.id);
    expect(Object.keys(stored!.answers)).toHaveLength(2);
    expect(stored!.answers[qs[0].id].correct).toBe(true);
    expect(stored!.answers[qs[1].id].correct).toBe(false);
    expect(await getAllAttempts()).toHaveLength(2);
    const srs = await getAllSrs();
    expect(srs.get(qs[1].id)!.timesWrong).toBe(1);
  });

  it('rozpracovaný test sa dá po „zatvorení aplikácie“ obnoviť', async () => {
    let s = createSession({ mode: 'training', title: 'T', questions: qs });
    await saveSession(s);
    s = await answerQuestion(s, qs[0], qs[0].correctAnswers, 1000);
    await saveSession({ ...s, currentIndex: 1 });
    await closeDbForTests(); // simulácia zatvorenia aplikácie
    const open = await listInProgress();
    expect(open).toHaveLength(1);
    expect(open[0].currentIndex).toBe(1);
    expect(open[0].answers[qs[0].id]).toBeDefined();
  });

  it('simulácia: odpovede sa do histórie zapíšu až po ukončení; nezodpovedané = nesprávne', async () => {
    const school = SCHOOLS[0];
    const sim = school.simulations[1];
    let s = createSimulationSession({ schoolId: school.id, sim, questions: qs });
    await saveSession(s);
    s = await answerQuestion(s, qs[0], qs[0].correctAnswers, 1000);
    expect(await getAllAttempts()).toHaveLength(0);
    const fin = await finishSession(s, QUESTION_BY_ID);
    expect(fin.status).toBe('finished');
    const attempts = await getAllAttempts();
    expect(attempts).toHaveLength(qs.length);
    expect(attempts.filter((a) => a.correct)).toHaveLength(1);
  });

  it('hviezdičky', async () => {
    expect(await toggleStar('bio-obeh-001')).toBe(true);
    expect((await listStarred()).map((s) => s.questionId)).toEqual(['bio-obeh-001']);
    expect(await toggleStar('bio-obeh-001')).toBe(false);
    expect(await listStarred()).toHaveLength(0);
  });

  it('opätovné otvorenie DB (aktualizácia aplikácie) zachová výsledky', async () => {
    await saveSettings({ targetSchoolId: 'gfgl-hronska', onboarded: true });
    let s = createSession({ mode: 'training', title: 'T', questions: qs });
    await saveSession(s);
    s = await answerQuestion(s, qs[0], qs[0].correctAnswers, 1000);
    await closeDbForTests();
    expect((await getSettings()).targetSchoolId).toBe('gfgl-hronska');
    expect(await getAllAttempts()).toHaveLength(1);
  });
});

describe('zálohy', () => {
  async function seed() {
    await saveSettings({ name: 'Simonka', targetSchoolId: 'szs-strecnianska', onboarded: true });
    let s = createSession({ mode: 'training', title: 'T', questions: qs });
    await saveSession(s);
    for (const q of qs) s = await answerQuestion(s, q, q.correctAnswers, 500);
    await toggleStar(qs[2].id);
  }

  it('export → vymazanie → import obnoví všetky dáta', async () => {
    await seed();
    const backup = await createBackup();
    const text = JSON.stringify(backup);
    globalThis.indexedDB = new IDBFactory(); // „iPadOS vymazal dáta“
    await closeDbForTests();
    expect(await getAllAttempts()).toHaveLength(0);
    const v = await validateBackup(text);
    expect(v.ok).toBe(true);
    if (!v.ok) return;
    await restoreBackup(v.backup);
    expect(await getAllAttempts()).toHaveLength(qs.length);
    expect((await listStarred()).map((x) => x.questionId)).toEqual([qs[2].id]);
    expect((await getSettings()).targetSchoolId).toBe('szs-strecnianska');
  });

  it('odmietne poškodenú alebo cudziu zálohu', async () => {
    await seed();
    const backup = await createBackup();
    const tampered = { ...backup, data: { ...backup.data, attempts: backup.data.attempts.slice(1) } };
    expect((await validateBackup(JSON.stringify(tampered))).ok).toBe(false);
    expect((await validateBackup('nie je json')).ok).toBe(false);
    expect((await validateBackup(JSON.stringify({ app: 'iná' }))).ok).toBe(false);
    expect((await validateBackup(JSON.stringify({ ...backup, backupFormat: 99 }))).ok).toBe(false);
  });

  it('pripomienka zálohy', () => {
    const now = Date.UTC(2026, 10, 3);
    expect(needsBackupReminder(null, 5, now)).toBe(false);
    expect(needsBackupReminder(null, 20, now)).toBe(true);
    expect(needsBackupReminder(now - 2 * 86400000, 20, now)).toBe(false);
    expect(needsBackupReminder(now - 8 * 86400000, 20, now)).toBe(true);
  });
});

describe('kompatibilita s predchádzajúcou verziou a režim neoverených otázok', () => {
  it('nastavenia z verzie 1.0 (bez theme/reportedQuestions) sa načítajú s predvolenými hodnotami', async () => {
    const { getDb } = await import('../../src/db/db');
    const db = await getDb();
    await db.put('kv', { name: 'Simonka', targetSchoolId: 'szs-strecnianska', onboarded: true, dailyCount: 10, lastBackupAt: null, createdAt: 1 }, 'settings');
    const s = await getSettings();
    expect(s.theme).toBe('light');
    expect(s.reportedQuestions).toEqual([]);
    expect(s.targetSchoolId).toBe('szs-strecnianska');
  });

  it('odpoveď v režime neoverených otázok sa uloží, ale nezmení plán opakovania', async () => {
    let s = createSession({ mode: 'unverified', title: 'N', questions: qs });
    await saveSession(s);
    s = await answerQuestion(s, qs[0], ['zzz'], 500);
    expect(await getAllAttempts()).toHaveLength(1);
    expect((await getAllSrs()).size).toBe(0);
  });
});
