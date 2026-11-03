/**
 * Dátový model otázok a škôl.
 *
 * DÔLEŽITÉ: `id` otázky je stabilné. Pri oprave otázky sa ID nemení –
 * mení sa iba obsah a `revision`. Odstránená otázka sa nemaže, ale dostane
 * `status: 'retired'`, aby história výsledkov zostala čitateľná.
 */

export type SubjectId = 'sjl' | 'bio' | 'mat' | 'jaz';

export type QuestionType = 'single-choice' | 'multiple-choice' | 'text-input';

export type SourceType = 'official' | 'adapted' | 'generated';

/**
 * Stav otázky v databáze:
 * - active: zaradená do tréningu aj simulácií
 * - needs-review: neistá, vyradená z bežného testovania, čaká na kontrolu
 * - retired: vyradená natrvalo (ponechaná kvôli histórii)
 */
export type QuestionStatus = 'active' | 'needs-review' | 'retired';

export type Option = { id: string; text: string; /** prečo je táto možnosť (ne)správna */ note?: string };

export type Question = {
  id: string;
  revision: number;
  subject: SubjectId;
  topic: string;
  subtopic?: string;
  question: string;
  /** voliteľný doplnkový text (ukážka, tabuľka v texte...) zobrazený nad otázkou */
  passage?: string;
  type: QuestionType;
  options?: Option[];
  /**
   * single/multiple-choice: ID správnych možností.
   * text-input: zoznam akceptovaných odpovedí (porovnáva sa normalizovane).
   */
  correctAnswers: string[];
  /** text-input: číselná odpoveď – akceptuje sa 3,5 aj 3.5 */
  numeric?: boolean;
  /** text-input: rozlišovať veľké/malé písmená (napr. pravopis) */
  caseSensitive?: boolean;
  explanation: string;
  difficulty: 1 | 2 | 3;
  sourceType: SourceType;
  sourceSchool?: string;
  sourceYear?: number;
  sourceUrl?: string;
  /** dohľadateľný zdroj učiva (napr. ŠVP / iŠVP, ročník, tematický celok) */
  curriculumRef: string;
  /** odborne overené človekom (učiteľ). Automatická validácia NIE JE odborné overenie. */
  verified: boolean;
  status: QuestionStatus;
  tags: string[];
};

export type Subject = {
  id: SubjectId;
  name: string;
  short: string;
  color: string;
  topics: { id: string; name: string }[];
};

export type SimulationSection = {
  subject: SubjectId;
  questionCount: number;
  /** body za jednu správnu odpoveď */
  pointsPerQuestion: number;
  /** voliteľne obmedziť témy */
  topics?: string[];
};

export type SimulationConfig = {
  id: string;
  name: string;
  /** true iba ak parametre zodpovedajú overeným oficiálnym kritériám */
  official: boolean;
  timeLimitMinutes: number;
  sections: SimulationSection[];
  note: string;
};

export type School = {
  id: string;
  name: string;
  shortName: string;
  address: string;
  website: string;
  programs: string[];
  /** predmety prijímacej skúšky podľa dostupných informácií */
  examSubjects: SubjectId[];
  /** stav overenia kritérií */
  criteriaStatus: 'verified' | 'partially-verified' | 'unverified';
  criteriaNote: string;
  criteriaSources: { label: string; url: string }[];
  simulations: SimulationConfig[];
  /** odporúčané témy (ID tém), na ktoré sa zameria denný tréning */
  focusTopics?: string[];
};
