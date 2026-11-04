import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { startTraining } from '../app/start';
import { VERIFIED_QUESTIONS } from '../data/questions';
import { SUBJECT_BY_ID } from '../data/subjects';
import type { SubjectId } from '../data/types';
import { MASTERED_BOX } from '../lib/srs';
import { percent } from '../lib/scoring';
import { topicStats } from '../lib/stats';
import { Progress } from '../components/Charts';
import { IconBack } from '../components/Icons';

const COUNTS = [5, 10, 20];

export function SubjectPage() {
  const { subjectId } = useParams();
  const { data } = useApp();
  const navigate = useNavigate();
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const subject = SUBJECT_BY_ID[subjectId as SubjectId];
  if (!subject) return <Navigate to="/precvicovat" replace />;

  const stats = new Map(topicStats(data.attempts).map((t) => [t.topic, t]));

  async function start(topic?: string) {
    setBusy(true);
    try {
      navigate(`/test/${await startTraining({ data, subject: subject.id, topic, count })}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Link to="/precvicovat" className="back"><IconBack width={20} /> Precvičovať</Link>
      <div className="page-head">
        <h1>{subject.name}</h1>
      </div>

      <div className="card tight">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>Počet otázok v tréningu</div>
            <div className="seg" role="group" aria-label="Počet otázok">
              {COUNTS.map((c) => (
                <button key={c} className={count === c ? 'on' : ''} onClick={() => setCount(c)} aria-pressed={count === c}>{c}</button>
              ))}
            </div>
          </div>
          <button className="btn" disabled={busy} onClick={() => void start()}>Mix zo všetkých tém</button>
        </div>
      </div>

      <div className="section-title">Tematické okruhy</div>
      <div className="group">
        <ul className="list">
          {subject.topics.map((t) => {
            const qs = VERIFIED_QUESTIONS.filter((q) => q.topic === t.id);
            const st = stats.get(t.id);
            const mastered = qs.filter((q) => (data.srs.get(q.id)?.box ?? 0) >= MASTERED_BOX).length;
            return (
              <li className="list-item" key={t.id} style={{ flexWrap: 'wrap' }}>
                <div className="grow" style={{ minWidth: 200 }}>
                  <div style={{ fontWeight: 600 }}>{t.name}</div>
                  <div className="xsmall muted">
                    {qs.length} overených otázok · zvládnuté {mastered}
                    {st ? ` · úspešnosť ${Math.round(st.accuracy * 100)} % (${st.attempts} odpovedí)` : ' · ešte neprecvičené'}
                  </div>
                  <div style={{ maxWidth: 320, marginTop: 6 }}>
                    <Progress value={percent(mastered, qs.length)} color={subject.color} />
                  </div>
                </div>
                <button className="btn secondary small" disabled={busy || !qs.length} onClick={() => void start(t.id)}>Precvičiť</button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
