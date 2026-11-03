/**
 * Výber otázok pre tréning, denný tréning, opakovanie a simulácie.
 * Všetky funkcie sú čisté a deterministické (náhoda iba cez dodaný rng).
 */
import type { Question, SimulationConfig } from '../data/types';
import { isDue, isProblem, reviewPriority, MASTERED_BOX, type SrsState } from './srs';
import { shuffle } from './random';
import type { TopicStat } from './stats';

type SrsMap = Map<string, SrsState>;

/** Rozloží výber rovnomerne cez témy (round-robin), aby test pokrýval viac učiva. */
export function spreadByTopic(pool: Question[], count: number, rng: () => number): Question[] {
  const byTopic = new Map<string, Question[]>();
  for (const q of shuffle(pool, rng)) {
    const list = byTopic.get(q.topic) ?? [];
    list.push(q);
    byTopic.set(q.topic, list);
  }
  const topics = shuffle([...byTopic.keys()], rng);
  const out: Question[] = [];
  while (out.length < count) {
    let added = false;
    for (const t of topics) {
      const list = byTopic.get(t)!;
      const next = list.shift();
      if (next) {
        out.push(next);
        added = true;
        if (out.length >= count) break;
      }
    }
    if (!added) break;
  }
  return out;
}

/**
 * Tréning predmetu/témy: najprv otázky na opakovanie (max. 30 %), potom nové,
 * potom najdlhšie neopakované.
 */
export function pickTraining(pool: Question[], count: number, srs: SrsMap, rng: () => number, now: number): Question[] {
  const due = pool
    .filter((q) => {
      const s = srs.get(q.id);
      return s && isDue(s, now) && isProblem(s);
    })
    .sort((a, b) => reviewPriority(srs.get(b.id)!, now) - reviewPriority(srs.get(a.id)!, now));
  const unseen = shuffle(
    pool.filter((q) => !srs.get(q.id)),
    rng,
  );
  const seen = pool
    .filter((q) => srs.get(q.id))
    .sort((a, b) => srs.get(a.id)!.lastAnsweredAt - srs.get(b.id)!.lastAnsweredAt);

  const result: Question[] = [];
  const used = new Set<string>();
  const take = (list: Question[], max: number) => {
    for (const q of list) {
      if (result.length >= count || max <= 0) break;
      if (used.has(q.id)) continue;
      used.add(q.id);
      result.push(q);
      max--;
    }
  };
  take(due, Math.ceil(count * 0.3));
  take(unseen, count);
  take(seen, count);
  return shuffle(result, rng);
}

/** Opakovanie chýb: problematické otázky podľa priority (chybovosť, posledná chyba, čas). */
export function pickReview(pool: Question[], count: number, srs: SrsMap, now: number): Question[] {
  return pool
    .filter((q) => {
      const s = srs.get(q.id);
      return s && isProblem(s);
    })
    .sort((a, b) => reviewPriority(srs.get(b.id)!, now) - reviewPriority(srs.get(a.id)!, now))
    .slice(0, count);
}

export type DailyPlan = {
  questions: Question[];
  composition: { review: number; weak: number; fresh: number; other: number };
};

/**
 * Denný tréning (predvolene 10 otázok, ~10–15 min):
 *  - až 40 % otázok na opakovanie (chyby a naplánované opakovanie),
 *  - až 30 % zo slabých tém,
 *  - zvyšok nové otázky (prednostne z tém cieľovej školy),
 *  - ak chýbajú, doplnia sa najdlhšie neopakované.
 */
export function pickDaily(args: {
  pool: Question[];
  count: number;
  srs: SrsMap;
  weakTopics: TopicStat[];
  focusTopics: string[];
  rng: () => number;
  now: number;
}): DailyPlan {
  const { pool, count, srs, weakTopics, focusTopics, rng, now } = args;
  const used = new Set<string>();
  const result: Question[] = [];
  const composition = { review: 0, weak: 0, fresh: 0, other: 0 };
  const take = (list: Question[], max: number, key: keyof typeof composition) => {
    for (const q of list) {
      if (result.length >= count || max <= 0) break;
      if (used.has(q.id)) continue;
      used.add(q.id);
      result.push(q);
      composition[key]++;
      max--;
    }
  };

  const review = pool
    .filter((q) => {
      const s = srs.get(q.id);
      return s && isDue(s, now);
    })
    .sort((a, b) => reviewPriority(srs.get(b.id)!, now) - reviewPriority(srs.get(a.id)!, now));
  take(review, Math.round(count * 0.4), 'review');

  const weakIds = new Set(weakTopics.map((t) => t.topic));
  const weak = shuffle(
    pool.filter((q) => {
      if (!weakIds.has(q.topic)) return false;
      const s = srs.get(q.id);
      return !s || s.box < MASTERED_BOX;
    }),
    rng,
  );
  take(weak, Math.round(count * 0.3), 'weak');

  const focus = new Set(focusTopics);
  const unseen = shuffle(
    pool.filter((q) => !srs.get(q.id)),
    rng,
  );
  const unseenFocus = unseen.filter((q) => focus.has(q.topic));
  const unseenOther = unseen.filter((q) => !focus.has(q.topic));
  // nové otázky – rozložené cez témy, prednosť majú témy školy
  take(spreadByTopic(unseenFocus, count, rng), Math.ceil((count - result.length) * 0.6), 'fresh');
  take(spreadByTopic(unseenOther, count, rng), count, 'fresh');

  const oldest = pool
    .filter((q) => srs.get(q.id))
    .sort((a, b) => srs.get(a.id)!.lastAnsweredAt - srs.get(b.id)!.lastAnsweredAt);
  take(oldest, count, 'other');

  return { questions: shuffle(result, rng), composition };
}

/** Simulácia: pre každú sekciu náhodný výber rozložený cez témy, poradie sekcií zachované. */
export function pickSimulation(sim: SimulationConfig, pool: Question[], rng: () => number): Question[] {
  const out: Question[] = [];
  for (const section of sim.sections) {
    const subjectPool = pool.filter(
      (q) => q.subject === section.subject && (!section.topics || section.topics.includes(q.topic)),
    );
    out.push(...spreadByTopic(subjectPool, section.questionCount, rng));
  }
  return out;
}
