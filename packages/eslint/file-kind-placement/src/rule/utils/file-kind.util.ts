import { TEST_FOLDER } from '@lint-suite/rule-internals/common/test-folder.const.ts';

import { LAYERS } from '../common/file-kind-placement.const.ts';
import type { FileKind, FileKinds, Layer } from '../common/file-kind-placement.type.ts';

const SCRIPT_EXTENSION = /\.[cm]?[jt]sx?$/;
const EXEMPT_PATHS = [TEST_FOLDER, /\.(spec|test|e2e)\.[^/]+$/, /\.d\.[cm]?ts$/];

const isLayer = (folder: string): folder is Layer => {
  return LAYERS.some((layer) => layer === folder);
};

export const isTestFile = (path: string): boolean => {
  return EXEMPT_PATHS.some((pattern) => pattern.test(path));
};

/** The layer folder closest to the file, `null` when the file is in none. */
export const layerOf = (path: string): Layer | null => {
  const folders = path.split('/').slice(0, -1);

  return folders.findLast(isLayer) ?? null;
};

/** The longest known kind at the end of the file name: `order.state.service.ts` is a `state.service`, not a `service`. */
export const fileKindOf = (path: string, kinds: FileKinds): FileKind | null => {
  const fileName = path.slice(path.lastIndexOf('/') + 1);
  const parts = fileName.replace(SCRIPT_EXTENSION, '').split('.').slice(1);

  for (const index of parts.keys()) {
    const name = parts.slice(index).join('.');
    const layers = Object.hasOwn(kinds, name) ? kinds[name] : undefined;

    if (layers === undefined) continue;

    const kind: FileKind = { name, layers };

    return kind;
  }

  return null;
};
