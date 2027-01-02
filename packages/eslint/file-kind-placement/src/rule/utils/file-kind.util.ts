import { BOUNDARY_FILES } from '@lint-suite/rule-internals/common/boundaries.const.ts';
import { TEST_FOLDER } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';

import { LAYERS } from '../common/file-kind-placement.const.ts';
import type { FileKind, FileKinds, Layer } from '../common/file-kind-placement.type.ts';

const SCRIPT_EXTENSION = /\.[cm]?[jt]sx?$/;
const EXEMPT_PATHS = [TEST_FOLDER, /\.(spec|test|e2e)\.[^/]+$/, /\.d\.[cm]?ts$/];

const SOURCE_FILE = /(^|\/)src\//;
const ROOT_BARREL = /(^|\/)src\/index\.[cm]?[jt]sx?$/;
const OUTSIDE_EXEMPT_PATHS = [...EXEMPT_PATHS, ROOT_BARREL, /\.(stories|story|stub|mock|e2e-spec)\.[^/]+$/];
const SOURCE_FOLDER = 'src';
const CONFIG_FOLDERS = ['config', 'configs'];

const isLayer = (folder: string): folder is Layer => {
  return LAYERS.some((layer) => layer === folder);
};

const isPlace = (folder: string): boolean => isLayer(folder) || CONFIG_FOLDERS.includes(folder);

/** The names of test code in the `boundaries` preset, such as `src/test-setup.ts` and `libs/orders-testing/`. */
const testPatterns = BOUNDARY_FILES.filter(({ category }) => category === 'test-file').flatMap(({ pattern }) => pattern);
const isBoundaryTestFile = compileGlobs(testPatterns);

export const isTestFile = (path: string): boolean => {
  return EXEMPT_PATHS.some((pattern) => pattern.test(path));
};

/** The layer folder closest to the file, `null` when the file is in none. */
export const layerOf = (path: string): Layer | null => {
  const folders = path.split('/').slice(0, -1);

  return folders.findLast(isLayer) ?? null;
};

/**
 * Whether a file below `src/` is in none of the layer folders that the `boundaries` preset sees. `path` starts at the workspace
 * root, because the folder of a project can be a layer, such as `libs/orders/data-access`. A project below `common/` is none.
 */
export const isOutsideLayers = (path: string): boolean => {
  const isSource = SOURCE_FILE.test(path);
  const isExempt = OUTSIDE_EXEMPT_PATHS.some((pattern) => pattern.test(path));

  const isTest = isBoundaryTestFile(path);

  if (!isSource || isExempt || isTest) return false;

  const folders = path.split('/').slice(0, -1);
  const sourceIndex = folders.lastIndexOf(SOURCE_FOLDER);
  const isInPlace = folders.slice(sourceIndex + 1).some(isPlace);
  const projectLayer = folders.slice(0, sourceIndex).findLast(isLayer);
  const isLayerProject = projectLayer !== undefined && projectLayer !== 'common';

  return !isInPlace && !isLayerProject;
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
