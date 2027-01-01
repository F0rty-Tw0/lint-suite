import assert from 'node:assert/strict';
import { join } from 'node:path';

import { STALE_AFTER_MS } from '@lint-suite/rule-internals/timed-cache.ts';
import { buildWorkspace, writeFiles } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { afterEach, describe, it, vi } from 'vitest';

import { templateComponents } from './template-components.ts';

const NAMES_HERO = "@Component({ templateUrl: './hero.html' })\nexport class Found {}\n";
const NAMES_OTHER = "@Component({ templateUrl: './other.html' })\nexport class Other {}\n";
const INLINE = "@Component({ template: '' })\nexport class Inline {}\n";

const componentPaths = (root: string, template: string): string[] => {
  const components = templateComponents(join(root, template));

  return components.map(({ path }) => path);
};

afterEach((): void => {
  vi.useRealTimers();
});

describe('FEATURE: components that name a template', (): void => {
  describe('GIVEN a folder with several components', (): void => {
    it('WHEN two name the template THEN both are found', (): void => {
      const root = buildWorkspace({ 'a.ts': NAMES_HERO, 'b.ts': NAMES_HERO, 'c.ts': NAMES_OTHER, 'd.ts': INLINE });

      assert.deepEqual(componentPaths(root, 'hero.html'), [join(root, 'a.ts'), join(root, 'b.ts')]);
    });

    it('WHEN none names the template THEN none is found', (): void => {
      const root = buildWorkspace({ 'c.ts': NAMES_OTHER, 'd.ts': INLINE });

      assert.deepEqual(componentPaths(root, 'hero.html'), []);
    });
  });

  describe('GIVEN a component that names the template later', (): void => {
    it('WHEN the cache is stale THEN it is found', (): void => {
      vi.useFakeTimers({ toFake: ['Date'] });

      const root = buildWorkspace({ 'a.ts': NAMES_OTHER });

      componentPaths(root, 'hero.html');
      writeFiles(root, { 'a.ts': NAMES_HERO });
      vi.advanceTimersByTime(STALE_AFTER_MS + 1);

      assert.deepEqual(componentPaths(root, 'hero.html'), [join(root, 'a.ts')]);
    });
  });
});
