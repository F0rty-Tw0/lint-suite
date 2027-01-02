import type { Dirent } from 'node:fs';

import type { ApiFileKind } from './common/slices.type.ts';
import { slicePlaceIn } from './slice-folders.ts';
import { timedCache } from './timed-cache.ts';
import { importedPath } from './utils/slice-paths.util.ts';
import { readableEntries } from './workspace-files.ts';

const API_FOLDER = 'api/';

const API_INDEX = 'api/index.ts';

const API_MODULE = /^api(?:\.d)?\.[cm]?[jt]sx?$/;

const isApiModule = (entry: Dirent): boolean => entry.isFile() && API_MODULE.test(entry.name);

/** Whether a script file such as `api.ts` stands in the folder of the slice. */
const hasApiModule = timedCache((slice) => readableEntries(slice).some(isApiModule));

/** What a file is in the API folder of an app slice. `undefined` for every other file, also for each one below `src/lib/`. */
export const apiFileKindOf = (filename: string): ApiFileKind | undefined => {
  const place = slicePlaceIn(filename);
  const isInApiFolder = place?.rest.startsWith(API_FOLDER) ?? false;

  if (!place || place.isLibrary || !isInApiFolder) return undefined;

  return place.rest === API_INDEX ? 'index' : 'extra';
};

/** Whether `path`, which an import names, means `api/index.ts` in the folder `slice`. Both have forward slashes. */
export const isApiIndexPath = (slice: string, path: string): boolean => {
  // A file `api.ts` wins over the folder `api/`.
  if (path === `${slice}/api`) return !hasApiModule(slice);

  return path === `${slice}/api/index` || path === `${slice}/api/index.ts`;
};

/** Whether a relative `source` in any file means the API index of an app slice. */
export const isApiIndexSource = (filename: string, source: string): boolean => {
  const isRelative = source.startsWith('.');

  if (!isRelative) return false;

  const path = importedPath(filename, source);
  const place = slicePlaceIn(path);

  if (!place || place.isLibrary) return false;

  return isApiIndexPath(`${place.container}${place.name}`, path);
};
