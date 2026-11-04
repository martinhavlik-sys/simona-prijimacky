import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Session } from '../db/db';
import { answerQuestion, finishSession, getSession, saveSession, toggleStar } from '../db/repo';
import { QUESTION_BY_ID } from '../data/questions';
import { subjectName, topicName } from '../data/subjects';
import { findSimulation } from '../data/schools';
import type { Question } from '../data/types';
import { orderedOptions } from '../lib/optionOrder';
import { formatCorrectAnswer, isAnswerCorrect } from '../lib/scoring';
import { useApp } from '../app/AppContext';
import { ConfirmDialog, Dialog } from '../components/Dialog';
import { IconCheck, IconFlag, IconStar, IconX } from '../components/Icons';
import { Progress } from '../components/Charts';
import { SourceNote } from '../components/SourceNote';

function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function QuizPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { data, reload, settings, updateSettings } = useApp();
  const [session, setSession] = useState<Session | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [selection, setSelection] = useState<string[]>([]);
  const [textValue, setTextValue] = useState('');
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportNote, setReportNote] = useState('');
  const [navBusy, setNavBusy] = useState(false);
  const [starredIds, setStarredIds] = useState<Set<string>>(() => new Set(data.starred.map((s) => s.questionId)));
  const questionStart = useRef(Date.now());
  const sessionRef = useRef<Session | null>(null);
  const finishing = useRef(false);
  sessionRef.current = session;

  const isSim = session?.mode === 'simulation';
  const qid = session ? session.questionIds[session.currentIndex] : undefined;
  const question: Question | undefined = qid ? QUESTION_BY_ID.get(qid) : undefined;
  const existing = qid && session ? session.answers[qid] : undefined;
  const revealed = !isSim && !!existing;
  const options = useMemo(() => (question && session ? orderedOptions(question, session.id) : []), [question, session?.id]);

  /* ---- načítanie relácie ---- */
  useEffect(() => {
    let alive = true;
    void getSession(sessionId ?? '').then((s) => {
      if (!alive) return;
      if (!s) return setNotFound(true);
      if (s.status === 'finished') return navigate(`/vysledok/${s.id}`, { replace: true });
      setSession(s);
    });
    return () => {
      alive = false;
    };
  }, [sessionId, navigate]);

  /* ---- pri zmene otázky načítaj uloženú odpoveď ---- */
  useEffect(() => {
    if (!session || !qid) return;
    const a = session.answers[qid];
    setSelection(a && question?.type !== 'text-input' ? a.given : []);
    setTextValue(a && question?.type === 'text-input' ? a.given[0] ?? '' : '');
    questionStart.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.id, session?.currentIndex]);

  const finish = useCallback(
    async (opts: { timedOut?: boolean } = {}) => {
      const s = sessionRef.current;
      if (!s || finishing.current) return;
      finishing.current = true;
      let toFinish = s;
      if (s.mode !== 'simulation') {
        // predčasne ukončený tréning – hodnotia sa len zodpovedané otázky
        const answered = s.questionIds.filter((id) => s.answers[id]);
        toFinish = { ...s, questionIds: answered.length ? answered : s.questionIds };
      }
      const done = await finishSession(toFinish, QUESTION_BY_ID, opts);
      await reload();
      navigate(`/vysledok/${done.id}`, { replace: true });
    },
    [navigate, reload],
  );

  /* ---- časomiera simulácie (počíta len čas, keď je aplikácia otvorená) ---- */
  useEffect(() => {
    if (!isSim) return;
    const tick = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setSession((prev) => (prev ? { ...prev, elapsedSec: prev.elapsedSec + 1 } : prev));
    }, 1000);
    const persist = setInterval(() => {
      if (sessionRef.current && !finishing.current) void saveSession(sessionRef.current);
    }, 5000);
    const onHide = () => {
      if (document.visibilityState === 'hidden' && sessionRef.current && !finishing.current) void saveSession(sessionRef.current);
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    return () => {
      clearInterval(tick);
      clearInterval(persist);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
    };
  }, [isSim]);

  const remaining = session?.timeLimitSec ? session.timeLimitSec - session.elapsedSec : null;
  useEffect(() => {
    if (isSim && remaining !== null && remaining <= 0) void finish({ timedOut: true });
  }, [isSim, remaining, finish]);

  if (notFound) {
    return (
      <div className="card">
        <h2>Test sa nenašiel</h2>
        <button className="btn" onClick={() => navigate('/')}>Domov</button>
      </div>
    );
  }
  if (!session || !qid) return <p className="muted">Načítavam test…</p>;

  const total = session.questionIds.length;
  const idx = session.currentIndex;
  const answeredCount = session.questionIds.filter((id) => session.answers[id]?.given.length).length;
  const given = question?.type === 'text-input' ? (textValue.trim() ? [textValue] : []) : selection;

  /* ---- akcie ---- */
  async function persistSimAnswer(s: Session): Promise<Session> {
    if (!question || !qid) return s;
    const prev = s.answers[qid];
    if (!given.length) {
      if (!prev) return s;
      const { [qid]: _removed, ...rest } = s.answers;
      void _removed;
      const next = { ...s, answers: rest };
      await saveSession(next);
      return next;
    }
    if (prev && JSON.stringify(prev.given) === JSON.stringify(given)) return s;
    return answerQuestion(s, question, given, (prev?.timeMs ?? 0) + (Date.now() - questionStart.current));
  }

  async function goTo(index: number) {
    if (!session || navBusy) return;
    setNavBusy(true);
    try {
      let s = session;
      if (isSim) s = await persistSimAnswer(s);
      // čas mohol medzitým pribudnúť (časomiera) – zachováme aktuálnu hodnotu
      const elapsedSec = sessionRef.current?.elapsedSec ?? s.elapsedSec;
      const next = { ...s, elapsedSec, currentIndex: Math.max(0, Math.min(total - 1, index)) };
      // najprv uložiť, až potom zobraziť – po zatvorení aplikácie sa pokračuje na správnej otázke
      await saveSession(next);
      setSession(next);
    } finally {
      setNavBusy(false);
    }
  }

  async function confirmAnswer() {
    if (!session || !question || !given.length || navBusy) return;
    setNavBusy(true);
    try {
      const next = await answerQuestion(session, question, given, Date.now() - questionStart.current);
      setSession(next);
    } finally {
      setNavBusy(false);
    }
  }

  async function nextQuestion() {
    if (!session) return;
    if (idx >= total - 1) return finish();
    await goTo(idx + 1);
  }

  async function submitSimulation() {
    if (!session) return;
    const s = await persistSimAnswer(session);
    sessionRef.current = s;
    setSession(s);
    await finish();
  }

  function toggleOption(id: string) {
    if (revealed || !question || navBusy) return;
    if (question.type === 'multiple-choice') {
      setSelection((sel) => (sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]));
    } else {
      setSelection([id]);
    }
  }

  async function onStar() {
    if (!qid) return;
    const on = await toggleStar(qid);
    setStarredIds((prev) => {
      const n = new Set(prev);
      if (on) n.add(qid);
      else n.delete(qid);
      return n;
    });
    void reload();
  }

  async function sendReport() {
    if (!qid) return;
    await updateSettings({
      reportedQuestions: [...settings.reportedQuestions.filter((r) => r.questionId !== qid), { questionId: qid, note: reportNote.trim(), at: Date.now() }],
    });
    setReportOpen(false);
    setReportNote('');
  }

  const sim = session.simulationId ? findSimulation(session.simulationId) : undefined;
  const correctNow = revealed && question ? isAnswerCorrect(question, existing!.given) : false;

  return (
    <div>
      <div className="quiz-top">
        <button className="icon-btn" aria-label="Ukončiť test" onClick={() => setConfirmEnd(true)}>
          <IconX />
        </button>
        <div className="grow">
          <div className="q-meta small">
            {session.title} · otázka {idx + 1} z {total}
          </div>
          <Progress value={((isSim ? answeredCount : idx + (revealed ? 1 : 0)) / total) * 100} />
        </div>
        {isSim && remaining !== null && (
          <div className={`timer ${remaining < 300 ? 'low' : ''}`} aria-label="Zostávajúci čas">
            {formatTime(remaining)}
          </div>
        )}
        <button className={`icon-btn ${starredIds.has(qid) ? 'on' : ''}`} aria-label={starredIds.has(qid) ? 'Odobrať hviezdičku' : 'Označiť hviezdičkou'} aria-pressed={starredIds.has(qid)} onClick={onStar}>
          <IconStar filled={starredIds.has(qid)} />
        </button>
      </div>

      {!question ? (
        <div className="card">
          <p>Táto otázka bola z databázy odstránená alebo sa upravuje. Pôvodné znenie: „{session.snapshots[qid]?.text}“</p>
          <button className="btn" onClick={() => void nextQuestion()}>Pokračovať</button>
        </div>
      ) : (
        <div className="card quiz-card">
          {session.mode === 'unverified' && (
            <div className="chip model" style={{ marginBottom: 10 }}>Neoverená otázka – nezapočítava sa do pokroku</div>
          )}
          <div className="chips" style={{ marginBottom: 12 }}>
            <span className="chip accent">{subjectName(question.subject)}</span>
            <span className="chip">{topicName(question.topic)}</span>
            {question.type === 'multiple-choice' && <span className="chip model">viac správnych odpovedí</span>}
          </div>
          {question.passage && <div className="passage">{question.passage}</div>}
          <div className="question-text">{question.question}</div>

          {question.type === 'text-input' ? (
            <div>
              <label className="sr-only" htmlFor="answer">Tvoja odpoveď</label>
              <input
                id="answer"
                className="text-answer"
                value={revealed ? existing!.given[0] ?? '' : textValue}
                onChange={(e) => setTextValue(e.target.value)}
                disabled={revealed}
                inputMode={question.numeric ? 'decimal' : 'text'}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder={question.numeric ? 'Napíš číslo' : 'Napíš odpoveď'}
                enterKeyHint="done"
                onFocus={(e) => {
                  // na iPade: po zobrazení klávesnice posunúť pole do viditeľnej časti
                  const el = e.currentTarget;
                  setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isSim && !revealed) void confirmAnswer();
                }}
              />
              {question.numeric && <div className="small muted" style={{ marginTop: 6 }}>Desatinné číslo môžeš písať s čiarkou aj bodkou.</div>}
            </div>
          ) : (
            <div className="options" role={question.type === 'multiple-choice' ? 'group' : 'radiogroup'}>
              {options.map((o, i) => {
                const chosen = revealed ? existing!.given.includes(o.id) : selection.includes(o.id);
                const isCorrect = question.correctAnswers.includes(o.id);
                let cls = 'option';
                if (question.type === 'multiple-choice') cls += ' multi';
                if (revealed) {
                  if (isCorrect) cls += ' correct';
                  else if (chosen) cls += ' wrong';
                } else if (chosen) cls += ' selected';
                return (
                  <button
                    key={o.id}
                    className={cls}
                    onClick={() => toggleOption(o.id)}
                    disabled={revealed}
                    role={question.type === 'multiple-choice' ? 'checkbox' : 'radio'}
                    aria-checked={chosen}
                  >
                    <span className="mark" aria-hidden="true">
                      {revealed && isCorrect ? <IconCheck width={16} /> : revealed && chosen ? <IconX width={16} /> : String.fromCharCode(65 + i)}
                    </span>
                    <span>
                      {o.text}
                      {revealed && o.note && <span className="note">{o.note}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {revealed && (
            <div className={`feedback ${correctNow ? 'ok' : 'bad'}`} role="status">
              <h3>{correctNow ? <IconCheck width={20} /> : <IconX width={20} />} {correctNow ? 'Správne' : 'Nesprávne'}</h3>
              {!correctNow && (
                <p>
                  <strong>Správna odpoveď:</strong> {formatCorrectAnswer(question)}
                </p>
              )}
              <p style={{ marginBottom: 0 }}>{question.explanation}</p>
              <div className="feedback-foot">
                <SourceNote question={question} />
                <button type="button" className="link-btn source-link" onClick={() => setReportOpen(true)}>
                  <IconFlag width={16} /> Nahlásiť chybu
                </button>
              </div>
            </div>
          )}

          {/* ---- ovládanie ---- */}
          {isSim ? (
            <div className="quiz-actions">
              <button className="btn secondary" disabled={idx === 0 || navBusy} onClick={() => void goTo(idx - 1)}>Späť</button>
              {idx < total - 1 ? (
                <button className="btn" disabled={navBusy} onClick={() => void goTo(idx + 1)}>Ďalej</button>
              ) : (
                <button className="btn" onClick={() => setConfirmEnd(true)}>Odovzdať test</button>
              )}
            </div>
          ) : revealed ? (
            <div className="quiz-actions">
              <button className="btn secondary" onClick={() => setConfirmEnd(true)}>Skončiť</button>
              <button className="btn" disabled={navBusy} onClick={() => void nextQuestion()} autoFocus>
                {idx >= total - 1 ? 'Zobraziť výsledok' : 'Ďalšia otázka'}
              </button>
            </div>
          ) : (
            <div className="quiz-actions">
              <button className="btn" disabled={!given.length || navBusy} onClick={() => void confirmAnswer()}>Potvrdiť odpoveď</button>
            </div>
          )}
        </div>
      )}

      {isSim && (
        <div className="card quiz-card">
          <div className="small muted" style={{ marginBottom: 10 }}>
            Prehľad otázok – zodpovedané {answeredCount} z {total}. Odpovede môžeš meniť až do odovzdania.
          </div>
          <div className="qnav">
            {session.questionIds.map((id, i) => (
              <button
                key={id}
                className={`${session.answers[id]?.given.length ? 'answered' : ''} ${i === idx ? 'current' : ''}`}
                onClick={() => void goTo(i)}
                aria-label={`Otázka ${i + 1}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="btn-row" style={{ marginTop: 16 }}>
            <button className="btn secondary" onClick={() => setConfirmEnd(true)}>Odovzdať test</button>
          </div>
          {sim && !sim.sim.official && <p className="source-note">Modelový test – parametre nie sú prevzaté z oficiálnych kritérií školy.</p>}
        </div>
      )}

      {confirmEnd && (
        <ConfirmDialog
          title={isSim ? 'Odovzdať test?' : 'Skončiť tréning?'}
          message={
            isSim ? (
              <p>
                Zodpovedala si {answeredCount} z {total} otázok.
                {answeredCount < total && ' Nezodpovedané otázky sa rátajú ako nesprávne.'}
              </p>
            ) : (
              <p>Vyhodnotia sa otázky, na ktoré si už odpovedala. Všetko je uložené.</p>
            )
          }
          confirmLabel={isSim ? 'Odovzdať' : 'Skončiť a vyhodnotiť'}
          cancelLabel={isSim ? 'Pokračovať v teste' : 'Pokračovať'}
          onCancel={() => setConfirmEnd(false)}
          onConfirm={() => {
            setConfirmEnd(false);
            void (isSim ? submitSimulation() : finish());
          }}
        />
      )}

      {reportOpen && (
        <Dialog title="Nahlásiť chybu v otázke" onClose={() => setReportOpen(false)}>
          <p className="small muted">
            Poznámka sa uloží v tomto zariadení (a v zálohe). Rodič alebo učiteľ ju nájde v Nastaveniach a otázku môže dať opraviť.
          </p>
          <textarea
            className="input"
            style={{ minHeight: 110, padding: 12 }}
            value={reportNote}
            onChange={(e) => setReportNote(e.target.value)}
            placeholder="Čo sa ti nezdá? (napr. „Myslím, že správna je aj možnosť B.“)"
          />
          <div className="btn-row end" style={{ marginTop: 14 }}>
            <button className="btn secondary" onClick={() => setReportOpen(false)}>Zrušiť</button>
            <button className="btn" onClick={() => void sendReport()}>Uložiť</button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
