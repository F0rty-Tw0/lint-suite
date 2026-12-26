import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import type { CompatibleConfigArray } from 'typescript-eslint';
import { afterAll, describe, expect, it } from 'vitest';

import { recommended } from '../eslint.ts';
import { boundaries } from './boundaries.ts';

const RULE_ID = 'modular-boundaries/modular-boundaries';
const FILE_KIND_ID = 'local/file-kind-placement';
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
  'packages/plain/package.json': manifest('@ws/plain', [], ['@ws/web'])
};

const unusedDependencies = { 'left-pad': '^1.3.0' };
const unusedManifest = { name: '@ws/web', dependencies: unusedDependencies };

const manifestFiles: Record<string, string> = {
  'pnpm-workspace.yaml': "packages:\n  - 'packages/*'\n",
  'packages/web/package.json': JSON.stringify(unusedManifest)
};

const writeWorkspace = (entries: Record<string, string>): string => {
  const root = mkdtempSync(join(tmpdir(), 'lint-suite-boundaries-'));

  for (const [path, text] of Object.entries(entries)) {
    const file = join(root, path);

    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }

  return root;
};

const workspace = writeWorkspace(files);
const manifestWorkspace = writeWorkspace(manifestFiles);
const manifestPath = join(manifestWorkspace, 'packages/web/package.json');

const eslint = new ESLint({
  cwd: workspace,
  overrideConfigFile: true,
  overrideConfig: boundaries
});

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
  rmSync(workspace, { force: true, recursive: true });
  rmSync(manifestWorkspace, { force: true, recursive: true });
});

describe('boundaries', () => {
  it.each(['ui', 'admin'])('reports a type:app import from %s', async (project) => {
    const ids = await reportedIds(project, "import '@ws/web';");

    expect(ids).toStrictEqual(['notTagsConstraintViolation']);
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
