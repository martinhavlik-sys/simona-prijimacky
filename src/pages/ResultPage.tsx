import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Session } from '../db/db';
import { getSession } from '../db/repo';
import { QUESTION_BY_ID } from '../data/questions';
import { subjectName, topicName } from '../data/subjects';
import { findSimulation } from '../data/schools';
import { formatCorrectAnswer, formatGivenAnswer, percent } from '../lib/scoring';
import { sessionResult } from '../lib/stats';
import { useApp } from '../app/AppContext';
import { startReview } from '../app/start';
import { Progress } from '../components/Charts';
import { IconCheck, IconX } from '../components/Icons';
import { SourceNote } from '../components/SourceNote';

function minutes(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m ? `${m} min ${s} s` : `${s} s`;
}

export function ResultPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { data } = useApp();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [onlyWrong, setOnlyWrong] = useState(false);

  useEffect(() => {
    void getSession(sessionId ?? '').then((s) => setSession(s ?? null));
  }, [sessionId]);

  const result = useMemo(() => (session ? sessionResult(session) : null), [session]);
  const topics = useMemo(() => {
    if (!session) return [];
    const map = new Map<string, { total: number; correct: number }>();
    for (const id of session.questionIds) {
      const t = session.snapshots[id]?.topic ?? '?';
      const x = map.get(t) ?? { total: 0, correct: 0 };
      x.total++;
      if (session.answers[id]?.correct) x.correct++;
      map.set(t, x);
    }
    return [...map.entries()].sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total);
  }, [session]);

  if (session === undefined) return <p className="muted">Načítavam…</p>;
  if (!session || !result) return <div className="card"><p>Výsledok sa nenašiel.</p><Link to="/" className="btn">Domov</Link></div>;
  if (session.status !== 'finished') {
    return (
      <div className="card">
        <p>Tento test ešte nie je dokončený.</p>
        <Link to={`/test/${session.id}`} className="btn">Pokračovať v teste</Link>
      </div>
    );
  }

  const isSim = session.mode === 'simulation';
  const sim = session.simulationId ? findSimulation(session.simulationId) : undefined;
  const pct = isSim ? percent(result.points, result.maxPoints) : percent(result.correct, result.total);
  const wrongIds = session.questionIds.filter((id) => !session.answers[id]?.correct);
  const totalTimeSec = isSim
    ? session.elapsedSec
    : Object.values(session.answers).reduce((s, a) => s + a.timeMs, 0) / 1000;

  async function repeatWrong() {
    const id = await startReview(data, wrongIds.length, wrongIds);
    if (id) navigate(`/test/${id}`);
  }

  const message =
    pct >= 85 ? 'Výborne! Takto ďalej.' : pct >= 65 ? 'Dobrá práca. Pozri si chyby a zopakuj ich.' : pct >= 40 ? 'Je čo zlepšovať – chyby ti ukážu, kde začať.' : 'Nevzdávaj sa. Každá chyba je informácia, čo sa ešte doučiť.';

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="muted small">{isSim ? 'Výsledok simulácie' : 'Výsledok tréningu'}</div>
          <h1>{session.title}</h1>
        </div>
        {isSim && sim && !sim.sim.official && <span className="chip model">Modelový test</span>}
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div className="result-score" style={{ color: pct >= 65 ? 'var(--ok)' : pct >= 40 ? 'var(--accent)' : 'var(--bad)' }}>{pct} %</div>
          <div style={{ flex: 1, minWidth: 200 }}>
            {isSim ? (
              <div style={{ fontWeight: 600 }}>{result.points} z {result.maxPoints} bodov · {result.correct} z {result.total} správne</div>
            ) : (
              <div style={{ fontWeight: 600 }}>{result.correct} z {result.total} správne</div>
            )}
            <div className="muted small">
              Čas: {minutes(totalTimeSec)}
              {session.timedOut && ' · test sa ukončil po uplynutí času'}
              {isSim && result.answered < result.total && ` · nezodpovedané: ${result.total - result.answered}`}
            </div>
            <p style={{ margin: '8px 0 0' }}>{message}</p>
          </div>
        </div>
        {isSim && (
          <p className="source-note">
            Výsledok je orientačný. Úspešnosť v tréningu ani v modelovom teste nie je pravdepodobnosť prijatia – o prijatí rozhodujú
            oficiálne kritériá školy (body zo skúšky, prospech, ďalšie kritériá a počet uchádzačov).
          </p>
        )}
      </div>

      {isSim && result.sections.length > 1 && (
        <div className="card">
          <h2>Podľa predmetov</h2>
          {result.sections.map((s) => (
            <div className="bar-row" key={s.subject}>
              <div>{subjectName(s.subject)}</div>
              <Progress value={percent(s.points, s.maxPoints)} />
              <div className="small" style={{ fontWeight: 600 }}>{s.points}/{s.maxPoints} b.</div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h2>Podľa tém</h2>
        {topics.map(([t, x]) => (
          <div className="bar-row" key={t}>
            <div>{topicName(t)}</div>
            <Progress value={percent(x.correct, x.total)} color={x.correct / x.total < 0.6 ? '#e8590c' : undefined} />
            <div className="small" style={{ fontWeight: 600 }}>{x.correct}/{x.total}</div>
          </div>
        ))}
      </div>

      <div className="btn-row" style={{ marginBottom: 16 }}>
        {wrongIds.length > 0 && (
          <button className="btn" onClick={() => void repeatWrong()}>Zopakovať chyby z tohto testu ({wrongIds.length})</button>
        )}
        <Link className="btn secondary" to="/">Domov</Link>
      </div>

      <div className="card">
        <div className="page-head" style={{ marginBottom: 6 }}>
          <h2 style={{ margin: 0 }}>Rozbor otázok</h2>
          <div className="seg">
            <button className={!onlyWrong ? 'on' : ''} onClick={() => setOnlyWrong(false)}>Všetky</button>
            <button className={onlyWrong ? 'on' : ''} onClick={() => setOnlyWrong(true)}>Len chyby</button>
          </div>
        </div>
        {session.questionIds
          .map((id, i) => ({ id, i }))
          .filter(({ id }) => !onlyWrong || !session.answers[id]?.correct)
          .map(({ id, i }) => {
            const q = QUESTION_BY_ID.get(id);
            const a = session.answers[id];
            const ok = !!a?.correct;
            return (
              <details className="qreview" key={id}>
                <summary>
                  <span className={`chip ${ok ? 'ok' : 'bad'}`} aria-label={ok ? 'správne' : 'nesprávne'}>
                    {ok ? <IconCheck width={14} /> : <IconX width={14} />} {i + 1}
                  </span>
                  <span style={{ flex: 1 }}>{q?.question ?? session.snapshots[id]?.text}</span>
                </summary>
                {q ? (
                  <div style={{ padding: '10px 0 4px 4px' }}>
                    {q.passage && <div className="passage small">{q.passage}</div>}
                    <p><strong>Tvoja odpoveď:</strong> {a ? formatGivenAnswer(q, a.given) : '—'}</p>
                    <p><strong>Správna odpoveď:</strong> {formatCorrectAnswer(q)}</p>
                    <p>{q.explanation}</p>
                    {q.options?.some((o) => o.note) && (
                      <ul className="small">
                        {q.options.filter((o) => o.note).map((o) => <li key={o.id}><strong>{o.text}:</strong> {o.note}</li>)}
                      </ul>
                    )}
                    <SourceNote question={q} />
                  </div>
                ) : (
                  <p className="muted small">Otázka už nie je v databáze.</p>
                )}
              </details>
            );
          })}
      </div>
    </div>
  );
}
