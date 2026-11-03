# Prieskum prijímacích skúšok

Dátum: 3. 11. 2026 · Autor: automatizovaný prieskum (Claude Code) · Stav: **čiastočný – vyžaduje doplnenie z oficiálnych PDF**

## 1. Obmedzenie prieskumu (dôležité)

Vývojové prostredie umožňovalo iba **webové vyhľadávanie**. Priame sťahovanie stránok a PDF zo škôl
(`szsba.edupage.org`, `szsbaza.edupage.org`, `gymhron.sk`, `docs.google.com`, `szstn.edupage.org` …) bolo
sieťovou politikou zablokované. Preto:

- **nepodarilo sa stiahnuť ani spracovať žiadny historický test ani PDF s kritériami**,
- údaje nižšie pochádzajú z úryvkov výsledkov vyhľadávania (nie z celého dokumentu),
- aplikácia preto **neobsahuje žiadne autentické otázky** – iba originálne otázky podľa učiva ZŠ (označené `generated`),
- všetky simulácie sú označené ako **Modelový test**.

Čo treba urobiť: povoliť v nastaveniach prostredia sieťový prístup k doménam škôl (alebo PDF stiahnuť ručne
a nahrať do `sources/`), potom doplniť kritériá a overiť parametre simulácií. Postup je v `docs/development-plan.md`.

## 2. Časový rámec

Dnes je 3. 11. 2026. Simonka (9. ročník v šk. roku 2026/2027) robí prijímačky na jar 2027 **pre štúdium od
šk. roku 2027/2028**. Kritériá „2026/2027“, ktoré sú na weboch škôl, sú **historické** (minuloročné prijímanie).
Nové kritériá na 2027/2028 školy zvyčajne zverejňujú na jeseň/zimu – treba ich sledovať.

## 3. Preskúmané školy

### 3.1 Stredná zdravotnícka škola, Strečnianska 20, Bratislava-Petržalka
- Web: https://szsba.edupage.org/ · Prijímacie konanie 2026/2027: https://szsba.edupage.org/a/prijimacie-konanie-pre-skolsky-rok-20262027
- Zistené (správa školy o 1. termíne prijímačiek, 2023): písomné testy **zo slovenského jazyka a literatúry a z biológie**;
  pri niektorých odboroch aj **testy fyzickej zdatnosti** a ukážka **jemnej motoriky** (modelovanie).
- Na stránke 2026/2027 sú samostatné PDF kritériá pre odbory (praktická sestra, masér, zdravotnícky záchranár) – obsah neoverený.
- Neoficiálne (fórum rodičov, nie je to zdroj pravdy): biológia obsahovala veľa tvrdení pravda/nepravda o sústavách tela.
- Počet otázok, čas, bodovanie: **neoverené**.

### 3.2 Stredná zdravotnícka škola, Záhradnícka 44, Bratislava
- Web: https://szsbaza.edupage.org/ , https://www.szsbaza.sk/ · Prijímacie konanie: https://szsbaza.edupage.org/a/prijimacie-konanie
- Zistené: prijímacie konanie 2026/2027 – prihlášky do 20. 2. 2026, prijímacie skúšky 1. termín 4.–5. 5. 2026, 2. termín 11.–12. 5. 2026;
  odbor 5308 M zdravotnícky laborant – 30 miest. Pre pomaturitné štúdium fyzioterapie písomný test z biológie (30 b.).
- Predmety skúšky pre 4-ročné odbory po ZŠ: **neoverené** (predpoklad SJL + biológia ako na iných SZŠ).

### 3.3 Gymnázium Federica Garcíu Lorcu, Hronská 3, Bratislava-Podunajské Biskupice (španielske bilingválne)
- Web: https://www.gymhron.sk/ · 5-ročný program: https://www.gymhron.sk/5-rocny-vzdelavaci-program
- Zistené (školský vzdelávací program školy): prijímacie konanie = písomné testy **zo slovenského jazyka a literatúry a z matematiky**,
  pri päťročnom štúdiu aj **písomný test overujúci schopnosť študovať cudzie jazyky**. Obsah a rozsah určuje riaditeľ podľa
  vzdelávacích štandardov ZŠ. Znalosť španielčiny sa nevyžaduje (bežné pri bilingválnych gymnáziách – neoverené priamo).
- Termíny 2026: 23. 3. 2026 a 30. 3. 2026. Na stránke 8-ročného programu sú vzorové úlohy z matematiky (iný program, nestiahnuté).
- Počet otázok, čas, bodovanie: **neoverené**.

### 3.4 Ďalšie SZŠ s podobnými testami (pre porovnanie)
| Škola | Zistenie | Zdroj (URL z vyhľadávania) |
|---|---|---|
| SZŠ C. Šimurkovej, Trenčín | 2026/2027: prospech 100 b., test SJL 100 b., test biológia 100 b. (zubný asistent) | szstn.tsk.sk – Kritériá … ZUA 2026_2027 |
| SZŠ Prešov (szspp.sk) | testy SJL a biológia po 50 b., učivo 5.–9. roč., neúspech pri < 18 b. v niektorom teste | https://www.szspp.sk/štúdium/kriteria-prijimacieho-konania-2 |
| SZŠ Považská Bystrica | kritériá 2027/2028 pre praktickú sestru a maséra (schválené 12. 11. 2025) | https://szspb.tsk.sk/buxus/docs/prakticka-sestra_2027_2028.pdf |

Záver: na SZŠ sa typicky testuje **slovenčina + biológia** z učiva 5.–9. ročníka, testy majú desiatky úloh a body sa sčítajú
s prospechom. Na bilingválnych gymnáziách sa testuje **slovenčina + matematika** a často **test jazykových / študijných predpokladov**.

## 4. Nájdené dokumenty a počty otázok

| Dokument | Škola | Rok | Predmet | Počet otázok | Spracované | Právny status |
|---|---|---|---|---|---|---|
| – | – | – | – | 0 | nie (nedostupné) | – |

Autentické historické testy: **0 spracovaných** (dôvod v kap. 1).

## 5. Tematické okruhy použité pre otázky

Okruhy sú odvodené zo ŠVP pre 2. stupeň ZŠ (ISCED 2) a zo zisteného zloženia skúšok:

- **Slovenský jazyk a literatúra:** pravopis (vybrané slová, i/y, veľké písmená, interpunkcia), zvuková rovina, slovná zásoba
  a frazeológia, tvaroslovie (slovné druhy, vzory, gramatické kategórie), skladba (vetné členy, súvetia), sloh a štýly,
  literatúra (druhy, žánre, umelecké prostriedky, slovenskí autori), čítanie s porozumením.
- **Biológia** (dôraz na človeka pre SZŠ): bunka a tkanivá, oporná a pohybová, obehová, dýchacia, tráviaca, vylučovacia sústava
  a koža, nervová sústava, zmysly a hormóny, rozmnožovanie, zdravie a prvá pomoc, dedičnosť, mikroorganizmy a huby, rastliny,
  živočíchy, ekológia.
- **Matematika** (GFGL): čísla a zlomky, percentá, pomer a mierka, výrazy a mocniny, rovnice a slovné úlohy, geometria v rovine,
  telesá, štatistika, kombinatorika a pravdepodobnosť.
- **Jazykové a študijné predpoklady** (GFGL): neznámy/umelý jazyk, jazykové vzory (španielčina so zadanými vzormi), slovné
  analógie, logika a postupnosti.

## 6. Chýbajúce podklady

1. PDF kritériá všetkých troch škôl pre 2027/2028 (keď vyjdú) a 2026/2027 (počty otázok, čas, body, minimá).
2. Vzorové alebo historické testy SZŠ Strečnianska a Záhradnícka (SJL, biológia).
3. Vzorový test GFGL – slovenčina, matematika, test jazykových predpokladov.
4. Informácia, či SZŠ Záhradnícka pri 4-ročných odboroch testuje aj slovenčinu.

## 7. Odporúčania

- Ihneď po zverejnení kritérií 2027/2028 upraviť `src/data/schools.ts` (počty, čas, body) a prepnúť `official: true`.
- Ak škola zverejní vzorové testy s možnosťou použitia, pridať ich ako `sourceType: 'official'` s URL a rokom;
  ak licencia reprodukciu nedovoľuje, uložiť iba odkaz a vytvoriť vlastné otázky podľa okruhov.
- Dať otázky skontrolovať učiteľovi biológie a slovenčiny (nastaviť `verified: true` iba po ľudskej kontrole).
- Pri SZŠ zvážiť prípravu na fyzické testy a jemnú motoriku mimo aplikácie.
