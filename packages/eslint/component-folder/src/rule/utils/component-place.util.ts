import { LAYERS } from '@lint-suite/rule-internals/common/boundaries.const.ts';

import type { ComponentPlace, FolderProblem, FolderState } from '../common/component-folder.type.ts';
import { componentNameOf } from './component-name.util.ts';

/** `path` is the path below the source folder; `folder` is the name of the folder on the disk, also for a file directly in `src`. */
export const componentPlaceOf = (path: string, folder: string): ComponentPlace => {
  const parents = path.split('/');
  const fileName = parents.pop() ?? '';
  const name = componentNameOf(fileName);
  const layerIndex = parents.findLastIndex((parent) => LAYERS.includes(parent));
  const isInLayer = layerIndex !== -1;
  const layerFolders = parents.slice(layerIndex);
  const ownFolder = [folder];
  const folders = isInLayer ? layerFolders : ownFolder;
  const place: ComponentPlace = { fileName, name, folders, isInLayer };

  return place;
};

/** What is wrong with the folder of a component with files of its own, `null` when nothing is. */
export const folderProblemOf = (place: ComponentPlace, { isShared, requireFolder }: FolderState): FolderProblem | null => {
  const { fileName, name, folders, isInLayer } = place;
  const folder = folders.at(-1);

  if (folder === name) return null;

  if (isShared) {
    const sharedPath = [...folders, name, fileName];
    const shared: FolderProblem = { messageId: 'severalComponents', target: sharedPath.join('/') };

    return shared;
  }

  if (!isInLayer) return null;

  const isInLayerFolder = folders.length === 1;

  if (isInLayerFolder && !requireFolder) return null;

  const foldersAbove = folders.slice(0, -1);
  const parents = isInLayerFolder ? folders : foldersAbove;
  const ownPath = [...parents, name, fileName];
  const misnamed: FolderProblem = { messageId: 'folderName', target: ownPath.join('/') };

  return misnamed;
};
