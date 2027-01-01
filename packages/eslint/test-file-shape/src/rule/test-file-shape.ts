import { workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import {
  FIXTURES_FOLDER,
  FORBIDDEN_SHAPES,
  MOCK_FILE_PATTERN,
  SPEC_UTIL_FILE_PATTERN,
  STUB_FILE_PATTERN,
  TESTING_LIB_FOLDER,
  TEST_FIXTURES_FOLDER,
  meta
} from './common/test-file-shape.const.ts';
import type { MessageIds, Options } from './common/test-file-shape.type.ts';
import { isMockFile, mockExportListeners } from './mock-exports.ts';
import { isStubFile, stubExportListeners } from './stub-exports.ts';

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/test-file-shape#readme'
);

const isUnderTestingLib = (path: string): boolean => TESTING_LIB_FOLDER.test(path);

const misplacedFixtures = (path: string): string | undefined => {
  const hasFixturesSegment = FIXTURES_FOLDER.test(path);

  if (!hasFixturesSegment) return undefined;

  const isTestFixtures = TEST_FIXTURES_FOLDER.test(path);

  if (isTestFixtures) return undefined;

  return 'fixtures/ outside test/fixtures/';
};

const misplacedShape = (path: string): string | undefined => {
  const isTestingLib = isUnderTestingLib(path);

  if (isTestingLib) return undefined;

  const isStub = path.endsWith('.stub.ts');
  const isPlacedStub = STUB_FILE_PATTERN.test(path);

  if (isStub && !isPlacedStub) return '.stub.ts outside test/stubs/';

  const isMock = path.endsWith('.mock.ts');
  const isPlacedMock = MOCK_FILE_PATTERN.test(path);

  if (isMock && !isPlacedMock) return '.mock.ts outside test/mocks/';

  const isSpecUtil = path.endsWith('.spec.util.ts');
  const isPlacedSpecUtil = SPEC_UTIL_FILE_PATTERN.test(path);

  if (isSpecUtil && !isPlacedSpecUtil) return '.spec.util.ts outside test/utils/';

  return misplacedFixtures(path);
};

const forbiddenShape = (path: string): string | undefined => {
  const match = FORBIDDEN_SHAPES.find((entry) => entry.pattern.test(path));

  if (match) return match.shape;

  return misplacedShape(path);
};

const forbiddenTestFileListeners = (
  context: Readonly<TSESLint.RuleContext<MessageIds, Options>>,
  shape: string
): TSESLint.RuleListener => {
  const listeners: TSESLint.RuleListener = {
    Program(node): void {
      const data = { shape };
      const report: TSESLint.ReportDescriptor<MessageIds> = {
        node,
        messageId: 'forbiddenTestFile',
        data
      };

      context.report(report);
    }
  };

  return listeners;
};

export default createRule<Options, MessageIds>({
  name: 'test-file-shape',
  meta,
  create(context) {
    const path = workspacePath(context.filename, context.cwd);
    const shape = forbiddenShape(path);

    if (shape) return forbiddenTestFileListeners(context, shape);

    const isStub = isStubFile(path);

    if (isStub) return stubExportListeners(context);

    const isMock = isMockFile(path);

    if (isMock) return mockExportListeners(context);

    const noListeners: TSESLint.RuleListener = {};

    return noListeners;
  }
});
