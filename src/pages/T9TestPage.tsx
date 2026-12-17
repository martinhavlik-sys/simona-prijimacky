import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { startTraining } from '../app/start';
import { deleteT9Result, listT9Results, saveT9Result } from '../db/repo';
import type { T9Result } from '../db/db';
import { STRECNIANSKA_T9_THRESHOLD, T9_BY_ID, zahradnickaPoints } from '../data/t9';
import { topicName } from '../data/subjects';
import { VERIFIED_QUESTIONS } from '../data/questions';
import { newId } from '../lib/random';
import { ConfirmDialog } from '../components/Dialog';
import { IconBack, IconExternal } from '../components/Icons';
import { scoreOf } from './T9Page';

function fmt(sec: number) {
  const s = Math.max(0, Math.floor(Math.abs(sec)));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
const pct = (n: number) => String(n).replace('.', ',');
const missingText = (n: number) => (n === 1 ? 'chýba 1 úloha' : n < 5 ? `chýbajú ${n} úlohy` : `chýba ${n} úloh`);

export function T9TestPage() {
  const { testId } = useParams();
  const test = testId ? T9_BY_ID.get(testId) : undefined;
  const { data } = useApp();
  const navigate = useNavigate();
  const [results, setResults] = useState<T9Result[] | null>(null);
  const [current, setCurrent] = useState<T9Result | null>(null);
  const [running, setRunning] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const curRef = useRef<T9Result | null>(null);
  // priebežné ukladanie pracuje len s rozpracovaným pokusom
  curRef.current = current?.status === 'in-progress' ? current : null;

  useEffect(() => {
    if (!test) return;
    void listT9Results().then((all) => {
      const mine = all.filter((r) => r.testId === test.id);
      setResults(mine);
      setCurrent(mine.find((r) => r.status === 'in-progress') ?? null);
    });
  }, [test]);

  // časomiera – beží len pri otvorenej aplikácii, priebežne sa ukladá
  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setCurrent((c) => (c ? { ...c, elapsedSec: c.elapsedSec + 1 } : c));
    }, 1000);
    const persist = setInterval(() => curRef.current && void saveT9Result(curRef.current), 5000);
    const onHide = () => document.visibilityState === 'hidden' && curRef.current && void saveT9Result(curRef.current);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      clearInterval(tick);
      clearInterval(persist);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [running]);

  const finished = useMemo(() => (results ?? []).filter((r) => r.status === 'finished').sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0)), [results]);
  const latest = finished[0];

  if (!test) return <Navigate to="/testovanie9" replace />;
  if (!results) return <p className="muted">Načítavam…</p>;

  const limit = test.minutes * 60;
  const remaining = current ? limit - current.elapsedSec : limit;

  async function begin() {
    const now = Date.now();
    const r: T9Result = { id: newId('t9'), testId: test!.id, status: 'in-progress', createdAt: now, updatedAt: now, elapsedSec: 0, marks: Array(test!.tasks).fill(null) };
    setCurrent(await saveT9Result(r));
    setResults((rs) => [...(rs ?? []), r]);
    setRunning(true);
  }

  async function mark(i: number) {
    const cur = curRef.current;
    if (!cur) return;
    const order: T9Result['marks'][number][] = [null, 'ok', 'bad'];
    const marks = cur.marks.slice();
    marks[i] = order[(order.indexOf(marks[i]) + 1) % order.length];
    const next = { ...cur, marks };
    curRef.current = next; // rýchle ťukanie za sebou nesmie stratiť predchádzajúce označenie
    setCurrent(next);
    await saveT9Result(next);
  }

  async function finish() {
    if (!current) return;
    // najprv odpojiť priebežné ukladanie časomiery, inak by po zastavení prepísalo ukončený pokus rozpracovaným
    curRef.current = null;
    setRunning(false);
    const done = await saveT9Result({ ...current, status: 'finished', finishedAt: Date.now(), marks: current.marks.map((m) => m ?? 'bad') });
    setCurrent(null);
    setResults((rs) => [...(rs ?? []).filter((r) => r.id !== done.id), done]);
    setConfirmSave(false);
    window.scrollTo(0, 0);
  }

  async function discard() {
    if (!current) return;
    curRef.current = null;
    setRunning(false);
    await deleteT9Result(current.id);
    setResults((rs) => (rs ?? []).filter((r) => r.id !== current.id));
    setCurrent(null);
    setConfirmDiscard(false);
  }

  const unmarked = current ? current.marks.filter((m) => m === null).length : 0;

  return (
    <div>
      <Link to="/testovanie9" className="back"><IconBack width={20} /> Testovanie 9</Link>
      <div className="page-head">
        <div>
          <div className="eyebrow">Oficiálny test NIVAM · {test.tasks} úloh · {test.minutes} minút</div>
          <h1>{test.title.replace('Testovanie 9 ', 'T9 ')}</h1>
        </div>
      </div>

      {latest && !current && <ResultCard r={latest} />}

      {!current ? (
        <div className="card">
          <h2>{latest ? 'Skúsiť znova' : 'Ako na to'}</h2>
          <ol className="small" style={{ paddingLeft: 20, margin: '0 0 14px' }}>
            <li>Otvor test v PDF (najlepšie si ho vytlač alebo píš na papier).</li>
            <li>Ťukni na <strong>Začať</strong> – spustí sa časomiera {test.minutes} minút.</li>
            <li>Po dopísaní otvor <strong>kľúč správnych odpovedí</strong> a pri každej úlohe označ, či ju máš správne.</li>
            <li>Ulož výsledok – uvidíš úspešnosť, body pre školy a témy, ktoré treba precvičiť.</li>
          </ol>
          <div className="btn-row">
            <a className="btn secondary" href={test.testUrl} target="_blank" rel="noreferrer noopener"><IconExternal width={18} /> Otvoriť test (PDF)</a>
            <button className="btn" onClick={() => void begin()}>Začať</button>
          </div>
        </div>
      ) : (
        <>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 180 }}>
                <div className="eyebrow">{remaining >= 0 ? 'Zostávajúci čas' : 'Čas vypršal – prekročené o'}</div>
                <div className="result-score" style={{ fontSize: 44, color: remaining < 0 ? 'var(--bad)' : remaining < 600 ? 'var(--warn)' : undefined }} aria-live="off">
                  {fmt(remaining)}
                </div>
              </div>
              <div className="btn-row">
                <a className="btn secondary small" href={test.testUrl} target="_blank" rel="noreferrer noopener"><IconExternal width={16} /> Test (PDF)</a>
                <button
                  className="btn small"
                  onClick={() => {
                    if (running && curRef.current) void saveT9Result(curRef.current); // pri pozastavení uložiť čas
                    setRunning((r) => !r);
                  }}
                >{running ? 'Pozastaviť' : current.elapsedSec ? 'Pokračovať' : 'Spustiť časomieru'}</button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="page-head" style={{ marginBottom: 8, alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>Kontrola podľa kľúča</h2>
              <a className="btn secondary small" href={test.keyUrl} target="_blank" rel="noreferrer noopener"><IconExternal width={16} /> Kľúč (PDF)</a>
            </div>
            <p className="small secondary-text">Ťuknutím prepínaš: neoznačené → <span style={{ color: 'var(--ok)', fontWeight: 600 }}>správne</span> → <span style={{ color: 'var(--bad)', fontWeight: 600 }}>nesprávne</span>. Neoznačené úlohy sa pri uložení rátajú ako nesprávne.</p>
            <div className="qnav t9-grid" role="group" aria-label="Úlohy testu">
              {current.marks.map((m, i) => (
                <button
                  key={i}
                  className={m === 'ok' ? 't9-ok' : m === 'bad' ? 't9-bad' : ''}
                  onClick={() => void mark(i)}
                  aria-label={`Úloha ${i + 1}: ${m === 'ok' ? 'správne' : m === 'bad' ? 'nesprávne' : 'neoznačené'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="small muted" style={{ marginTop: 10 }}>
              Správne {current.marks.filter((x) => x === 'ok').length} · nesprávne {current.marks.filter((x) => x === 'bad').length} · neoznačené {unmarked}
            </div>
            <div className="quiz-actions">
              <button className="btn secondary" onClick={() => setConfirmDiscard(true)}>Zahodiť pokus</button>
              <button className="btn" onClick={() => setConfirmSave(true)}>Uložiť výsledok</button>
            </div>
          </div>
        </>
      )}

      {finished.length > 1 && (
        <>
          <div className="section-title">História pokusov</div>
          <div className="group">
            {finished.map((r) => {
              const sc = scoreOf(r);
              return (
                <div className="row" key={r.id}>
                  <div className="grow">
                    <div className="title">{sc.correct} / {sc.total} bodov</div>
                    <div className="sub">{new Date(r.finishedAt ?? r.updatedAt).toLocaleDateString('sk-SK')} · čas {fmt(r.elapsedSec)}</div>
                  </div>
                  <span className={`chip ${sc.percent >= STRECNIANSKA_T9_THRESHOLD ? 'ok' : 'accent'}`}>{pct(sc.percent)} %</span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {confirmSave && current && (
        <ConfirmDialog
          title="Uložiť výsledok?"
          message={<p>{unmarked ? `Neoznačené úlohy (${unmarked}) sa započítajú ako nesprávne.` : 'Všetky úlohy sú označené.'}</p>}
          confirmLabel="Uložiť"
          onCancel={() => setConfirmSave(false)}
          onConfirm={() => void finish()}
        />
      )}
      {confirmDiscard && (
        <ConfirmDialog
          title="Zahodiť tento pokus?"
          message={<p>Označené úlohy a čas sa nezachovajú.</p>}
          confirmLabel="Zahodiť"
          danger
          onCancel={() => setConfirmDiscard(false)}
          onConfirm={() => void discard()}
        />
      )}
    </div>
  );

  function ResultCard({ r }: { r: T9Result }) {
    const sc = scoreOf(r);
    const weak = new Map<string, number>();
    r.marks.forEach((m, i) => {
      const topic = test!.taskTopics?.[i];
      if (m !== 'ok' && topic) weak.set(topic, (weak.get(topic) ?? 0) + 1);
    });
    const weakList = [...weak.entries()].sort((a, b) => b[1] - a[1]);
    return (
      <>
        <div className="card">
          <div className="eyebrow">Posledný výsledok · {new Date(r.finishedAt ?? r.updatedAt).toLocaleDateString('sk-SK')}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <div className="result-score" style={{ color: sc.percent >= STRECNIANSKA_T9_THRESHOLD ? 'var(--ok)' : sc.percent >= 50 ? 'var(--accent)' : 'var(--bad)' }}>
              {pct(sc.percent)} %
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ fontWeight: 600 }}>{sc.correct} z {sc.total} bodov · čas {fmt(r.elapsedSec)} z {test!.minutes}:00</div>
              {test!.nationalAverage && (
                <div className="small secondary-text">
                  Celoslovenský priemer v {test!.year}: {pct(test!.nationalAverage)} % – si {sc.percent >= test!.nationalAverage ? 'nad' : 'pod'} priemerom.
                </div>
              )}
            </div>
          </div>
          <hr className="sep" />
          <div className="facts">
            <dt>SZŠ Strečnianska</dt>
            <dd>{sc.percent >= STRECNIANSKA_T9_THRESHOLD ? `Splnené ${STRECNIANSKA_T9_THRESHOLD} % – v tomto predmete by si spĺňala podmienku prijatia bez skúšky (treba v oboch predmetoch).` : `Na prijatie bez skúšky treba aspoň ${STRECNIANSKA_T9_THRESHOLD} % (${missingText(Math.ceil(((STRECNIANSKA_T9_THRESHOLD - sc.percent) / 100) * sc.total - 1e-9))}).`}</dd>
            <dt>SZŠ Záhradnícka</dt>
            <dd>{String(zahradnickaPoints(sc.percent)).replace('.', ',')} z 20 bodov za tento predmet</dd>
          </div>
          <p className="xsmall muted" style={{ margin: '10px 0 0' }}>Ide o tréningový výsledok zo starého testu, nie o pravdepodobnosť prijatia.</p>
        </div>
        {weakList.length > 0 && (
          <>
            <div className="section-title">Čo precvičiť (podľa chybných úloh)</div>
            <div className="group">
              {weakList.map(([topic, n]) => (
                <div className="row" key={topic}>
                  <div className="grow">
                    <div className="title">{topicName(topic)}</div>
                    <div className="sub">{n} {n === 1 ? 'chybná úloha' : n < 5 ? 'chybné úlohy' : 'chybných úloh'}</div>
                  </div>
                  {VERIFIED_QUESTIONS.some((q) => q.topic === topic) ? (
                    <button className="btn secondary small" onClick={() => void startTraining({ data, topic, count: 10 }).then((id) => navigate(`/test/${id}`))}>Precvičiť</button>
                  ) : (
                    <span className="xsmall muted">zatiaľ bez overených otázok</span>
                  )}
                </div>
              ))}
            </div>
            <p className="xsmall muted" style={{ margin: '-8px 4px 16px' }}>Zaradenie úloh k témam je orientačné (urobil ho autor aplikácie podľa obsahu úloh).</p>
          </>
        )}
      </>
    );
  }
}
