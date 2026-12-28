import { TEST_FILES } from '@lint-suite/rule-internals/common/layer-files.const.ts';
import type { Linter } from 'eslint';

import type { RestrictedPattern } from './common/restricted-import.type.ts';

const INDEX = '(/index(\\.[jt]s)?)?/?$';
const IGNORES: string[] = ['**/index.ts', ...TEST_FILES];

// The path of a barrel depends on the folder of the file that imports it, so each depth has its own list.
const FOLDER_DEPTHS = [0, 1, 2, 3];
const FEATURE_FOLDER_DEPTHS = FOLDER_DEPTHS.slice(1);

/** `.` for 0 folders up, `..` for 1 and `../..` for 2. */
const parentPath = (folders: number): string => {
  if (folders === 0) return '\\.';

  return Array<string>(folders).fill('\\.\\.').join('/');
};

const barrel = (path: string): RestrictedPattern => {
  const pattern: RestrictedPattern = {
    regex: `^${path}${INDEX}`,
    message: 'Import the file itself; this barrel pulls lazy pages into the start bundle.',
    allowTypeImports: true
  };

  return pattern;
};

const barrelsAt = (depth: number): RestrictedPattern[] => {
  const app = parentPath(depth);

  return [barrel(app), barrel(`${app}/feature`)];
};

const appFolder = (depth: number): Linter.Config => {
  const folders = '*/'.repeat(depth);
  const patterns = barrelsAt(depth);
  const config: Linter.Config = {
    files: [`**/src/app/${folders}*.ts`],
    ignores: IGNORES,
    rules: { 'no-restricted-imports': ['error', { patterns }] }
  };

  return config;
};

/** Below `src/app/feature/`, the feature barrel is one step nearer than the app barrel. */
const featureFolder = (depth: number): Linter.Config => {
  const folders = '*/'.repeat(depth - 1);
  const featureBarrel = barrel(parentPath(depth - 1));
  const appBarrels = barrelsAt(depth);
  const patterns = [...appBarrels, featureBarrel];
  const config: Linter.Config = {
    files: [`**/src/app/feature/${folders}*.ts`],
    ignores: IGNORES,
    rules: { 'no-restricted-imports': ['error', { patterns }] }
  };

  return config;
};

const appFolders = FOLDER_DEPTHS.map(appFolder);
const featureFolders = FEATURE_FOLDER_DEPTHS.map(featureFolder);

/** The feature barrel and the root barrel of the app; this check skips every other barrel. */
export const angularBarrels: Linter.Config[] = [...appFolders, ...featureFolders];
