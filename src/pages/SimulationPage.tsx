import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { startSimulation } from '../app/start';
import { SCHOOLS, T9_RESOURCES } from '../data/schools';
import { subjectName } from '../data/subjects';
import type { School, SimulationConfig } from '../data/types';
import { ConfirmDialog } from '../components/Dialog';
import { IconChevron, IconClipboard } from '../components/Icons';
import { percent } from '../lib/scoring';
import { sessionResult } from '../lib/stats';

const STATUS_LABEL: Record<School['criteriaStatus'], { text: string; cls: string }> = {
  verified: { text: 'Kritériá overené', cls: 'ok' },
  'partially-verified': { text: 'Oficiálne kritériá (bez počtu úloh)', cls: 'mint' },
  unverified: { text: 'Kritériá neoverené', cls: 'model' },
};
const DOC_STATUS: Record<string, string> = { downloaded: 'stiahnuté a spracované', 'search-snippet-only': 'len z vyhľadávania', blocked: 'nedostupné' };

export function SimulationPage() {
  const { school: target, data } = useApp();
  const navigate = useNavigate();
  const [pending, setPending] = useState<SimulationConfig | null>(null);
  const [busy, setBusy] = useState(false);
  const schools = target ? [target, ...SCHOOLS.filter((s) => s.id !== target.id)] : SCHOOLS;
  const openSim = data.sessions.find((s) => s.mode === 'simulation' && s.status === 'in-progress');

  async function start(sim: SimulationConfig) {
    setBusy(true);
    try {
      navigate(`/test/${await startSimulation(sim.id)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="page-head"><h1>Simulácia prijímačiek</h1></div>
      <p className="lead">
        Test na čas ako na skutočnej skúške. Počas testu sa riešenia nezobrazujú – podrobný rozbor uvidíš až po odovzdaní.
        Používajú sa iba overené otázky.
      </p>

      {openSim && (
        <div className="card info tight" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <strong>Máš rozpracovanú simuláciu: {openSim.title}</strong>
            <div className="small muted">Čas sa počas zatvorenej aplikácie nepočíta.</div>
          </div>
          <Link className="btn small" to={`/test/${openSim.id}`}>Pokračovať</Link>
        </div>
      )}

      {schools.map((school) => {
        const status = STATUS_LABEL[school.criteriaStatus];
        return (
          <div className="card" key={school.id}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 6 }}>
              <h2 style={{ margin: 0, flex: 1, minWidth: 220 }}>{school.shortName}</h2>
              {target?.id === school.id && <span className="chip accent">moja cieľová škola</span>}
              <span className={`chip ${status.cls}`}>{status.text}</span>
            </div>
            <div className="small muted" style={{ marginBottom: 8 }}>{school.address} · kritériá {school.criteriaYear}</div>
            <p className="small secondary-text">{school.criteriaNote}</p>
            <details style={{ marginBottom: 12 }}>
              <summary className="link-btn" style={{ cursor: 'pointer' }}>Podmienky prijatia a zdroje</summary>
              <ul className="small" style={{ margin: '8px 0', paddingLeft: 20 }}>
                {school.keyFacts.map((f) => <li key={f}>{f}</li>)}
              </ul>
              {school.missingSubjects?.length ? (
                <p className="small" style={{ color: 'var(--warn)' }}>V aplikácii zatiaľ chýba: {school.missingSubjects.join(', ')}.</p>
              ) : null}
              <ul className="small" style={{ margin: 0, paddingLeft: 20 }}>
                {school.criteriaSources.map((d) => (
                  <li key={d.label}>
                    <a href={d.url} target="_blank" rel="noreferrer noopener">{d.label}</a> – {d.year}, {DOC_STATUS[d.status]} ({new Date(d.retrievedAt).toLocaleDateString('sk-SK')})
                    {d.note ? ` – ${d.note}` : ''}
                  </li>
                ))}
              </ul>
            </details>
            <ul className="list">
              {school.simulations.map((sim) => {
                const qCount = sim.sections.reduce((s, x) => s + x.questionCount, 0);
                const maxPts = sim.sections.reduce((s, x) => s + x.questionCount * x.pointsPerQuestion, 0);
                const past = data.sessions.filter((s) => s.simulationId === sim.id && s.status === 'finished');
                const best = past.length ? Math.max(...past.map((s) => { const r = sessionResult(s); return percent(r.points, r.maxPoints); })) : null;
                return (
                  <li className="list-item" key={sim.id} style={{ flexWrap: 'wrap' }}>
                    <div className="grow" style={{ minWidth: 220 }}>
                      <div style={{ fontWeight: 600 }}>{sim.name}</div>
                      <div className="small muted">
                        {qCount} otázok · {sim.timeLimitMinutes} min · max. {maxPts} bodov · {sim.sections.map((s) => subjectName(s.subject)).join(', ')}
                      </div>
                      <div className="chips" style={{ marginTop: 6 }}>
                        {!sim.official && <span className="chip model">Modelový test</span>}
                        {best !== null && <span className="chip">najlepšie: {best} %</span>}
                      </div>
                    </div>
                    <button className="btn small" disabled={busy || !!openSim} onClick={() => setPending(sim)}>Spustiť</button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      <div className="section-title">Testovanie 9</div>
      <Link className="action-card" to="/testovanie9" style={{ marginBottom: 16 }}>
        <span className="icon" style={{ background: 'var(--ok-tint)', color: 'var(--ok)' }}><IconClipboard /></span>
        <span><div className="title">Oficiálne testy T9 2023–2026 s časomierou a vyhodnotením</div><div className="sub">Riešiš PDF od NIVAM, kontroluješ podľa kľúča, aplikácia vyhodnotí</div></span>
        <IconChevron className="chev" width={20} />
      </Link>
      <div className="section-title">Odkazy NIVAM</div>
      <div className="card">
        <p className="small secondary-text">
          Výsledok Testovania 9 sa započítava na SZŠ Záhradnícka a na SZŠ Strečnianska umožňuje prijatie bez skúšky (aspoň 80 %). Oficiálne
          testy s kľúčmi zverejňuje NIVAM. Aplikácia ich kvôli autorským právam nekopíruje – otvoria sa na stránke NIVAM (vyžaduje internet).
        </p>
        <ul className="small" style={{ margin: 0, paddingLeft: 20 }}>
          {T9_RESOURCES.map((r) => (
            <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer noopener">{r.label}</a></li>
          ))}
        </ul>
      </div>

      {pending && (
        <ConfirmDialog
          title={pending.name}
          message={
            <div>
              <p>
                Máš <strong>{pending.timeLimitMinutes} minút</strong> na {pending.sections.reduce((s, x) => s + x.questionCount, 0)} otázok. Medzi otázkami
                sa môžeš voľne pohybovať a odpovede meniť. Po uplynutí času sa test odovzdá automaticky.
              </p>
              <p className="small muted">
                Otázky s viacerými správnymi odpoveďami sa hodnotia ako správne iba vtedy, ak označíš všetky správne a žiadnu nesprávnu.
              </p>
              <p className="small muted">{pending.note}</p>
            </div>
          }
          confirmLabel="Začať test"
          onCancel={() => setPending(null)}
          onConfirm={() => {
            const sim = pending;
            setPending(null);
            void start(sim);
          }}
        />
      )}
    </div>
  );
}
