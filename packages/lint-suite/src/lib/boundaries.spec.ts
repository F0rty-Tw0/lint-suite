import { join } from 'node:path';

import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import type { CompatibleConfigArray } from 'typescript-eslint';
import { afterAll, describe, expect, it } from 'vitest';

import { recommended } from '../eslint.ts';
import { boundaries } from './boundaries.ts';

const RULE_ID = 'modular-boundaries/modular-boundaries';
const FILE_KIND_ID = 'local/file-kind-placement';
const CROSS_SLICE_ID = 'no-cross-slice-import/no-cross-slice-import';
const BARREL_LAYERS_ID = 'local/barrel-layers';
const BARREL_ID = 'meaningful-barrel/meaningful-barrel';
const DEPENDENCY_CHECKS_ID = 'modular-boundaries/dependency-checks';

const workspaceEntry = (dependency: string): [string, string] => {
  return [dependency, 'workspace:*'];
};

const manifest = (name: string, tags: string[], dependencies: string[]): string => {
  const entries = dependencies.map(workspaceEntry);
  const declared = Object.fromEntries(entries);
  const json = { name, tags, dependencies: declared };

  return JSON.stringify(json);
};

const files: Record<string, string> = {
  'pnpm-workspace.yaml': "packages:\n  - 'packages/*'\n",
  'packages/web/package.json': manifest('@ws/web', ['type:app'], ['@ws/ui']),
  'packages/admin/package.json': manifest('@ws/admin', ['type:app'], ['@ws/web']),
  'packages/ui/package.json': manifest('@ws/ui', ['type:lib'], ['@ws/web']),
  'packages/plain/package.json': manifest('@ws/plain', [], ['@ws/web']),
  'packages/client/package.json': manifest('@ws/client', ['layer:frontend'], ['@ws/server', '@ws/dates', '@ws/icons', '@ws/plain']),
  'packages/icons/package.json': manifest('@ws/icons', ['layer:frontend', 'scope:icons'], []),
  'packages/server/package.json': manifest('@ws/server', ['layer:backend'], ['@ws/client', '@ws/dates', '@ws/store']),
  'packages/store/package.json': manifest('@ws/store', ['layer:backend'], []),
  'packages/dates/package.json': manifest('@ws/dates', ['layer:shared'], ['@ws/client', '@ws/server', '@ws/words']),
  'packages/words/package.json': manifest('@ws/words', ['layer:shared', 'scope:words'], ['@ws/dates']),
  'packages/scoped/package.json': manifest('@ws/scoped', ['scope:orders'], ['@ws/web']),
  'packages/orders/package.json': manifest('@ws/orders', ['type:lib', 'layer:frontend', 'scope:orders', 'team:shop'], ['@ws/users']),
  'packages/users/package.json': manifest('@ws/users', ['type:lib', 'layer:shared', 'scope:users', 'npm:private'], []),
  'packages/tools/package.json': manifest('@ws/tools', ['type:tool', 'layer:infra', 'scope:tools'], ['@ws/web', '@ws/orders']),
  'packages/typo/package.json': manifest('@ws/typo', ['layer:sharde', 'scope:users'], ['@ws/users']),
  'packages/web/src/orders/feature/orders.js': '',
  'packages/web/src/books/feature/books.js': '',
  'packages/web/src/books/api/index.ts':
    "export { findBook } from '../data-access/find-book';\nexport { isLongBook } from '../domain-logic/is-long-book';\n",
  'packages/web/src/books/data-access/find-book.ts': "export const findBook = (): string => 'Dune';\n",
  'packages/web/src/books/domain-logic/is-long-book.ts': 'export const isLongBook = (pages: number): boolean => pages > 500;\n'
};

const unusedDependencies = { 'left-pad': '^1.3.0' };
const unusedManifest = { name: '@ws/web', dependencies: unusedDependencies };

const manifestFiles: Record<string, string> = {
  'pnpm-workspace.yaml': "packages:\n  - 'packages/*'\n",
  'packages/web/package.json': JSON.stringify(unusedManifest)
};

const { directory: workspace, dispose } = writeTempWorkspace(files);
const { directory: manifestWorkspace, dispose: disposeManifests } = writeTempWorkspace(manifestFiles);
const manifestPath = join(manifestWorkspace, 'packages/web/package.json');

const eslint = new ESLint({
  cwd: workspace,
  overrideConfigFile: true,
  overrideConfig: boundaries
});

const orderMessages = async (code: string): Promise<Linter.LintMessage[]> => {
  const filePath = join(workspace, 'packages/web/src/orders/feature/orders.js');
  const [result] = await eslint.lintText(code, { filePath });

  return result?.messages ?? [];
};

const sliceMessages = async (code: string): Promise<Linter.LintMessage[]> => {
  const messages = await orderMessages(code);

  return messages.filter((message) => message.ruleId === CROSS_SLICE_ID);
};

const reportedIds = async (project: string, code: string): Promise<(string | undefined)[]> => {
  const filePath = join(workspace, 'packages', project, 'index.js');
  const [result] = await eslint.lintText(code, { filePath });
  const messages = result?.messages ?? [];
  const ruleMessages = messages.filter((message) => message.ruleId === RULE_ID);

  return ruleMessages.map((message) => message.messageId);
};

const fileKindReports = async (path: string): Promise<number> => {
  const [result] = await eslint.lintText('export {};', { filePath: join(workspace, 'packages/plain', path) });
  const messages = result?.messages ?? [];

  return messages.filter((message) => message.ruleId === FILE_KIND_ID).length;
};

const barrelReports = async (path: string): Promise<number> => {
  const filePath = join(workspace, 'packages/web/src', path);
  const [result] = await eslint.lintText("export * from './order.js';", { filePath });
  const messages = result?.messages ?? [];

  return messages.filter((message) => message.ruleId === BARREL_ID).length;
};

const manifestMessages = async (overrideConfig: CompatibleConfigArray): Promise<Linter.LintMessage[]> => {
  const linter = new ESLint({
    cwd: manifestWorkspace,
    overrideConfigFile: true,
    overrideConfig
  });
  const [result] = await linter.lintFiles([manifestPath]);

  return result?.messages ?? [];
};

const isPresetRule = (ruleId: string | null): boolean => {
  const id = ruleId ?? '';
  const isJsonRule = id.startsWith('json/');

  return isJsonRule || id === DEPENDENCY_CHECKS_ID;
};

afterAll(() => {
  dispose();
  disposeManifests();
});

describe('boundaries', () => {
  it.each(['ui', 'admin'])('reports a type:app import from %s', async (project) => {
    const ids = await reportedIds(project, "import '@ws/web';");

    expect(ids).toStrictEqual(['onlyTagsConstraintViolation']);
  });
  it.each([
    ['client', 'server'],
    ['client', 'plain'],
    ['server', 'client'],
    ['dates', 'client'],
    ['dates', 'server']
  ])('reports an import from %s to %s', async (project, target) => {
    const ids = await reportedIds(project, `import '@ws/${target}';`);

    expect(ids).toStrictEqual(['onlyTagsConstraintViolation']);
  });
  it.each([
    ['client', 'icons'],
    ['client', 'dates'],
    ['server', 'store'],
    ['server', 'dates'],
    ['dates', 'words'],
    ['words', 'dates'],
    ['scoped', 'web'],
    ['orders', 'users'],
    ['tools', 'web'],
    ['tools', 'orders']
  ])('lets %s import %s', async (project, target) => {
    const ids = await reportedIds(project, `import '@ws/${target}';`);

    expect(ids).toStrictEqual([]);
  });
  it('reports a tag that looks like a typo of a tag in the constraints', async () => {
    const ids = await reportedIds('typo', "import '@ws/users';");

    expect(ids).toStrictEqual(['mistypedTag']);
  });
  it('reports an import from one slice into another', async () => {
    const messages = await sliceMessages("import '../../books/feature/books.js';");

    expect(messages).toHaveLength(1);
  });
  it.each([
    ['accepts', 'a name through the API', "import { isLongBook } from '../../books/api';", []],
    ['reports', 'a name past the API', "import { isLongBook } from '../../books/domain-logic/is-long-book';", [CROSS_SLICE_ID]],
    ['reports', 'a data-access name through the API', "import { findBook } from '../../books/api';", [BARREL_LAYERS_ID]]
  ])('%s %s in the feature folder of another slice', async (_, _what, code, expected) => {
    const messages = await orderMessages(code);
    const ids = messages.map((message) => message.ruleId);

    expect(ids).toStrictEqual(expected);
  });
  it('lets a slice import its own files', async () => {
    const messages = await sliceMessages("import '../ui/table.js';");

    expect(messages).toStrictEqual([]);
  });
  it.each([
    ['orders/index.js', 1],
    ['books/api/index.ts', 0],
    ['index.js', 0]
  ])('checks what the barrel src/%s hides', async (path, count) => {
    const reports = await barrelReports(path);

    expect(reports).toBe(count);
  });
  it('lets a type:app import a type:lib', async () => {
    const ids = await reportedIds('web', "import '@ws/ui';");

    expect(ids).toStrictEqual([]);
  });
  it('lets an untagged project import a type:app', async () => {
    const ids = await reportedIds('plain', "import '@ws/web';");

    expect(ids).toStrictEqual([]);
  });
  it.each([
    ['data-access/order.guard.js', 1],
    ['feature/order.guard.js', 0],
    ['order.guard.js', 0]
  ])('checks the layer folder of %s', async (path, count) => {
    const reports = await fileKindReports(path);

    expect(reports).toBe(count);
  });
  it('reports a package.json dependency no source imports', async () => {
    const messages = await manifestMessages(boundaries);
    const ids = messages.map((message) => message.ruleId);

    expect(ids).toStrictEqual([DEPENDENCY_CHECKS_ID]);
  });
  it('lints a package.json under the full preset without a fatal message', async () => {
    const messages = await manifestMessages(recommended);
    const ids = messages.map((message) => message.ruleId);
    const fatal = messages.filter((message) => message.fatal === true);

    expect(fatal).toStrictEqual([]);
    expect(ids.every(isPresetRule)).toBe(true);
    expect(ids).toContain(DEPENDENCY_CHECKS_ID);
  });
});
