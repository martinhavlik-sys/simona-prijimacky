# Audit kvality otázok

Dátum auditu: 2026-11-04 · verzia databázy otázok 2026.11.2 · strojovo čitateľný audit: [`audit/question-audit.json`](../audit/question-audit.json)

## Metodika

- Ku každej otázke sa hľadal **dôveryhodný zdroj, ktorý podporuje konkrétnu odpoveď**. Do evidencie (`audit/evidence.txt`) sa zapísal zdroj a **presný citát**.
- Skript `npm run audit:build` stiahnuté zdroje (`npm run audit:fetch`) prehľadá a overí, že každý citát sa v zdroji **naozaj nachádza**. Ak citát chýba, otázka sa automaticky zníži na UNVERIFIED. Pri tomto audite sa našli všetky citáty.
- Matematika a číselné úlohy: **nezávislý výpočet** v `tests/unit/math-answers.test.ts` (každý výsledok je v teste vypočítaný vzorcom, nie prepísaný).
- Úlohy s umelým jazykom, logické úlohy a čítanie s porozumením: **odvodenie z údajov v zadaní** (pravidlo je v zadaní jednoznačne dané); úlohy vyžadujúce významový úsudok (analógie, interpretácia) sú len PARTIALLY_VERIFIED.
- Kontrola dátovej štruktúry ani opakované hodnotenie AI modelom sa **nepočíta** ako odborné overenie. Žiadnu otázku zatiaľ neskontroloval kvalifikovaný učiteľ (`teacherReviewed: false`).
- Stavy: **VERIFIED** – odpoveď podporená citátom/výpočtom; **PARTIALLY_VERIFIED** – zdroj potvrdzuje len časť; **UNVERIFIED** – dostupný zdroj sa nenašiel; **REJECTED** – chybná/nejednoznačná (vyradená).

## Súhrn

| Predmet | Spolu | VERIFIED | PARTIALLY_VERIFIED | UNVERIFIED | REJECTED |
|---|---|---|---|---|---|
| Slovenský jazyk a literatúra | 130 | 31 | 13 | 86 | 0 |
| Biológia | 181 | 133 | 28 | 20 | 0 |
| Matematika | 93 | 91 | 2 | 0 | 0 |
| Jazykové a študijné predpoklady | 42 | 31 | 11 | 0 | 0 |
| **Spolu** | **446** | **286** | **54** | **106** | **0** |

- Otázky v predvolenom tréningu a simuláciách (iba VERIFIED): **286**
- V režime „Neoverené otázky“ (nezapočítava sa do pokroku): **160**
- Pôvod: autentické historické otázky **0**, originálne podľa oficiálnych okruhov skúšok **339**, všeobecné cvičné **107**
- Skontrolované učiteľom: **0**

## Opravy

| Otázka | Oprava |
|---|---|
| `sjl-lit-023` | Zadanie upravené z „poviedky“ na „dielo“ – zdroj ho uvádza ako novelu. |
| `bio-opora-015` | Vysvetlenie doplnené o kostrč (zdroj uvádza aj kostrč). |
| `bio-obeh-019` | Možnosť „60–80“ zmenená na „60–100 úderov za minútu“ podľa zdroja; vysvetlenie upravené. |
| `jaz-vzory-003` | Do zadania doplnený vzor „el libro = kniha; los libros = knihy“ – bez neho nebolo možné odvodiť člen los (otázka bola nejednoznačná). |
| `jaz-vzory-009` | Do zadania doplnený vzor „las casas blancas = biele domy“ – člen las nebol zo zadania odvoditeľný. |
| všetky `bio-*` | Odkaz na učivo opravený podľa iŠVP Biológia 2014: „Človek a jeho telo“ je učivo **7. ročníka** (pôvodne chybne 8.), genetika 8. ročník. |

Počet opravených **správnych odpovedí**: **1** (`bio-obeh-019` – rozsah pokojovej tepovej frekvencie podľa zdroja 60–100/min). Ostatné opravy sa týkajú zadania, vysvetlenia alebo nejednoznačnosti.

## Použité zdroje

| Vydavateľ / zdroj | Počet citácií |
|---|---|
| OpenStax (Rice University) | 157 |
| Wikipédia (slovenská) | 45 |
| NHS (National Health Service, UK) | 15 |
| Wiktionary (anglická) | 9 |
| St John Ambulance (UK) – presmerované z NHS | 1 |

Úplný zoznam URL je v `audit/sources.json`; ku každej otázke v `audit/question-audit.json`.

Oficiálne podklady k obsahu skúšok (súlad s učivom): iŠVP Biológia, SJL a Matematika pre nižšie stredné vzdelávanie (ŠPÚ 2014, statpedu.sk); Špecifikácia testov T9 2027 zo SJL a z matematiky (NIVAM); kritériá prijímacieho konania SZŠ Strečnianska 2026/2027 a SZŠ Záhradnícka 2027/2028.

## Získané historické testy

- **SZŠ Strečnianska, SZŠ Záhradnícka:** školy nezverejňujú vzorové ani historické prijímacie testy (prehľadané stránky prijímacieho konania 2023/2024 – 2027/2028). Získané sú len kritériá.
- **Gymnázium F. G. Lorcu:** web školy nedostupný (spojenie prerušené, aj cez web.archive.org) – testy sa nepodarilo overiť.
- **Testovanie 9 (NIVAM):** testy a kľúče T9 2026 (a archív od 2005) sú verejné. Podľa vyhlásenia NIVAM sú chránené autorským právom; bez súhlasu je povolené len použitie pre didaktické nekomerčné účely **na školách**. Do aplikácie sa preto **neprevzali** – aplikácia na ne iba odkazuje. Počet autentických otázok v aplikácii: **0**.

## Otvorené problémy na manuálnu kontrolu

1. **Slovenčina – pravopis a gramatika:** Pravidlá slovenského pravopisu (JÚĽŠ SAV, jazyk.juls.savba.sk) boli z prostredia nedostupné (chyba 502); zoznam vybraných slov na sk.wikipedia je neúplný (sekcia L obsahuje české slová). Väčšina neoverených otázok zo SJL čaká na overenie v PSP alebo učiteľom.
2. **Frazeologizmy a slovná zásoba:** chýba dostupný slovník (KSSJ) s citovateľným textom.
3. **Slovné analógie (jaz-anal-*)** sú len čiastočne overené – závisia od významového úsudku.
4. **Terminológia:** OpenStax delí kožu na 2 vrstvy + podkožie, slovenské učebnice uvádzajú 3 vrstvy (`bio-vyl-006`); úvaha ako výkladový/úvahový postup (`sjl-sloh-006`).
5. **Chémia** (SZŠ Záhradnícka – laboranti, 2027/2028) v aplikácii chýba.
6. Odporúčanie: dať skontrolovať učiteľovi biológie a slovenčiny najmä otázky v stave PARTIALLY_VERIFIED a UNVERIFIED a po kontrole nastaviť `teacherReviewed: true`.

### Neoverené otázky podľa predmetu

- **Slovenský jazyk a literatúra** (86): `sjl-prav-004`, `sjl-prav-005`, `sjl-prav-006`, `sjl-prav-007`, `sjl-prav-008`, `sjl-prav-010`, `sjl-prav-011`, `sjl-prav-013`, `sjl-prav-014`, `sjl-prav-016`, `sjl-prav-017`, `sjl-prav-018`, `sjl-prav-019`, `sjl-prav-021`, `sjl-prav-022`, `sjl-zvuk-004`, `sjl-zvuk-005`, `sjl-zvuk-006`, `sjl-zvuk-007`, `sjl-zvuk-009`, `sjl-zvuk-010`, `sjl-lex-001`, `sjl-lex-002`, `sjl-lex-003`, `sjl-lex-004`, `sjl-lex-005`, `sjl-lex-008`, `sjl-lex-009`, `sjl-lex-010`, `sjl-lex-011`, `sjl-lex-012`, `sjl-lex-013`, `sjl-lex-014`, `sjl-lex-015`, `sjl-lex-016`, `sjl-tvar-001`, `sjl-tvar-003`, `sjl-tvar-007`, `sjl-tvar-008`, `sjl-tvar-011`, `sjl-tvar-012`, `sjl-tvar-013`, `sjl-tvar-014`, `sjl-tvar-015`, `sjl-tvar-016`, `sjl-tvar-017`, `sjl-tvar-018`, `sjl-tvar-019`, `sjl-tvar-020`, `sjl-sklad-002`, `sjl-sklad-003`, `sjl-sklad-004`, `sjl-sklad-005`, `sjl-sklad-006`, `sjl-sklad-007`, `sjl-sklad-008`, `sjl-sklad-009`, `sjl-sklad-011`, `sjl-sklad-012`, `sjl-sklad-013`, `sjl-sklad-014`, `sjl-sklad-015`, `sjl-sklad-016`, `sjl-sklad-017`, `sjl-sklad-018`, `sjl-sloh-002`, `sjl-sloh-003`, `sjl-sloh-004`, `sjl-sloh-005`, `sjl-sloh-007`, `sjl-sloh-008`, `sjl-sloh-009`, `sjl-sloh-010`, `sjl-lit-001`, `sjl-lit-005`, `sjl-lit-006`, `sjl-lit-007`, `sjl-lit-008`, `sjl-lit-009`, `sjl-lit-011`, `sjl-lit-012`, `sjl-lit-015`, `sjl-lit-016`, `sjl-lit-019`, `sjl-lit-020`, `sjl-lit-021`
- **Biológia** (20): `bio-dych-002`, `bio-dych-010`, `bio-dych-012`, `bio-trav-011`, `bio-vyl-005`, `bio-riad-005`, `bio-riad-008`, `bio-rozm-003`, `bio-rozm-008`, `bio-zdr-001`, `bio-zdr-005`, `bio-zdr-007`, `bio-zdr-013`, `bio-zdr-014`, `bio-rast-011`, `bio-ziv-007`, `bio-eko-003`, `bio-eko-004`, `bio-eko-006`, `bio-eko-009`
