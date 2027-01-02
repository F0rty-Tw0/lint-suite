import { SHELL_FOLDER } from '@lint-suite/rule-internals/common/slices.const.ts';
import type { SlicePlace } from '@lint-suite/rule-internals/common/slices.type.ts';
import { isApiIndexPath } from '@lint-suite/rule-internals/slice-api.ts';
import { isFileTarget, sliceFoldersIn } from '@lint-suite/rule-internals/slice-folders.ts';
import { folderBelow } from '@lint-suite/rule-internals/utils/slice-paths.util.ts';

import type { MessageIds, Problem } from './common/no-cross-slice-import.type.ts';
import { sliceCircle } from './slice-circles.ts';
import { importedSlicesOf } from './slice-imports.ts';

const problemOf = (messageId: MessageIds, data: Problem['data']): Problem => {
  const problem: Problem = { messageId, data };

  return problem;
};

/** An import of the API is fine, unless the other slice needs this one again. */
const appProblem = ({ container, name: source }: SlicePlace, target: string, path: string): Problem | undefined => {
  if (target === SHELL_FOLDER) return problemOf('shellImport', { source, target });

  const { slices } = sliceFoldersIn(container);
  const isSlice = slices.has(target);

  if (!isSlice) return undefined;

  const isApi = isApiIndexPath(`${container}${target}`, path);

  if (!isApi) return problemOf('crossSliceImport', { source, target });

  const circle = sliceCircle(container, source, target);

  if (!circle) return undefined;

  return problemOf('circularSliceImport', { circle: circle.join(' -> ') });
};

/** In a library, slices build on each other. Only two that import each other can't change on their own. */
const libraryProblem = ({ container, name: source }: SlicePlace, target: string): Problem | undefined => {
  const { slices } = sliceFoldersIn(container);
  const isSlice = slices.has(target);

  if (!isSlice) return undefined;

  const isMutual = importedSlicesOf(`${container}${target}`).has(source);

  if (!isMutual) return undefined;

  return problemOf('mutualSliceImport', { source, target });
};

/** What is wrong with an import of `path`, which has forward slashes, in a file of a slice. */
export const importProblem = (place: SlicePlace, path: string): Problem | undefined => {
  const target = folderBelow(place.container, path);

  if (!target || target.name === place.name) return undefined;

  const isFile = isFileTarget(place.container, target);

  if (isFile) return undefined;

  if (place.isLibrary) return libraryProblem(place, target.name);

  return appProblem(place, target.name, path);
};
