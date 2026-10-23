// npm run check:size
// The built game (dist/, after npm run build) must stay under 1.5 MB. Developer pages count too.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/content.ts';

const LIMIT = 1.5 * 1024 * 1024;
const size = (d: string): number => readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? size(join(d, e.name)) : statSync(join(d, e.name)).size), 0);
const total = size(join(ROOT, 'dist'));
console.log(`Built size: ${(total / 1024).toFixed(0)} KB (limit ${(LIMIT / 1024).toFixed(0)} KB).`);
if (total > LIMIT) { console.log('The build is too big.'); process.exit(1); }
