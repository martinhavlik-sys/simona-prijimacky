import type { Subject, SubjectId } from './types';

export const SUBJECTS: Subject[] = [
  {
    id: 'sjl',
    name: 'Slovenský jazyk a literatúra',
    short: 'Slovenčina',
    color: '#3b5bdb',
    topics: [
      { id: 'sjl-pravopis', name: 'Pravopis' },
      { id: 'sjl-zvukova', name: 'Zvuková rovina jazyka' },
      { id: 'sjl-lexikologia', name: 'Slovná zásoba' },
      { id: 'sjl-tvaroslovie', name: 'Tvaroslovie (slovné druhy)' },
      { id: 'sjl-skladba', name: 'Skladba (vetné členy a vety)' },
      { id: 'sjl-sloh', name: 'Sloh' },
      { id: 'sjl-literatura', name: 'Literatúra' },
      { id: 'sjl-citanie', name: 'Čítanie s porozumením' },
    ],
  },
  {
    id: 'bio',
    name: 'Biológia',
    short: 'Biológia',
    color: '#2b8a3e',
    topics: [
      { id: 'bio-bunka', name: 'Bunka a organizácia živých sústav' },
      { id: 'bio-opora', name: 'Človek: kostra a svaly' },
      { id: 'bio-obeh', name: 'Človek: krv a obehová sústava' },
      { id: 'bio-dychanie', name: 'Človek: dýchacia sústava' },
      { id: 'bio-travenie', name: 'Človek: tráviaca sústava a výživa' },
      { id: 'bio-vylucovanie', name: 'Človek: vylučovanie a koža' },
      { id: 'bio-riadenie', name: 'Človek: nervy, zmysly, hormóny' },
      { id: 'bio-rozmnozovanie', name: 'Človek: rozmnožovanie a vývin' },
      { id: 'bio-zdravie', name: 'Zdravie a prvá pomoc' },
      { id: 'bio-genetika', name: 'Dedičnosť' },
      { id: 'bio-mikro', name: 'Vírusy, baktérie, huby' },
      { id: 'bio-rastliny', name: 'Rastliny' },
      { id: 'bio-zivocichy', name: 'Živočíchy' },
      { id: 'bio-ekologia', name: 'Ekológia a životné prostredie' },
    ],
  },
  {
    id: 'mat',
    name: 'Matematika',
    short: 'Matematika',
    color: '#e8590c',
    topics: [
      { id: 'mat-cisla', name: 'Čísla, deliteľnosť, zlomky' },
      { id: 'mat-percenta', name: 'Percentá' },
      { id: 'mat-pomer', name: 'Pomer, úmernosť, mierka' },
      { id: 'mat-vyrazy', name: 'Výrazy, mocniny, odmocniny' },
      { id: 'mat-rovnice', name: 'Rovnice a slovné úlohy' },
      { id: 'mat-rovina', name: 'Geometria v rovine' },
      { id: 'mat-telesa', name: 'Telesá: objem a povrch' },
      { id: 'mat-statistika', name: 'Štatistika, kombinatorika, pravdepodobnosť' },
    ],
  },
  {
    id: 'jaz',
    name: 'Jazykové a študijné predpoklady',
    short: 'Predpoklady',
    color: '#9c36b5',
    topics: [
      { id: 'jaz-umely', name: 'Neznámy (umelý) jazyk' },
      { id: 'jaz-vzory', name: 'Jazykové vzory a pravidlá' },
      { id: 'jaz-analogie', name: 'Slovné analógie' },
      { id: 'jaz-logika', name: 'Logika a postupnosti' },
    ],
  },
];

export const SUBJECT_BY_ID: Record<SubjectId, Subject> = Object.fromEntries(
  SUBJECTS.map((s) => [s.id, s]),
) as Record<SubjectId, Subject>;

const TOPIC_NAMES = new Map<string, string>();
const TOPIC_SUBJECT = new Map<string, SubjectId>();
for (const s of SUBJECTS) {
  for (const t of s.topics) {
    TOPIC_NAMES.set(t.id, t.name);
    TOPIC_SUBJECT.set(t.id, s.id);
  }
}

export function topicName(topicId: string): string {
  return TOPIC_NAMES.get(topicId) ?? topicId;
}

export function topicSubject(topicId: string): SubjectId | undefined {
  return TOPIC_SUBJECT.get(topicId);
}

export function subjectName(id: string): string {
  return SUBJECT_BY_ID[id as SubjectId]?.name ?? id;
}
