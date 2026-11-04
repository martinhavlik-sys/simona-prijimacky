# Testovanie

## Ako spustiť
```bash
npm install
npm run typecheck   # TypeScript
npm test            # unit, dátové, audit a hodnotenie odpovedí (Vitest)
npm run build       # produkčný build
npm run e2e         # end-to-end scenár (Playwright/Chromium, emulácia iPadu) na serveri napodobňujúcom Vercel
```

## Výsledky (4. 11. 2026, fáza 2)
| Oblasť | Test | Výsledok |
|---|---|---|
| TypeScript | `tsc -b` | **OK** |
| Build | `vite build` (precache 15 súborov, 746 kB) | **OK** |
| Databáza otázok | štruktúra, stabilné ID, duplicity, správne odpovede, audit pre všetky otázky, VERIFIED má dôkaz, žiadna vytvorená otázka nie je autentická | **OK** |
| Matematika | nezávislý prepočet 73 číselných a 21 uzavretých úloh + prvočísla | **OK** |
| Hodnotenie odpovedí | single/multiple/text/čísla | **OK** |
| Logika | Leitner, výber otázok, simulácie iba z VERIFIED a z tém skúšky | **OK** |
| IndexedDB a zálohy | ukladanie, obnovenie testu, export/import, odmietnutie poškodenej zálohy, kompatibilita s nastaveniami v1.0, režim neoverených otázok nemení opakovanie | **OK** |
| Spolu | **133 testov** | **OK** |
| E2E | 16 krokov (nižšie) | **16/16 OK**, bez JS chýb a porušení CSP |

### E2E scenár (`tests/e2e/run-e2e.mjs`)
Server `scripts/vercel-like-server.mjs` uplatňuje pravidlá z `vercel.json` (súbory → SPA rewrite → hlavičky vrátane CSP).
1. Onboarding · 2. tréning so spätnou väzbou a hviezdičkou · 3. zatvorenie/otvorenie – pokrok zostal · 4. obnovenie rozpracovaného
testu na správnej otázke · 5. simulácia bez riešení, rozbor, „Modelový test“ · 6. štatistiky · 7. opakovanie chýb · 8. označené
otázky · 9. záloha JSON · 10. vymazanie IndexedDB → obnova z uvítacej obrazovky aj z Nastavení · 11. **offline** (Service Worker):
spustenie, test, uloženie, opätovné otvorenie · 12. **aktualizácia** na nový build so zachovaním výsledkov · 13. tmavý režim ·
14. screenshoty hlavných obrazoviek (iPad 820×1180 na výšku, 1180×820 na šírku, tmavý režim) · 15.–16. responzivita bez vodorovného posunu.

Vybrané screenshoty: `docs/screenshots/`.

### Opravy nájdené testovaním vo fáze 2
- Pri prechode na ďalšiu otázku sa obrazovka zmenila skôr, ako sa uložila pozícia – po okamžitom zatvorení aplikácie by sa
  pokračovalo o otázku skôr. Opravené (najprv uložiť, potom zobraziť).
- Nadpis „Zdroje“ v dialógu preberal farbu spätnej väzby.

## Manuálne overenie na fyzickom iPade (NOT TESTED)
Testy bežali v Chromiu s emuláciou iPadu, nie v Safari/WebKit:
- [ ] Safari → Pridať na plochu, spustenie z ikony (celá obrazovka, bezpečné oblasti, status bar)
- [ ] offline: režim Lietadlo → spustenie z plochy → test → zatvorenie → opätovné otvorenie
- [ ] záloha cez zdieľací panel → Uložiť do Súborov; obnova výberom súboru
- [ ] virtuálna klávesnica pri textových odpovediach (pole sa posunie do viditeľnej časti, číselná klávesnica)
- [ ] tmavý režim a „Znížiť pohyb“ v nastaveniach iPadOS
- [ ] po nasadení na Vercel: hlavičky (CSP, cache) a výzva na aktualizáciu po novom nasadení
