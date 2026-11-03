# Testovanie

## Ako spustiť
```bash
npm install
npm test            # unit + dátové testy (Vitest)
npm run typecheck   # TypeScript
npm run build       # produkčný build
npm run e2e         # end-to-end scenár (Playwright/Chromium, emulácia iPad gen 7) – vyžaduje build
```

## Výsledky (3. 11. 2026)
| Oblasť | Test | Výsledok |
|---|---|---|
| Build | `tsc -b && vite build` | **OK** |
| Dáta | štruktúra, jedinečné/stabilné ID, duplicity, odkaz na učivo, správne odpovede, počty na tému a simuláciu | **OK** |
| Dáta | nezávislý prepočet 73 číselných výsledkov | **OK** |
| Logika | hodnotenie (single/multiple/text/čísla), Leitner, výber otázok, deterministickosť, simulácie | **OK** |
| IndexedDB | priebežné ukladanie, obnovenie rozpracovaného testu, simulácia, hviezdičky, opätovné otvorenie DB | **OK** |
| Zálohy | export → vymazanie → import, odmietnutie poškodenej/cudzej/novšej zálohy, pripomienka | **OK** |
| E2E | 14 krokov scenára z kap. 20 (nižšie) | **14/14 OK** |

Spolu: 102 unit/dátových testov OK.

### E2E scenár (`tests/e2e/run-e2e.mjs`)
1. Onboarding a úvodná obrazovka ✔
2. Tréning predmetu: odpovede, spätná väzba, vysvetlenia, hviezdička ✔
3. Zatvorenie a opätovné otvorenie – pokrok zostal ✔
4. Obnovenie rozpracovaného testu na správnej otázke ✔
5. Simulácia: časomiera, bez riešení počas testu, odovzdanie, rozbor, označenie „Modelový test“ ✔
6. Štatistiky ✔ · 7. Opakovanie chýb ✔ · 8. Označené otázky ✔
9. Záloha do JSON ✔
10. Strata dát (vymazanie IndexedDB) → obnova z uvítacej obrazovky aj z Nastavení ✔
11. **Offline**: Service Worker, spustenie bez siete, test, uloženie, opätovné otvorenie ✔
12. **Aktualizácia**: nový build → výzva „nová verzia“ → aktualizácia → výsledky zostali ✔
13. Responzivita: telefón 390 px a iPad na šírku 1180 px bez vodorovného posunu ✔

Snímky obrazovky sa ukladajú do `tests/e2e/screenshots/` (nie sú v gite).

## Manuálne overenie na fyzickom iPade (NOT TESTED)
Testy bežali v Chromiu s emuláciou iPadu, nie v Safari/WebKit. Na skutočnom iPade treba overiť:
- [ ] otvorenie v Safari a „Pridať na plochu“, spustenie z ikony (celá obrazovka, ikona, názov)
- [ ] offline: režim Lietadlo → spustenie z plochy → test → zatvorenie → opätovné otvorenie
- [ ] záloha: tlačidlo „Uložiť zálohu“ → zdieľací panel → Uložiť do Súborov; obnova výberom súboru
- [ ] dotyk, veľkosť písma, klávesnica pri textových odpovediach (číselná klávesnica)
- [ ] aktualizácia po novom nasadení (výzva sa zobrazí po otvorení aplikácie)
- [ ] bezpečnostné hlavičky z `public/_headers` (CSP) na Cloudflare – overiť, že aplikácia funguje
