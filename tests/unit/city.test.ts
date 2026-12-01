// The proof (engine stage 10): a second game, games/city-budget, made only from the starter (npm run game:new) and
// its filled templates (games/city-budget/templates). Certain mode, no events, no capital, no pictures.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { ROOT } from '../../scripts/lib/content.ts';

const CITY = join(ROOT, 'games', 'city-budget'), PROOF = join(ROOT, 'games', 'proof-city-test');
const run = (game: string, script: string, ...args: string[]) =>
  spawnSync(process.execPath, [join(ROOT, 'scripts', script), ...args], { encoding: 'utf8', env: { ...process.env, GAME: game } });
const files = (dir: string, under = ''): string[] => readdirSync(join(dir, under)).flatMap((f) => {
  const p = under ? `${under}/${f}` : f;
  return statSync(join(dir, p)).isDirectory() ? files(dir, p) : [p];
});

afterAll(() => rmSync(PROOF, { recursive: true, force: true }));

describe('the city-budget game', () => {
  it('passes the content check', () => {
    const r = run('city-budget', 'check-content.ts', '--quiet');
    expect([r.status, r.stdout.trim().split('\n').pop()]).toEqual([0, 'Content check passed.']);
  });
  it('matches its templates exactly', () => {
    expect(run('city-budget', 'templates-import.ts', join(CITY, 'templates')).stdout.trim().split('\n').pop()).toBe('No changes: the templates match the game.');
  });
  it('is the starter plus its templates, file for file', () => {
    rmSync(PROOF, { recursive: true, force: true });
    expect(run('seat-2042', 'game-new.ts', 'proof-city-test').status).toBe(0);
    const imp = run('proof-city-test', 'templates-import.ts', join(CITY, 'templates'), '--apply');
    expect(imp.status, imp.stdout).toBe(0);
    // The game's own review files (approved wording, readability baseline) and its templates are not built.
    const built = (dir: string) => files(dir).filter((f) => f.startsWith('content/') || f.startsWith('model/') || f === 'review/sources.yaml').sort();
    expect(built(PROOF)).toEqual(built(CITY));
    for (const f of built(CITY)) expect(readFileSync(join(PROOF, f), 'utf8'), f).toBe(readFileSync(join(CITY, f), 'utf8'));
  });
  it('exports with its sources and review status, and imports back with no changes', () => {
    const out = join(PROOF, '..', 'proof-city-export');
    rmSync(out, { recursive: true, force: true });
    try {
      expect(run('city-budget', 'templates-export.ts', '--out', out).status).toBe(0);
      expect(readFileSync(join(out, 'sources.csv'), 'utf8')).toMatch(/^source,session,date,group,notes\nW1,Proof workshop,/);
      expect(readFileSync(join(out, 'decisions.csv'), 'utf8')).toMatch(/,W1,draft\n/);
      expect(run('city-budget', 'templates-import.ts', out).stdout.trim().split('\n').pop()).toBe('No changes: the templates match the game.');
    } finally { rmSync(out, { recursive: true, force: true }); }
  });
  it('can reach every ending, in certain mode with no seat to lose', () => {
    const r = run('city-budget', 'check-balance.ts', '--games', '300');
    expect(r.status).toBe(0);
    expect(r.stdout).not.toMatch(/No path leads to|seat/i);
    expect(r.stdout.match(/100% of games aiming for it/g)).toHaveLength(3);
  });
});
