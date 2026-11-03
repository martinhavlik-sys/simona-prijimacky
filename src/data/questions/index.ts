/**
 * Databáza otázok. Pri každej zmene obsahu (oprava, nová otázka, vyradenie)
 * zvýš QUESTION_BANK_VERSION a zapíš zmenu do docs/data-sources.md (changelog).
 */
import type { Question, SubjectId } from '../types';
import { SJL_QUESTIONS } from './sjl';
import { BIO_QUESTIONS } from './bio';
import { MAT_QUESTIONS } from './mat';
import { JAZ_QUESTIONS } from './jaz';

export const QUESTION_BANK_VERSION = '2026.11.1';

export const ALL_QUESTIONS: Question[] = [...SJL_QUESTIONS, ...BIO_QUESTIONS, ...MAT_QUESTIONS, ...JAZ_QUESTIONS];

/** Otázky použiteľné v tréningu a simuláciách (bez neistých a vyradených). */
export const ACTIVE_QUESTIONS: Question[] = ALL_QUESTIONS.filter((q) => q.status === 'active');

export const QUESTION_BY_ID: Map<string, Question> = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

export function activeBySubject(subject: SubjectId): Question[] {
  return ACTIVE_QUESTIONS.filter((q) => q.subject === subject);
}

export function activeByTopic(topic: string): Question[] {
  return ACTIVE_QUESTIONS.filter((q) => q.topic === topic);
}
