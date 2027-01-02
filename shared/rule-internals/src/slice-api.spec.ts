import { symlinkSync } from 'node:fs';

import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { afterAll, describe, expect, it } from 'vitest';

import { apiFileKindOf, isApiIndexPath, isApiIndexSource } from './slice-api.ts';

const workspace = writeTempWorkspace({
  'src/orders/feature/orders.ts': '',
  'src/users/api/index.ts': '',
  'src/users/data-access/api/index.ts': '',
  'src/teams/api/index.ts': '',
  'src/teams/api.ts': '',
  'src/teams/ui/team.ts': '',
  'src/tasks/api/index.ts': '',
  'src/tasks/api.spec.ts': '',
  'src/tasks/api.md': '',
  'src/tasks/ui/task.ts': '',
  'src/typed/api.d.ts': '',
  'src/typed/ui/typed.ts': '',
  'src/formats/api/index.ts': '',
  'web/src/app/orders/feature/orders.ts': '',
  'web/src/app/users/feature/users.ts': '',
  'library/src/lib/orders/feature/orders.ts': '',
  'library/src/lib/users/feature/users.ts': '',
  'single/src/orders/feature/orders.ts': ''
});
const { directory, file, dispose } = workspace;

symlinkSync(directory, file('linked'), 'junction');
afterAll(dispose);

const ORDERS = 'src/orders/feature/orders.ts';

describe('FEATURE: API of a slice', () => {
  describe('GIVEN a file', () => {
    it.each([
      ['src/users/api/index.ts', 'index'],
      ['web/src/app/users/api/index.ts', 'index'],
      ['linked/src/users/api/index.ts', 'index'],
      ['src/users/api/find-user.ts', 'extra'],
      ['src/users/api/index.js', 'extra'],
      ['src/users/api/index.spec.ts', 'extra'],
      ['src/users/api/test/index.ts', 'extra'],
      ['src/users/data-access/api/index.ts', undefined],
      ['src/users/api.ts', undefined],
      ['src/formats/api/index.ts', undefined],
      ['src/shell/api/index.ts', undefined],
      ['library/src/lib/users/api/index.ts', undefined],
      ['single/src/orders/api/index.ts', undefined],
      ['api/index.ts', undefined]
    ])('WHEN it is %s THEN its kind is %s', (path, expected) => {
      const kind = apiFileKindOf(file(path));

      expect(kind).toBe(expected);
    });
  });

  describe('GIVEN the source of an import', () => {
    it.each([
      [ORDERS, '../../users/api', true],
      [ORDERS, '../../users/api/index', true],
      [ORDERS, '../../users/api/index.ts', true],
      ['src/main.ts', './users/api', true],
      ['web/src/app/orders/feature/orders.ts', '../../users/api', true],
      [ORDERS, '../../users/api/', false],
      [ORDERS, '../../users/api/index.js', false],
      [ORDERS, '../../users/api/find-user', false],
      [ORDERS, '../../users', false],
      [ORDERS, '../../users/data-access/api', false],
      [ORDERS, '../../formats/api', false],
      [ORDERS, '../../shell/api', false],
      [ORDERS, 'users/api', false],
      ['library/src/lib/orders/feature/orders.ts', '../../users/api', false],
      ['single/src/main.ts', './orders/api', false]
    ])('WHEN %s imports %s THEN the answer is %s', (importer, source, expected) => {
      const isIndex = isApiIndexSource(file(importer), source);

      expect(isIndex).toBe(expected);
    });
  });

  describe('GIVEN a slice with a file named api beside the folder api', () => {
    it.each([
      ['teams', 'api', false],
      ['teams', 'api/index.ts', true],
      ['typed', 'api', false],
      ['tasks', 'api', true]
    ])('WHEN the path in %s is %s THEN the answer is %s', (slice, rest, expected) => {
      const folder = file(`src/${slice}`).replaceAll('\\', '/');

      const isIndex = isApiIndexPath(folder, `${folder}/${rest}`);

      expect(isIndex).toBe(expected);
    });
  });
});
