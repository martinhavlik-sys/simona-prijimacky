# PROJECT_STATUS – SIMONA

Posledná aktualizácia: 4. 11. 2026 · Vetva: `claude/simona-app-development-ddiun8` (main nedotknutá) · Verzia 1.0.0 · Databáza otázok 2026.11.2

## Aktuálna fáza
**Fáza 2 dokončená** (overenie obsahu, Apple UI, Vercel). Čaká sa na schválenie nasadenia a test na fyzickom iPade.

## Stav
| Oblasť | Stav |
|---|---|
| Funkcie z fázy 1 (tréning, simulácie, opakovanie, denný tréning, hviezdičky, štatistiky, zálohy, offline) | DONE – zachované, regresne otestované |
| Prieskum: SZŠ Strečnianska – kritériá 2026/2027 (2027/2028 ešte nezverejnené) | DONE |
| Prieskum: SZŠ Záhradnícka – kritériá 2027/2028 | DONE |
| Prieskum: GFGL Hronská | **BLOCKED** – gymhron.sk nedostupné (connection reset, aj archive.org) |
| Testovanie 9 – špecifikácie 2027, odkazy na oficiálne testy (bez kopírovania – autorské práva NIVAM) | DONE |
| Audit 446 otázok (zdroj + citát overený skriptom / nezávislý výpočet) | DONE – 286 VERIFIED, 54 PARTIALLY, 106 UNVERIFIED, 0 REJECTED; 7 opráv |
| Dátový model: source*, verificationStatus/Method, verifiedAt, evidence, origin, teacherReviewed | DONE |
| UI „Zdroj a overenie“ pri každej otázke | DONE |
| Predvolené testy iba z VERIFIED, režim „Neoverené otázky“ mimo štatistík | DONE |
| Apple-style UI, svetlý/tmavý/systémový vzhľad, bočný panel na iPade na šírku, Reduce Motion, safe areas, klávesnica | DONE (Chromium) / NOT TESTED (Safari iPad) |
| Vercel: `vercel.json` (SPA rewrite, cache, CSP), odstránené `_headers` a `.nvmrc` | DONE – nasadenie **nevykonané** |

## Výsledky testov
- `tsc -b` OK · `npm run build` OK · `npm test` **133 OK** · `npm run e2e` **16/16 OK** (offline, záloha/obnova, aktualizácia, tmavý režim, screenshoty, bez CSP chýb)

## Blokery / rozhodnutia pre používateľa
1. **Schválenie nasadenia na Vercel** a prepojenie s GitHubom (README).
2. **GFGL kritériá** – web nedostupný z prostredia; potrebné ručne stiahnuť alebo overiť v škole.
3. **Pravidlá slovenského pravopisu (JÚĽŠ SAV)** nedostupné – 86 otázok zo SJL zostáva UNVERIFIED.
4. **Chémia** – SZŠ Záhradnícka ju vyžaduje pri odboroch laborant (2027/2028); v aplikácii chýba. Rozhodnúť podľa záujmu o odbor.
5. Učiteľská kontrola otázok (teacherReviewed) – zatiaľ 0.

## Pokračovanie po prerušení
`npm install && npm test && npm run build && npm run e2e`. Audit: `npm run audit:fetch && npm run audit:build`.
Kritériá škôl: `src/data/schools.ts`; otázky: `src/data/questions/`; evidencia: `audit/`.
