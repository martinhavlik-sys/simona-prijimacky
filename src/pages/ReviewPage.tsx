import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { startReview } from '../app/start';
import { VERIFIED_QUESTIONS } from '../data/questions';
import { subjectName, topicName } from '../data/subjects';
import { isDue, isProblem } from '../lib/srs';
import { frequentMistakes } from '../lib/stats';
import { QUESTION_BY_ID } from '../data/questions';

export function ReviewPage() {
  const { data } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const now = Date.now();

  const problems = useMemo(
    () => VERIFIED_QUESTIONS.filter((q) => { const s = data.srs.get(q.id); return s && isProblem(s); }),
    [data.srs],
  );
  const due = VERIFIED_QUESTIONS.filter((q) => { const s = data.srs.get(q.id); return s && isDue(s, now); }).length;
  const byTopic = useMemo(() => {
    const m = new Map<string, number>();
    for (const q of problems) m.set(q.topic, (m.get(q.topic) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [problems]);
  const mistakes = frequentMistakes(data.attempts, 8);

  async function start(ids?: string[]) {
    setBusy(true);
    try {
      const id = await startReview(data, 15, ids);
      if (id) navigate(`/test/${id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="page-head"><h1>Opakovanie chýb</h1></div>
      <div className="card">
        <p>
          Aplikácia si pamätá každú chybu. Otázku, v ktorej si sa pomýlila, ti bude dávať znova – najprv skoro, potom v čoraz dlhších
          intervaloch (1, 3, 7, 14, 30 dní), až kým ju nezvládneš aspoň dvakrát po sebe.
        </p>
        <div className="grid-2" style={{ marginBottom: 14 }}>
          <div className="tile"><div className="value">{problems.length}</div><div className="label">otázok s chybou na zvládnutie</div></div>
          <div className="tile"><div className="value">{due}</div><div className="label">otázok je dnes na rade</div></div>
        </div>
        <button className="btn block" disabled={busy || !problems.length} onClick={() => void start()}>
          {problems.length ? `Opakovať chyby (${Math.min(15, problems.length)} otázok)` : 'Zatiaľ nemáš čo opakovať'}
        </button>
      </div>

      {byTopic.length > 0 && (
        <div className="card">
          <h2>Kde robíš chyby</h2>
          <ul className="list">
            {byTopic.map(([topic, n]) => (
              <li className="list-item" key={topic}>
                <div className="grow">
                  <div style={{ fontWeight: 600 }}>{topicName(topic)}</div>
                  <div className="small muted">{n} {n === 1 ? 'otázka' : n < 5 ? 'otázky' : 'otázok'} na zopakovanie</div>
                </div>
                <button className="btn secondary small" disabled={busy} onClick={() => void start(problems.filter((q) => q.topic === topic).map((q) => q.id))}>
                  Opakovať
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {mistakes.length > 0 && (
        <div className="card">
          <h2>Najčastejšie chyby</h2>
          <ul className="list">
            {mistakes.map((m) => {
              const q = QUESTION_BY_ID.get(m.questionId);
              return (
                <li className="list-item" key={m.questionId}>
                  <div className="grow">
                    <div>{q?.question ?? m.questionId}</div>
                    <div className="small muted">{q ? `${subjectName(q.subject)} · ${topicName(q.topic)} · ` : ''}chyba {m.wrong}× z {m.total}</div>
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
