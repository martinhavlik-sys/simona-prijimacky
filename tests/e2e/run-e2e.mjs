/**
 * End-to-end test reálneho používania (kapitola 20 zadania) v Chromiu s emuláciou iPadu.
 * Spustenie: npm run build && npm run e2e
 *
 * Scenár: onboarding → tréning predmetu → zatvorenie/otvorenie → pokrok zostal → rozpracovaný test →
 * simulácia → výsledky → štatistiky → opakovanie chýb → záloha → strata dát → obnova zo zálohy →
 * offline spustenie a test → aktualizácia aplikácie (nový build) → výsledky zostali.
 */
import { createRequire } from 'node:module';
import { execSync, spawn } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium, devices } = pw;

const PORT = 4173;
const BASE = `http://localhost:${PORT}`;
const SHOTS = 'tests/e2e/screenshots';
mkdirSync(SHOTS, { recursive: true });

const results = [];
function step(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? '✔' : '✘'} ${name}${detail ? ' – ' + detail : ''}`);
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

function startServer() {
  // server napodobňujúci Vercel (vercel.json: rewrites, hlavičky vrátane CSP)
  const p = spawn('node', ['scripts/vercel-like-server.mjs', String(PORT)], { stdio: 'pipe', detached: true });
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('server timeout')), 20000);
    p.stdout.on('data', (d) => { if (d.toString().includes(String(PORT))) { clearTimeout(t); resolve(p); } });
    p.stderr.on('data', (d) => process.stderr.write(d));
  });
}

async function answerTraining(page, n) {
  for (let i = 0; i < n; i++) {
    const before = await page.locator('.quiz-top .small').innerText();
    const text = page.locator('#answer');
    if (await text.count()) {
      await text.fill('1');
    } else {
      await page.locator('.option').first().click();
    }
    await page.getByRole('button', { name: 'Potvrdiť odpoveď' }).click();
    await page.locator('.feedback').waitFor();
    const next = page.getByRole('button', { name: /Ďalšia otázka|Zobraziť výsledok/ });
    const last = (await next.innerText()).includes('Zobraziť výsledok');
    await next.click();
    if (!last) await page.waitForFunction((b) => document.querySelector('.quiz-top .small')?.textContent !== b && !document.querySelector('.feedback'), before);
  }
}

async function attemptsCount(page) {
  return page.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('simona');
    r.onsuccess = () => {
      const db = r.result;
      const tx = db.transaction('attempts', 'readonly');
      const c = tx.objectStore('attempts').count();
      c.onsuccess = () => { res(c.result); db.close(); };
    };
    r.onerror = () => res(-1);
  }));
}

const server = await startServer();
const browser = await chromium.launch();
const context = await browser.newContext({ ...devices['iPad (gen 7)'], acceptDownloads: true, locale: 'sk-SK' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && /Content Security Policy|Refused to/i.test(m.text())) errors.push('CSP: ' + m.text()); });

try {
  /* 1. prvé otvorenie + onboarding */
  await page.goto(BASE);
  await page.getByRole('heading', { name: 'Vitaj v aplikácii SIMONA' }).waitFor();
  await page.screenshot({ path: `${SHOTS}/01-onboarding.png`, fullPage: true });
  await page.getByRole('button', { name: /SZŠ Strečnianska/ }).click();
  await page.getByRole('button', { name: 'Začať' }).click();
  await page.getByText('Dnešný tréning').first().waitFor();
  await page.screenshot({ path: `${SHOTS}/02-domov.png`, fullPage: true });
  step('Onboarding a úvodná obrazovka', true);

  /* 2. výber predmetu a tréning */
  await page.getByRole('navigation').getByRole('link', { name: 'Precvičovať' }).click();
  await page.getByRole('link', { name: /Biológia/ }).first().click();
  await page.getByRole('button', { name: '5', exact: true }).click();
  await page.getByRole('button', { name: 'Precvičiť' }).first().click();
  await page.locator('.question-text').waitFor();
  await page.screenshot({ path: `${SHOTS}/03-otazka.png`, fullPage: true });
  // prvá odpoveď – kontrola spätnej väzby
  await page.locator('.option').first().click();
  await page.getByRole('button', { name: 'Potvrdiť odpoveď' }).click();
  await page.locator('.feedback').waitFor();
  const fb = await page.locator('.feedback h3').innerText();
  assert(/Správne|Nesprávne/.test(fb), 'chýba spätná väzba');
  await page.screenshot({ path: `${SHOTS}/04-spatna-vazba.png`, fullPage: true });
  // hviezdička
  await page.getByRole('button', { name: 'Označiť hviezdičkou' }).click();
  await page.getByRole('button', { name: /Ďalšia otázka/ }).click();
  await answerTraining(page, 4);
  await page.getByText('Výsledok tréningu').waitFor();
  await page.screenshot({ path: `${SHOTS}/05-vysledok.png`, fullPage: true });
  step('Tréning: odpovede, vyhodnotenie, vysvetlenia', true, fb);

  /* 3. zatvorenie a opätovné otvorenie */
  await page.goto(BASE + '/');
  await page.reload();
  await page.getByText('Posledné výsledky').waitFor();
  const n1 = await attemptsCount(page);
  assert(n1 === 5, `očakávaných 5 odpovedí, je ${n1}`);
  step('Po opätovnom otvorení je pokrok zachovaný', true, `${n1} odpovedí`);

  /* 4. rozpracovaný test */
  await page.getByRole('button', { name: 'Začať dnešný tréning' }).click();
  await answerTraining(page, 2);
  await page.goto(BASE + '/');
  await page.getByText(/Rozpracované/).waitFor();
  await page.getByRole('link', { name: 'Pokračovať' }).first().click();
  await page.locator('.question-text').waitFor();
  const label = await page.locator('.quiz-top .small').innerText();
  assert(label.includes('otázka 3 z'), 'pokračovanie nie je na 3. otázke: ' + label);
  step('Obnovenie rozpracovaného testu', true, label.trim());
  await page.getByRole('button', { name: 'Ukončiť test' }).click();
  await page.getByRole('button', { name: 'Skončiť a vyhodnotiť' }).click();
  await page.getByText('Výsledok tréningu').waitFor();

  /* 5. simulácia */
  await page.getByRole('navigation').getByRole('link', { name: 'Simulácia' }).click();
  await page.screenshot({ path: `${SHOTS}/06-simulacie.png`, fullPage: true });
  await page.getByRole('button', { name: 'Spustiť' }).nth(1).click(); // Biológia
  await page.getByRole('button', { name: 'Začať test' }).click();
  await page.locator('.timer').waitFor();
  for (let i = 0; i < 5; i++) {
    const text = page.locator('#answer');
    if (await text.count()) await text.fill('2'); else await page.locator('.option').nth(1).click();
    assert((await page.locator('.feedback').count()) === 0, 'v simulácii sa zobrazilo riešenie');
    await page.getByRole('button', { name: 'Ďalej' }).click();
    await page.locator('.quiz-top .small', { hasText: `otázka ${i + 2} z` }).waitFor();
  }
  await page.screenshot({ path: `${SHOTS}/07-simulacia.png`, fullPage: true });
  await page.getByRole('button', { name: 'Odovzdať test' }).first().click();
  await page.getByRole('button', { name: 'Odovzdať', exact: true }).click();
  await page.getByText('Výsledok simulácie').waitFor();
  assert(await page.getByText('Modelový test').first().isVisible(), 'chýba označenie modelového testu');
  await page.screenshot({ path: `${SHOTS}/08-vysledok-simulacie.png`, fullPage: true });
  step('Simulácia bez riešení, vyhodnotenie, označenie Modelový test', true);

  /* 6. štatistiky a slabé témy */
  await page.getByRole('navigation').getByRole('link', { name: 'Štatistiky' }).click();
  await page.getByText('Podľa tém').waitFor();
  await page.screenshot({ path: `${SHOTS}/09-statistiky.png`, fullPage: true });
  step('Štatistiky (predmety, témy, vývoj)', true);

  /* 7. opakovanie chýb */
  await page.goto(BASE + '/opakovanie');
  const reviewBtn = page.getByRole('button', { name: /Opakovať chyby \(/ });
  await reviewBtn.click();
  await page.locator('.question-text').waitFor();
  await answerTraining(page, 1);
  step('Opakovanie chýb', true);

  /* 8. označené otázky */
  await page.goto(BASE + '/oznacene');
  await page.getByRole('button', { name: /Precvičiť označené \(1\)/ }).waitFor();
  step('Moje označené otázky', true);

  /* 8b. Testovanie 9 – oficiálny test s časomierou, kontrolou podľa kľúča a vyhodnotením */
  await page.goto(BASE + '/testovanie9');
  await page.getByRole('heading', { name: 'Testovanie 9' }).waitFor();
  await page.screenshot({ path: `${SHOTS}/ui-vyska-t9.png`, fullPage: true });
  await page.getByRole('link', { name: /2026 – matematika/ }).click();
  await page.getByRole('button', { name: 'Začať' }).click();
  await page.getByRole('button', { name: 'Úloha 1: neoznačené' }).waitFor();
  for (let i = 1; i <= 30; i++) {
    const b = page.getByRole('button', { name: new RegExp(`^Úloha ${i}: `) });
    await b.click(); // → správne
    if (i % 3 === 0) await b.click(); // každá tretia → nesprávne
  }
  await page.screenshot({ path: `${SHOTS}/ui-vyska-t9-kontrola.png`, fullPage: true });
  await page.getByRole('button', { name: 'Uložiť výsledok' }).click();
  await page.getByRole('button', { name: 'Uložiť', exact: true }).click();
  await page.getByText('Posledný výsledok').waitFor();
  const t9pct = await page.locator('.result-score').first().innerText();
  assert(t9pct.includes('66,7'), 'nesprávne vyhodnotenie T9: ' + t9pct);
  await page.getByText('SZŠ Záhradnícka').first().waitFor();
  await page.screenshot({ path: `${SHOTS}/ui-vyska-t9-vysledok.png`, fullPage: true });
  await page.reload();
  await page.getByText('Posledný výsledok').waitFor();
  await page.getByRole('button', { name: 'Precvičiť' }).first().click();
  await page.locator('.question-text').waitFor();
  step('Testovanie 9: časomiera, kontrola podľa kľúča, vyhodnotenie 20/30, uloženie, odporúčané témy', true, t9pct);

  /* 9. záloha */
  await page.goto(BASE + '/nastavenia');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Uložiť zálohu/ }).click()]);
  const backupPath = `${SHOTS}/zaloha.json`;
  await download.saveAs(backupPath);
  await page.screenshot({ path: `${SHOTS}/10-nastavenia.png`, fullPage: true });
  const before = await attemptsCount(page);
  step('Záloha do súboru JSON', existsSync(backupPath), `${before} odpovedí`);

  /* 10. strata dát (iPadOS vymaže úložisko) a obnova priamo z uvítacej obrazovky */
  await page.goto(BASE + '/favicon.svg'); // stránka bez aplikácie => žiadne otvorené spojenie s DB
  await page.evaluate(() => new Promise((res, rej) => { const r = indexedDB.deleteDatabase('simona'); r.onsuccess = () => res(null); r.onerror = rej; }));
  await page.goto(BASE + '/');
  await page.getByRole('heading', { name: 'Vitaj v aplikácii SIMONA' }).waitFor();
  assert((await attemptsCount(page)) === 0, 'dáta neboli vymazané');
  await page.getByTestId('onboarding-restore-input').setInputFiles(backupPath);
  await page.getByRole('button', { name: 'Obnoviť', exact: true }).click();
  await page.getByText('Posledné výsledky').waitFor();
  const after = await attemptsCount(page);
  assert(after === before, `po obnove ${after} != ${before}`);
  // obnova cez Nastavenia (prepísanie existujúcich dát s potvrdením)
  await page.goto(BASE + '/nastavenia');
  await page.getByTestId('restore-input').setInputFiles(backupPath);
  await page.getByText('Aktuálne výsledky v tomto zariadení sa nahradia').waitFor();
  await page.getByRole('button', { name: 'Obnoviť', exact: true }).click();
  await page.getByText('Výsledky boli obnovené zo zálohy.').waitFor();
  assert((await attemptsCount(page)) === before, 'obnova v nastaveniach zlyhala');
  step('Obnova zo zálohy po strate dát (uvítacia obrazovka aj Nastavenia)', true, `${after} odpovedí`);

  /* 11. offline */
  await page.goto(BASE + '/');
  await page.waitForFunction(() => navigator.serviceWorker?.controller != null, null, { timeout: 15000 }).catch(() => undefined);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker?.controller != null, null, { timeout: 15000 });
  await context.setOffline(true);
  await page.reload();
  await page.getByText('Dnešný tréning').first().waitFor();
  await page.getByText(/Offline/).waitFor();
  await page.goto(BASE + '/precvicovat/sjl');
  await page.getByRole('button', { name: 'Precvičiť' }).first().click();
  await answerTraining(page, 2);
  await page.reload();
  await page.locator('.question-text').waitFor();
  const offCount = await attemptsCount(page);
  await page.screenshot({ path: `${SHOTS}/11-offline.png`, fullPage: true });
  assert(offCount === after + 2, `offline odpovede sa neuložili (${offCount})`);
  step('Offline: spustenie, test, uloženie, opätovné otvorenie', true, `${offCount} odpovedí`);
  await context.setOffline(false);

  /* 12. aktualizácia aplikácie po pripojení */
  execSync('npx vite build', { stdio: 'ignore', env: { ...process.env, SIMONA_VERSION: '1.0.1-e2e' } });
  await page.goto(BASE + '/');
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r?.update(); });
  await page.getByText('Je dostupná nová verzia SIMONY').waitFor({ timeout: 20000 });
  await page.screenshot({ path: `${SHOTS}/12-aktualizacia.png` });
  await Promise.all([page.waitForEvent('load', { timeout: 20000 }), page.getByRole('button', { name: 'Aktualizovať' }).click()]);
  await page.waitForTimeout(500);
  await page.goto(BASE + '/nastavenia');
  await page.getByText('1.0.1-e2e').waitFor({ timeout: 15000 });
  const upd = await attemptsCount(page);
  assert(upd === offCount, `po aktualizácii ${upd} != ${offCount}`);
  step('Aktualizácia na novú verziu zachová výsledky', true, `${upd} odpovedí`);

  /* 13. vizuálna kontrola hlavných obrazoviek – iPad na výšku a na šírku, svetlý aj tmavý režim */
  const SCREENS = [
    ['dashboard', '/'], ['predmety', '/precvicovat'], ['temy', '/precvicovat/bio'], ['simulacia', '/simulacia'],
    ['statistiky', '/statistiky'], ['oznacene', '/oznacene'], ['nastavenia', '/nastavenia'],
  ];
  const lastResult = await page.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('simona');
    r.onsuccess = () => { const tx = r.result.transaction('sessions'); const q = tx.objectStore('sessions').getAll(); q.onsuccess = () => { const f = q.result.filter((x) => x.status === 'finished').sort((a, b) => b.finishedAt - a.finishedAt); res(f[0]?.id); r.result.close(); }; };
  }));
  if (lastResult) SCREENS.push(['vysledok', `/vysledok/${lastResult}`]);
  for (const [orient, vp] of [['vyska', { width: 820, height: 1180 }], ['sirka', { width: 1180, height: 820 }]]) {
    await page.setViewportSize(vp);
    for (const [name, path] of SCREENS) {
      await page.goto(BASE + path);
      await page.waitForTimeout(350);
      await page.screenshot({ path: `${SHOTS}/ui-${orient}-${name}.png`, fullPage: true });
    }
  }
  // trénovací režim (otázka + spätná väzba) na výšku
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto(BASE + '/precvicovat/sjl');
  await page.getByRole('button', { name: 'Precvičiť' }).first().click();
  await page.locator('.question-text').waitFor();
  await page.screenshot({ path: `${SHOTS}/ui-vyska-trening.png` });
  await page.locator('.option').first().click().catch(() => page.locator('#answer').fill('x'));
  await page.getByRole('button', { name: 'Potvrdiť odpoveď' }).click();
  await page.locator('.feedback').waitFor();
  await page.screenshot({ path: `${SHOTS}/ui-vyska-spatna-vazba.png` });
  await page.getByRole('button', { name: 'Zdroj a overenie' }).click();
  await page.getByRole('dialog').waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/ui-vyska-zdroj-a-overenie.png` });
  await page.keyboard.press('Escape');
  // tmavý režim
  await page.goto(BASE + '/nastavenia');
  await page.getByRole('heading', { name: 'Vzhľad' }).waitFor();
  await page.getByRole('button', { name: 'Tmavý' }).click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark', null, { timeout: 5000 });
  for (const [name, path] of [['dashboard', '/'], ['simulacia', '/simulacia'], ['statistiky', '/statistiky']]) {
    await page.goto(BASE + path);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${SHOTS}/ui-tmavy-${name}.png`, fullPage: true });
  }
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  step('Tmavý režim sa uloží a použije', theme === 'dark', theme);
  await page.goto(BASE + '/nastavenia');
  await page.getByRole('button', { name: 'Svetlý' }).click();
  step('Screenshoty hlavných obrazoviek (iPad na výšku, na šírku, tmavý režim)', true, `${SCREENS.length * 2 + 6} snímok`);

  /* 14. responzivita – telefón na výšku a iPad na šírku */
  for (const [name, vp] of [['iphone', { width: 390, height: 844 }], ['ipad-sirka', { width: 1180, height: 820 }]]) {
    await page.setViewportSize(vp);
    await page.goto(BASE + '/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    await page.screenshot({ path: `${SHOTS}/13-${name}.png`, fullPage: true });
    step(`Responzivita ${name} (bez vodorovného posunu)`, !overflow);
  }
} catch (e) {
  step('CHYBA', false, e.message);
  await page.screenshot({ path: `${SHOTS}/chyba.png`, fullPage: true }).catch(() => undefined);
} finally {
  if (errors.length) step('JS chyby na stránke', false, errors.join(' | '));
  await browser.close();
  try { process.kill(-server.pid); } catch { server.kill(); }
  // obnov produkčný build s pôvodnou verziou
  execSync('npx vite build', { stdio: 'ignore' });
  if (errors.length === 0) console.log('Žiadne JS chyby ani porušenia CSP na stránke.');
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} krokov OK`);
process.exit(failed.length ? 1 : 0);
