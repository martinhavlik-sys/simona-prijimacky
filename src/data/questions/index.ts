/**
 * Databáza otázok. Pri každej zmene obsahu (oprava, nová otázka, vyradenie)
 * zvýš QUESTION_BANK_VERSION a zapíš zmenu do docs/data-sources.md (changelog).
 */
import type { Question, SubjectId } from '../types';
import AUDIT from './audit.json';
import { SJL_QUESTIONS } from './sjl';
import { BIO_QUESTIONS } from './bio';
import { MAT_QUESTIONS } from './mat';
import { JAZ_QUESTIONS } from './jaz';

export const QUESTION_BANK_VERSION = '2026.11.2';

type AuditEntry = Partial<Pick<Question, 'origin' | 'verificationStatus' | 'verificationMethod' | 'verifiedAt' | 'sourceTitle' | 'sourceUrl' | 'sourcePublisher' | 'sourceYear' | 'sourceSection' | 'evidence' | 'auditNotes'>>;
const AUDIT_MAP = AUDIT as Record<string, AuditEntry>;

/** Všetky otázky vrátane výsledku auditu (audit.json generuje `npm run audit:build`). */
export const ALL_QUESTIONS: Question[] = [...SJL_QUESTIONS, ...BIO_QUESTIONS, ...MAT_QUESTIONS, ...JAZ_QUESTIONS].map((q) => {
  const a = AUDIT_MAP[q.id];
  return a ? { ...q, ...a } : q;
});

/** Otázky, ktoré sa dajú zobraziť (bez vyradených a zamietnutých). */
export const ACTIVE_QUESTIONS: Question[] = ALL_QUESTIONS.filter(
  (q) => q.status === 'active' && q.verificationStatus !== 'REJECTED',
);

/**
 * Predvolený tréning, denný tréning a simulácie: iba odborne overené otázky (VERIFIED).
 * Ostatné (PARTIALLY_VERIFIED, UNVERIFIED) sú v samostatnom režime „Neoverené otázky“,
 * ktorý sa nezapočítava do hodnotenia pripravenosti.
 */
export const VERIFIED_QUESTIONS: Question[] = ACTIVE_QUESTIONS.filter((q) => q.verificationStatus === 'VERIFIED');
export const UNVERIFIED_QUESTIONS: Question[] = ACTIVE_QUESTIONS.filter((q) => q.verificationStatus !== 'VERIFIED');

export const QUESTION_BY_ID: Map<string, Question> = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

export function verifiedBySubject(subject: SubjectId): Question[] {
  return VERIFIED_QUESTIONS.filter((q) => q.subject === subject);
}
