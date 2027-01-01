import { posix } from 'node:path';

import { TEST_CODE_PATH } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { readText } from '@lint-suite/rule-internals/text-file.ts';
import { timedCache } from '@lint-suite/rule-internals/timed-cache.ts';
import { walkFiles } from '@lint-suite/rule-internals/workspace-files.ts';
import { preProcessFile } from 'typescript';

import { SCRIPT_FILE } from './common/no-cross-slice-import.const.ts';
import { isFileTarget } from './slice-folders.ts';
import { folderBelow, importedPath } from './utils/slice-paths.util.ts';

const isProductionFile = (file: string): boolean => SCRIPT_FILE.test(file) && !TEST_CODE_PATH.test(file);

const importedFolders = (container: string, filename: string): string[] => {
  const text = readText(filename) ?? '';
  const { importedFiles } = preProcessFile(text, true, true);
  const names: string[] = [];

  for (const { fileName: specifier } of importedFiles) {
    const isRelative = specifier.startsWith('.');

    if (!isRelative) continue;

    const target = folderBelow(container, importedPath(filename, specifier));

    if (!target) continue;

    const isFile = isFileTarget(container, target);

    if (!isFile) names.push(target.name);
  }

  return names;
};

const readImportedSlices = (slice: string): ReadonlySet<string> => {
  const container = `${posix.dirname(slice)}/`;
  const own = posix.basename(slice);
  const paths = walkFiles(slice).map((file) => file.replaceAll('\\', '/'));
  const files = paths.filter(isProductionFile);
  const names = files.flatMap((file) => importedFolders(container, `${slice}/${file}`));
  const others = names.filter((name) => name !== own);

  return new Set(others);
};

/**
 * The folders beside `slice`, a path with forward slashes, that its production files import. Reads the disk at most once per
 * slice in `STALE_AFTER_MS`.
 */
export const importedSlicesOf = timedCache(readImportedSlices);
