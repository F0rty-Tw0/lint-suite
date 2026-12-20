import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import { ignoredDependencyMatcher, isDevOnlyFile } from './dependency-filters.util.ts';

describe('FEATURE: dependency filters', (): void => {
  describe('GIVEN ignored dependency patterns', (): void => {
    it('WHEN none are given THEN no name is ignored', (): void => {
      const isIgnored = ignoredDependencyMatcher([]);

      assert.equal(isIgnored('lodash'), false);
    });

    it('WHEN a pattern has a star THEN it matches across a slash', (): void => {
      const isIgnored = ignoredDependencyMatcher(['@types/*']);

      assert.equal(isIgnored('@types/babel__core'), true);
    });

    it('WHEN a pattern has a dot THEN the dot is literal', (): void => {
      const isIgnored = ignoredDependencyMatcher(['lodash.get']);

      assert.equal(isIgnored('lodashxget'), false);
    });

    it('WHEN a name only starts like an exact pattern THEN it is kept', (): void => {
      const isIgnored = ignoredDependencyMatcher(['lodash']);

      assert.equal(isIgnored('lodash-es'), false);
    });
  });

  describe('GIVEN a project-relative file path', (): void => {
    it('WHEN the basename is a spec, test or config file THEN it is dev-only', (): void => {
      const paths = ['src/x.spec.ts', 'src/x.test.tsx', 'vite.config.ts'];
      const isDevOnly = paths.every(isDevOnlyFile);

      assert.equal(isDevOnly, true);
    });

    it('WHEN a directory segment is test or __tests__ THEN it is dev-only', (): void => {
      const paths = ['test/a.ts', 'src/__tests__/b.ts'];
      const isDevOnly = paths.every(isDevOnlyFile);

      assert.equal(isDevOnly, true);
    });

    it('WHEN a config file is outside src THEN it is dev-only', (): void => {
      const paths = ['e2e/playwright.config.ts', 'vitest.config.mts', 'src/test/fixtures/vite.config.ts'];
      const isDevOnly = paths.every(isDevOnlyFile);

      assert.equal(isDevOnly, true);
    });

    it('WHEN a config file is under src THEN it is not dev-only', (): void => {
      const paths = ['src/app/app.config.ts', 'src/shared/logger/logger.config.ts'];
      const isDevOnly = paths.some(isDevOnlyFile);

      assert.equal(isDevOnly, false);
    });

    it('WHEN a config file is under a nested src THEN it is not dev-only', (): void => {
      const isDevOnly = isDevOnlyFile('server/src/logger.config.ts');

      assert.equal(isDevOnly, false);
    });

    it('WHEN a spec of a config file is under src THEN it is dev-only', (): void => {
      const isDevOnly = isDevOnlyFile('src/logger.config.spec.ts');

      assert.equal(isDevOnly, true);
    });

    it('WHEN it is a plain source file THEN it is not dev-only', (): void => {
      const paths = ['src/main.ts', 'src/testing/a.ts', 'src/test.ts'];
      const isDevOnly = paths.some(isDevOnlyFile);

      assert.equal(isDevOnly, false);
    });
  });
});
