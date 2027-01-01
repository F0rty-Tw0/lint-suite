import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { test } from 'vitest';

import { workspaceRoot } from './workspace-root.ts';

const PROJECT = join('libs', 'orders');

const writeFiles = (files: Record<string, string>): string => {
  const root = buildWorkspace(files);

  mkdirSync(join(root, PROJECT), { recursive: true });

  return root;
};

const MARKERS: [string, string][] = [
  ['pnpm-workspace.yaml', 'packages: []\n'],
  ['nx.json', '{}'],
  ['.moon/workspace.yml', 'projects: []\n'],
  ['package.json', '{ "workspaces": ["libs/*"] }'],
  ['package.json', '{ "workspaces": { "packages": ["libs/*"] } }'],
  ['package.json', '\uFEFF{ "workspaces": ["libs/*"] }'],
  ['turbo.json', '{ "tasks": {} }'],
  ['turbo.json', '\uFEFF{ "tasks": {} }']
];

test.each(MARKERS)('%s with %j marks the root for a project folder below it', (name, text): void => {
  const root = writeFiles({ [name]: text });
  const found = workspaceRoot(join(root, PROJECT));

  assert.equal(found, root);
});

test('the package.json and turbo.json of a single package mark nothing', (): void => {
  const root = writeFiles({
    'nx.json': '{}',
    'libs/orders/package.json': '{ "name": "orders" }',
    'libs/orders/turbo.json': '{ "extends": ["//"] }'
  });
  const found = workspaceRoot(join(root, PROJECT));

  assert.equal(found, root);
});

const NO_MARKERS: [string, string][] = [
  ['package.json', '{'],
  ['package.json', '{ "workspaces": {} }'],
  ['turbo.json', '{ // why\n "extends": ["//"] }'],
  ['turbo.json', '{ // why\n "tasks": {} }'],
  ['turbo.json', '[]']
];

test.each(NO_MARKERS)('a %s that holds %j marks nothing', (name, text): void => {
  const root = writeFiles({ 'nx.json': '{}', [`${PROJECT}/${name}`]: text });
  const found = workspaceRoot(join(root, PROJECT));

  assert.equal(found, root);
});

test('without a workspace the start folder is the root', (): void => {
  const root = writeFiles({});
  const project = join(root, PROJECT);
  const found = workspaceRoot(project);

  assert.equal(found, project);
});
