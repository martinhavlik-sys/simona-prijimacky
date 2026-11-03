import type { Option, Question } from '../data/types';
import { createRng, hashString, shuffle } from './random';

/**
 * Poradie možností sa v každom teste premieša (deterministicky podľa ID relácie),
 * aby sa žiačka neučila „pozíciu“ správnej odpovede. Hodnotí sa podľa ID možnosti.
 */
export function orderedOptions(question: Question, seed: string): Option[] {
  const opts = question.options ?? [];
  return shuffle(opts, createRng(hashString(`${seed}|${question.id}`)));
}
