// npm run game:new <id>
// Starts a new game in games/<id>/ from the starter (scripts/templates/starter/): neutral screen words, the rules with
// certain mode and every rule off, and no categories, endings, rounds or decisions yet. Fill the templates
// (npm run templates:export with GAME=<id> -- --blank gives empty ones), then import them with GAME=<id>.
// How it works: docs/make-a-game.md.
import { cpSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const id = process.argv[2];
if (!id || !/^[a-z][a-z0-9-]*$/.test(id)) { console.error('Usage: npm run game:new <id>, where the id is lowercase letters, numbers and -, such as city-budget.'); process.exit(1); }
const dir = join(ROOT, 'games', id);
if (existsSync(dir)) { console.error(`games/${id}/ already exists. Pick another id.`); process.exit(1); }
cpSync(join(ROOT, 'scripts', 'templates', 'starter'), dir, { recursive: true });
console.log(`Made games/${id}/ from the starter. Next:
  GAME=${id} npm run templates:export -- --blank     (empty templates in games/${id}/templates/)
  fill them in, then
  GAME=${id} npm run templates:import games/${id}/templates     (add -- --apply to write the game)`);
