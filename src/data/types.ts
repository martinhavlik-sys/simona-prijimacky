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
  /** pôvod znenia: official = autentická otázka zo skúšky, adapted = upravená, generated = vytvorená */
  sourceType: SourceType;
  /** kategória otázky (autentická / originálna podľa oficiálnych okruhov / všeobecná cvičná) */
  origin: QuestionOrigin;
  /** pri autentických otázkach: škola a rok skúšky */
  sourceSchool?: string;
  /** hlavný zdroj, ktorý podporuje správnosť odpovede (z auditu) */
  sourceTitle?: string;
  sourceUrl?: string;
  sourcePublisher?: string;
  sourceYear?: number;
  sourceSection?: string;
  /** stav odborného overenia podľa zdroja (nie kontrola učiteľom) */
  verificationStatus: VerificationStatus;
  verificationMethod: string;
  verifiedAt?: string;
  /** všetky citované zdroje a poznámky auditu */
  evidence: Evidence[];
  auditNotes: string[];
  /** dohľadateľný zdroj učiva (ŠVP, ročník, tematický celok, špecifikácia testu) */
  curriculumRef: string;
  /** skontrolované kvalifikovaným učiteľom (odlišné od overenia podľa zdroja) */
  teacherReviewed: boolean;
  status: QuestionStatus;
  tags: string[];
};

/**
 * VERIFIED – správnosť odpovede podporená citátom z dôveryhodného zdroja alebo nezávislým výpočtom
 * PARTIALLY_VERIFIED – zdroj potvrdzuje len časť odpovede/vysvetlenia
 * UNVERIFIED – nedostatočne overené
 * REJECTED – chybné alebo nejednoznačné (vyradené)
 */
export type VerificationStatus = 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'UNVERIFIED' | 'REJECTED';

export type QuestionOrigin = 'authentic' | 'curriculum-original' | 'general-practice';

export type Evidence = {
  title: string;
  url?: string;
  publisher: string;
  year?: number;
  /** presný citát zo zdroja, ktorý podporuje odpoveď */
  quote?: string;
  /** metóda: source-quote | independent-calculation | task-derivation | specification */
  method: string;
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
  /** true iba ak počet úloh, čas aj bodovanie zodpovedajú overenému oficiálnemu dokumentu */
  official: boolean;
  timeLimitMinutes: number;
  sections: SimulationSection[];
  note: string;
};

export type SourceDoc = {
  label: string;
  url: string;
  /** školský rok, pre ktorý dokument platí */
  year: string;
  retrievedAt: string;
  status: 'downloaded' | 'search-snippet-only' | 'blocked';
  note?: string;
};

export type School = {
  id: string;
  name: string;
  shortName: string;
  address: string;
  website: string;
  programs: string[];
  /** predmety, ktoré aplikácia na prípravu ponúka (vrátane Testovania 9, ak sa započítava) */
  examSubjects: SubjectId[];
  /** stav overenia kritérií */
  criteriaStatus: 'verified' | 'partially-verified' | 'unverified';
  /** školský rok, z ktorého pochádzajú použité kritériá */
  criteriaYear: string;
  criteriaNote: string;
  /** kľúčové fakty z oficiálnych kritérií (s uvedením roka) */
  keyFacts: string[];
  /** predmety skúšky, ktoré aplikácia zatiaľ neobsahuje */
  missingSubjects?: string[];
  criteriaSources: SourceDoc[];
  simulations: SimulationConfig[];
  /** témy, ktoré pokrýva skúška – z nich sa skladá simulácia a denný tréning */
  focusTopics?: string[];
};
