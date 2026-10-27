// npm run sheet:export
// Writes review/decisions.csv: one row per option and outcome, with the chance, partial share, headline,
// story, legacy line, flags and one column per dial. Edit it in a spreadsheet, then run npm run sheet:import.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, decisionsOf, loadContent } from './lib/content.ts';
import { exportCsv } from './lib/sheet.ts';

const { files, errors } = loadContent();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
const dialNames = Object.values<any>(files['dials.yaml'].dials).map((d) => d.name);
const out = join(ROOT, 'review', 'decisions.csv');
mkdirSync(join(ROOT, 'review'), { recursive: true });
const csv = exportCsv(decisionsOf(files), dialNames);
writeFileSync(out, csv);
console.log(`Wrote review/decisions.csv: ${csv.trim().split('\n').length - 1} rows (one per option and outcome).`);
