# Architektúra

## Stack
- **React 19 + TypeScript + Vite 8** – statická SPA, žiadny backend.
- **IndexedDB** (knižnica `idb`) – všetky výsledky lokálne v zariadení.
- **PWA**: `vite-plugin-pwa` (Workbox) – manifest, ikony, Service Worker s precache celej aplikácie vrátane databázy otázok.
- **Hosting**: Cloudflare Pages (statické súbory z `dist/`).
- Bez účtov, cloudovej databázy, analytiky a externých AI API.

## Štruktúra
```
src/
  data/            obsah oddelený od logiky
    types.ts         dátový model otázky a školy
    subjects.ts      predmety a témy
    schools.ts       konfigurácia škôl a simulácií (upravuje sa bez zásahu do logiky)
    questions/       databáza otázok po predmetoch + builder + verzia
  lib/             čistá, testovateľná logika
    scoring.ts       hodnotenie odpovedí
    srs.ts           inteligentné opakovanie (Leitner)
    selection.ts     výber otázok (tréning, denný tréning, opakovanie, simulácia)
    stats.ts         štatistiky
    random.ts        deterministický generátor (seed)
    optionOrder.ts   premiešanie poradia možností
    sessions.ts      vytváranie relácií
  db/              IndexedDB: schéma + migrácie (db.ts), repozitár (repo.ts), zálohy (backup.ts)
  app/             kontext aplikácie, spúšťanie testov, routing
  pages/           obrazovky
  components/      UI komponenty, SVG grafy
tests/unit/        Vitest (logika, dáta, IndexedDB cez fake-indexeddb, zálohy)
tests/e2e/         Playwright scenár reálneho používania (offline, záloha, aktualizácia)
```

## Dátový model otázky
`id` (stabilné, `predmet-tema-NNN`), `revision`, `subject`, `topic`, `subtopic?`, `question`, `passage?`,
`type` (single-choice / multiple-choice / text-input), `options?` (s voliteľnou poznámkou k možnosti), `correctAnswers`,
`numeric?`, `caseSensitive?`, `explanation`, `difficulty` 1–3, `sourceType` (official / adapted / generated),
`sourceSchool?`, `sourceYear?`, `sourceUrl?`, `curriculumRef`, `verified`, `status` (active / needs-review / retired), `tags`.

## Lokálne úložisko (IndexedDB `simona`, verzia 1)
| Store | Obsah |
|---|---|
| `kv` | nastavenia (meno, cieľová škola, denný počet, posledná záloha, nahlásené otázky) |
| `sessions` | testy – rozpracované aj dokončené, odpovede, poradie, čas, kópie znenia otázok |
| `attempts` | história každej odpovede (otázka, revízia, predmet, téma, správnosť, čas) |
| `srs` | stav opakovania každej otázky |
| `starred` | hviezdičky |

- Ukladá sa **priebežne** po každej odpovedi; simulácia ukladá čas každých 5 s a pri skrytí aplikácie.
- Migrácie sú len doplňujúce (`if (oldVersion < N)`), existujúce dáta sa nikdy nemažú.
- História je čitateľná aj po zmene/odstránení otázky (`snapshots` v relácii, `questionRev` v pokuse).
- Aplikácia žiada `navigator.storage.persist()`.

## Hodnotenie
- single-choice: presne správna možnosť; multiple-choice: **všetko alebo nič**; text-input: normalizácia medzier
  a veľkosti písmen (diakritika sa rozlišuje), čísla akceptujú čiarku aj bodku.
- Simulácia: body podľa `pointsPerQuestion` sekcie, nezodpovedané = 0 b.

## Inteligentné opakovanie
Leitnerove priečinky 0–5, intervaly 0/1/3/7/14/30 dní. Správne → o priečinok vyššie (nová otázka rovno do 2),
chyba → priečinok 1 a hneď na opakovanie. Otázka je zvládnutá od priečinka 3. Priorita = posledná chyba,
chybovosť, počet dní po termíne. Plne deterministické, bez AI.

## Denný tréning
10 otázok (nastaviteľné 10/15/20): až 40 % na opakovanie, až 30 % zo slabých tém (úspešnosť < 70 % z posledných
10 odpovedí, min. 3 odpovede), zvyšok nové otázky rozložené cez témy (prednosť témy cieľovej školy). Seed = dátum.

## Zálohy
JSON s `app`, `backupFormat`, `dbVersion`, `appVersion`, `questionBankVersion`, `exportedAt`, počtami a
**SHA-256 checksumom** dát. Import overí formát, verziu (odmietne novšiu), integritu a zobrazí potvrdenie pred prepísaním.
Obnova je atomická (jedna transakcia). Na iPade sa záloha ukladá cez zdieľací panel („Uložiť do Súborov“).

## Offline a aktualizácie
Service Worker predcachuje všetky súbory (≈ 530 kB). Nová verzia sa stiahne na pozadí, aplikácia zobrazí
„Je dostupná nová verzia“ → po potvrdení sa načíta. IndexedDB sa pri aktualizácii nemení.
`_headers`: `index.html`, `sw.js` a manifest bez cache, `/assets/*` immutable.
