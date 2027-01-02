import { BOUNDARY_ELEMENTS, BOUNDARY_FILES, BOUNDARY_POLICIES } from '@lint-suite/rule-internals/common/boundaries.const.ts';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { JudgedImport } from './common/barrel-layers.type.ts';
import { boundarySettings, hasPolicies, importVerdict } from './layer-verdict.ts';

const ROOT = '/workspace';
const OPTIONS = { policies: BOUNDARY_POLICIES };
const LAYER_SETTINGS = { 'boundaries/elements': BOUNDARY_ELEMENTS, 'boundaries/files': BOUNDARY_FILES };
const SETTINGS = boundarySettings({ ...LAYER_SETTINGS, 'boundaries/root-path': ROOT });
const SITE: JudgedImport = { from: `${ROOT}/src/ui/a.ts`, source: '@app/core', kind: 'value', nodeKind: 'import', specifiers: ['a'] };

describe('FEATURE: layer verdict', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe('GIVEN an import in ui', () => {
    it('WHEN the target is in domain-logic THEN it is forbidden', () => {
      const verdict = importVerdict(SETTINGS, OPTIONS, SITE, `${ROOT}/libs/core/src/domain-logic/a.ts`);

      expect(verdict).toStrictEqual({ isForbidden: true, importerLayer: 'ui', layer: 'domain-logic', categories: [] });
    });

    it('WHEN the target is in utils THEN it is allowed', () => {
      const { isForbidden } = importVerdict(SETTINGS, OPTIONS, SITE, `${ROOT}/libs/core/src/utils/a.ts`);

      expect(isForbidden).toBe(false);
    });

    it('WHEN the target is an npm package THEN it is not judged', () => {
      const { isForbidden } = importVerdict(SETTINGS, OPTIONS, SITE, `${ROOT}/node_modules/a/domain-logic/a.ts`);

      expect(isForbidden).toBe(false);
    });
  });

  describe('GIVEN an import in a barrel', () => {
    it('WHEN the target is a stub THEN the verdict names the category', () => {
      const site = { ...SITE, from: `${ROOT}/src/index.ts` };

      const verdict = importVerdict(SETTINGS, OPTIONS, site, `${ROOT}/src/a.stub.ts`);

      expect(verdict).toStrictEqual({ isForbidden: true, importerLayer: undefined, layer: undefined, categories: ['stub'] });
    });
  });

  describe('GIVEN a file', () => {
    it('WHEN it is in a layer THEN it has policies', () => {
      const isChecked = hasPolicies(SETTINGS, `${ROOT}/ui/a.ts`);

      expect(isChecked).toBe(true);
    });

    it('WHEN it has neither layer nor category THEN it has none', () => {
      const isChecked = hasPolicies(SETTINGS, `${ROOT}/scripts/a.ts`);

      expect(isChecked).toBe(false);
    });

    it('WHEN the settings ignore it THEN it has none', () => {
      const settings = boundarySettings({ ...LAYER_SETTINGS, 'boundaries/root-path': ROOT, 'boundaries/ignore': ['**/old/**'] });

      const isChecked = hasPolicies(settings, `${ROOT}/src/ui/old/a.ts`);

      expect(isChecked).toBe(false);
    });
  });

  describe('GIVEN the root path', () => {
    it('WHEN nothing sets it THEN it is the working directory', () => {
      const { rootPath } = boundarySettings({});

      expect(rootPath).toBe(process.cwd());
    });

    it('WHEN the environment variable and the setting are there THEN the variable wins', () => {
      vi.stubEnv('ESLINT_PLUGIN_BOUNDARIES_ROOT_PATH', '/from-environment');

      const { rootPath } = boundarySettings({ 'boundaries/root-path': ROOT });

      expect(rootPath).toBe('/from-environment');
    });

    it('WHEN the variable is relative and the setting is missing THEN it is the working directory', () => {
      vi.stubEnv('ESLINT_PLUGIN_BOUNDARIES_ROOT_PATH', 'relative');

      const { rootPath } = boundarySettings({});

      expect(rootPath).toBe(process.cwd());
    });
  });
});
