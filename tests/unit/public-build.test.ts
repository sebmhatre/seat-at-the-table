// The public build (npm run build:public): only the game, with its title and link preview from content/ui.yaml.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse } from 'yaml';
import { afterAll, describe, expect, it } from 'vitest';
import { ROOT } from '../../scripts/lib/content.ts';

const out = mkdtempSync(join(tmpdir(), 'public-'));
afterAll(() => rmSync(out, { recursive: true, force: true }));

describe('the public build', () => {
  const r = spawnSync(process.execPath, [join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', out, '--emptyOutDir'],
    { cwd: ROOT, encoding: 'utf8', env: { ...process.env, PUBLIC: '1', SITE_URL: 'https://example.org/' } });
  const ui = parse(readFileSync(join(ROOT, 'games', 'seat-2042', 'content', 'ui.yaml'), 'utf8'));
  it('builds only the game: no smoke page and no developer pages', () => {
    expect(r.status, r.stderr).toBe(0);
    expect(existsSync(join(out, 'index.html'))).toBe(true);
    expect(existsSync(join(out, 'smoke.html'))).toBe(false);
    expect(existsSync(join(out, 'dev'))).toBe(false);
  });
  it('has the title and a link preview from the game, with the picture at the site address', () => {
    const html = readFileSync(join(out, 'index.html'), 'utf8');
    expect(html).toContain(`<title>${ui.title}</title>`);
    expect(html).toContain(`<meta property="og:title" content="${ui.title}" />`);
    expect(html).toContain(`<meta name="description" content="${ui.subtitle}" />`);
    expect(html).toContain('<meta property="og:image" content="https://example.org/share.png" />');
  });
  it('includes the share picture, 1200 by 630', () => {
    const png = readFileSync(join(out, 'share.png'));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });
});
