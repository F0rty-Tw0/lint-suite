import { LAYER_FOLDER, STRICT_LAYERS } from '../common/spec-beside-module.const.ts';

const SOURCE_FOLDER = 'src/';

/**
 * Whether the nearest layer folder of a file is one whose files all need a spec. `path` is the path below the workspace root.
 * Only folders below `src/` are layers, so the project folder in `libs/shared/utils/src/order.ts` is none.
 */
export const isInStrictLayer = (path: string): boolean => {
  const start = path.lastIndexOf(`/${SOURCE_FOLDER}`) + 1;
  const folders = path.slice(start).split('/').slice(1, -1);
  const layer = folders.findLast((folder) => LAYER_FOLDER.test(folder)) ?? '';

  return STRICT_LAYERS.has(layer);
};
