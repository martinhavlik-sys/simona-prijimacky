# PROJECT_STATUS – SIMONA

Posledná aktualizácia: 3. 11. 2026 · Vetva: `claude/simona-app-development-ddiun8` (main nedotknutá) · Verzia 1.0.0 · Databáza otázok 2026.11.1

## Aktuálna fáza
**Fázy A–G dokončené**, čaká sa na schválenie nasadenia a na overenie na fyzickom iPade.

## Stav funkcií
| Funkcia | Stav |
|---|---|
| Úvodná obrazovka (privítanie, Dnešný tréning, akcie, štatistiky, odporúčania, posledné výsledky) | DONE |
| Tréning podľa predmetu / témy / školy so spätnou väzbou a vysvetlením | DONE |
| Simulácie podľa školy (čas, body, sekcie, bez riešení, rozbor) | DONE – parametre sú **modelové** |
| Inteligentné opakovanie (Leitner) a Opakovanie chýb | DONE |
| Denný tréning (10/15/20 otázok, mix) | DONE |
| Hviezdičky / Moje označené otázky | DONE |
| Štatistiky (testy, odpovede, úspešnosť, vývoj, predmety, témy, chyby, posledná aktivita) | DONE |
| Výber cieľovej školy, konfigurácia škôl oddelená (`src/data/schools.ts`) | DONE |
| IndexedDB – priebežné ukladanie, obnovenie rozpracovaného testu, migrácie | DONE |
| Záloha/obnova JSON (verzia, SHA-256, kompatibilita, potvrdenie), obnova z uvítacej obrazovky | DONE |
| Nahlásenie chyby v otázke | DONE |
| PWA: manifest, ikony, Service Worker, offline, aktualizácie | DONE (Chromium) / NOT TESTED (Safari iPad) |
| Cloudflare Pages konfigurácia (`_headers`, `.nvmrc`, návod) | DONE – nasadenie **nevykonané** (čaká na schválenie) |

## Obsah
- 446 originálnych otázok (SJL 130, BIO 181, MAT 93, JAZ 42), všetky `generated`, `verified: false`.
- Autentické historické testy: 0 – **BLOCKED**: sieť prostredia blokuje domény škôl (edupage.org, gymhron.sk).

## Výsledky testov
- `npm test`: 102 testov OK · `tsc -b` OK · `npm run build` OK
- `npm run e2e`: 14/14 krokov OK (onboarding, tréning, znovuotvorenie, rozpracovaný test, simulácia, štatistiky,
  opakovanie, hviezdičky, záloha, strata dát + obnova, offline, aktualizácia, responzivita)

## Blokery (vyžadujú zásah)
1. **Nasadenie** – schválenie rodiča + prepojenie Cloudflare Pages s GitHubom (návod v README).
2. **Prístup k webom škôl** – povoliť v sieťových nastaveniach prostredia domény `szsba.edupage.org`, `szsbaza.edupage.org`,
   `gymhron.sk`, `www.gymhron.sk` (prípadne `*.edupage.org`), alebo PDF stiahnuť ručne a nahrať do `sources/`.
3. **Kritériá 2027/2028** – zatiaľ nezverejnené / neoverené.

## Známe obmedzenia
- Testované v Chromiu s emuláciou iPadu, nie v Safari (checklist v `docs/testing.md`).
- CSP hlavičky z `_headers` sa uplatnia až na Cloudflare – overiť po nasadení.
- `npm audit`: 10 nálezov (low/moderate) v build-time závislostiach workbox-build (ejs/jake) – nejdú do aplikácie.

## Ďalší krok
Schválenie nasadenia → test na iPade → doplnenie oficiálnych kritérií a vzorových testov → odborná kontrola otázok.

## Pokračovanie po prerušení
`npm install && npm test && npm run build && npm run e2e`; obsah otázok v `src/data/questions/`, školy v `src/data/schools.ts`.
