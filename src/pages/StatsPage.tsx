import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { QUESTION_BY_ID } from '../data/questions';
import { SUBJECT_BY_ID, subjectName, topicName } from '../data/subjects';
import { percent } from '../lib/scoring';
import { dailyTimeline, frequentMistakes, sessionResult, streakDays, subjectStats, topicStats } from '../lib/stats';
import { DailyChart, LineChart, Progress } from '../components/Charts';

export function StatsPage() {
  const { data } = useApp();
  const finished = data.sessions.filter((s) => s.status === 'finished' && s.mode !== 'unverified');
  const sims = finished.filter((s) => s.mode === 'simulation').slice().reverse();
  const correct = data.attempts.filter((a) => a.correct).length;
  const timeline = useMemo(() => dailyTimeline(data.attempts, 21), [data.attempts]);
  const subjects = useMemo(() => subjectStats(data.attempts), [data.attempts]);
  const topics = useMemo(() => topicStats(data.attempts).sort((a, b) => a.recentAccuracy - b.recentAccuracy), [data.attempts]);
  const mistakes = useMemo(() => frequentMistakes(data.attempts, 6), [data.attempts]);
  const last = data.attempts[data.attempts.length - 1];

  if (!data.attempts.length) {
    return (
      <div>
        <div className="page-head"><h1>Štatistiky</h1></div>
        <div className="card empty">Štatistiky sa zobrazia po prvom tréningu.</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <h1>Štatistiky</h1>
        <Link to="/historia" className="btn secondary small">História testov</Link>
      </div>

      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="tile"><div className="value">{finished.length}</div><div className="label">dokončených testov</div></div>
        <div className="tile"><div className="value">{data.attempts.length}</div><div className="label">odpovedí</div></div>
        <div className="tile"><div className="value">{percent(correct, data.attempts.length)} %</div><div className="label">celková úspešnosť</div></div>
        <div className="tile"><div className="value">{streakDays(data.attempts)}</div><div className="label">dní v rade</div></div>
      </div>
      <p className="small muted">
        Posledná aktivita: {last ? new Date(last.answeredAt).toLocaleString('sk-SK') : '–'}. Úspešnosť v tréningu ukazuje, ako ti ide učivo –
        nie je to pravdepodobnosť prijatia na školu. Odpovede z režimu neoverených otázok sa nezapočítavajú.
      </p>

      <div className="card">
        <h2>Vývoj po dňoch</h2>
        <p className="small muted">Výška stĺpca = úspešnosť v daný deň, číslo nad stĺpcom = počet odpovedí.</p>
        <DailyChart data={timeline} />
      </div>

      {sims.length >= 2 && (
        <div className="card">
          <h2>Výsledky simulácií</h2>
          <LineChart
            points={sims.slice(-10).map((s) => {
              const r = sessionResult(s);
              const d = new Date(s.finishedAt ?? s.updatedAt);
              return { label: `${d.getDate()}.${d.getMonth() + 1}.`, value: percent(r.points, r.maxPoints) };
            })}
          />
        </div>
      )}

      <div className="card">
        <h2>Podľa predmetov</h2>
        {subjects.map((s) => (
          <div className="bar-row" key={s.subject}>
            <div>{subjectName(s.subject)}</div>
            <Progress value={s.accuracy * 100} color={SUBJECT_BY_ID[s.subject]?.color} />
            <div className="small" style={{ fontWeight: 600 }}>{Math.round(s.accuracy * 100)} % <span className="muted">({s.attempts})</span></div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Podľa tém</h2>
        <p className="small muted">Zoradené od najslabšej. Percento je z posledných 10 odpovedí v téme.</p>
        {topics.map((t) => (
          <div className="bar-row" key={t.topic}>
            <div>
              {topicName(t.topic)}
              <div className="small muted">{subjectName(t.subject)}</div>
            </div>
            <Progress value={t.recentAccuracy * 100} color={t.recentAccuracy < 0.6 ? '#e8590c' : t.recentAccuracy >= 0.8 ? '#2b8a3e' : undefined} />
            <div className="small" style={{ fontWeight: 600 }}>{Math.round(t.recentAccuracy * 100)} % <span className="muted">({t.attempts})</span></div>
          </div>
        ))}
      </div>

      {mistakes.length > 0 && (
        <div className="card">
          <div className="page-head" style={{ marginBottom: 4 }}>
            <h2 style={{ margin: 0 }}>Časté chyby</h2>
            <Link to="/opakovanie" className="small">Opakovať chyby</Link>
          </div>
          <ul className="list">
            {mistakes.map((m) => {
              const q = QUESTION_BY_ID.get(m.questionId);
              return (
                <li className="list-item" key={m.questionId}>
                  <div className="grow">
                    <div>{q?.question ?? m.questionId}</div>
                    <div className="small muted">{q ? topicName(q.topic) + ' · ' : ''}chyba {m.wrong}× z {m.total}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
