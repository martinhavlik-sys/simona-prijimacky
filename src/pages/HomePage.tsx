import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { planDaily, schoolPool, startDaily, startTraining } from '../app/start';
import { needsBackupReminder } from '../db/backup';
import { subjectName, topicName } from '../data/subjects';
import { dayKey } from '../lib/random';
import { isProblem } from '../lib/srs';
import { percent } from '../lib/scoring';
import { sessionResult, streakDays, topicStats, weakTopics } from '../lib/stats';
import { IconBook, IconChevron, IconClock, IconRepeat, IconStar, IconSun } from '../components/Icons';

function greeting(name: string) {
  const h = new Date().getHours();
  const part = h < 10 ? 'Dobré ráno' : h < 18 ? 'Ahoj' : 'Dobrý večer';
  return `${part}, ${name}!`;
}

const MODE_LABEL: Record<string, string> = {
  training: 'Tréning',
  daily: 'Denný tréning',
  simulation: 'Simulácia',
  review: 'Opakovanie chýb',
  starred: 'Označené otázky',
};

export function HomePage() {
  const { settings, school, data } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const finished = data.sessions.filter((s) => s.status === 'finished');
  const inProgress = data.sessions.filter((s) => s.status === 'in-progress' && Object.keys(s.answers).length > 0);
  const today = dayKey();
  const dailyToday = data.sessions.filter((s) => s.mode === 'daily' && dayKey(new Date(s.createdAt)) === today);
  const dailyDone = dailyToday.find((s) => s.status === 'finished');
  const dailyOpen = dailyToday.find((s) => s.status === 'in-progress');
  const problems = [...data.srs.values()].filter(isProblem).length;
  const totalCorrect = data.attempts.filter((a) => a.correct).length;
  const streak = streakDays(data.attempts);

  const plan = useMemo(() => planDaily(data, settings.targetSchoolId, settings.dailyCount), [data, settings.targetSchoolId, settings.dailyCount]);

  const recommendations = useMemo(() => {
    const pool = schoolPool(settings.targetSchoolId);
    const poolTopics = new Set(pool.map((q) => q.topic));
    const stats = topicStats(data.attempts).filter((t) => poolTopics.has(t.topic));
    const weak = weakTopics(stats).slice(0, 2).map((t) => ({ topic: t.topic, reason: `úspešnosť ${Math.round(t.recentAccuracy * 100)} %` }));
    const practiced = new Set(stats.map((t) => t.topic));
    const focus = (school?.focusTopics ?? [...poolTopics]).filter((t) => !practiced.has(t) && poolTopics.has(t));
    const fresh = focus.slice(0, 3 - weak.length).map((t) => ({ topic: t, reason: 'zatiaľ neprecvičené' }));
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

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{greeting(settings.name || 'Simonka')}</h1>
          <div className="muted">
            {school ? `Cieľ: ${school.shortName}` : <Link to="/nastavenia">Vyber si cieľovú školu</Link>}
          </div>
        </div>
      </div>

      {showBackup && (
        <div className="card warn tight" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <strong>Zálohuj si výsledky.</strong>{' '}
            {settings.lastBackupAt ? `Posledná záloha: ${new Date(settings.lastBackupAt).toLocaleDateString('sk-SK')}.` : 'Ešte nemáš žiadnu zálohu.'}
          </div>
          <Link className="btn small" to="/nastavenia#zaloha">Zálohovať</Link>
        </div>
      )}

      {inProgress.slice(0, 1).map((s) => (
        <div className="card info tight" key={s.id} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <strong>Rozpracované: {s.title}</strong>
            <div className="small muted">
              {MODE_LABEL[s.mode]} · zodpovedané {Object.keys(s.answers).length} z {s.questionIds.length}
            </div>
          </div>
          <Link className="btn small" to={`/test/${s.id}`}>Pokračovať</Link>
        </div>
      ))}

      <div className="card hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <IconSun width={24} height={24} />
          <h2 style={{ margin: 0 }}>Dnešný tréning</h2>
        </div>
        {dailyDone ? (
          <>
            <p>
              Hotovo! Dnes si dala {sessionResult(dailyDone).correct} z {dailyDone.questionIds.length} správne. Ak chceš, môžeš si dať ďalšie kolo.
            </p>
            <div className="btn-row">
              <button className="btn white" disabled={busy} onClick={() => void go(() => startDaily(data, settings.targetSchoolId, settings.dailyCount))}>Ďalšie kolo</button>
              <Link className="btn ghost" style={{ color: '#fff' }} to={`/vysledok/${dailyDone.id}`}>Pozrieť výsledok</Link>
            </div>
          </>
        ) : (
          <>
            <p className="muted">
              {settings.dailyCount} otázok · asi {Math.round(settings.dailyCount * 1.2)} minút
              {plan.composition.review > 0 && ` · ${plan.composition.review} na zopakovanie`}
              {plan.composition.weak > 0 && ` · ${plan.composition.weak} zo slabých tém`}
              {plan.composition.fresh > 0 && ` · ${plan.composition.fresh} nových`}
            </p>
            {dailyOpen ? (
              <Link className="btn white" to={`/test/${dailyOpen.id}`}>Pokračovať v dnešnom tréningu</Link>
            ) : (
              <button className="btn white" disabled={busy || !plan.questions.length} onClick={() => void go(() => startDaily(data, settings.targetSchoolId, settings.dailyCount))}>
                Začať dnešný tréning
              </button>
            )}
          </>
        )}
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Link className="action-card" to="/precvicovat">
          <span className="icon"><IconBook /></span>
          <span><div className="title">Precvičovať predmet</div><div className="sub">Vyber predmet alebo tému</div></span>
          <IconChevron className="chev" width={20} />
        </Link>
        <Link className="action-card" to="/simulacia">
          <span className="icon"><IconClock /></span>
          <span><div className="title">Simulácia prijímačiek</div><div className="sub">Test na čas bez nápovedy</div></span>
          <IconChevron className="chev" width={20} />
        </Link>
        <Link className="action-card" to="/opakovanie">
          <span className="icon" style={{ background: '#fff1e6', color: '#e8590c' }}><IconRepeat /></span>
          <span><div className="title">Opakovať chyby</div><div className="sub">{problems ? `${problems} otázok na zopakovanie` : 'Zatiaľ žiadne chyby'}</div></span>
          <IconChevron className="chev" width={20} />
        </Link>
        <Link className="action-card" to="/oznacene">
          <span className="icon" style={{ background: '#fff9e0', color: '#e8a200' }}><IconStar /></span>
          <span><div className="title">Moje označené otázky</div><div className="sub">{data.starred.length} otázok</div></span>
          <IconChevron className="chev" width={20} />
        </Link>
      </div>

      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="tile"><div className="value">{finished.length}</div><div className="label">dokončených testov</div></div>
        <div className="tile"><div className="value">{data.attempts.length}</div><div className="label">odpovedí</div></div>
        <div className="tile"><div className="value">{data.attempts.length ? `${percent(totalCorrect, data.attempts.length)} %` : '–'}</div><div className="label">úspešnosť</div></div>
        <div className="tile"><div className="value">{streak}</div><div className="label">{streak === 1 ? 'deň v rade' : 'dní v rade'}</div></div>
      </div>

      {recommendations.length > 0 && (
        <div className="card">
          <h2>Odporúčame dnes precvičiť</h2>
          <ul className="list">
            {recommendations.map((r) => (
              <li className="list-item" key={r.topic}>
                <div className="grow">
                  <div style={{ fontWeight: 600 }}>{topicName(r.topic)}</div>
                  <div className="small muted">{r.reason}</div>
                </div>
                <button className="btn secondary small" disabled={busy} onClick={() => void go(() => startTraining({ data, topic: r.topic, count: 10 }))}>
                  Precvičiť
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card">
        <div className="page-head" style={{ marginBottom: 4 }}>
          <h2 style={{ margin: 0 }}>Posledné výsledky</h2>
          {finished.length > 5 && <Link to="/historia" className="small">Všetky</Link>}
        </div>
        {finished.length === 0 ? (
          <p className="muted">Zatiaľ žiadne. Začni dnešným tréningom.</p>
        ) : (
          <ul className="list">
            {finished.slice(0, 5).map((s) => {
              const r = sessionResult(s);
              const pct = s.mode === 'simulation' ? percent(r.points, r.maxPoints) : percent(r.correct, r.total);
              return (
                <li key={s.id}>
                  <Link className="list-item link" to={`/vysledok/${s.id}`}>
                    <div className="grow">
                      <div className="ellipsis" style={{ fontWeight: 600 }}>{s.title}</div>
                      <div className="small muted">
                        {MODE_LABEL[s.mode]} · {new Date(s.finishedAt ?? s.updatedAt).toLocaleDateString('sk-SK')}
                        {s.filters?.subject ? ` · ${subjectName(s.filters.subject)}` : ''}
                      </div>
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
