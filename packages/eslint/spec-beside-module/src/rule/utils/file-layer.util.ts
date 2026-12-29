import { LAYER_FOLDER, STRICT_LAYERS } from '../common/spec-beside-module.const.ts';

/**
 * Whether the nearest layer folder of a file is one whose files all need a spec. `path` is the path below `src/`.
 */
export const isInStrictLayer = (path: string): boolean => {
  const folders = path.split('/').slice(0, -1);
  const layer = folders.findLast((folder) => LAYER_FOLDER.test(folder)) ?? '';

  return STRICT_LAYERS.has(layer);
};
