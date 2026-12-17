# SIMONA – Príprava na prijímacie skúšky

Osobný tréner pre Simonku (9. ročník) na prijímacie skúšky na strednú školu. Webová aplikácia (PWA) pre iPad,
funguje aj bez internetu, všetky výsledky sú uložené len v zariadení.

**Cieľové školy:** SZŠ Strečnianska (Bratislava), SZŠ Záhradnícka (Bratislava), Gymnázium F. G. Lorcu –
5-ročný slovensko-španielsky bilingválny program (Hronská 3, Podunajské Biskupice).

## Čo aplikácia vie
- **Dnešný tréning** – 10 otázok denne (nové, chyby, opakovanie, slabé témy).
- **Precvičovanie** predmetu alebo témy s okamžitou spätnou väzbou a vysvetlením.
- **Simulácia prijímačiek** na čas bez nápovedy, s bodovaním a podrobným rozborom (zatiaľ **modelové** testy).
- **Opakovanie chýb** (deterministický Leitnerov systém), **hviezdičky**, **štatistiky** s grafmi.
- **Testovanie 9** – oficiálne testy NIVAM 2023–2026 s časomierou, kontrolou podľa kľúča, porovnaním s priemerom SR, bodmi pre školy a odporúčaním tém (úlohy sa otvárajú z NIVAM, aplikácia ich nekopíruje).
- **Záloha a obnova** výsledkov do súboru JSON, pripomienka zálohy.
- Databáza: **446 originálnych otázok** (slovenčina 130, biológia 181, matematika 93, jazykové predpoklady 42), z toho
  **286 overených podľa zdroja** (citát z dôveryhodného zdroja alebo nezávislý výpočet) – iba tie sa používajú v predvolenom
  tréningu a simuláciách. Ostatné sú v samostatnom režime „Neoverené otázky“. Pri každej otázke je „Zdroj a overenie“.
  Audit: `docs/question-quality-audit.md`. Žiadna otázka zatiaľ nie je autentická ani skontrolovaná učiteľom.
- Vzhľad inšpirovaný Apple HIG: svetlý (predvolený) a tmavý režim, bočný panel na iPade na šírku, rešpektuje „Znížiť pohyb“.

## Pre vývojára
```bash
npm install
npm run dev        # vývojový server
npm test           # testy logiky a databázy otázok
npm run build      # produkčný build do dist/
npm run e2e        # end-to-end test (po builde)
npm run audit:fetch && npm run audit:build   # stiahnutie zdrojov a overenie citátov v audite otázok
```
Dokumentácia: [architektúra](docs/architecture.md) · [prieskum](docs/research-report.md) · [zdroje a databáza](docs/data-sources.md) ·
[testovanie](docs/testing.md) · [plán](docs/development-plan.md) · [stav projektu](PROJECT_STATUS.md)

## Nasadenie na Vercel (po schválení)
Aplikácia je statická PWA – Vercel iba publikuje súbory z `dist/`. Žiadny backend, databáza ani tokeny v repozitári.
1. Prihlás sa na https://vercel.com (bezplatný plán Hobby) cez **Continue with GitHub**.
2. **Add New… → Project → Import** repozitár `simona-prijimacky` (Vercel požiada o povolenie prístupu k repozitáru – stačí len tento).
3. Nastavenia sa načítajú z `vercel.json` (Framework Vite, Build `npm run build`, Output `dist`, Node 22 z `package.json`). Nič nemeň.
4. Production Branch nastav na `main` (Settings → Git). Vetva `claude/…` dostane len náhľadovú adresu (Preview).
5. **Deploy** → aplikácia bude na `https://<názov>.vercel.app` (HTTPS automaticky).

`vercel.json` je potrebný: zabezpečuje SPA presmerovanie (otvorenie priamej adresy napr. `/statistiky`), správne cache hlavičky
pre Service Worker (`sw.js` a `index.html` bez cache, `/assets/*` nemenné) a bezpečnostné hlavičky (CSP). Lokálne sa správanie
Vercelu dá vyskúšať: `npm run build && node scripts/vercel-like-server.mjs` (používa ho aj `npm run e2e`).

---

## Návod pre rodiča

### Ako aplikáciu otvoriť a pridať na plochu iPadu
1. Na iPade otvor **Safari** a zadaj adresu aplikácie (napr. `https://simona-prijimacky.vercel.app`).
2. Klepni na ikonu **Zdieľať** (štvorček so šípkou) → **Pridať na plochu** → **Pridať**.
3. Odteraz spúšťaj SIMONU **z ikony na ploche**. Po prvom otvorení funguje aj bez internetu.
> Dôležité: dáta aplikácie spustenej z plochy a v Safari sú oddelené. Používaj vždy ikonu na ploche.

### Ako sa ukladajú výsledky
Automaticky po každej odpovedi, iba v iPade (nikam sa neposielajú). Rozpracovaný test pokračuje po opätovnom otvorení.

### Záloha (odporúčame raz týždenne)
1. V aplikácii **Viac** (Nastavenia) → **Uložiť zálohu**.
2. V zdieľacom paneli zvoľ **Uložiť do Súborov** → napr. iCloud Drive → **Uložiť**.
Aplikácia na zálohu sama pripomenie, ak je staršia ako 7 dní.

### Obnova zálohy
- Ak iPad dáta vymazal, aplikácia sa otvorí uvítacou obrazovkou → **Už mám zálohu – obnoviť výsledky** → vyber súbor.
- Alebo kedykoľvek: **Viac** → **Obnoviť zo zálohy** → vyber súbor → potvrď (aktuálne výsledky sa nahradia).

### Aktualizácia
Keď vyjde nová verzia, po otvorení aplikácie sa zobrazí **„Je dostupná nová verzia“** → **Aktualizovať**.
Výsledky zostanú zachované. Ručne: **Viac** → **Skontrolovať aktualizáciu**.

### Chyba v otázke
Pod vysvetlením je **Nahlásiť chybu v otázke**. Zoznam nahlásených otázok nájdeš vo **Viac** – dá sa poslať vývojárovi na opravu.

### Dôležité upozornenie
Úspešnosť v aplikácii ukazuje zvládnutie učiva, **nie pravdepodobnosť prijatia**. Body v simuláciách SZŠ zodpovedajú
oficiálnym kritériám (Strečnianska 2026/2027, Záhradnícka 2027/2028), počet úloh a čas sú modelové – školy ich nezverejňujú.
