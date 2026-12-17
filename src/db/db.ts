/**
 * Lokálne úložisko (IndexedDB). Žiadne dáta neopúšťajú zariadenie.
 *
 * Verzie úložiska (DB_VERSION) sa menia iba pridávaním – migrácia nikdy
 * nemaže existujúce záznamy (história testov, odpovede, opakovanie, hviezdičky).
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { SrsState } from '../lib/srs';
import type { SubjectId } from '../data/types';

export const DB_NAME = 'simona';
export const DB_VERSION = 2;

/** 'unverified' = režim neoverených otázok – nezapočítava sa do pripravenosti ani opakovania */
export type SessionMode = 'training' | 'daily' | 'simulation' | 'review' | 'starred' | 'unverified';

export type SessionAnswer = {
  given: string[];
  correct: boolean;
  answeredAt: number;
  timeMs: number;
};

export type QuestionSnapshot = {
  subject: SubjectId;
  topic: string;
  text: string;
  revision: number;
};

export type Session = {
  id: string;
  mode: SessionMode;
  title: string;
  status: 'in-progress' | 'finished';
  createdAt: number;
  updatedAt: number;
  finishedAt?: number;
  questionIds: string[];
  answers: Record<string, SessionAnswer>;
  currentIndex: number;
  /** okamžitá spätná väzba po každej odpovedi (tréning) – v simulácii false */
  showFeedback: boolean;
  /** kópie znenia otázok – história zostane čitateľná aj po úprave/odstránení otázky */
  snapshots: Record<string, QuestionSnapshot>;
  schoolId?: string;
  simulationId?: string;
  timeLimitSec?: number;
  /** odpracovaný čas (sekundy); počas zatvorenej aplikácie sa nepočíta */
  elapsedSec: number;
  /** body (simulácia) */
  pointsPerQuestion?: Record<string, number>;
  filters?: { subject?: SubjectId; topic?: string; schoolId?: string };
  timedOut?: boolean;
};

export type Attempt = {
  id: string;
  sessionId: string;
  mode: SessionMode;
  questionId: string;
  questionRev: number;
  subject: SubjectId;
  topic: string;
  correct: boolean;
  given: string[];
  answeredAt: number;
  timeMs: number;
};

export type Starred = { questionId: string; starredAt: number };

export type Settings = {
  name: string;
  targetSchoolId: string | null;
  onboarded: boolean;
  dailyCount: number;
  lastBackupAt: number | null;
  createdAt: number;
  /** otázky, pri ktorých žiačka/rodič nahlásil možnú chybu (na kontrolu učiteľom) */
  reportedQuestions: { questionId: string; note: string; at: number }[];
  /** vzhľad: svetlý (predvolený), tmavý alebo podľa systému */
  theme: 'light' | 'dark' | 'system';
};

export const DEFAULT_SETTINGS: Settings = {
  name: 'Simonka',
  targetSchoolId: null,
  onboarded: false,
  dailyCount: 10,
  lastBackupAt: null,
  createdAt: 0,
  reportedQuestions: [],
  theme: 'light',
};

/** Výsledok oficiálneho testu T9, ktorý žiačka riešila podľa PDF a skontrolovala podľa kľúča NIVAM. */
export type T9Result = {
  id: string;
  testId: string;
  status: 'in-progress' | 'finished';
  createdAt: number;
  updatedAt: number;
  finishedAt?: number;
  /** odpracovaný čas v sekundách (časomiera sa počas zatvorenej aplikácie nepočíta) */
  elapsedSec: number;
  /** stav každej úlohy: 'ok' správne, 'bad' nesprávne/nevyriešené, null zatiaľ neoznačené */
  marks: ('ok' | 'bad' | null)[];
};

export interface SimonaDB extends DBSchema {
  kv: { key: string; value: unknown };
  sessions: { key: string; value: Session; indexes: { byStatus: string; byUpdated: number } };
  attempts: { key: string; value: Attempt; indexes: { byQuestion: string; bySession: string; byTime: number } };
  srs: { key: string; value: SrsState };
  starred: { key: string; value: Starred };
  t9Results: { key: string; value: T9Result; indexes: { byTest: string } };
}

let dbPromise: Promise<IDBPDatabase<SimonaDB>> | null = null;

export function getDb(): Promise<IDBPDatabase<SimonaDB>> {
  if (!dbPromise) {
    dbPromise = openDB<SimonaDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        // Migrácie sa pridávajú postupne: if (oldVersion < 2) { ... }
        if (oldVersion < 1) {
          db.createObjectStore('kv');
          const sessions = db.createObjectStore('sessions', { keyPath: 'id' });
          sessions.createIndex('byStatus', 'status');
          sessions.createIndex('byUpdated', 'updatedAt');
          const attempts = db.createObjectStore('attempts', { keyPath: 'id' });
          attempts.createIndex('byQuestion', 'questionId');
          attempts.createIndex('bySession', 'sessionId');
          attempts.createIndex('byTime', 'answeredAt');
          db.createObjectStore('srs', { keyPath: 'questionId' });
          db.createObjectStore('starred', { keyPath: 'questionId' });
        }
        if (oldVersion < 2) {
          // verzia 2 (12/2026): výsledky oficiálnych testov Testovania 9 – iba pridanie, existujúce dáta sa nemenia
          const t9 = db.createObjectStore('t9Results', { keyPath: 'id' });
          t9.createIndex('byTest', 'testId');
        }
      },
      blocking() {
        // nová verzia aplikácie v inej karte – zatvoríme spojenie, aby sa mohla migrovať
        dbPromise?.then((db) => db.close());
        dbPromise = null;
      },
    });
  }
  return dbPromise;
}

/** Iba pre testy – zatvorí spojenie. */
export async function closeDbForTests() {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
}

/** Požiada prehliadač o trvalé úložisko (znižuje riziko vymazania dát v iPadOS). */
export async function requestPersistentStorage(): Promise<boolean | null> {
  try {
    if (navigator.storage?.persist) {
      if (await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  } catch {
    /* nepodporované */
  }
  return null;
}
