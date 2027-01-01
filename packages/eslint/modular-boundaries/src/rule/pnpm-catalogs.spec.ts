import assert from 'node:assert/strict';
import { join } from 'node:path';

import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it, onTestFinished } from 'vitest';

import type { Catalogs } from './common/dependency-checks.type.ts';
import { catalogsFor } from './pnpm-catalogs.ts';
import { buildWorkspaceModel } from './workspace-model.ts';

const ROOT_MANIFEST = '{ "name": "root", "private": true }\n';

const catalogsOfYaml = (yaml: string | undefined): Catalogs | undefined => {
  const files: Record<string, string> = { 'package.json': ROOT_MANIFEST };

  if (yaml !== undefined) files['pnpm-workspace.yaml'] = yaml;

  const workspace = writeTempWorkspace(files);

  onTestFinished(workspace.dispose);

  const model = buildWorkspaceModel(workspace.directory);

  return catalogsFor(model);
};

const entriesOf = (map: Map<string, string> | undefined): unknown => {
  if (map === undefined) return undefined;

  return Object.fromEntries(map);
};

describe('FEATURE: pnpm catalogs of a workspace', (): void => {
  describe('GIVEN a top-level catalog', (): void => {
    it('WHEN read THEN it is the default catalog', (): void => {
      const catalogs = catalogsOfYaml("catalog:\n  x: '^1.0.0'\n");

      assert.deepEqual(entriesOf(catalogs?.default), { x: '^1.0.0' });
      assert.equal(catalogs?.named.size, 0);
    });
  });

  describe('GIVEN catalogs.default', (): void => {
    it('WHEN read THEN it is the default catalog', (): void => {
      const yaml = "catalogs:\n  default:\n    x: '^2.0.0'\n";
      const catalogs = catalogsOfYaml(yaml);

      assert.deepEqual(entriesOf(catalogs?.default), { x: '^2.0.0' });
    });
  });

  describe('GIVEN only named catalogs', (): void => {
    it('WHEN read THEN there is no default and dev is named', (): void => {
      const yaml = "catalogs:\n  dev:\n    vitest: '^3.0.0'\n    bad: 1\n";
      const catalogs = catalogsOfYaml(yaml);
      const dev = catalogs?.named.get('dev');

      assert.equal(catalogs?.default, undefined);
      assert.deepEqual(entriesOf(dev), { vitest: '^3.0.0' });
    });
  });

  describe('GIVEN an empty catalog', (): void => {
    it('WHEN read THEN the default catalog is an empty map', (): void => {
      const catalogs = catalogsOfYaml('catalog: {}\n');

      assert.deepEqual(entriesOf(catalogs?.default), {});
    });
  });

  describe('GIVEN no pnpm-workspace.yaml', (): void => {
    it('WHEN read THEN there are no catalogs', (): void => {
      assert.equal(catalogsOfYaml(undefined), undefined);
    });
  });

  describe('GIVEN a pnpm workspace', (): void => {
    it('WHEN read THEN pnpm-workspace.yaml is in the read set', (): void => {
      const workspace = writeTempWorkspace({ 'pnpm-workspace.yaml': '{}\n' });

      onTestFinished(workspace.dispose);

      const model = buildWorkspaceModel(workspace.directory);
      const path = join(model.root, 'pnpm-workspace.yaml');

      model.readSet.clear();
      catalogsFor(model);

      assert.ok(model.readSet.has(path));
    });
  });
});
