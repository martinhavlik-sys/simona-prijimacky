import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { startSimulation } from '../app/start';
import { listT9Results } from '../db/repo';
import type { T9Result } from '../db/db';
import { daysUntil, STRECNIANSKA_T9_THRESHOLD, T9_DATE, T9_DATE_NOTE, T9_TESTS, zahradnickaPoints } from '../data/t9';
import { IconChevron, IconClipboard } from '../components/Icons';
import { Progress } from '../components/Charts';

export function scoreOf(r: T9Result) {
  const correct = r.marks.filter((m) => m === 'ok').length;
  return { correct, total: r.marks.length, percent: Math.round((correct / r.marks.length) * 1000) / 10 };
}

export function T9Page() {
  const { school } = useApp();
  const navigate = useNavigate();
  const [results, setResults] = useState<T9Result[]>([]);
  useEffect(() => {
    void listT9Results().then(setResults);
  }, []);
  const days = daysUntil(T9_DATE);

  const best = useMemo(() => {
    const out: Record<'mat' | 'sjl', number | null> = { mat: null, sjl: null };
    for (const r of results.filter((x) => x.status === 'finished')) {
      const t = T9_TESTS.find((x) => x.id === r.testId);
      if (!t) continue;
      const p = scoreOf(r).percent;
      out[t.subject] = Math.max(out[t.subject] ?? 0, p);
    }
    return out;
  }, [results]);

  const last = (testId: string) => results.find((r) => r.testId === testId && r.status === 'finished');
  const open = (testId: string) => results.find((r) => r.testId === testId && r.status === 'in-progress');

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="eyebrow">{days > 0 ? `o ${days} ${days === 1 ? 'deň' : days < 5 ? 'dni' : 'dní'}` : days === 0 ? 'dnes' : 'termín 2027 už bol'}</div>
          <h1>Testovanie 9</h1>
        </div>
      </div>
      <p className="lead">{T9_DATE_NOTE} Matematika: 30 úloh za 90 minút. Slovenčina: 30 úloh za 70 minút.</p>

      <div className="card info">
        <h3 style={{ marginBottom: 6 }}>Prečo je to dôležité</h3>
        <ul className="small" style={{ margin: 0, paddingLeft: 20 }}>
          <li><strong>SZŠ Strečnianska</strong> (kritériá 2026/2027): úspešnosť aspoň {STRECNIANSKA_T9_THRESHOLD} % v <em>každom</em> predmete = prijatie bez prijímacej skúšky.</li>
          <li><strong>SZŠ Záhradnícka</strong> (kritériá 2027/2028): z T9 získaš až 40 bodov zo 100 – slovenčina aj matematika po 20 b. (úspešnosť / 100 × 20).</li>
          {school && school.id === 'gfgl-hronska' && <li>Gymnázium F. G. Lorcu: využitie T9 v kritériách sa nepodarilo overiť.</li>}
        </ul>
      </div>

      <div className="section-title">Tvoje najlepšie výsledky</div>
      <div className="card">
        {(['mat', 'sjl'] as const).map((s) => {
          const p = best[s];
          return (
            <div className="bar-row" key={s}>
              <div>{s === 'mat' ? 'Matematika' : 'Slovenčina'}</div>
              <Progress value={p ?? 0} color={p !== null && p >= STRECNIANSKA_T9_THRESHOLD ? 'var(--ok)' : undefined} />
              <div className="val">{p === null ? '–' : `${p} %`}</div>
            </div>
          );
        })}
        <p className="xsmall muted" style={{ margin: '8px 0 0' }}>
          Zelená = aspoň {STRECNIANSKA_T9_THRESHOLD} %. Body pre SZŠ Záhradnícka: matematika {best.mat === null ? '–' : zahradnickaPoints(best.mat)} + slovenčina {best.sjl === null ? '–' : zahradnickaPoints(best.sjl)} zo 40.
        </p>
      </div>

      <div className="section-title">Oficiálne testy NIVAM</div>
      <p className="small secondary-text" style={{ margin: '-2px 4px 10px' }}>
        Test riešiš v PDF od NIVAM (na papieri alebo na iPade), aplikácia ti meria čas. Potom si ho skontroluješ podľa oficiálneho kľúča a odklikneš,
        ktoré úlohy máš správne. Úlohy ani kľúče aplikácia kvôli autorským právam neobsahuje – PDF sa otvárajú zo stránky NIVAM (potrebuješ internet).
      </p>
      <div className="group">
        {T9_TESTS.map((t) => {
          const l = last(t.id);
          const o = open(t.id);
          const sc = l ? scoreOf(l) : null;
          return (
            <Link key={t.id} className="row link" to={`/testovanie9/${t.id}`}>
              <span className="row-icon" style={{ background: t.subject === 'mat' ? '#e8590c' : '#3b5bdb' }}><IconClipboard /></span>
              <div className="grow">
                <div className="title">{t.year} – {t.subject === 'mat' ? 'matematika' : 'slovenský jazyk a literatúra'}</div>
                <div className="sub">
                  {t.tasks} úloh · {t.minutes} min{t.nationalAverage ? ` · priemer SR ${String(t.nationalAverage).replace('.', ',')} %` : ''}
                  {o ? ' · rozpracované' : ''}
                </div>
              </div>
              {sc && <span className={`chip ${sc.percent >= STRECNIANSKA_T9_THRESHOLD ? 'ok' : sc.percent >= 50 ? 'accent' : 'bad'}`}>{String(sc.percent).replace('.', ',')} %</span>}
              <IconChevron className="chev" width={18} />
            </Link>
          );
        })}
      </div>

      <div className="section-title">Cvičenie vo formáte T9 priamo v aplikácii</div>
      <div className="group">
        <button className="row link" onClick={() => void startSimulation('t9-mat').then((id) => navigate(`/test/${id}`))}>
          <span className="row-icon" style={{ background: 'var(--mint)' }}><IconClipboard /></span>
          <div className="grow">
            <div className="title">Cvičný test z matematiky (30 úloh, 90 min)</div>
            <div className="sub">Vlastné overené úlohy aplikácie v rozsahu špecifikácie T9 2027 – vyhodnotí sa automaticky</div>
          </div>
          <IconChevron className="chev" width={18} />
        </button>
      </div>
    </div>
  );
}
