/**
 * Záloha výsledkov do súboru JSON a obnova zo zálohy.
 *
 * Formát:
 * {
 *   app: 'simona-prijimacky', backupFormat: 1, dbVersion, appVersion,
 *   questionBankVersion, exportedAt, counts, checksum: 'sha256:...', data: {...}
 * }
 * Checksum sa počíta zo serializovaného objektu `data` a slúži na kontrolu integrity.
 */
import { DB_VERSION } from './db';
import { readAllData, replaceAllData, saveSettings, type AllData } from './repo';
import { QUESTION_BANK_VERSION } from '../data/questions';

export const BACKUP_APP = 'simona-prijimacky';
export const BACKUP_FORMAT = 1;

export type BackupFile = {
  app: string;
  backupFormat: number;
  dbVersion: number;
  appVersion: string;
  questionBankVersion: string;
  exportedAt: string;
  counts: { sessions: number; attempts: number; srs: number; starred: number; t9Results?: number };
  checksum: string;
  data: AllData;
};

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function checksumOf(data: AllData): Promise<string> {
  return 'sha256:' + (await sha256Hex(JSON.stringify(data)));
}

const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';

export async function createBackup(now = new Date()): Promise<BackupFile> {
  const data = await readAllData();
  // čas zálohy zapíšeme aj do zálohy, aby po obnove pripomienka nebola zavádzajúca
  data.settings = { ...data.settings, lastBackupAt: now.getTime() };
  return {
    app: BACKUP_APP,
    backupFormat: BACKUP_FORMAT,
    dbVersion: DB_VERSION,
    appVersion,
    questionBankVersion: QUESTION_BANK_VERSION,
    exportedAt: now.toISOString(),
    counts: {
      sessions: data.sessions.length,
      attempts: data.attempts.length,
      srs: data.srs.length,
      starred: data.starred.length,
      t9Results: data.t9Results?.length ?? 0,
    },
    checksum: await checksumOf(data),
    data,
  };
}

export function backupFileName(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `simona-zaloha-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}.json`;
}

export type ValidationResult =
  | { ok: true; backup: BackupFile; warnings: string[] }
  | { ok: false; error: string };

function isArr(x: unknown): x is unknown[] {
  return Array.isArray(x);
}

/** Overí súbor zálohy: formát, verziu, kompatibilitu a integritu. */
export async function validateBackup(text: string): Promise<ValidationResult> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Súbor nie je platný JSON. Vyber súbor zálohy zo SIMONY (.json).' };
  }
  const b = parsed as Partial<BackupFile>;
  if (!b || typeof b !== 'object' || b.app !== BACKUP_APP) {
    return { ok: false, error: 'Tento súbor nie je záloha aplikácie SIMONA.' };
  }
  if (typeof b.backupFormat !== 'number' || b.backupFormat > BACKUP_FORMAT) {
    return { ok: false, error: 'Záloha pochádza z novšej verzie aplikácie. Najprv aplikáciu aktualizuj.' };
  }
  if (typeof b.dbVersion !== 'number' || b.dbVersion > DB_VERSION) {
    return { ok: false, error: 'Záloha používa novšiu verziu úložiska. Najprv aplikáciu aktualizuj.' };
  }
  const d = b.data as Partial<AllData> | undefined;
  if (!d || !isArr(d.sessions) || !isArr(d.attempts) || !isArr(d.srs) || !isArr(d.starred) || typeof d.settings !== 'object' || (d.t9Results !== undefined && !isArr(d.t9Results))) {
    return { ok: false, error: 'Záloha je neúplná alebo poškodená (chýbajú údaje).' };
  }
  const expected = await checksumOf(d as AllData);
  if (b.checksum !== expected) {
    return { ok: false, error: 'Kontrola integrity zlyhala – súbor bol zmenený alebo je poškodený.' };
  }
  const badSession = d.sessions.find((s) => !s || typeof (s as { id?: unknown }).id !== 'string');
  const badAttempt = d.attempts.find((a) => !a || typeof (a as { questionId?: unknown }).questionId !== 'string');
  if (badSession || badAttempt) {
    return { ok: false, error: 'Záloha obsahuje neplatné záznamy.' };
  }
  const warnings: string[] = [];
  if (b.questionBankVersion && b.questionBankVersion !== QUESTION_BANK_VERSION) {
    warnings.push(
      `Záloha bola vytvorená s inou verziou databázy otázok (${b.questionBankVersion}). ` +
        'Výsledky sa zachovajú; otázky, ktoré medzičasom pribudli alebo sa zmenili, sa zobrazia podľa novej verzie.',
    );
  }
  return { ok: true, backup: b as BackupFile, warnings };
}

/** Obnoví dáta zo zálohy (prepíše aktuálne lokálne dáta). Volať až po potvrdení. */
export async function restoreBackup(backup: BackupFile): Promise<void> {
  await replaceAllData(migrateBackupData(backup));
  await saveSettings({ onboarded: true });
}

/** Miesto pre budúce migrácie starších formátov zálohy. */
function migrateBackupData(backup: BackupFile): AllData {
  return backup.data;
}

export async function markBackupDone(now = Date.now()) {
  await saveSettings({ lastBackupAt: now });
}

/** Pripomienka zálohy: ak existuje pokrok a posledná záloha je staršia ako `days` dní. */
export function needsBackupReminder(lastBackupAt: number | null, attemptsCount: number, now = Date.now(), days = 7): boolean {
  if (attemptsCount < 10) return false;
  if (!lastBackupAt) return true;
  return now - lastBackupAt > days * 24 * 60 * 60 * 1000;
}
