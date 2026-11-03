// Uloží zoznam ID otázok do tests/unit/stable-ids.json (spúšťať pri vydaní novej verzie databázy).
// Test potom stráži, aby žiadne zverejnené ID nezmizlo.
import { execSync } from 'node:child_process';
execSync('npx vitest run tests/unit/export-ids.test.ts', { stdio: 'inherit', env: { ...process.env, EXPORT_IDS: '1' } });
