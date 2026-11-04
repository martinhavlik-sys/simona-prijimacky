# Zdroje dát a databáza otázok

## Oficiálne dokumenty (prijímacie konanie)

| URL | Škola | Obsah | Rok | Získané | Stav |
|---|---|---|---|---|---|
| https://szsba.edupage.org/a/prijimacie-konanie-pre-skolsky-rok-20262027 | SZŠ Strečnianska | Kriteria_PS/MAS/AV/ZZ/SAN/DVS_2026_2027.pdf | 2026/2027 | 4. 11. 2026 | stiahnuté, spracované |
| https://szsba.edupage.org/a/prijimacie-konanie-pre-skolsky-rok-20252026 | SZŠ Strečnianska | Kriteria_PS_2025_2026.pdf | 2025/2026 | 4. 11. 2026 | stiahnuté (historické) |
| https://szsba.edupage.org/a/prijimacie-konanie-pre-skolsky-rok-20242025 | SZŠ Strečnianska | Kriteria_PS_2024_2025.pdf | 2024/2025 | 4. 11. 2026 | stiahnuté (historické) |
| https://szsba.edupage.org/a/prijimacie-konanie-pre-skolsky-rok-20232024-1 | SZŠ Strečnianska | PODMIENKY_PS_denne_2023_2024.pdf | 2023/2024 | 4. 11. 2026 | stiahnuté (historické) |
| https://szsbaza.edupage.org/a/prijimacie-konanie | SZŠ Záhradnícka | termíny, odbory, odkazy na kritériá | 2026/27, 2027/28 | 4. 11. 2026 | stiahnuté |
| https://docs.google.com/document/d/1gFMWqWVMgxfmrVkDoPHPNzVTyRCHDbNd/ | SZŠ Záhradnícka | Kritériá a podmienky 2027/2028 | 2027/2028 | 4. 11. 2026 | stiahnuté, spracované |
| https://drive.google.com/file/d/1Szh1LY3TS-HqRvHErV4eI6MZAeMrkqg9/ | SZŠ Záhradnícka | Kritériá 2026/2027 | 2026/2027 | 4. 11. 2026 | stiahnuté (historické) |
| https://www.gymhron.sk/5-rocny-vzdelavaci-program | GFGL | kritériá 5-ročného programu | 2026/2027 | 4. 11. 2026 | **nedostupné** (connection reset) |
| https://www2.nucem.sk/dl/6542/… , …/6540/… | NIVAM | špecifikácie T9 2027 MAT, SJL | 2026/2027 | 4. 11. 2026 | stiahnuté |
| https://www2.nucem.sk/sk/merania/narodne-merania/testovanie-9/roky/2025-2026 | NIVAM | testy a kľúče T9 2026 | 2025/2026 | 4. 11. 2026 | len odkaz (autorské práva) |
| https://www2.nucem.sk/dl/5342/… | NIVAM | Vyhlásenie o autorstve k testom | – | 4. 11. 2026 | stiahnuté |
| https://www.statpedu.sk/…/biologia_nsv_2014.pdf, sjl_nsv_2014.pdf, matematika_nsv_2014.pdf | ŠPÚ | iŠVP ISCED 2 | 2014 | 4. 11. 2026 | stiahnuté |

Výsledkové listiny uchádzačov (Vysledky_*.pdf) sa zámerne nesťahovali – obsahujú údaje o uchádzačoch.

## Zdroje na overenie odpovedí
Register: `audit/sources.json` (~280 záznamov). Hlavné: OpenStax *Anatomy and Physiology 2e* a *Biology 2e* (Rice University,
licencia CC BY), NHS / St John Ambulance (prvá pomoc), slovenská Wikipédia (slovenské reálie, autori, gramatické pojmy),
Wiktionary (španielske tvary). Stiahnuté texty sú v `.cache/sources/` (nie sú v gite; obnovíš `npm run audit:fetch`).

## Databáza otázok (verzia 2026.11.2)
Pozri [question-quality-audit.md](question-quality-audit.md): 446 otázok, 286 VERIFIED, 54 PARTIALLY_VERIFIED, 106 UNVERIFIED, 0 REJECTED;
autentické 0, originálne podľa oficiálnych okruhov 339, všeobecné cvičné 107; kontrola učiteľom 0.

### Ako opraviť alebo overiť otázku
1. Oprav otázku v `src/data/questions/<predmet>.ts`, zvýš `rev`, **ID nemeň**. Neistú otázku: `status: 'needs-review'`, zlú: `status: 'retired'`.
2. Dôkaz zapíš do `audit/evidence.txt` (`qid|V|zdroj|presný citát`), nový zdroj do `audit/sources.json`.
3. `npm run audit:fetch && npm run audit:build && npm test` – citát sa overí automaticky.
4. Zvýš `QUESTION_BANK_VERSION` a doplň changelog.

## Changelog databázy
- **2026.11.2** (4. 11. 2026) – audit so zdrojmi; stavy overenia; 7 opráv (vrátane 1 správnej odpovede); oprava ročníkov v odkazoch na učivo biológie.
- **2026.11.1** (3. 11. 2026) – prvé vydanie, 446 originálnych otázok.
