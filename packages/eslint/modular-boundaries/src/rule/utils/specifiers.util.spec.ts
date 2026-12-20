import assert from 'node:assert/strict';

import { test } from 'vitest';

import { extractResolvedSpecifiers, extractSpecifiers } from './specifiers.util.ts';

test('extractSpecifiers returns require and dynamic import specifiers', (): void => {
  const specifiers = extractSpecifiers("require('a'); import('b');");

  assert.deepEqual(specifiers.toSorted(), ['a', 'b']);
});

test('extractSpecifiers returns static import, type import and re-export specifiers', (): void => {
  const lines = ["import x from 'a';", "import type { T } from 'b';", "export * from 'c';"];
  const text = lines.join('\n');
  const specifiers = extractSpecifiers(text);

  assert.deepEqual(specifiers.toSorted(), ['a', 'b', 'c']);
});

test('extractSpecifiers returns nothing for a file without imports', (): void => {
  assert.deepEqual(extractSpecifiers('export const x = 1;'), []);
});

test('extractSpecifiers ignores import.meta.resolve and require.resolve', (): void => {
  const text = "import.meta.resolve('a'); require.resolve('b');";

  assert.deepEqual(extractSpecifiers(text), []);
});

test('extractSpecifiers ignores a method named require', (): void => {
  const lines = [
    "cache.require('a');",
    "cache?.require('b');",
    "this.cache\n  .require('c');",
    "cache.\n  require('d');",
    "cache.require(/* id */ 'e');"
  ];

  assert.deepEqual(extractSpecifiers(lines.join('\n')), []);
});

test('extractSpecifiers returns a bare require call after a dot', (): void => {
  const lines = [
    '// Load the polyfills.',
    "require('a');",
    "const all = [...require('b'),",
    '  // Then the rest.',
    "  require('c')];",
    "cache.require('d');"
  ];

  assert.deepEqual(extractSpecifiers(lines.join('\n')), ['a', 'b', 'c']);
});

test('extractSpecifiers returns require calls on an object that loads modules', (): void => {
  const lines = [
    "module.require('a');",
    "module!.require('b');",
    "window.require('c');",
    "globalThis.require('d');",
    "require.main.require('e');",
    "process.mainModule?.require('f');"
  ];

  assert.deepEqual(extractSpecifiers(lines.join('\n')), ['a', 'b', 'c', 'd', 'e', 'f']);
});

test.each([
  '(window as any)',
  '(globalThis as unknown as Loader)',
  '(module satisfies Loader)',
  '(window || global)',
  'module.parent?',
  'freeModule',
  'iframe.contentWindow',
  'document.defaultView',
  'opener',
  'window.top',
  'self',
  'remote',
  'nw',
  'import.meta'
])('extractSpecifiers returns the require call on %s', (receiver): void => {
  assert.deepEqual(extractSpecifiers(`${receiver}.require('a');`), ['a']);
});

test('extractSpecifiers ignores a method named require next to JSX', (): void => {
  const text = "const view = <p>a {cache.require('a')}</p>; require('b');";

  assert.deepEqual(extractSpecifiers(text, 'view.tsx'), ['b']);
});

test('extractSpecifiers reads a file with a deeply nested expression', (): void => {
  const sum = Array.from({ length: 20_000 }, (): string => "'a'").join(' + ');
  const text = `import 'a'; cache.require('b'); export const sum = ${sum};`;

  assert.deepEqual(extractSpecifiers(text), ['a']);
});

test('extractResolvedSpecifiers returns import.meta.resolve literals in every quote style', (): void => {
  const lines = ["import.meta.resolve('a');", 'import.meta.resolve("b");', 'import.meta.resolve(`c`);'];
  const specifiers = extractResolvedSpecifiers(lines.join('\n'));

  assert.deepEqual(specifiers, ['a', 'b', 'c']);
});

test('extractResolvedSpecifiers returns require.resolve literals with whitespace around the parens', (): void => {
  const text = 'require.resolve ( \'a\' ); require.resolve(\n  "b"\n);';

  assert.deepEqual(extractResolvedSpecifiers(text), ['a', 'b']);
});

test('extractResolvedSpecifiers returns a require.resolve literal with spaces around the dot', (): void => {
  const text = "require . resolve('a');";

  assert.deepEqual(extractResolvedSpecifiers(text), ['a']);
});

test('extractResolvedSpecifiers returns an import.meta.resolve literal with the call on the next line', (): void => {
  const text = "import.meta\n  .resolve('b');";

  assert.deepEqual(extractResolvedSpecifiers(text), ['b']);
});

test('extractResolvedSpecifiers returns resolve literals called through optional chaining', (): void => {
  const text = "require?.resolve('a'); import.meta.resolve?.('b');";

  assert.deepEqual(extractResolvedSpecifiers(text), ['a', 'b']);
});

test('extractResolvedSpecifiers returns resolve literals with spaces or a comment inside the call', (): void => {
  const text = "import . meta.resolve('c'); require.resolve /* x */ ('d');";

  assert.deepEqual(extractResolvedSpecifiers(text), ['c', 'd']);
});

test('extractResolvedSpecifiers keeps a sub-path specifier whole', (): void => {
  const text = "import.meta.resolve('@scope/pkg/sub');";

  assert.deepEqual(extractResolvedSpecifiers(text), ['@scope/pkg/sub']);
});

test('extractResolvedSpecifiers ignores variable and substituted template arguments', (): void => {
  const text = 'import.meta.resolve(name); require.resolve(`${name}/sub`);';

  assert.deepEqual(extractResolvedSpecifiers(text), []);
});

test('extractResolvedSpecifiers ignores resolve calls written inside strings and comments', (): void => {
  const lines = [
    `const code = "import.meta.resolve('a')";`,
    "// require.resolve('b')",
    "/* import.meta.resolve('c') */",
    "const template = `require.resolve('d')`;"
  ];

  assert.deepEqual(extractResolvedSpecifiers(lines.join('\n')), []);
});

test('extractResolvedSpecifiers finds a call nested in another expression', (): void => {
  const text = "const plugins = [load(import.meta.resolve('x'))];";

  assert.deepEqual(extractResolvedSpecifiers(text), ['x']);
});

test('extractResolvedSpecifiers ignores other resolve calls and plain imports', (): void => {
  const text = "path.resolve('a'); import('b'); require('c');";

  assert.deepEqual(extractResolvedSpecifiers(text), []);
});
