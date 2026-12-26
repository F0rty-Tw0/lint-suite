import { TEST_FOLDER } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { sourcePath, workspacePath } from '@lint-suite/rule-internals/file-path.ts';

const UTILS_FOLDER = /(^|\/)utils\//;

const UTIL_SUFFIX = /\.utils?\.ts$/;

const UTIL_FILE_SUFFIX = '.util.ts';

const TYPESCRIPT_SUFFIX = '.ts';

const EXEMPT_NAME = /(^|\/)(index|public-api|test-setup|setup-(jest|vitest|tests?))\.ts$/;

const EXEMPT_SUFFIX = /\.(spec|test|e2e|spec-d|test-d|stub|mock|fixture|harness|stories|config|d)\.ts$/;

const COMMON_FOLDER = /(^|\/)utils\/(.*\/)?common\//;

const isExemptFile = (path: string): boolean => EXEMPT_NAME.test(path) || EXEMPT_SUFFIX.test(path);

/** A production file below a `utils/` folder at any depth, or a `*.util.ts` or `*.utils.ts` file anywhere. */
export const isProductionUtilFile = (filename: string, cwd: string): boolean => {
  const path = sourcePath(filename, cwd);
  const isInUtils = UTILS_FOLDER.test(path);
  const isNamedUtil = UTIL_SUFFIX.test(path);
  const isUtil = isInUtils || isNamedUtil;
  const isTypeScript = path.endsWith(TYPESCRIPT_SUFFIX);

  if (!isUtil || !isTypeScript) return false;

  const isExempt = isExemptFile(path);
  const isUnderTest = TEST_FOLDER.test(workspacePath(filename, cwd));

  return !isExempt && !isUnderTest;
};

/** A production file below `utils/` whose name does not end in `.util.ts`; a `common/` folder in there holds types and constants. */
export const isMisnamedUtilFile = (filename: string, cwd: string): boolean => {
  const isProductionUtil = isProductionUtilFile(filename, cwd);

  if (!isProductionUtil) return false;

  const path = sourcePath(filename, cwd);
  const isInUtils = UTILS_FOLDER.test(path);
  const isInCommon = COMMON_FOLDER.test(path);
  const isNamedUtil = path.endsWith(UTIL_FILE_SUFFIX);

  return isInUtils && !isInCommon && !isNamedUtil;
};
