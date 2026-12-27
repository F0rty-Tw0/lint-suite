import { basename, dirname } from 'node:path';

import { isNamedByPackage, isProjectFolder } from '@lint-suite/rule-internals/package-entry-points.ts';

import { isAliasBarrel } from './alias-barrels.ts';

const SOURCE_FOLDER = 'src';

const isInProjectRoot = (file: string): boolean => {
  const folder = dirname(file);
  const isProject = isProjectFolder(folder);

  if (isProject) return true;

  const isSourceFolder = basename(folder) === SOURCE_FOLDER;

  return isSourceFolder && isProjectFolder(dirname(folder));
};

/**
 * Whether `file` is the public entry of a project or package: it stands in its root or `src/`, or its package.json or a
 * tsconfig `paths` alias names it.
 */
export const isRootBarrel = (file: string): boolean => {
  const isEntryOfProject = isInProjectRoot(file);

  if (isEntryOfProject) return true;

  const isNamed = isNamedByPackage(file);

  return isNamed || isAliasBarrel(file);
};
