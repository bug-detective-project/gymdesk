import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Every source file under a folder, tests left out. */
function sources(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      return sources(path);
    }
    return /\.(js|jsx|ts|tsx)$/.test(entry.name) && !/\.test\./.test(entry.name) ? [path] : [];
  });
}

/** The files that import a module, by the last piece of its path without the extension. */
function importersOf(folder, name) {
  const mention = new RegExp(`(from|import)\\s*\\(?\\s*['"][^'"]*/${name}(\\.[a-z]+)?['"]`);
  return sources(folder)
    .filter((path) => mention.test(readFileSync(path, 'utf8')))
    .map((path) => path.slice(ROOT.length + 1));
}

// Two files of this system are kept and used by nothing. These tests say so out loud: whoever
// brings one of them back has to do it on purpose.
describe('the code nothing uses', () => {
  it('the old list of members is still there, and no file imports it', () => {
    expect(existsSync(join(ROOT, 'client/src/pages/Members/MemberList.jsx'))).toBe(true);
    expect(importersOf(join(ROOT, 'client/src'), 'MemberList')).toEqual([]);
  });

  it('the old turnstile route is still there, and no file imports it', () => {
    expect(existsSync(join(ROOT, 'server/src/routes/turnstile.js'))).toBe(true);
    expect(importersOf(join(ROOT, 'server/src'), 'turnstile')).toEqual([]);
  });

  it('the screen that lists the members is the one the routes name', () => {
    expect(importersOf(join(ROOT, 'client/src'), 'MembersPage')).toEqual(['client/src/App.jsx']);
  });
});
