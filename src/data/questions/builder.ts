/**
 * Pomocník na zápis otázok v kompaktnom tvare.
 *
 * Zápis:
 *   q({ id, t: téma, d: náročnosť, q: znenie, o: ['možnosť', '*správna', ...], e: vysvetlenie, ref })
 * - možnosti začínajúce '*' sú správne (hviezdička sa odstráni)
 * - 1 správna => single-choice, viac správnych => multiple-choice
 * - bez `o` a s `a` (zoznam akceptovaných odpovedí) => text-input
 *
 * ID otázky sa po zverejnení NESMIE meniť. Pri oprave zvýš `rev`.
 */
import type { Option, Question, QuestionStatus, SourceType } from '../types';
import { topicSubject } from '../subjects';

export type QInput = {
  id: string;
  /** téma (ID) */
  t: string;
  sub?: string;
  d: 1 | 2 | 3;
  q: string;
  passage?: string;
  o?: string[];
  /** poznámky k možnostiam podľa poradia (a, b, c, ...) */
  notes?: (string | undefined)[];
  /** text-input: akceptované odpovede */
  a?: string[];
  numeric?: boolean;
  caseSensitive?: boolean;
  e: string;
  ref: string;
  rev?: number;
  status?: QuestionStatus;
  src?: SourceType;
  tags?: string[];
};

const LETTERS = 'abcdefgh';

export function q(input: QInput): Question {
  const subject = topicSubject(input.t);
  if (!subject) throw new Error(`Neznáma téma ${input.t} v otázke ${input.id}`);
  let options: Option[] | undefined;
  let correct: string[];
  let type: Question['type'];
  if (input.o) {
    options = input.o.map((raw, i) => {
      const text = raw.startsWith('*') ? raw.slice(1) : raw;
      const opt: Option = { id: LETTERS[i], text };
      const note = input.notes?.[i];
      if (note) opt.note = note;
      return opt;
    });
    correct = input.o.flatMap((raw, i) => (raw.startsWith('*') ? [LETTERS[i]] : []));
    type = correct.length > 1 ? 'multiple-choice' : 'single-choice';
  } else {
    correct = input.a ?? [];
    type = 'text-input';
  }
  const question: Question = {
    id: input.id,
    revision: input.rev ?? 1,
    subject,
    topic: input.t,
    question: input.q,
    type,
    correctAnswers: correct,
    explanation: input.e,
    difficulty: input.d,
    sourceType: input.src ?? 'generated',
    curriculumRef: input.ref,
    // pôvod a overenie dopĺňa index.ts z auditu (src/data/questions/audit.json)
    origin: 'general-practice',
    verificationStatus: 'UNVERIFIED',
    verificationMethod: 'none',
    evidence: [],
    auditNotes: [],
    teacherReviewed: false,
    status: input.status ?? 'active',
    tags: input.tags ?? [],
  };
  if (input.sub) question.subtopic = input.sub;
  if (input.passage) question.passage = input.passage;
  if (options) question.options = options;
  if (input.numeric) question.numeric = true;
  if (input.caseSensitive) question.caseSensitive = true;
  return question;
}
