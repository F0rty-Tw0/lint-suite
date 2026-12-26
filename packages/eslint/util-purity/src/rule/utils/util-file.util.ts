import { relative } from 'node:path';

const UTILS_FOLDER = /(^|\/)utils\//;

const UTIL_SUFFIX = /\.utils?\.ts$/;

const UTIL_FILE_SUFFIX = '.util.ts';

const TYPESCRIPT_SUFFIX = '.ts';

const EXEMPT_FILE = /(^|\/)index\.ts$|\.(spec|test|stub|mock|stories|config|d)\.ts$/;

const TEST_FOLDER = /\/(test|testing|__tests__|__mocks__)\//;

const COMMON_FOLDER = /(^|\/)utils\/(.*\/)?common\//;

/** `utils` above the working directory is part of the checkout's location, not of the project. */
const projectPath = (filename: string, cwd: string): string => {
  const path = relative(cwd, filename);

  return path.replaceAll('\\', '/');
};

const isProductionFile = (filename: string): boolean => {
  const posixPath = filename.replaceAll('\\', '/');
  const isTypeScript = posixPath.endsWith(TYPESCRIPT_SUFFIX);
  const isExempt = EXEMPT_FILE.test(posixPath);
  const isUnderTest = TEST_FOLDER.test(posixPath);

  return isTypeScript && !isExempt && !isUnderTest;
};

/** A production file below a `utils/` folder at any depth, or a `*.util.ts` or `*.utils.ts` file anywhere. */
export const isProductionUtilFile = (filename: string, cwd: string): boolean => {
  const isProduction = isProductionFile(filename);

  if (!isProduction) return false;

  const path = projectPath(filename, cwd);

  return UTILS_FOLDER.test(path) || UTIL_SUFFIX.test(path);
};

/** A production file below `utils/` whose name does not end in `.util.ts`; a `common/` folder in there holds types and constants. */
export const isMisnamedUtilFile = (filename: string, cwd: string): boolean => {
  const isProduction = isProductionFile(filename);

  if (!isProduction) return false;

  const path = projectPath(filename, cwd);
  const isInUtils = UTILS_FOLDER.test(path);
  const isInCommon = COMMON_FOLDER.test(path);
  const isNamedUtil = path.endsWith(UTIL_FILE_SUFFIX);

  return isInUtils && !isInCommon && !isNamedUtil;
};
