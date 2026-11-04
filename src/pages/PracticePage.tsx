import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { startTraining, startUnverified } from '../app/start';
import { UNVERIFIED_QUESTIONS, VERIFIED_QUESTIONS } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import type { SubjectId } from '../data/types';
import { MASTERED_BOX } from '../lib/srs';
import { percent } from '../lib/scoring';
import { Progress } from '../components/Charts';
import { IconChevron, IconFlag, IconRepeat, IconStar, IconTarget } from '../components/Icons';
import { ConfirmDialog } from '../components/Dialog';

export function PracticePage() {
  const { data, school, settings } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [unverifiedFor, setUnverifiedFor] = useState<SubjectId | 'all' | null>(null);
  const examSubjects = school?.examSubjects ?? [];
  const ordered = [...SUBJECTS].sort((a, b) => Number(examSubjects.includes(b.id)) - Number(examSubjects.includes(a.id)));

  async function run(fn: () => Promise<string | null>) {
    setBusy(true);
    try {
      const id = await fn();
      if (id) navigate(`/test/${id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="page-head"><h1>Precvičovať</h1></div>
      <p className="lead">Vyber predmet a tému. Po každej odpovedi uvidíš, či je správna, a krátke vysvetlenie.</p>

      <div className="section-title">Predmety</div>
      <div className="grid-2" style={{ marginBottom: 8 }}>
        {ordered.map((s) => {
          const qs = VERIFIED_QUESTIONS.filter((q) => q.subject === s.id);
          const attempts = data.attempts.filter((a) => a.subject === s.id);
          const correct = attempts.filter((a) => a.correct).length;
          const mastered = qs.filter((q) => (data.srs.get(q.id)?.box ?? 0) >= MASTERED_BOX).length;
          const forSchool = examSubjects.includes(s.id);
          return (
            <Link key={s.id} to={`/precvicovat/${s.id}`} className="action-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="dot" style={{ background: s.color, width: 12, height: 12 }} />
                <span className="title" style={{ flex: 1 }}>{s.name}</span>
                <IconChevron width={18} className="muted" />
              </div>
              <div className="chips">
                <span className="chip">{qs.length} overených otázok</span>
                {forSchool && <span className="chip accent">na skúške</span>}
                {attempts.length > 0 && <span className="chip">úspešnosť {percent(correct, attempts.length)} %</span>}
              </div>
              <Progress value={percent(mastered, qs.length)} color={s.color} />
              <div className="xsmall muted">Zvládnuté {mastered} z {qs.length}</div>
            </Link>
          );
        })}
      </div>

      <div className="section-title">Ďalšie režimy</div>
      <div className="group">
        {school && (
          <button className="row link" disabled={busy} onClick={() => void run(() => startTraining({ data, schoolId: settings.targetSchoolId, count: 15 }))}>
            <span className="row-icon" style={{ background: 'var(--accent)' }}><IconTarget /></span>
            <div className="grow"><div className="title">Mix podľa cieľovej školy</div><div className="sub">15 otázok z predmetov skúšky – {school.shortName}</div></div>
            <IconChevron className="chev" width={18} />
          </button>
        )}
        <Link className="row link" to="/opakovanie">
          <span className="row-icon" style={{ background: 'var(--warn)' }}><IconRepeat /></span>
          <div className="grow"><div className="title">Opakovanie chýb</div><div className="sub">Otázky, v ktorých si sa pomýlila</div></div>
          <IconChevron className="chev" width={18} />
        </Link>
        <Link className="row link" to="/oznacene">
          <span className="row-icon" style={{ background: '#e0a100' }}><IconStar /></span>
          <div className="grow"><div className="title">Moje označené otázky</div><div className="sub">{data.starred.length} otázok s hviezdičkou</div></div>
          <IconChevron className="chev" width={18} />
        </Link>
        <button className="row link" disabled={busy || !UNVERIFIED_QUESTIONS.length} onClick={() => setUnverifiedFor('all')}>
          <span className="row-icon" style={{ background: 'var(--muted)' }}><IconFlag /></span>
          <div className="grow">
            <div className="title">Neoverené otázky</div>
            <div className="sub">{UNVERIFIED_QUESTIONS.length} otázok čaká na overenie zdroja · nezapočítava sa do pokroku</div>
          </div>
          <IconChevron className="chev" width={18} />
        </button>
      </div>

      {unverifiedFor && (
        <ConfirmDialog
          title="Režim neoverených otázok"
          message={
            <div>
              <p>
                Tieto otázky zatiaľ nemajú dostatočne overenú správnosť podľa dôveryhodného zdroja. Môžu obsahovať nepresnosti – pri
                pochybnostiach použi tlačidlo „Nahlásiť chybu“.
              </p>
              <p className="small muted">Výsledky z tohto režimu sa nezapočítavajú do štatistík, pokroku ani opakovania chýb.</p>
            </div>
          }
          confirmLabel="Rozumiem, začať (10 otázok)"
          onCancel={() => setUnverifiedFor(null)}
          onConfirm={() => {
            const subj = unverifiedFor === 'all' ? undefined : unverifiedFor;
            setUnverifiedFor(null);
            void run(() => startUnverified(subj, 10));
          }}
        />
      )}
    </div>
  );
}
