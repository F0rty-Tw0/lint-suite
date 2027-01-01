import { LAYERS } from '@lint-suite/rule-internals/common/boundaries.const.ts';
import { TEST_CODE_PATH } from '@lint-suite/rule-internals/common/test-folder.const.ts';

const SOURCE_FOLDER = /(?:^|\/)src\//;

/** Whether the rule checks the file at `path`, a path below the workspace root: one below `src/` that is no test code. */
export const isCheckedFile = (path: string): boolean => {
  const isInSource = SOURCE_FOLDER.test(path);
  const isTestCode = TEST_CODE_PATH.test(path);

  return isInSource && !isTestCode;
};

/** The layer folder closest to the file, `null` when the file is in none. `path` starts below `src/`. */
export const layerOf = (path: string): string | null => {
  const folders = path.split('/').slice(0, -1);

  return folders.findLast((folder) => LAYERS.includes(folder)) ?? null;
};
