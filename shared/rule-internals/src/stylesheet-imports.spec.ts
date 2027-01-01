import assert from 'node:assert/strict';
import { join } from 'node:path';

import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { parse } from 'postcss-scss';
import { describe, it, test } from 'vitest';

import { importSpecifier, resolveStylesheetImport, stylesheetImports } from './stylesheet-imports.ts';

const PARTIALS = {
  '_list.tokens.scss': '',
  'shared/_mixins.scss': ''
};

test('reads the specifier out of single quotes', () => {
  assert.equal(importSpecifier("'./list.tokens'"), './list.tokens');
});

test('reads the specifier out of double quotes', () => {
  assert.equal(importSpecifier('"./list.tokens" as tokens'), './list.tokens');
});

test('skips a built-in sass module', () => {
  assert.equal(importSpecifier("'sass:math'"), null);
});

test('skips a remote stylesheet', () => {
  assert.equal(importSpecifier("'https://example.test/a'"), null);
});

test('skips a plain css import that the browser resolves', () => {
  assert.equal(importSpecifier("'theme.css'"), null);
});

test('skips params that hold no quoted specifier', () => {
  assert.equal(importSpecifier('url(theme)'), null);
});

test('resolves a relative specifier to its underscore partial', () => {
  const partials = buildWorkspace(PARTIALS);
  const resolved = resolveStylesheetImport('./list.tokens', partials);

  assert.equal(resolved, join(partials, '_list.tokens.scss'));
});

test('resolves a nested specifier that already names the partial', () => {
  const partials = buildWorkspace(PARTIALS);
  const resolved = resolveStylesheetImport('shared/_mixins', partials);

  assert.equal(resolved, join(partials, 'shared', '_mixins.scss'));
});

test('resolves to null when no candidate exists on disk', () => {
  const partials = buildWorkspace(PARTIALS);

  assert.equal(resolveStylesheetImport('./absent', partials), null);
});

test('looks beside the importer first, then in each include path in order', () => {
  const root = buildWorkspace({
    'app/_near.scss': '',
    'first/_near.scss': '',
    'first/theme/_index.scss': '',
    'second/_theme.scss': ''
  });
  const includePaths = [join(root, 'first'), join(root, 'second')];
  const near = resolveStylesheetImport('near', join(root, 'app'), includePaths);
  const theme = resolveStylesheetImport('theme', join(root, 'app'), includePaths);

  assert.equal(near, join(root, 'app', '_near.scss'));
  assert.equal(theme, join(root, 'first', 'theme', '_index.scss'));
});

describe('FEATURE: the imports of a stylesheet', (): void => {
  describe('GIVEN a stylesheet with every kind of import', (): void => {
    it('WHEN its imports are read THEN the specifiers come in the order of the text, also from a nested rule', (): void => {
      const root = parse("@forward 'a'; .card { @import 'b'; } @use 'c' as *;");

      assert.deepEqual(stylesheetImports(root), ['a', 'b', 'c']);
    });
  });

  describe('GIVEN a stylesheet without an import of a file', (): void => {
    it('WHEN its imports are read THEN built-in modules and other at-rules are left out', (): void => {
      const root = parse("@use 'sass:math'; @charset 'utf-8'; .card { @include wide('b'); }");

      assert.deepEqual(stylesheetImports(root), []);
    });
  });
});
