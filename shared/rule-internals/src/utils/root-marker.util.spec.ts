import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import { isRootMarker } from './root-marker.util.ts';

const PACKAGE_LIST = { packages: ['libs/*'] };
const NO_PACKAGE_LIST = { nohoist: [] };

describe('FEATURE: root markers', (): void => {
  describe('GIVEN a package.json', (): void => {
    it.each([
      [{ workspaces: ['libs/*'] }, true],
      [{ workspaces: PACKAGE_LIST }, true],
      [{ workspaces: NO_PACKAGE_LIST }, false],
      [{ workspaces: 'libs/*' }, false],
      [{ name: 'orders' }, false],
      [[], false],
      [undefined, false]
    ])('WHEN it holds %j THEN it marks a root: %s', (data, expected): void => {
      assert.equal(isRootMarker('package.json', data), expected);
    });
  });

  describe('GIVEN a turbo.json', (): void => {
    it.each([
      [{ tasks: {} }, true],
      [{ extends: ['//'] }, false],
      [[], false],
      [undefined, false]
    ])('WHEN it holds %j THEN it marks a root: %s', (data, expected): void => {
      assert.equal(isRootMarker('turbo.json', data), expected);
    });
  });

  describe('GIVEN another marker', (): void => {
    it.each(['nx.json', 'pnpm-workspace.yaml', 'workspace.yml'])('WHEN %s does not parse THEN it still marks a root', (name): void => {
      assert.equal(isRootMarker(name, undefined), true);
    });
  });
});
