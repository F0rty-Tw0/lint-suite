import { join } from 'node:path';

import { programOf } from '@lint-suite/rule-test-support/utils/parsed-program.spec.util.ts';
import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, expect, it } from 'vitest';

import { foreignOrigin } from './api-origin.ts';
import type { ApiIndexFile } from './common/no-cross-slice-import.type.ts';

const FILES: Record<string, string> = {
  'pnpm-workspace.yaml': 'packages: []\n',
  'package.json': '{}',
  'src/shared/date.ts': 'export const today = 1;',
  'src/users/data-access/users.db.ts': "export const findUser = 1;\nexport { today } from '../../shared/date.ts';"
};

const originOf = (name: string, source: string): string | undefined => {
  const cwd = buildWorkspace(FILES);
  const folder = join(cwd, 'src/users');
  const apiIndex: ApiIndexFile = { cwd, filename: join(folder, 'api/index.ts'), slice: 'users', folder };

  return foreignOrigin(apiIndex, { node: programOf(''), name, source });
};

describe('FEATURE: origin of a name of an API', () => {
  describe('GIVEN a source in the own slice', () => {
    it.each([
      ['a name that the slice declares', 'findUser', undefined],
      ['a name that is not found', 'missing', undefined],
      ['a name that another folder declares', 'today', 'src/shared/date.ts']
    ])('WHEN it is asked for %s THEN the foreign origin of %s is %s', (_, name, expected) => {
      const origin = originOf(name, '../data-access/users.db.ts');

      expect(origin).toBe(expected);
    });
  });

  describe('GIVEN a source outside the slice', () => {
    it.each([
      ['today', '../../shared/date.ts', 'src/shared/date.ts'],
      ['missing', '../../shared/date.ts', 'src/shared/date.ts'],
      ['missing', '../../shared/missing.ts', undefined],
      ['join', 'node:path', 'node:path'],
      ['missing', 'not-installed', 'not-installed']
    ])('WHEN %s comes from %s THEN the foreign origin is %s', (name, source, expected) => {
      const origin = originOf(name, source);

      expect(origin).toBe(expected);
    });
  });
});
