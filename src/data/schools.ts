/**
 * Konfigurácia cieľových škôl – oddelená od aplikačnej logiky.
 *
 * Pri zmene kritérií stačí upraviť tento súbor. Simulácie s `official: false`
 * sa v aplikácii zobrazujú ako MODELOVÝ TEST (parametre neboli overené
 * z oficiálnych kritérií školy).
 *
 * Stav k 3. 11. 2026: oficiálne PDF kritériá sa z vývojového prostredia nedali
 * stiahnuť (sieťové obmedzenie). Predmety sú prevzaté z verejných stránok škôl
 * (výsledky vyhľadávania), počty otázok, čas a body sú MODELOVÉ.
 * Podrobnosti: docs/research-report.md
 */
import type { School } from './types';

const MODEL_NOTE =
  'Modelový test – počet otázok, čas a bodovanie nie sú prevzaté z oficiálnych kritérií školy. ' +
  'Slúži na tréning v podmienkach podobných skúške.';

export const SCHOOLS: School[] = [
  {
    id: 'szs-strecnianska',
    name: 'Stredná zdravotnícka škola, Strečnianska 20, Bratislava',
    shortName: 'SZŠ Strečnianska',
    address: 'Strečnianska 20, 851 05 Bratislava-Petržalka',
    website: 'https://szsba.edupage.org/',
    programs: ['praktická sestra', 'masér', 'zdravotnícky záchranár (podľa ponuky školy)'],
    examSubjects: ['sjl', 'bio'],
    criteriaStatus: 'partially-verified',
    criteriaNote:
      'Škola v minulých rokoch robila písomné testy zo slovenského jazyka a literatúry a z biológie ' +
      '(správa školy o 1. termíne prijímačiek). Pri niektorých odboroch boli aj testy fyzickej zdatnosti ' +
      'a ukážka jemnej motoriky. Kritériá pre školský rok 2027/2028 je potrebné overiť v PDF na stránke školy.',
    criteriaSources: [
      { label: 'Prijímacie konanie 2026/2027 (EduPage)', url: 'https://szsba.edupage.org/a/prijimacie-konanie-pre-skolsky-rok-20262027' },
      { label: 'Web školy', url: 'https://szsba.edupage.org/' },
    ],
    simulations: [
      {
        id: 'szs-strecnianska-full',
        name: 'Kompletná skúška: slovenčina + biológia',
        official: false,
        timeLimitMinutes: 90,
        sections: [
          { subject: 'sjl', questionCount: 25, pointsPerQuestion: 2 },
          { subject: 'bio', questionCount: 25, pointsPerQuestion: 2 },
        ],
        note: MODEL_NOTE,
      },
      {
        id: 'szs-strecnianska-bio',
        name: 'Biológia',
        official: false,
        timeLimitMinutes: 45,
        sections: [{ subject: 'bio', questionCount: 30, pointsPerQuestion: 1 }],
        note: MODEL_NOTE,
      },
      {
        id: 'szs-strecnianska-sjl',
        name: 'Slovenský jazyk a literatúra',
        official: false,
        timeLimitMinutes: 45,
        sections: [{ subject: 'sjl', questionCount: 30, pointsPerQuestion: 1 }],
        note: MODEL_NOTE,
      },
    ],
    focusTopics: ['bio-obeh', 'bio-dychanie', 'bio-opora', 'bio-travenie', 'bio-riadenie', 'bio-zdravie', 'sjl-pravopis', 'sjl-skladba'],
  },
  {
    id: 'szs-zahradnicka',
    name: 'Stredná zdravotnícka škola, Záhradnícka 44, Bratislava',
    shortName: 'SZŠ Záhradnícka',
    address: 'Záhradnícka 44, 821 08 Bratislava',
    website: 'https://szsbaza.edupage.org/',
    programs: ['praktická sestra', 'zdravotnícky laborant', 'zubný asistent', 'farmaceutický laborant (podľa ponuky školy)'],
    examSubjects: ['sjl', 'bio'],
    criteriaStatus: 'unverified',
    criteriaNote:
      'Na stránke školy je zverejnené prijímacie konanie 2026/2027 (termíny 4.–5. 5. 2026). ' +
      'Predmety a bodovanie testov pre 4-ročné odbory sa nepodarilo overiť; pri zdravotníckych odboroch ' +
      'sa bežne testuje slovenčina a biológia. Overiť v kritériách na stránke školy.',
    criteriaSources: [
      { label: 'Prijímacie konanie (EduPage)', url: 'https://szsbaza.edupage.org/a/prijimacie-konanie' },
      { label: 'Web školy', url: 'https://www.szsbaza.sk/' },
    ],
    simulations: [
      {
        id: 'szs-zahradnicka-full',
        name: 'Kompletná skúška: slovenčina + biológia',
        official: false,
        timeLimitMinutes: 90,
        sections: [
          { subject: 'sjl', questionCount: 25, pointsPerQuestion: 2 },
          { subject: 'bio', questionCount: 25, pointsPerQuestion: 2 },
        ],
        note: MODEL_NOTE,
      },
      {
        id: 'szs-zahradnicka-bio',
        name: 'Biológia',
        official: false,
        timeLimitMinutes: 45,
        sections: [{ subject: 'bio', questionCount: 30, pointsPerQuestion: 1 }],
        note: MODEL_NOTE,
      },
    ],
    focusTopics: ['bio-obeh', 'bio-bunka', 'bio-travenie', 'bio-vylucovanie', 'bio-riadenie', 'bio-genetika', 'sjl-pravopis'],
  },
  {
    id: 'gfgl-hronska',
    name: 'Gymnázium Federica Garcíu Lorcu, Hronská 3, Bratislava – 5-ročný bilingválny slovensko-španielsky program',
    shortName: 'Gymnázium F. G. Lorcu (bilingválne)',
    address: 'Hronská 3, 821 07 Bratislava-Podunajské Biskupice',
    website: 'https://www.gymhron.sk/',
    programs: ['5-ročný bilingválny slovensko-španielsky program'],
    examSubjects: ['sjl', 'mat', 'jaz'],
    criteriaStatus: 'partially-verified',
    criteriaNote:
      'Podľa školského vzdelávacieho programu školy sa prijímacie konanie skladá z písomných testov ' +
      'zo slovenského jazyka a literatúry a z matematiky; pri päťročnom štúdiu aj z písomného testu ' +
      'overujúceho schopnosť študovať cudzie jazyky. Znalosť španielčiny sa nevyžaduje. ' +
      'Termíny 2026: 23. 3. a 30. 3. Počty otázok a bodovanie overiť v kritériách na stránke školy.',
    criteriaSources: [
      { label: '5-ročný vzdelávací program', url: 'https://www.gymhron.sk/5-rocny-vzdelavaci-program' },
      { label: 'Dokumenty školy', url: 'https://www.gymhron.sk/dokumenty.html' },
    ],
    simulations: [
      {
        id: 'gfgl-full',
        name: 'Kompletná skúška: slovenčina + matematika + jazykové predpoklady',
        official: false,
        timeLimitMinutes: 100,
        sections: [
          { subject: 'sjl', questionCount: 15, pointsPerQuestion: 2 },
          { subject: 'mat', questionCount: 12, pointsPerQuestion: 2 },
          { subject: 'jaz', questionCount: 12, pointsPerQuestion: 2 },
        ],
        note: MODEL_NOTE,
      },
      {
        id: 'gfgl-mat',
        name: 'Matematika',
        official: false,
        timeLimitMinutes: 45,
        sections: [{ subject: 'mat', questionCount: 15, pointsPerQuestion: 2 }],
        note: MODEL_NOTE,
      },
      {
        id: 'gfgl-jaz',
        name: 'Test jazykových predpokladov',
        official: false,
        timeLimitMinutes: 30,
        sections: [{ subject: 'jaz', questionCount: 15, pointsPerQuestion: 2 }],
        note: MODEL_NOTE,
      },
    ],
    focusTopics: ['mat-percenta', 'mat-rovnice', 'mat-rovina', 'jaz-umely', 'jaz-vzory', 'sjl-skladba', 'sjl-tvaroslovie'],
  },
];

export const SCHOOL_BY_ID = new Map(SCHOOLS.map((s) => [s.id, s]));

export function findSimulation(simId: string) {
  for (const school of SCHOOLS) {
    const sim = school.simulations.find((s) => s.id === simId);
    if (sim) return { school, sim };
  }
  return undefined;
}
