import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { startTraining } from '../app/start';
import { VERIFIED_QUESTIONS } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { MASTERED_BOX } from '../lib/srs';
import { percent } from '../lib/scoring';
import { Progress } from '../components/Charts';
import { IconChevron, IconRepeat, IconStar, IconTarget } from '../components/Icons';

export function PracticePage() {
  const { data, school, settings } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const examSubjects = school?.examSubjects ?? [];
  const ordered = [...SUBJECTS].sort((a, b) => Number(examSubjects.includes(b.id)) - Number(examSubjects.includes(a.id)));

  async function mix() {
    setBusy(true);
    try {
      navigate(`/test/${await startTraining({ data, schoolId: settings.targetSchoolId, count: 15 })}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="page-head"><h1>Precvičovať</h1></div>
      <p className="muted">Po každej odpovedi uvidíš, či je správna, a krátke vysvetlenie.</p>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        {ordered.map((s) => {
          const qs = VERIFIED_QUESTIONS.filter((q) => q.subject === s.id);
          const attempts = data.attempts.filter((a) => a.subject === s.id);
          const correct = attempts.filter((a) => a.correct).length;
          const mastered = qs.filter((q) => (data.srs.get(q.id)?.box ?? 0) >= MASTERED_BOX).length;
          const forSchool = examSubjects.includes(s.id);
          return (
            <Link key={s.id} to={`/precvicovat/${s.id}`} className="card" style={{ textDecoration: 'none', color: 'inherit', marginBottom: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span className="dot" style={{ background: s.color }} />
                <h3 style={{ margin: 0, flex: 1 }}>{s.name}</h3>
                <IconChevron width={20} className="muted" />
              </div>
              <div className="chips" style={{ marginBottom: 10 }}>
                <span className="chip">{qs.length} otázok</span>
                {forSchool && <span className="chip accent">na prijímačkách</span>}
                {attempts.length > 0 && <span className="chip">úspešnosť {percent(correct, attempts.length)} %</span>}
              </div>
              <Progress value={percent(mastered, qs.length)} color={s.color} />
              <div className="small muted" style={{ marginTop: 6 }}>Zvládnuté: {mastered} z {qs.length}</div>
            </Link>
          );
        })}
      </div>

      <div className="grid">
        {school && (
          <button className="action-card" disabled={busy} onClick={() => void mix()}>
            <span className="icon"><IconTarget /></span>
            <span><div className="title">Mix podľa cieľovej školy</div><div className="sub">15 otázok z predmetov skúšky ({school.shortName})</div></span>
            <IconChevron className="chev" width={20} />
          </button>
        )}
        <Link className="action-card" to="/opakovanie">
          <span className="icon" style={{ background: '#fff1e6', color: '#e8590c' }}><IconRepeat /></span>
          <span><div className="title">Opakovanie chýb</div><div className="sub">Otázky, v ktorých si sa pomýlila</div></span>
          <IconChevron className="chev" width={20} />
        </Link>
        <Link className="action-card" to="/oznacene">
          <span className="icon" style={{ background: '#fff9e0', color: '#e8a200' }}><IconStar /></span>
          <span><div className="title">Moje označené otázky</div><div className="sub">{data.starred.length} otázok s hviezdičkou</div></span>
          <IconChevron className="chev" width={20} />
        </Link>
      </div>
    </div>
  );
}
