# Zdroje dát a databáza otázok

## Evidencia zdrojov (URL)

| URL | Škola | Obsah | Rok | Získané | Stav |
|---|---|---|---|---|---|
| https://szsba.edupage.org/a/prijimacie-konanie-pre-skolsky-rok-20262027 | SZŠ Strečnianska | prijímacie konanie, PDF kritériá odborov | 2026/2027 | 3. 11. 2026 (len úryvok vyhľadávania) | stiahnutie zablokované |
| https://szsba.edupage.org/ (správa o 1. termíne) | SZŠ Strečnianska | predmety skúšky SJL + BIO, fyzické testy | 2023 | 3. 11. 2026 (úryvok) | – |
| https://szsbaza.edupage.org/a/prijimacie-konanie | SZŠ Záhradnícka | termíny, odbory, počty miest | 2026/2027 | 3. 11. 2026 (úryvok) | stiahnutie zablokované |
| https://www.gymhron.sk/5-rocny-vzdelavaci-program | GFGL Hronská | termíny prijímačiek 2026 | 2026/2027 | 3. 11. 2026 (úryvok) | stiahnutie zablokované |
| https://www.gymhron.sk/files/50_ISkvp8R2020-21web.pdf | GFGL Hronská | ŠkVP – predmety prijímacieho konania | 2020/21 | 3. 11. 2026 (úryvok) | stiahnutie zablokované |
| https://www.szspp.sk/štúdium/kriteria-prijimacieho-konania-2 | SZŠ Prešov | porovnanie (SJL, BIO po 50 b.) | 2026/2027 | 3. 11. 2026 (úryvok) | – |

Právny status: testy a kritériá škôl sú autorské diela škôl. Do aplikácie sa **neprebral žiadny text** z dokumentov škôl.

## Databáza otázok (verzia 2026.11.1)

| Predmet | Spolu | Single | Multiple | Text | Náročnosť 1/2/3 |
|---|---|---|---|---|---|
| Slovenský jazyk a literatúra | 130 | 120 | 6 | 4 | 44 / 78 / 8 |
| Biológia | 181 | 153 | 17 | 11 | 52 / 114 / 15 |
| Matematika | 93 | 22 | 1 | 70 | 39 / 43 / 11 |
| Jazykové a študijné predpoklady | 42 | 27 | 0 | 15 | 19 / 18 / 5 |
| **Spolu** | **446** | | | | |

- Autentické (`official`): **0** · upravené (`adapted`): **0** · originálne (`generated`): **446**
- Odborne overené človekom (`verified: true`): **0**
- Na kontrole (`status: needs-review`, vyradené z testov): **0**

Každá otázka má `curriculumRef` – odkaz na tematický celok ŠVP (dohľadateľný zdroj učiva). Ukážky textov
v čítaní s porozumením sú pôvodné. Španielske vety v teste jazykových predpokladov sú bežné gramaticky správne
spojenia; všetky pravidlá potrebné na riešenie sú uvedené v zadaní.

### Kontroly kvality
- Automaticky (`npm test`): štruktúra, jedinečné a stabilné ID, odkaz na učivo, duplicity znenia a možností,
  správne odpovede existujú, multiple-choice je v zadaní jasne označené, každá téma ≥ 5 otázok,
  **nezávislý prepočet všetkých číselných výsledkov matematiky** (`tests/unit/math-answers.test.ts`).
- Ručne (autor pri tvorbe): odborná správnosť, jednoznačnosť, slovenčina a diakritika.
- **Automatická validácia nie je odborné overenie.** Otázky by mal skontrolovať učiteľ.

### Ako opraviť alebo vyradiť otázku
1. Nájdi otázku podľa ID (zobrazuje sa v Nastaveniach pri nahlásených otázkach) v `src/data/questions/<predmet>.ts`.
2. Oprav text/odpoveď a zvýš `rev` (napr. `rev: 2`). **ID nikdy nemeň.**
3. Neistú otázku označ `status: 'needs-review'` (vyradí sa z testov), zlú natrvalo `status: 'retired'` – nemaž ju.
4. Zvýš `QUESTION_BANK_VERSION` v `src/data/questions/index.ts`, zapíš zmenu nižšie, spusti `npm test`, commit.
5. Nová otázka: nové ID (ďalšie číslo v rade) a po vydaní `node scripts/snapshot-ids.mjs`.

## Changelog databázy
- **2026.11.1** (3. 11. 2026) – prvé vydanie, 446 originálnych otázok.
