# Plán vývoja

Stavy: **DONE** (dokončené a overené) · **IN PROGRESS** · **BLOCKED** (vyžaduje zásah) · **NOT TESTED** (implementované, neoverené)

| Fáza | Obsah | Stav |
|---|---|---|
| A | Kontrola prostredia, prieskum škôl, architektúra, dátový model | DONE (prieskum čiastočný – sťahovanie PDF BLOCKED) |
| B | Databáza otázok: 446 originálnych otázok, validácia | DONE · autentické testy BLOCKED · odborná kontrola učiteľom chýba |
| C | Tréning, simulácie, hodnotenie, lokálne ukladanie | DONE |
| D | Opakovanie chýb, denný tréning, hviezdičky, štatistiky | DONE |
| E | PWA, offline, inštalácia, zálohy, aktualizácie | DONE (Chromium) · NOT TESTED na fyzickom iPade/Safari |
| F | Testy, opravy, kontrola obsahu | DONE (automatizované) |
| G | Produkčný build, konfigurácia Cloudflare Pages | DONE (pripravené) · nasadenie čaká na schválenie |

## Ďalšie kroky (podľa priority)
1. **Schválenie a nasadenie** na Cloudflare Pages (návod v README) – vyžaduje rodiča.
2. **Overenie na iPade** – checklist v `docs/testing.md`.
3. **Kritériá 2027/2028** – po zverejnení upraviť `src/data/schools.ts`, prepnúť `official: true` iba pri overených parametroch.
4. **Povoliť sieť k doménam škôl** (alebo ručne nahrať PDF do `sources/`) → spracovať vzorové testy.
5. **Odborná kontrola otázok** učiteľom → `verified: true`; nahlásené otázky v Nastaveniach.
6. Rozšírenie databázy (najmä slovenčina – čítanie s porozumením, matematika – geometria) podľa zistených testov.
