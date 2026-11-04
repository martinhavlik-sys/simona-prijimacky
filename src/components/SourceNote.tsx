import { useState } from 'react';
import type { Question, VerificationStatus } from '../data/types';
import { Dialog } from './Dialog';

export const STATUS_INFO: Record<VerificationStatus, { label: string; cls: string; text: string }> = {
  VERIFIED: { label: 'Overená', cls: 'ok', text: 'Správnosť odpovede podporuje citovaný dôveryhodný zdroj alebo nezávislý výpočet.' },
  PARTIALLY_VERIFIED: { label: 'Čiastočne overená', cls: 'model', text: 'Zdroj potvrdzuje len časť odpovede alebo vysvetlenia.' },
  UNVERIFIED: { label: 'Neoverená', cls: 'model', text: 'Pre otázku sa zatiaľ nenašiel dostatočný dôveryhodný zdroj.' },
  REJECTED: { label: 'Vyradená', cls: 'bad', text: 'Otázka bola pri kontrole vyhodnotená ako chybná alebo nejednoznačná.' },
};

const ORIGIN: Record<Question['origin'], string> = {
  authentic: 'Autentická otázka z historickej prijímacej skúšky',
  'curriculum-original': 'Originálna otázka vytvorená podľa oficiálnych okruhov prijímacej skúšky',
  'general-practice': 'Všeobecná cvičná otázka podľa učiva ZŠ (mimo uvedeného rozsahu skúšky)',
};

const METHOD: Record<string, string> = {
  'source-quote': 'citát z dôveryhodného zdroja',
  'independent-calculation': 'nezávislý výpočet (automatický test)',
  'task-derivation': 'odvodenie z údajov v zadaní',
  specification: 'súlad so špecifikáciou testu',
  none: '—',
};

/** Nenápadné tlačidlo „Zdroj a overenie“ + dialóg s podrobnosťami. */
export function SourceNote({ question }: { question: Question }) {
  const [open, setOpen] = useState(false);
  const st = STATUS_INFO[question.verificationStatus];
  return (
    <>
      <button type="button" className="link-btn source-link" onClick={() => setOpen(true)}>
        <span className={`dot status-${st.cls}`} aria-hidden="true" /> Zdroj a overenie
      </button>
      {open && (
        <Dialog title="Zdroj a overenie" onClose={() => setOpen(false)}>
          <div className="chips" style={{ marginBottom: 12 }}>
            <span className={`chip ${st.cls}`}>{st.label}</span>
            {question.verifiedAt && <span className="chip">kontrola {new Date(question.verifiedAt).toLocaleDateString('sk-SK')}</span>}
          </div>
          <dl className="facts">
            <dt>Pôvod</dt>
            <dd>{ORIGIN[question.origin]}</dd>
            <dt>Stav overenia</dt>
            <dd>{st.text}</dd>
            <dt>Metóda</dt>
            <dd>{question.verificationMethod.split('+').map((m) => METHOD[m] ?? m).join(', ')}</dd>
            <dt>Učivo</dt>
            <dd>{question.curriculumRef}</dd>
            <dt>Kontrola učiteľom</dt>
            <dd>{question.teacherReviewed ? 'Áno' : 'Zatiaľ nie – overenie podľa zdroja nenahrádza kontrolu kvalifikovaným učiteľom.'}</dd>
          </dl>
          {question.evidence.length > 0 && (
            <>
              <h3 style={{ marginTop: 16 }}>Zdroje</h3>
              <ul className="evidence">
                {question.evidence.map((e, i) => (
                  <li key={i}>
                    <div className="small" style={{ fontWeight: 600 }}>
                      {e.url ? (
                        <a href={e.url} target="_blank" rel="noreferrer noopener">{e.title}</a>
                      ) : (
                        e.title
                      )}
                    </div>
                    <div className="small muted">{e.publisher}{e.year ? `, ${e.year}` : ''}</div>
                    {e.quote && <blockquote>{e.quote}</blockquote>}
                  </li>
                ))}
              </ul>
            </>
          )}
          {question.auditNotes.length > 0 && (
            <>
              <h3 style={{ marginTop: 16 }}>Poznámky z kontroly</h3>
              <ul className="small">
                {question.auditNotes.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            </>
          )}
          <div className="btn-row end" style={{ marginTop: 16 }}>
            <button className="btn secondary" onClick={() => setOpen(false)}>Zavrieť</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
