import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { onTestFinished, test, vi } from 'vitest';

import { fixtureFile, useFixtureWorkingDirectory } from '../test/utils/fixture-stylesheet.spec.util.ts';
import { linkedTemplates, templateLinks } from './linked-templates.ts';

useFixtureWorkingDirectory();

const isRoot = process.getuid?.() === 0;
// Root reads every folder, and Windows has no mode that locks one.
const noChmod = isRoot || process.platform === 'win32';

const template = fixtureFile('linked-elsewhere', join('pages', 'index.html'));
const stylesheet = fixtureFile('linked-elsewhere', join('styles', 'theme.css'));

test('reads the relative stylesheet links of a template', () => {
  assert.deepEqual(templateLinks(template), ['../styles/theme.css']);
});

test('reads no links from a template that cannot be opened', () => {
  assert.deepEqual(templateLinks(fixtureFile('linked-elsewhere', 'absent.html')), []);
});

test('finds every template under the working directory that links a stylesheet', () => {
  assert.deepEqual(linkedTemplates(stylesheet), [template]);
});

test('finds no template for a stylesheet nothing links', () => {
  assert.deepEqual(linkedTemplates(fixtureFile('partial', '_tokens.scss')), []);
});

test.skipIf(noChmod)('skips only the folder that cannot be read', async () => {
  const previous = process.cwd();
  const directory = realpathSync(mkdtempSync(join(tmpdir(), 'lint-suite-')));
  const locked = join(directory, 'locked');
  const page = join(directory, 'pages', 'index.html');

  onTestFinished(() => {
    process.chdir(previous);
    chmodSync(locked, 0o755);
    rmSync(directory, { force: true, recursive: true });
  });
  mkdirSync(join(directory, 'pages'));
  writeFileSync(page, '<link rel="stylesheet" href="../theme.css" />');
  mkdirSync(locked);
  chmodSync(locked, 0o000);
  process.chdir(directory);
  // A new module has no templates of the other working directory in its memory.
  vi.resetModules();

  const fresh = await import('./linked-templates.ts');
  const templates = fresh.linkedTemplates(join(directory, 'theme.css'));

  assert.deepEqual(templates, [page]);
});
