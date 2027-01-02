import { join } from 'node:path';

import { programOf } from '@lint-suite/rule-test-support/utils/parsed-program.spec.util.ts';
import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, expect, it } from 'vitest';

import { apiProblems } from './api-problems.ts';
import type { ApiIndexFile, MessageIds } from './common/no-cross-slice-import.type.ts';
import { statementSource } from './utils/api-statements.util.ts';

const apiIndexFile = (): ApiIndexFile => {
  const cwd = buildWorkspace({ 'package.json': '{}', 'src/users/common/user.ts': 'export const user = 1;' });
  const folder = join(cwd, 'src/users');
  const apiIndex: ApiIndexFile = { cwd, filename: join(folder, 'api/index.ts'), slice: 'users', folder };

  return apiIndex;
};

const messageIdsOf = (code: string): MessageIds[] => {
  const { body } = programOf(code);

  return apiProblems(apiIndexFile(), body, new Set()).map(({ messageId }) => messageId);
};

describe('FEATURE: problems of an API index', () => {
  describe('GIVEN statements without a report', () => {
    it.each([
      ["export { user } from '../common/user.ts';", []],
      ["export * from '../common/user.ts';\nconst a = 1;", ['apiExportAll', 'apiNotReExport']],
      ["export { join, user } from 'node:path';", ['apiForeignName', 'apiForeignName']]
    ])('WHEN they are "%s" THEN the problems are %j', (code, expected) => {
      const messageIds = messageIdsOf(code);

      expect(messageIds).toStrictEqual(expected);
    });
  });

  describe('GIVEN a statement whose source has a report', () => {
    it('WHEN it has a problem of its own THEN there is none', () => {
      const { body } = programOf("export * from '../../orders/feature/orders.ts';");
      const sources = body.flatMap((statement) => statementSource(statement) ?? []);

      const problems = apiProblems(apiIndexFile(), body, new Set(sources));

      expect(problems).toStrictEqual([]);
    });
  });
});
