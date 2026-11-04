import { useRef, useState } from 'react';
import { useApp } from '../app/AppContext';
import { restoreBackup, validateBackup, type BackupFile } from '../db/backup';
import { ConfirmDialog } from '../components/Dialog';
import { SCHOOLS } from '../data/schools';
import { VERIFIED_QUESTIONS } from '../data/questions';

export function OnboardingPage() {
  const { updateSettings, settings, reload } = useApp();
  const [name, setName] = useState(settings.name || 'Simonka');
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const result = await validateBackup(await file.text());
    if (!result.ok) return setError(result.error);
    setPending(result.backup);
  }

  return (
    <div className="main" style={{ maxWidth: 680, paddingBottom: 40 }}>
      <h1 style={{ marginTop: 20 }}>Vitaj v aplikácii SIMONA</h1>
      <p className="muted">Osobný tréner na prijímacie skúšky na strednú školu. Obsahuje {VERIFIED_QUESTIONS.length} overených cvičných otázok.</p>

      <div className="card">
        <label className="field">
          <span>Ako ťa máme oslovovať?</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} />
        </label>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>Na ktorú školu sa pripravuješ?</div>
        {SCHOOLS.map((s) => (
          <button key={s.id} className={`choice ${schoolId === s.id ? 'on' : ''}`} onClick={() => setSchoolId(s.id)} aria-pressed={schoolId === s.id}>
            <div>
              <div style={{ fontWeight: 600 }}>{s.shortName}</div>
              <div className="small muted">{s.address}</div>
            </div>
          </button>
        ))}
        <button className={`choice ${schoolId === null ? 'on' : ''}`} onClick={() => setSchoolId(null)} aria-pressed={schoolId === null}>
          <div>
            <div style={{ fontWeight: 600 }}>Ešte neviem</div>
            <div className="small muted">Školu môžeš kedykoľvek zmeniť v Nastaveniach.</div>
          </div>
        </button>
      </div>

      <div className="card info">
        <strong>Tvoje výsledky zostávajú iba v tomto zariadení.</strong>
        <p className="small" style={{ margin: '6px 0 0' }}>
          Aplikácia nepotrebuje účet ani internet a nikam neposiela údaje. Raz za čas si v Nastaveniach urob zálohu do súboru – ak by
          iPad vymazal dáta prehliadača, zo zálohy ich obnovíš.
        </p>
      </div>

      <button
        className="btn block"
        onClick={() => void updateSettings({ name: name.trim() || 'Simonka', targetSchoolId: schoolId, onboarded: true })}
      >
        Začať
      </button>

      <div className="center" style={{ marginTop: 18 }}>
        <button className="btn ghost" onClick={() => fileInput.current?.click()}>Už mám zálohu – obnoviť výsledky</button>
        <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => void onFile(e)} data-testid="onboarding-restore-input" />
        {error && <p className="small" style={{ color: 'var(--bad)', fontWeight: 600 }} role="status">{error}</p>}
      </div>

      {pending && (
        <ConfirmDialog
          title="Obnoviť zo zálohy?"
          message={
            <p>
              Záloha z {new Date(pending.exportedAt).toLocaleString('sk-SK')} obsahuje {pending.counts.attempts} odpovedí a {pending.counts.sessions} testov.
            </p>
          }
          confirmLabel="Obnoviť"
          onCancel={() => setPending(null)}
          onConfirm={() => void restoreBackup(pending).then(reload)}
        />
      )}
    </div>
  );
}
