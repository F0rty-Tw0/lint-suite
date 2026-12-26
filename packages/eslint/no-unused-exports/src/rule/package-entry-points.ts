import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';

import type { GlobMatcher } from '@lint-suite/rule-internals/common/glob-matcher.type.ts';

import { targetMatcher } from './utils/export-targets.util.ts';
import { manifestTargets } from './utils/manifest-targets.util.ts';

type PackageLookup = {
  readonly root: string;
  readonly isProjectRoot: boolean;
  readonly isExported: GlobMatcher;
  readonly checkedAt: number;
};

/** An editor keeps the rule loaded, so a package.json is read again after this time. */
const STALE_AFTER_MS = 10_000;

/** A folder with one of these files is a project of its own, so its `index.ts` is the public barrel. */
const PROJECT_FILES: string[] = ['package.json', 'project.json', 'ng-package.json'];

const BARREL_NAME = 'index.ts';

const lookups = new Map<string, PackageLookup>();

/** The nearest directory at or above `directory` with a package.json, else the file system root. */
const packageRoot = (directory: string): string => {
  const parent = dirname(directory);
  const hasManifest = existsSync(join(directory, 'package.json'));

  if (hasManifest || parent === directory) return directory;

  return packageRoot(parent);
};

const readManifest = (root: string): unknown => {
  try {
    const text = readFileSync(join(root, 'package.json'), 'utf8');

    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

const hasProjectFile = (directory: string): boolean => PROJECT_FILES.some((name) => existsSync(join(directory, name)));

const packageLookup = (directory: string): PackageLookup => {
  const now = Date.now();
  const cached = lookups.get(directory);
  const isFresh = cached !== undefined && now - cached.checkedAt <= STALE_AFTER_MS;

  if (isFresh) return cached;

  const root = packageRoot(directory);
  const targets = manifestTargets(readManifest(root));
  const isProjectRoot = hasProjectFile(directory);
  const lookup: PackageLookup = { root, isProjectRoot, isExported: targetMatcher(targets), checkedAt: now };

  lookups.set(directory, lookup);

  return lookup;
};

/**
 * Whether the exports of `file` are public: the nearest package.json names it, or the file it is built to, as `exports`,
 * `main`, `module` or `types`, or it is the `index.ts` in the root folder of a project.
 */
export const isPackageEntryPoint: GlobMatcher = (file) => {
  const { root, isProjectRoot, isExported } = packageLookup(dirname(file));
  const name = basename(file);
  const isBarrel = name === BARREL_NAME;

  if (isBarrel && isProjectRoot) return true;

  const packagePath = relative(root, file);

  return isExported(packagePath);
};
