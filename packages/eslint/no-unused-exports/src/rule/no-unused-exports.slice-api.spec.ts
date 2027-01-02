import { projectRuleTester } from '@lint-suite/rule-test-support/utils/project-rule-tester.spec.util.ts';
import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { exportError, invalidCase, rule, ruleName, validCase } from './test/utils/rule-under-test.spec.util.ts';

const { directory, dispose } = writeTempWorkspace({
  'package.json': '{}',
  'tsconfig.json':
    '{ "compilerOptions": { "module": "ESNext", "moduleResolution": "Bundler", "noEmit": true, "types": [] }, "include": ["src"] }',
  'src/users/api/index.ts': "export { findUser, removeUser } from '../data-access/users';\n",
  'src/users/data-access/users.ts': 'export const findUser = 1;\n\nexport const removeUser = 2;\n',
  'src/teams/api/index.ts': "export { findTeam } from '../data-access/teams';\n",
  'src/teams/data-access/teams.ts': 'export const findTeam = 1;\n',
  'src/orders/domain-logic/orders.ts':
    "import { findTeam } from '../../teams/api';\nimport { findUser } from '../../users/api';\n\nconsole.log(findTeam, findUser);\n"
});

afterAll(dispose);

const valid: RuleTester.ValidTestCase[] = [
  validCase('accepts a name in the API of a slice that another slice imports', directory, 'src/teams/api/index.ts')
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase('reports only the name in the API of a slice that nobody imports', directory, 'src/users/api/index.ts', [
    exportError('removeUser')
  ])
];

projectRuleTester(directory).run(ruleName, rule, { valid, invalid });
