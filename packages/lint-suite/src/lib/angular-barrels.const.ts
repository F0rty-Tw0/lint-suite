import type { RestrictedPattern } from './common/restricted-import.type.ts';

const INDEX = '(/index(\\.[jt]s)?)?/?$';

const FEATURE_BARREL = {
  regex: `^\\.{1,2}/(\\.\\./)*feature${INDEX}`,
  message: 'Import the file itself; the feature barrel pulls lazy pages into the start bundle.',
  allowTypeImports: true
};

const rootBarrel = (path: string): RestrictedPattern => {
  const restriction = {
    regex: `^${path}${INDEX}`,
    message: 'Import the file itself; this barrel pulls lazy pages into the start bundle.',
    allowTypeImports: true
  };

  return restriction;
};

/** For any file below `src/app/`. */
export const FEATURE_BARRELS = [FEATURE_BARREL];

/** For a file in `src/app/` or `src/app/feature/`, where `.` is such a barrel too. */
export const OWN_FOLDER_BARRELS = [FEATURE_BARREL, rootBarrel('\\.{1,2}')];

/** For a file one folder deeper, where `.` is a harmless barrel of its own. */
export const PARENT_FOLDER_BARRELS = [FEATURE_BARREL, rootBarrel('\\.\\.(/\\.\\.)?')];
