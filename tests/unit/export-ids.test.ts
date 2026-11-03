/// <reference types="node" />
import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { ALL_QUESTIONS } from '../../src/data/questions';

it.runIf(process.env.EXPORT_IDS === '1')('export ID', () => {
  const ids = ALL_QUESTIONS.map((q) => q.id).sort();
  writeFileSync('tests/unit/stable-ids.json', JSON.stringify(ids, null, 1) + '\n');
});
