import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { startStarred } from '../app/start';
import { QUESTION_BY_ID } from '../data/questions';
import { subjectName, topicName } from '../data/subjects';
import { toggleStar } from '../db/repo';
import { formatCorrectAnswer } from '../lib/scoring';
import { IconStar } from '../components/Icons';

export function StarredPage() {
  const { data, reload } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  async function start() {
    setBusy(true);
    try {
      const id = await startStarred(data);
      if (id) navigate(`/test/${id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="page-head"><h1>Moje označené otázky</h1></div>
      <div className="card">
        <p className="muted">Otázku označíš hviezdičkou počas testu (vpravo hore). Hodí sa na otázky, ktoré si chceš zopakovať alebo sa na ne opýtať učiteľa.</p>
        <button className="btn block" disabled={busy || !data.starred.length} onClick={() => void start()}>
          {data.starred.length ? `Precvičiť označené (${data.starred.length})` : 'Zatiaľ nemáš označené otázky'}
        </button>
      </div>
      {data.starred.length > 0 && (
        <div className="card">
          <ul className="list">
            {data.starred.map((s) => {
              const q = QUESTION_BY_ID.get(s.questionId);
              return (
                <li className="list-item" key={s.questionId} style={{ alignItems: 'flex-start' }}>
                  <button className="list-item link grow" style={{ padding: 0, minHeight: 0, border: 0 }} onClick={() => setOpen(open === s.questionId ? null : s.questionId)}>
                    <div>
                      <div>{q?.question ?? s.questionId}</div>
                      <div className="small muted">{q ? `${subjectName(q.subject)} · ${topicName(q.topic)}` : 'Otázka už nie je v databáze'}</div>
                      {open === s.questionId && q && (
                        <div className="small" style={{ marginTop: 8 }}>
                          <strong>Správna odpoveď:</strong> {formatCorrectAnswer(q)}
                          <br />
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  </button>
                  <button className="icon-btn on" aria-label="Odobrať hviezdičku" onClick={() => void toggleStar(s.questionId).then(reload)}>
                    <IconStar filled />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
