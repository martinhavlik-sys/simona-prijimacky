import type { Session, SessionMode } from '../db/db';
import type { Question, SimulationConfig } from '../data/types';
import { newId } from './random';

export function snapshotOf(q: Question) {
  return { subject: q.subject, topic: q.topic, text: q.question, revision: q.revision };
}

export function createSession(args: {
  mode: SessionMode;
  title: string;
  questions: Question[];
  filters?: Session['filters'];
  now?: number;
}): Session {
  const now = args.now ?? Date.now();
  return {
    id: newId('s'),
    mode: args.mode,
    title: args.title,
    status: 'in-progress',
    createdAt: now,
    updatedAt: now,
    questionIds: args.questions.map((q) => q.id),
    answers: {},
    currentIndex: 0,
    showFeedback: args.mode !== 'simulation',
    snapshots: Object.fromEntries(args.questions.map((q) => [q.id, snapshotOf(q)])),
    elapsedSec: 0,
    filters: args.filters,
  };
}

export function createSimulationSession(args: {
  schoolId: string;
  sim: SimulationConfig;
  questions: Question[];
  now?: number;
}): Session {
  const base = createSession({ mode: 'simulation', title: args.sim.name, questions: args.questions, now: args.now });
  const ppq: Record<string, number> = {};
  for (const q of args.questions) {
    const sec = args.sim.sections.find((s) => s.subject === q.subject);
    ppq[q.id] = sec?.pointsPerQuestion ?? 1;
  }
  return {
    ...base,
    schoolId: args.schoolId,
    simulationId: args.sim.id,
    timeLimitSec: args.sim.timeLimitMinutes * 60,
    pointsPerQuestion: ppq,
  };
}
