/**
 * Konfigurácia cieľových škôl – oddelená od aplikačnej logiky.
 *
 * Stav k 4. 11. 2026 (podrobne docs/research-report.md):
 * - SZŠ Strečnianska: oficiálne PDF kritériá 2026/2027 stiahnuté a spracované; 2027/2028 ešte nezverejnené.
 * - SZŠ Záhradnícka: oficiálne kritériá 2027/2028 stiahnuté a spracované.
 * - GFGL Hronská: web školy z vývojového prostredia nedostupný (spojenie prerušené) – údaje 2026/2027 iba z výsledkov vyhľadávania.
 *
 * Simulácie s `official: false` sú MODELOVÉ – školy nezverejňujú počet úloh ani čas testu.
 * Body za test sú pri SZŠ prevzaté z oficiálnych kritérií (uvedené v poznámke simulácie).
 */
import type { School } from './types';

const HUMAN_BIO = ['bio-opora', 'bio-obeh', 'bio-dychanie', 'bio-travenie', 'bio-vylucovanie', 'bio-riadenie', 'bio-rozmnozovanie', 'bio-zdravie'];
const RETRIEVED = '2026-11-04';

export const T9_RESOURCES = [
  {
    label: 'Testovanie 9 2026 – testy a kľúče správnych odpovedí (NIVAM)',
    url: 'https://www2.nucem.sk/sk/merania/narodne-merania/testovanie-9/roky/2025-2026',
  },
  { label: 'Archív Testovania 9 podľa rokov (NIVAM)', url: 'https://www2.nucem.sk/sk/merania/narodne-merania/testovanie-9/roky' },
  { label: 'Špecifikácia testu z matematiky T9 2027', url: 'https://www2.nucem.sk/dl/6542/T9_2027_specifikacia%20testu_MAT.pdf' },
  { label: 'Špecifikácia testov zo SJL T9 2027', url: 'https://www2.nucem.sk/dl/6540/T9_2027_specifikacia%20testov_VUJ.pdf' },
];

export const SCHOOLS: School[] = [
  {
    id: 'szs-strecnianska',
    name: 'Stredná zdravotnícka škola, Strečnianska 20, Bratislava',
    shortName: 'SZŠ Strečnianska',
    address: 'Strečnianska 20, 851 05 Bratislava-Petržalka',
    website: 'https://szsba.edupage.org/',
    programs: ['5361 M praktická sestra (124 miest)', '5370 M masér (30)', '5304 M asistent výživy (24)'],
    examSubjects: ['sjl', 'bio'],
    criteriaStatus: 'partially-verified',
    criteriaYear: '2026/2027',
    criteriaNote:
      'Podľa oficiálnych podmienok prijímacieho konania 2026/2027 (praktická sestra, masér, asistent výživy): písomný test zo slovenského ' +
      'jazyka a literatúry (učivo 5.–9. ročníka) a písomný test z biológie (učivo 7. ročníka zamerané na biológiu človeka). ' +
      'Kritériá pre 2027/2028 k 4. 11. 2026 ešte neboli zverejnené. Počet úloh a čas testu škola neuvádza.',
    keyFacts: [
      '2026/2027 – test SJL: max. 50 b., minimum 25 b.',
      '2026/2027 – test biológia: max. 50 b., minimum 25 b. (biológia človeka, 7. ročník)',
      '2026/2027 – body za známky z biológie (6.–9. roč.) max. 20 b.; biologická olympiáda 2 b.; zdravotnícke súťaže do 16 b.',
      '2026/2027 – spolu max. 138 b., na prijatie treba aspoň 54 b. a minimum z oboch testov (praktická sestra)',
      'Úspešnosť aspoň 80 % v každom predmete Testovania 9 = prijatie bez prijímacej skúšky',
      'Masér: navyše testy fyzickej zdatnosti; všetky odbory: potvrdenie o zdravotnej spôsobilosti',
      'Predchádzajúce roky: 2025/2026 a 2024/2025 testy po 40 b., 2023/2024 po 20 b.',
    ],
    criteriaSources: [
      { label: 'Prijímacie konanie 2026/2027 (stránka školy)', url: 'https://szsba.edupage.org/a/prijimacie-konanie-pre-skolsky-rok-20262027', year: '2026/2027', retrievedAt: RETRIEVED, status: 'downloaded' },
      { label: 'Podmienky PK – praktická sestra 2026/2027 (PDF)', url: 'https://szsba.edupage.org/a/prijimacie-konanie-pre-skolsky-rok-20262027', year: '2026/2027', retrievedAt: RETRIEVED, status: 'downloaded', note: 'Kriteria_PS_2026_2027.pdf' },
      { label: 'Podmienky PK – praktická sestra 2025/2026 (PDF)', url: 'https://szsba.edupage.org/a/prijimacie-konanie-pre-skolsky-rok-20252026', year: '2025/2026', retrievedAt: RETRIEVED, status: 'downloaded' },
    ],
    simulations: [
      {
        id: 'szs-strecnianska-full',
        name: 'Kompletná skúška: slovenčina + biológia človeka',
        official: false,
        timeLimitMinutes: 90,
        sections: [
          { subject: 'sjl', questionCount: 25, pointsPerQuestion: 2 },
          { subject: 'bio', questionCount: 25, pointsPerQuestion: 2, topics: HUMAN_BIO },
        ],
        note: 'Body 50 + 50 zodpovedajú kritériám 2026/2027. Počet úloh a čas sú modelové (škola ich nezverejňuje).',
      },
      {
        id: 'szs-strecnianska-bio',
        name: 'Biológia človeka',
        official: false,
        timeLimitMinutes: 45,
        sections: [{ subject: 'bio', questionCount: 25, pointsPerQuestion: 2, topics: HUMAN_BIO }],
        note: 'Max. 50 b., minimum 25 b. podľa kritérií 2026/2027. Počet úloh a čas sú modelové.',
      },
      {
        id: 'szs-strecnianska-sjl',
        name: 'Slovenský jazyk a literatúra',
        official: false,
        timeLimitMinutes: 45,
        sections: [{ subject: 'sjl', questionCount: 25, pointsPerQuestion: 2 }],
        note: 'Max. 50 b., minimum 25 b. podľa kritérií 2026/2027. Počet úloh a čas sú modelové.',
      },
    ],
    focusTopics: [...HUMAN_BIO, 'sjl-pravopis', 'sjl-skladba', 'sjl-citanie'],
  },
  {
    id: 'szs-zahradnicka',
    name: 'Stredná zdravotnícka škola, Záhradnícka 44, Bratislava',
    shortName: 'SZŠ Záhradnícka',
    address: 'Záhradnícka 44, 821 08 Bratislava',
    website: 'https://szsbaza.edupage.org/',
    programs: ['5358 M zubný asistent', '5312 M očný optik', '5314 M ortopedický technik', '5311 M farmaceutický laborant', '5308 M zdravotnícky laborant'],
    examSubjects: ['sjl', 'bio', 'mat'],
    criteriaStatus: 'partially-verified',
    criteriaYear: '2027/2028',
    criteriaNote:
      'Oficiálne kritériá na školský rok 2027/2028 (pedagogická rada 20. 11. 2025). Škola neponúka odbor praktická sestra. ' +
      'Body tvorí Testovanie 9 (SJL + matematika), interné testy, prospech a súťaže. Počet úloh a čas interných testov kritériá neuvádzajú.',
    keyFacts: [
      '2027/2028 – Testovanie 9 2027: SJL max. 20 b. + matematika max. 20 b. (prepočet z percentuálnej úspešnosti)',
      '2027/2028 – zubný asistent, očný optik, ortopedický technik: interný test SJL 15 b. + biológia človeka 25 b.',
      '2027/2028 – farmaceutický a zdravotnícky laborant: interný test SJL 15 b. + CHÉMIA 25 b.',
      '2027/2028 – prospech (8. a 9. roč., cudzie jazyky, MAT, BIO, FYZ, CHE) max. 15 b.; súťaže 5 b.; spolu max. 100 b.',
      '2027/2028 – na prijatie min. 40 b. (zubný asistent min. 46 b.)',
      'Prihlášky do 20. 2. 2027; prijímacie skúšky 3. 5. 2027 (príp. 4. 5.) a 10. 5. 2027 (príp. 11. 5.)',
    ],
    missingSubjects: ['chémia (odbory farmaceutický a zdravotnícky laborant)'],
    criteriaSources: [
      { label: 'Kritériá a ostatné podmienky prijatia 2027/2028 (Google Docs)', url: 'https://docs.google.com/document/d/1gFMWqWVMgxfmrVkDoPHPNzVTyRCHDbNd/edit', year: '2027/2028', retrievedAt: RETRIEVED, status: 'downloaded' },
      { label: 'Prijímacie konanie (stránka školy)', url: 'https://szsbaza.edupage.org/a/prijimacie-konanie', year: '2026/2027 a 2027/2028', retrievedAt: RETRIEVED, status: 'downloaded' },
    ],
    simulations: [
      {
        id: 'szs-zahradnicka-za',
        name: 'Interný test – zubný asistent: slovenčina (15 b.) + biológia človeka (25 b.)',
        official: false,
        timeLimitMinutes: 60,
        sections: [
          { subject: 'sjl', questionCount: 15, pointsPerQuestion: 1 },
          { subject: 'bio', questionCount: 25, pointsPerQuestion: 1, topics: HUMAN_BIO },
        ],
        note: 'Body 15 + 25 zodpovedajú kritériám 2027/2028. Počet úloh a čas sú modelové.',
      },
      {
        id: 't9-mat',
        name: 'Testovanie 9 – matematika (30 úloh, 90 min)',
        official: false,
        timeLimitMinutes: 90,
        sections: [{ subject: 'mat', questionCount: 30, pointsPerQuestion: 1 }],
        note:
          'Rozsah a čas podľa špecifikácie NIVAM pre T9 2027 (30 úloh, 90 minút, 1 bod za úlohu). Úlohy sú vlastné – nejde o autentický test. ' +
          'Výsledok T9 sa na SZŠ Záhradnícka započítava (max. 20 b.).',
      },
    ],
    focusTopics: [...HUMAN_BIO, 'sjl-pravopis', 'sjl-citanie', 'mat-percenta', 'mat-rovnice'],
  },
  {
    id: 'gfgl-hronska',
    name: 'Gymnázium Federica Garcíu Lorcu, Hronská 3, Bratislava – 5-ročný bilingválny slovensko-španielsky program',
    shortName: 'Gymnázium F. G. Lorcu (bilingválne)',
    address: 'Hronská 3, 821 07 Bratislava-Podunajské Biskupice',
    website: 'https://www.gymhron.sk/',
    programs: ['5-ročný bilingválny slovensko-španielsky program'],
    examSubjects: ['sjl', 'mat', 'jaz'],
    criteriaStatus: 'unverified',
    criteriaYear: '2026/2027',
    criteriaNote:
      'Web školy (gymhron.sk) bol z vývojového prostredia nedostupný (spojenie prerušené), preto kritériá nebolo možné stiahnuť. ' +
      'Podľa výsledkov vyhľadávania: písomné testy zo SJL a z matematiky, pri 5-ročnom štúdiu aj písomný test overujúci ' +
      'schopnosť študovať cudzie jazyky. Body, minimá a počty úloh sú neoverené.',
    keyFacts: [
      '2026/2027 – prijímacie skúšky 23. 3. 2026 a 30. 3. 2026 (podľa stránky 5-ročného programu – úryvok vyhľadávania)',
      'Školský vzdelávací program: SJL a matematika (písomné testy) + test schopnosti študovať cudzie jazyky',
      'Kritériá 2027/2028: zatiaľ nezistené',
    ],
    criteriaSources: [
      { label: '5-ročný vzdelávací program (stránka školy)', url: 'https://www.gymhron.sk/5-rocny-vzdelavaci-program', year: '2026/2027', retrievedAt: RETRIEVED, status: 'blocked', note: 'Spojenie s gymhron.sk prerušené (aj cez web.archive.org).' },
      { label: 'Dokumenty školy', url: 'https://www.gymhron.sk/dokumenty.html', year: '—', retrievedAt: RETRIEVED, status: 'blocked' },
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
        note: 'Modelový test – kritériá školy sa nepodarilo overiť.',
      },
      {
        id: 'gfgl-mat',
        name: 'Matematika',
        official: false,
        timeLimitMinutes: 45,
        sections: [{ subject: 'mat', questionCount: 15, pointsPerQuestion: 2 }],
        note: 'Modelový test – kritériá školy sa nepodarilo overiť.',
      },
      {
        id: 'gfgl-jaz',
        name: 'Test jazykových predpokladov',
        official: false,
        timeLimitMinutes: 30,
        sections: [{ subject: 'jaz', questionCount: 15, pointsPerQuestion: 2 }],
        note: 'Modelový test – formát testu školy sa nepodarilo overiť.',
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
