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
- **Záloha a obnova** výsledkov do súboru JSON, pripomienka zálohy.
- Databáza: **446 originálnych otázok** (slovenčina 130, biológia 181, matematika 93, jazykové predpoklady 42).
  Zatiaľ žiadne autentické otázky z prijímačiek a žiadna otázka nie je odborne overená učiteľom – pozri `docs/research-report.md`.

## Pre vývojára
```bash
npm install
npm run dev        # vývojový server
npm test           # testy logiky a databázy otázok
npm run build      # produkčný build do dist/
npm run e2e        # end-to-end test (po builde)
```
Dokumentácia: [architektúra](docs/architecture.md) · [prieskum](docs/research-report.md) · [zdroje a databáza](docs/data-sources.md) ·
[testovanie](docs/testing.md) · [plán](docs/development-plan.md) · [stav projektu](PROJECT_STATUS.md)

## Nasadenie na Cloudflare Pages (po schválení)
Bezpečné oficiálne prepojenie s GitHubom – netreba žiadne tokeny:
1. Prihlás sa na https://dash.cloudflare.com (bezplatný účet) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Povoľ prístup k repozitáru `simona-prijimacky`.
3. Nastavenia buildu: Framework preset **None/Vite**, Build command `npm run build`, Build output directory `dist`,
   Production branch `main`. (Node verzia sa načíta zo súboru `.nvmrc` = 22.)
4. **Save and Deploy**. Aplikácia bude na adrese `https://<názov>.pages.dev` (HTTPS automaticky).
5. Každý ďalší commit do `main` sa nasadí automaticky; iné vetvy dostanú náhľadovú adresu.

Hlavičky a cache sú v `public/_headers`. SPA routing funguje automaticky (bez `404.html` Cloudflare vracia `index.html`).

---

## Návod pre rodiča

### Ako aplikáciu otvoriť a pridať na plochu iPadu
1. Na iPade otvor **Safari** a zadaj adresu aplikácie (napr. `https://simona-prijimacky.pages.dev`).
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
Úspešnosť v aplikácii ukazuje zvládnutie učiva, **nie pravdepodobnosť prijatia**. Simulácie sú modelové, kým sa neoveria
oficiálne kritériá škôl pre 2027/2028.
