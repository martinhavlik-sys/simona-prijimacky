import type { Question } from '../data/types';

/** Transparentné označenie pôvodu otázky. */
export function SourceNote({ question }: { question: Question }) {
  let text: string;
  if (question.sourceType === 'official') {
    text = `Autentická otázka z prijímačiek${question.sourceSchool ? ` – ${question.sourceSchool}` : ''}${question.sourceYear ? ` (${question.sourceYear})` : ''}.`;
  } else if (question.sourceType === 'adapted') {
    text = 'Otázka upravená podľa skutočného testu.';
  } else {
    text = 'Originálna cvičná otázka vytvorená podľa učiva ZŠ.';
  }
  return (
    <p className="source-note">
      {text} {question.verified ? 'Odborne overená.' : 'Zatiaľ ju odborne neoveril učiteľ.'}
      <br />
      Učivo: {question.curriculumRef}
    </p>
  );
}
