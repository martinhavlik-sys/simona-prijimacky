import { describe, expect, it, beforeEach } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { openDB } from 'idb';
import { daysUntil, T9_TESTS, zahradnickaPoints } from '../../src/data/t9';
import { topicSubject } from '../../src/data/subjects';
import { VERIFIED_QUESTIONS } from '../../src/data/questions';
import { closeDbForTests, DB_NAME } from '../../src/db/db';
import { getAllAttempts, getSettings, listT9Results, readAllData, saveT9Result } from '../../src/db/repo';
import { createBackup, restoreBackup, validateBackup } from '../../src/db/backup';

describe('Testovanie 9 – dáta', () => {
  it('každý test má 30 úloh, https odkazy na NIVAM a platné témy', () => {
    expect(T9_TESTS.length).toBeGreaterThanOrEqual(8);
    for (const t of T9_TESTS) {
      expect(t.tasks).toBe(30);
      expect(t.minutes).toBe(t.subject === 'mat' ? 90 : 70);
      expect(t.testUrl).toMatch(/^https:\/\/www2\.nucem\.sk\/dl\//);
      expect(t.keyUrl).toMatch(/^https:\/\/www2\.nucem\.sk\/dl\//);
      if (t.taskTopics) {
        expect(t.taskTopics).toHaveLength(30);
        for (const topic of t.taskTopics) {
          if (!topic) continue;
          expect(topicSubject(topic), `${t.id}: ${topic}`).toBeDefined();
          // väčšina tém musí mať overené otázky na precvičenie (výnimky UI zobrazí ako „zatiaľ bez overených otázok“)
          if (!VERIFIED_QUESTIONS.some((q) => q.topic === topic)) expect(['sjl-sloh'], topic).toContain(topic);
        }
      }
    }
    expect(new Set(T9_TESTS.map((t) => t.id)).size).toBe(T9_TESTS.length);
  });

  it('prepočet bodov SZŠ Záhradnícka (úspešnosť / 100 × 20)', () => {
    expect(zahradnickaPoints(100)).toBe(20);
    expect(zahradnickaPoints(56.7)).toBe(11.34);
    expect(zahradnickaPoints(0)).toBe(0);
  });

  it('odpočet dní do T9', () => {
    expect(daysUntil('2027-03-17', new Date(2026, 11, 17))).toBe(90);
  });
});

describe('Testovanie 9 – úložisko a migrácia', () => {
  beforeEach(async () => {
    await closeDbForTests();
    globalThis.indexedDB = new IDBFactory();
  });

  it('migrácia z verzie úložiska 1 zachová existujúce výsledky a pridá T9', async () => {
    // databáza v tvare verzie 1 (pred touto zmenou) s jedným pokusom a nastaveniami
    const v1 = await openDB(DB_NAME, 1, {
      upgrade(db) {
        db.createObjectStore('kv');
        const s = db.createObjectStore('sessions', { keyPath: 'id' });
        s.createIndex('byStatus', 'status');
        s.createIndex('byUpdated', 'updatedAt');
        const a = db.createObjectStore('attempts', { keyPath: 'id' });
        a.createIndex('byQuestion', 'questionId');
        a.createIndex('bySession', 'sessionId');
        a.createIndex('byTime', 'answeredAt');
        db.createObjectStore('srs', { keyPath: 'questionId' });
        db.createObjectStore('starred', { keyPath: 'questionId' });
      },
    });
    await v1.put('kv', { name: 'Simonka', onboarded: true, targetSchoolId: 'szs-zahradnicka' }, 'settings');
    await v1.put('attempts', { id: 'a1', sessionId: 's1', mode: 'training', questionId: 'bio-obeh-001', questionRev: 1, subject: 'bio', topic: 'bio-obeh', correct: true, given: ['b'], answeredAt: 1, timeMs: 1000 });
    v1.close();

    expect(await getAllAttempts()).toHaveLength(1);
    expect((await getSettings()).targetSchoolId).toBe('szs-zahradnicka');
    await saveT9Result({ id: 'r1', testId: 't9-2026-mat', status: 'finished', createdAt: 1, updatedAt: 1, elapsedSec: 600, marks: Array(30).fill('ok') });
    expect(await listT9Results()).toHaveLength(1);
  });

  it('záloha obsahuje výsledky T9 a obnoví ich; stará záloha bez T9 je stále platná', async () => {
    await saveT9Result({ id: 'r1', testId: 't9-2025-sjl', status: 'finished', createdAt: 1, updatedAt: 1, elapsedSec: 60, marks: Array(30).fill('bad') });
    const backup = await createBackup();
    expect(backup.counts.t9Results).toBe(1);
    globalThis.indexedDB = new IDBFactory();
    await closeDbForTests();
    const v = await validateBackup(JSON.stringify(backup));
    expect(v.ok).toBe(true);
    if (v.ok) await restoreBackup(v.backup);
    expect(await listT9Results()).toHaveLength(1);

    // záloha z verzie 1.0 (bez t9Results) – musí prejsť validáciou aj obnovou
    const old = await createBackup();
    const { t9Results: _drop, ...dataV1 } = old.data;
    void _drop;
    const { checksumOf } = await import('../../src/db/backup');
    const oldBackup = { ...old, dbVersion: 1, data: dataV1, checksum: await checksumOf(dataV1) };
    const v2 = await validateBackup(JSON.stringify(oldBackup));
    expect(v2.ok).toBe(true);
    if (v2.ok) await restoreBackup(v2.backup);
    expect((await readAllData()).t9Results).toEqual([]);
  });
});
