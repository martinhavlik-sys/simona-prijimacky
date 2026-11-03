import { Link } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { percent } from '../lib/scoring';
import { sessionResult } from '../lib/stats';
import { IconBack } from '../components/Icons';

export function HistoryPage() {
  const { data } = useApp();
  const finished = data.sessions.filter((s) => s.status === 'finished');
  return (
    <div>
      <Link to="/statistiky" className="back"><IconBack width={20} /> Štatistiky</Link>
      <div className="page-head"><h1>História testov</h1></div>
      <div className="card">
        {finished.length === 0 ? <p className="muted">Zatiaľ žiadne testy.</p> : (
          <ul className="list">
            {finished.map((s) => {
              const r = sessionResult(s);
              const pct = s.mode === 'simulation' ? percent(r.points, r.maxPoints) : percent(r.correct, r.total);
              return (
                <li key={s.id}>
                  <Link className="list-item link" to={`/vysledok/${s.id}`}>
                    <div className="grow">
                      <div style={{ fontWeight: 600 }}>{s.title}</div>
                      <div className="small muted">{new Date(s.finishedAt ?? s.updatedAt).toLocaleString('sk-SK')} · {r.correct}/{r.total}</div>
                    </div>
                    <span className={`chip ${pct >= 65 ? 'ok' : pct >= 40 ? 'accent' : 'bad'}`}>{pct} %</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
