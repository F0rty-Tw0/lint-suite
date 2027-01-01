import { posix } from 'node:path';

import { LIBRARY_CONTAINER } from '../common/no-cross-slice-import.const.ts';
import type { FolderTarget, SlicePlace } from '../common/no-cross-slice-import.type.ts';

/** The last `src/` of the path, or its `src/app/` or `src/lib/` when the file is in a folder below that. */
const SLICE_PLACE = /^(?<container>.*\/src\/(?:(?:app|lib)\/(?=[^/]+\/))?)(?<name>[^/]+)\/(?<rest>.+)$/;

const withSlashes = (path: string): string => path.replaceAll('\\', '/');

/** `undefined` for a file that is in no folder below `src/`. */
export const slicePlaceOf = (filename: string): SlicePlace | undefined => {
  const match = SLICE_PLACE.exec(withSlashes(filename));

  if (!match) return undefined;

  const [, container = '', name = '', rest = ''] = match;
  const isLibrary = container.endsWith(LIBRARY_CONTAINER);
  const place: SlicePlace = { container, isLibrary, name, rest };

  return place;
};

export const importedPath = (filename: string, source: string): string => {
  const folder = posix.dirname(withSlashes(filename));
  const path = posix.join(folder, source);
  const isNetworkShare = folder.startsWith('//');

  if (!isNetworkShare) return path;

  // `join` makes one slash of the two that start a network path.
  return `/${path}`;
};

/** `undefined` for a path outside the container. */
export const folderBelow = (container: string, path: string): FolderTarget | undefined => {
  const isBelow = path.startsWith(container);

  if (!isBelow) return undefined;

  const [name = '', ...inner] = path.slice(container.length).split('/');
  const target: FolderTarget = { name, isFolderItself: inner.length === 0 };

  return target;
};
