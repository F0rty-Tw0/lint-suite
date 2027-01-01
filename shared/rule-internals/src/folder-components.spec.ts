import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import { join } from 'node:path';

import { buildWorkspace, writeFiles } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it, vi } from 'vitest';

import { componentsIn } from './folder-components.ts';

vi.mock('node:fs', { spy: true });

const componentOf = (name: string): string => `@Component({ templateUrl: './${name}.html' })\nexport class Found {}\n`;

const foundIn = (directory: string): [string, string | null][] => {
  const components = componentsIn(directory);

  return components.map(({ path, descriptor }) => [path, descriptor.templateUrl]);
};

describe('FEATURE: components of a folder', (): void => {
  describe('GIVEN a folder with TypeScript files', (): void => {
    it('WHEN it is read THEN every component of every file is found', (): void => {
      const root = buildWorkspace({
        'a.ts': `${componentOf('one')}${componentOf('two')}`,
        'b.component.ts': componentOf('three'),
        'plain.ts': 'export const plain = 1;\n',
        'c.html': componentOf('four'),
        'nested/d.ts': componentOf('five')
      });

      assert.deepEqual(foundIn(root), [
        [join(root, 'a.ts'), './one.html'],
        [join(root, 'a.ts'), './two.html'],
        [join(root, 'b.component.ts'), './three.html']
      ]);
    });

    it('WHEN it is read twice THEN it is listed once', (): void => {
      const root = buildWorkspace({ 'a.ts': componentOf('one') });

      vi.mocked(fs.readdirSync).mockClear();

      const first = foundIn(root);
      const second = foundIn(root);

      assert.deepEqual(first, second);
      assert.equal(vi.mocked(fs.readdirSync).mock.calls.length, 1);
    });

    it('WHEN a file is added THEN the folder is listed again', (): void => {
      const root = buildWorkspace({ 'a.ts': componentOf('one') });

      foundIn(root);
      writeFiles(root, { 'b.ts': componentOf('two') });
      fs.utimesSync(root, 1, 1);

      assert.deepEqual(foundIn(root), [
        [join(root, 'a.ts'), './one.html'],
        [join(root, 'b.ts'), './two.html']
      ]);
    });

    it('WHEN a file changes THEN its components are read again', (): void => {
      const root = buildWorkspace({ 'a.ts': componentOf('one') });

      foundIn(root);
      writeFiles(root, { 'a.ts': componentOf('changed') });

      assert.deepEqual(foundIn(root), [[join(root, 'a.ts'), './changed.html']]);
    });
  });

  describe('GIVEN a folder that cannot be read', (): void => {
    it('WHEN it is read THEN there are no components', (): void => {
      const root = buildWorkspace({});

      assert.deepEqual(componentsIn(join(root, 'absent')), []);
    });
  });
});
