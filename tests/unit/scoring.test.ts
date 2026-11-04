import { describe, expect, it } from 'vitest';
import { isAnswerCorrect, parseNumber } from '../../src/lib/scoring';
import type { Question } from '../../src/data/types';

const base: Omit<Question, 'type' | 'correctAnswers'> = {
  id: 'x-y-001', revision: 1, subject: 'mat', topic: 'mat-cisla', question: 'Q?', explanation: 'E…………', difficulty: 1,
  sourceType: 'generated', origin: 'general-practice', curriculumRef: 'ref', verificationStatus: 'VERIFIED', verificationMethod: 'none', evidence: [], auditNotes: [], teacherReviewed: false, status: 'active', tags: [],
};

describe('hodnotenie odpovedí', () => {
  it('single-choice', () => {
    const q: Question = { ...base, type: 'single-choice', options: [{ id: 'a', text: '1' }, { id: 'b', text: '2' }], correctAnswers: ['b'] };
    expect(isAnswerCorrect(q, ['b'])).toBe(true);
    expect(isAnswerCorrect(q, ['a'])).toBe(false);
    expect(isAnswerCorrect(q, [])).toBe(false);
  });
  it('multiple-choice je všetko alebo nič', () => {
    const q: Question = { ...base, type: 'multiple-choice', options: [{ id: 'a', text: '1' }, { id: 'b', text: '2' }, { id: 'c', text: '3' }], correctAnswers: ['a', 'c'] };
    expect(isAnswerCorrect(q, ['c', 'a'])).toBe(true);
    expect(isAnswerCorrect(q, ['a'])).toBe(false);
    expect(isAnswerCorrect(q, ['a', 'b', 'c'])).toBe(false);
  });
  it('text-input – číselná odpoveď s čiarkou aj bodkou', () => {
    const q: Question = { ...base, type: 'text-input', correctAnswers: ['78,5'], numeric: true };
    expect(isAnswerCorrect(q, ['78,5'])).toBe(true);
    expect(isAnswerCorrect(q, ['78.5'])).toBe(true);
    expect(isAnswerCorrect(q, [' 78,50 '])).toBe(true);
    expect(isAnswerCorrect(q, ['78'])).toBe(false);
    expect(isAnswerCorrect(q, ['abc'])).toBe(false);
    expect(parseNumber('−3')).toBe(-3);
  });
  it('text-input – slovo, veľké písmená sa nerozlišujú, diakritika áno', () => {
    const q: Question = { ...base, type: 'text-input', correctAnswers: ['dvanástnik'] };
    expect(isAnswerCorrect(q, ['Dvanástnik'])).toBe(true);
    expect(isAnswerCorrect(q, ['dvanástnik.'])).toBe(true);
    expect(isAnswerCorrect(q, ['dvanastnik'])).toBe(false);
    expect(isAnswerCorrect(q, [''])).toBe(false);
  });
});
