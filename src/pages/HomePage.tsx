import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { planDaily, schoolPool, startDaily, startTraining } from '../app/start';
import { needsBackupReminder } from '../db/backup';
import { SUBJECT_BY_ID, subjectName, topicName } from '../data/subjects';
import { VERIFIED_QUESTIONS } from '../data/questions';
import { dayKey } from '../lib/random';
import { isProblem, MASTERED_BOX } from '../lib/srs';
import { percent } from '../lib/scoring';
import { sessionResult, streakDays, topicStats, weakTopics } from '../lib/stats';
import { Progress, Ring } from '../components/Charts';
import { IconBook, IconChevron, IconClipboard, IconClock, IconRepeat, IconStar } from '../components/Icons';
import { daysUntil, T9_DATE } from '../data/t9';

function greeting(name: string) {
  const h = new Date().getHours();
  const part = h < 10 ? 'Dobré ráno' : h < 18 ? 'Ahoj' : 'Dobrý večer';
  return `${part}, ${name}`;
}

export const MODE_LABEL: Record<string, string> = {
  training: 'Tréning',
  daily: 'Denný tréning',
  simulation: 'Simulácia',
  review: 'Opakovanie chýb',
  starred: 'Označené otázky',
  unverified: 'Neoverené otázky',
};

export function HomePage() {
  const { settings, school, data } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const finished = data.sessions.filter((s) => s.status === 'finished' && s.mode !== 'unverified');
  const inProgress = data.sessions.filter((s) => s.status === 'in-progress' && Object.keys(s.answers).length > 0);
  const today = dayKey();
  const dailyToday = data.sessions.filter((s) => s.mode === 'daily' && dayKey(new Date(s.createdAt)) === today);
  const dailyDone = dailyToday.find((s) => s.status === 'finished');
  const dailyOpen = dailyToday.find((s) => s.status === 'in-progress');
  const problems = [...data.srs.values()].filter(isProblem).length;
  const totalCorrect = data.attempts.filter((a) => a.correct).length;
  const streak = streakDays(data.attempts);

  const plan = useMemo(() => planDaily(data, settings.targetSchoolId, settings.dailyCount), [data, settings.targetSchoolId, settings.dailyCount]);
  const dailyProgress = dailyDone ? 1 : dailyOpen ? Object.keys(dailyOpen.answers).length / dailyOpen.questionIds.length : 0;

  /** Pokrok podľa predmetov skúšky: podiel zvládnutých overených otázok. */
  const readiness = useMemo(() => {
    const subjects = school?.examSubjects ?? ['sjl', 'bio'];
    return subjects.map((sid) => {
      const qs = VERIFIED_QUESTIONS.filter((q) => q.subject === sid);
      const mastered = qs.filter((q) => (data.srs.get(q.id)?.box ?? 0) >= MASTERED_BOX).length;
      return { sid, total: qs.length, mastered };
    });
  }, [school, data.srs]);

  const recommendations = useMemo(() => {
    const pool = schoolPool(settings.targetSchoolId);
    const poolTopics = new Set(pool.map((q) => q.topic));
    const stats = topicStats(data.attempts).filter((t) => poolTopics.has(t.topic));
    const weak = weakTopics(stats).slice(0, 2).map((t) => ({ topic: t.topic, reason: `slabšia téma · úspešnosť ${Math.round(t.recentAccuracy * 100)} %` }));
    const practiced = new Set(stats.map((t) => t.topic));
    const focus = (school?.focusTopics ?? [...poolTopics]).filter((t) => !practiced.has(t) && poolTopics.has(t));
    const fresh = focus.slice(0, 3 - weak.length).map((t) => ({ topic: t, reason: 'zatiaľ neprecvičené · téma skúšky' }));
    return [...weak, ...fresh];
  }, [data.attempts, settings.targetSchoolId, school]);

  async function go(fn: () => Promise<string | null>) {
    if (busy) return;
    setBusy(true);
    try {
      const id = await fn();
      if (id) navigate(`/test/${id}`);
    } finally {
      setBusy(false);
    }
  }

  const showBackup = needsBackupReminder(settings.lastBackupAt, data.attempts.length);
  const dateLabel = new Date().toLocaleDateString('sk-SK', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="eyebrow">{dateLabel}</div>
          <h1>{greeting(settings.name || 'Simonka')}</h1>
        </div>
        {school ? <span className="chip accent">Cieľ: {school.shortName}</span> : <Link to="/nastavenia" className="chip accent">Vybrať cieľovú školu</Link>}
      </div>

      {showBackup && (
        <div className="card warn tight" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <strong>Zálohuj si výsledky.</strong>{' '}
            <span className="secondary-text">
              {settings.lastBackupAt ? `Posledná záloha ${new Date(settings.lastBackupAt).toLocaleDateString('sk-SK')}.` : 'Zatiaľ nemáš žiadnu zálohu.'}
            </span>
          </div>
          <Link className="btn small" to="/nastavenia#zaloha">Zálohovať</Link>
        </div>
      )}

      {inProgress.slice(0, 1).map((s) => (
        <div className="card info tight" key={s.id} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <strong>Rozpracované: {s.title}</strong>
            <div className="small muted">{MODE_LABEL[s.mode]} · zodpovedané {Object.keys(s.answers).length} z {s.questionIds.length}</div>
          </div>
          <Link className="btn small" to={`/test/${s.id}`}>Pokračovať</Link>
        </div>
      ))}

      <div className="card hero">
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
          <Ring value={dailyProgress} done={!!dailyDone} label={dailyDone ? 'Hotovo' : `${Math.round(dailyProgress * 100)} %`} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <h2 style={{ marginBottom: 4 }}>Dnešný tréning</h2>
            {dailyDone ? (
              <p className="hero-sub">
                Hotovo – {sessionResult(dailyDone).correct} z {dailyDone.questionIds.length} správne. Ak chceš, daj si ďalšie kolo.
              </p>
            ) : (
              <p className="hero-sub">
                {settings.dailyCount} otázok · asi {Math.round(settings.dailyCount * 1.2)} minút
                {plan.composition.review > 0 && ` · ${plan.composition.review} na zopakovanie`}
                {plan.composition.weak > 0 && ` · ${plan.composition.weak} zo slabých tém`}
                {plan.composition.fresh > 0 && ` · ${plan.composition.fresh} nových`}
              </p>
            )}
            <div className="btn-row">
              {dailyDone ? (
                <>
                  <button className="btn white" disabled={busy} onClick={() => void go(() => startDaily(data, settings.targetSchoolId, settings.dailyCount))}>Ďalšie kolo</button>
                  <Link className="btn on-hero" to={`/vysledok/${dailyDone.id}`}>Výsledok</Link>
                </>
              ) : dailyOpen ? (
                <Link className="btn white" to={`/test/${dailyOpen.id}`}>Pokračovať v dnešnom tréningu</Link>
              ) : (
                <button className="btn white" disabled={busy || !plan.questions.length} onClick={() => void go(() => startDaily(data, settings.targetSchoolId, settings.dailyCount))}>
                  Začať dnešný tréning
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 8 }}>
        <div className="tile"><div className="value">{finished.length}</div><div className="label">dokončených testov</div></div>
        <div className="tile"><div className="value">{data.attempts.length}</div><div className="label">odpovedí</div></div>
        <div className="tile"><div className="value">{data.attempts.length ? `${percent(totalCorrect, data.attempts.length)} %` : '–'}</div><div className="label">úspešnosť</div></div>
        <div className="tile"><div className="value">{streak}</div><div className="label">{streak === 1 ? 'deň v rade' : 'dní v rade'}</div></div>
      </div>

      <div className="section-title">Pokrok v predmetoch skúšky</div>
      <div className="card">
        {readiness.map((r) => (
          <div className="bar-row" key={r.sid}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="dot" style={{ background: SUBJECT_BY_ID[r.sid].color }} />
              {SUBJECT_BY_ID[r.sid].short}
            </div>
            <Progress value={percent(r.mastered, r.total)} color={SUBJECT_BY_ID[r.sid].color} />
            <div className="val">{r.mastered}/{r.total}</div>
          </div>
        ))}
        <p className="xsmall muted" style={{ margin: '8px 0 0' }}>Zvládnuté = overená otázka zodpovedaná správne aspoň dvakrát po sebe v rozostupe dní. Nejde o pravdepodobnosť prijatia.</p>
      </div>

      <div className="section-title">Rýchle akcie</div>
      <div className="grid-2" style={{ marginBottom: 8 }}>
        <Link className="action-card" to="/precvicovat">
          <span className="icon"><IconBook /></span>
          <span><div className="title">Precvičovať predmet</div><div className="sub">Predmety a tematické okruhy</div></span>
          <IconChevron className="chev" width={20} />
        </Link>
        <Link className="action-card" to="/simulacia">
          <span className="icon" style={{ background: 'var(--mint-tint)', color: 'var(--mint)' }}><IconClock /></span>
          <span><div className="title">Simulácia prijímačiek</div><div className="sub">Test na čas bez nápovedy</div></span>
          <IconChevron className="chev" width={20} />
        </Link>
        <Link className="action-card" to="/testovanie9">
          <span className="icon" style={{ background: 'var(--ok-tint)', color: 'var(--ok)' }}><IconClipboard /></span>
          <span><div className="title">Testovanie 9</div><div className="sub">Oficiálne testy · {Math.max(0, daysUntil(T9_DATE))} dní do T9</div></span>
          <IconChevron className="chev" width={20} />
        </Link>
        <Link className="action-card" to="/opakovanie">
          <span className="icon" style={{ background: 'var(--warn-tint)', color: 'var(--warn)' }}><IconRepeat /></span>
          <span><div className="title">Opakovať chyby</div><div className="sub">{problems ? `${problems} otázok na zopakovanie` : 'Zatiaľ žiadne chyby'}</div></span>
          <IconChevron className="chev" width={20} />
        </Link>
        <Link className="action-card" to="/oznacene">
          <span className="icon" style={{ background: 'rgba(255,196,0,0.18)', color: '#d89100' }}><IconStar /></span>
          <span><div className="title">Moje označené otázky</div><div className="sub">{data.starred.length} otázok</div></span>
          <IconChevron className="chev" width={20} />
        </Link>
      </div>

      {recommendations.length > 0 && (
        <>
          <div className="section-title">Odporúčame dnes precvičiť</div>
          <div className="group">
            {recommendations.map((r) => (
              <div className="row" key={r.topic}>
                <div className="grow">
                  <div className="title">{topicName(r.topic)}</div>
                  <div className="sub">{r.reason}</div>
                </div>
                <button className="btn secondary small" disabled={busy} onClick={() => void go(() => startTraining({ data, topic: r.topic, count: 10 }))}>
                  Precvičiť
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="section-title">Posledné výsledky</div>
      {finished.length === 0 ? (
        <div className="card empty">Zatiaľ žiadne. Začni dnešným tréningom.</div>
      ) : (
        <div className="group">
          {finished.slice(0, 5).map((s) => {
            const r = sessionResult(s);
            const pct = s.mode === 'simulation' ? percent(r.points, r.maxPoints) : percent(r.correct, r.total);
            return (
              <Link key={s.id} className="row link" to={`/vysledok/${s.id}`}>
                <div className="grow">
                  <div className="title ellipsis">{s.title}</div>
                  <div className="sub">
                    {MODE_LABEL[s.mode]} · {new Date(s.finishedAt ?? s.updatedAt).toLocaleDateString('sk-SK')}
                    {s.filters?.subject ? ` · ${subjectName(s.filters.subject)}` : ''}
                  </div>
                </div>
                <span className={`chip ${pct >= 65 ? 'ok' : pct >= 40 ? 'accent' : 'bad'}`}>{pct} %</span>
                <IconChevron className="chev" width={18} />
              </Link>
            );
          })}
          {finished.length > 5 && <Link className="row link" to="/historia"><div className="grow title" style={{ color: 'var(--accent-text)' }}>Celá história</div><IconChevron className="chev" width={18} /></Link>}
        </div>
      )}
    </div>
  );
}
