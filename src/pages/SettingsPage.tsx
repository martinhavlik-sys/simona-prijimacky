import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { SCHOOLS } from '../data/schools';
import { SUBJECTS } from '../data/subjects';
import { ALL_QUESTIONS, QUESTION_BANK_VERSION, QUESTION_BY_ID } from '../data/questions';
import { backupFileName, createBackup, markBackupDone, restoreBackup, validateBackup, type BackupFile } from '../db/backup';
import { clearAllData } from '../db/repo';
import { ConfirmDialog, Dialog } from '../components/Dialog';
import { IconSave } from '../components/Icons';

type Msg = { kind: 'ok' | 'bad'; text: string } | null;

async function deliverFile(blob: Blob, name: string): Promise<'shared' | 'downloaded'> {
  const file = new File([blob], name, { type: 'application/json' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  // iPad: zdieľací panel umožní „Uložiť do Súborov“, poslať e-mailom a pod.
  if (nav.canShare && nav.share && nav.canShare({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: 'Záloha SIMONA' });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') throw e;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return 'downloaded';
}

export function SettingsPage() {
  const { settings, updateSettings, reload, data, persisted } = useApp();
  const location = useLocation();
  const fileInput = useRef<HTMLInputElement>(null);
  const backupRef = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState<Msg>(null);
  const [pendingRestore, setPendingRestore] = useState<{ backup: BackupFile; warnings: string[] } | null>(null);
  const [confirmClear, setConfirmClear] = useState(0);
  const [name, setName] = useState(settings.name);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);

  useEffect(() => {
    if (location.hash === '#zaloha') backupRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [location.hash]);

  const bank = useMemo(() => {
    const bySubject = SUBJECTS.map((s) => ({
      subject: s,
      active: ALL_QUESTIONS.filter((q) => q.subject === s.id && q.status === 'active').length,
      review: ALL_QUESTIONS.filter((q) => q.subject === s.id && q.status === 'needs-review').length,
    }));
    return {
      bySubject,
      official: ALL_QUESTIONS.filter((q) => q.sourceType === 'official').length,
      adapted: ALL_QUESTIONS.filter((q) => q.sourceType === 'adapted').length,
      generated: ALL_QUESTIONS.filter((q) => q.sourceType === 'generated').length,
      verified: ALL_QUESTIONS.filter((q) => q.verificationStatus === 'VERIFIED').length,
      partial: ALL_QUESTIONS.filter((q) => q.verificationStatus === 'PARTIALLY_VERIFIED').length,
      unverified: ALL_QUESTIONS.filter((q) => q.verificationStatus === 'UNVERIFIED').length,
      rejected: ALL_QUESTIONS.filter((q) => q.verificationStatus === 'REJECTED').length,
      teacher: ALL_QUESTIONS.filter((q) => q.teacherReviewed).length,
    };
  }, []);

  async function doBackup() {
    setMsg(null);
    try {
      const backup = await createBackup();
      const blob = new Blob([JSON.stringify(backup, null, 1)], { type: 'application/json' });
      const how = await deliverFile(blob, backupFileName());
      await markBackupDone();
      await reload();
      setMsg({
        kind: 'ok',
        text: how === 'shared' ? 'Záloha je pripravená. Ulož ju napríklad do aplikácie Súbory alebo na iCloud.' : 'Záloha sa stiahla do priečinka Stiahnuté súbory.',
      });
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return;
      console.error(e);
      setMsg({ kind: 'bad', text: 'Zálohu sa nepodarilo vytvoriť.' });
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    setMsg(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const text = await file.text();
    const result = await validateBackup(text);
    if (!result.ok) return setMsg({ kind: 'bad', text: result.error });
    setPendingRestore({ backup: result.backup, warnings: result.warnings });
  }

  async function doRestore() {
    if (!pendingRestore) return;
    try {
      await restoreBackup(pendingRestore.backup);
      await reload();
      setPendingRestore(null);
      setMsg({ kind: 'ok', text: 'Výsledky boli obnovené zo zálohy.' });
    } catch (e) {
      console.error(e);
      setPendingRestore(null);
      setMsg({ kind: 'bad', text: 'Obnova zlyhala. Pôvodné dáta zostali nezmenené.' });
    }
  }

  async function checkUpdate() {
    setUpdateMsg('Kontrolujem…');
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (!reg) return setUpdateMsg('Aktualizácie fungujú v nainštalovanej verzii aplikácie.');
      await reg.update();
      setUpdateMsg(reg.waiting || reg.installing ? 'Nová verzia sa sťahuje – zobrazí sa výzva na aktualizáciu.' : 'Máš najnovšiu verziu.');
    } catch {
      setUpdateMsg('Aktualizáciu sa nepodarilo overiť (si offline?).');
    }
  }

  const buildTime = typeof __BUILD_TIME__ !== 'undefined' ? new Date(__BUILD_TIME__).toLocaleString('sk-SK') : '';

  return (
    <div>
      <div className="page-head"><h1>Nastavenia</h1></div>

      <div className="card">
        <h2>Profil</h2>
        <label className="field">
          <span>Oslovenie</span>
          <input className="input" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} onBlur={() => void updateSettings({ name: name.trim() || 'Simonka' })} />
        </label>
        <label className="field">
          <span>Cieľová škola</span>
          <select className="input" value={settings.targetSchoolId ?? ''} onChange={(e) => void updateSettings({ targetSchoolId: e.target.value || null })}>
            <option value="">Ešte neviem</option>
            {SCHOOLS.map((s) => <option key={s.id} value={s.id}>{s.shortName}</option>)}
          </select>
        </label>
        <div className="field">
          <span style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Počet otázok v dennom tréningu</span>
          <div className="seg" role="group" aria-label="Počet otázok v dennom tréningu">
            {[10, 15, 20].map((n) => (
              <button key={n} className={settings.dailyCount === n ? 'on' : ''} aria-pressed={settings.dailyCount === n} onClick={() => void updateSettings({ dailyCount: n })}>{n}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Vzhľad</h2>
        <div className="seg" role="group" aria-label="Vzhľad aplikácie">
          {([['light', 'Svetlý'], ['dark', 'Tmavý'], ['system', 'Podľa systému']] as const).map(([v, l]) => (
            <button key={v} className={settings.theme === v ? 'on' : ''} aria-pressed={settings.theme === v} onClick={() => void updateSettings({ theme: v })}>{l}</button>
          ))}
        </div>
        <p className="xsmall muted" style={{ margin: '8px 0 0' }}>Animácie sa automaticky vypnú, ak máš v iPade zapnuté Znížiť pohyb (Reduce Motion).</p>
      </div>

      <div className="card" id="zaloha" ref={backupRef}>
        <h2>Záloha výsledkov</h2>
        <p>
          Výsledky sú uložené iba v tomto zariadení. iPadOS môže dáta webových aplikácií za určitých okolností vymazať (napr. pri
          nedostatku miesta alebo ak sa aplikácia dlho nepoužíva). Preto si pravidelne – ideálne raz týždenne – ulož zálohu do súboru.
        </p>
        <p className="small muted">
          Posledná záloha: {settings.lastBackupAt ? new Date(settings.lastBackupAt).toLocaleString('sk-SK') : 'ešte žiadna'} ·
          v zariadení je {data.attempts.length} odpovedí a {data.sessions.filter((s) => s.status === 'finished').length} testov.
        </p>
        <div className="btn-row">
          <button className="btn" onClick={() => void doBackup()}><IconSave width={20} /> Uložiť zálohu</button>
          <button className="btn secondary" onClick={() => fileInput.current?.click()}>Obnoviť zo zálohy</button>
          <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => void onFile(e)} data-testid="restore-input" />
        </div>
        {msg && <p className={`small`} style={{ marginTop: 12, color: msg.kind === 'ok' ? 'var(--ok)' : 'var(--bad)', fontWeight: 600 }} role="status">{msg.text}</p>}
        <p className="small muted" style={{ marginTop: 12 }}>
          Trvalé úložisko: {persisted === true ? 'povolené (prehliadač dáta nemaže automaticky)' : persisted === false ? 'nepovolené – o to dôležitejšie sú zálohy' : 'neznáme'}.
        </p>
      </div>

      <div className="card">
        <h2>Databáza otázok</h2>
        <p className="small muted">Verzia {QUESTION_BANK_VERSION}</p>
        <ul className="list">
          {bank.bySubject.map((b) => (
            <li className="list-item" key={b.subject.id}>
              <span className="dot" style={{ background: b.subject.color }} />
              <div className="grow">{b.subject.name}</div>
              <strong>{b.active}</strong>
              {b.review > 0 && <span className="chip model">{b.review} na kontrole</span>}
            </li>
          ))}
        </ul>
        <p className="small" style={{ marginTop: 10 }}>
          Autentické otázky z prijímačiek: {bank.official} · upravené podľa testov: {bank.adapted} · originálne cvičné otázky: {bank.generated} ·
          overené podľa zdroja: {bank.verified} · čiastočne: {bank.partial} · neoverené: {bank.unverified} · vyradené: {bank.rejected} ·
          skontrolované učiteľom: {bank.teacher}.
        </p>
        <p className="small muted">
          Originálne otázky vznikli podľa učiva ZŠ (ŠVP) a tém prijímačiek. Prešli automatickou kontrolou štruktúry a výpočtov, ale nie
          odbornou kontrolou učiteľa – ak nájdeš chybu, nahlás ju priamo v teste (tlačidlo pod vysvetlením).
        </p>
      </div>

      {settings.reportedQuestions.length > 0 && (
        <div className="card">
          <h2>Nahlásené otázky ({settings.reportedQuestions.length})</h2>
          <p className="small muted">Zoznam pre rodiča alebo učiteľa. Opravu otázky treba urobiť v dátach aplikácie (pozri README).</p>
          <ul className="list">
            {settings.reportedQuestions.map((r) => (
              <li className="list-item" key={r.questionId} style={{ alignItems: 'flex-start' }}>
                <div className="grow">
                  <div className="small muted">{r.questionId} · {new Date(r.at).toLocaleDateString('sk-SK')}</div>
                  <div>{QUESTION_BY_ID.get(r.questionId)?.question}</div>
                  {r.note && <div className="small"><em>Poznámka: {r.note}</em></div>}
                </div>
              </li>
            ))}
          </ul>
          <button className="btn secondary small" onClick={() => void updateSettings({ reportedQuestions: [] })}>Vymazať zoznam</button>
        </div>
      )}

      <div className="card">
        <h2>Aplikácia</h2>
        <p className="small">Verzia {typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev'}{buildTime && ` · zostavené ${buildTime}`}</p>
        <div className="btn-row">
          <button className="btn secondary small" onClick={() => void checkUpdate()}>Skontrolovať aktualizáciu</button>
        </div>
        {updateMsg && <p className="small muted" style={{ marginTop: 8 }}>{updateMsg}</p>}
        <hr className="sep" />
        <p className="small muted">
          Súkromie: aplikácia nemá účty, nepoužíva analytické služby ani reklamy a žiadne údaje neposiela na internet. Všetko je uložené
          lokálne v prehliadači tohto zariadenia.
        </p>
        <button className="btn danger-outline small" onClick={() => setConfirmClear(1)}>Vymazať všetky výsledky</button>
      </div>

      {pendingRestore && (
        <ConfirmDialog
          title="Obnoviť zo zálohy?"
          message={
            <div>
              <p>
                Záloha z {new Date(pendingRestore.backup.exportedAt).toLocaleString('sk-SK')} obsahuje {pendingRestore.backup.counts.attempts} odpovedí,{' '}
                {pendingRestore.backup.counts.sessions} testov a {pendingRestore.backup.counts.starred} označených otázok.
              </p>
              <p><strong>Aktuálne výsledky v tomto zariadení sa nahradia obsahom zálohy.</strong></p>
              {pendingRestore.warnings.map((w) => <p className="small muted" key={w}>{w}</p>)}
            </div>
          }
          confirmLabel="Obnoviť"
          danger
          onCancel={() => setPendingRestore(null)}
          onConfirm={() => void doRestore()}
        />
      )}
      {confirmClear === 1 && (
        <ConfirmDialog
          title="Vymazať všetky výsledky?"
          message={<p>Vymažú sa všetky testy, odpovede, opakovanie aj hviezdičky. Odporúčame najprv uložiť zálohu.</p>}
          confirmLabel="Pokračovať"
          danger
          onCancel={() => setConfirmClear(0)}
          onConfirm={() => setConfirmClear(2)}
        />
      )}
      {confirmClear === 2 && (
        <Dialog title="Naozaj vymazať?" onClose={() => setConfirmClear(0)}>
          <p>Túto akciu nie je možné vrátiť späť.</p>
          <div className="btn-row end">
            <button className="btn secondary" onClick={() => setConfirmClear(0)}>Nie, ponechať</button>
            <button
              className="btn danger"
              onClick={() =>
                void clearAllData().then(async () => {
                  setConfirmClear(0);
                  await reload();
                })
              }
            >
              Áno, vymazať všetko
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
