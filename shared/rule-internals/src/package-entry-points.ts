import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';

import type { GlobMatcher } from './common/glob-matcher.type.ts';
import { targetMatcher } from './utils/export-targets.util.ts';
import { manifestFiles, manifestTargets } from './utils/manifest-targets.util.ts';

type PackageLookup = {
  readonly root: string;
  /** Looser than `isProject`: it accepts a package.json that does not parse, as `no-unused-exports` always did. */
  readonly isProjectRoot: boolean;
  readonly isProject: boolean;
  readonly isExported: GlobMatcher;
  readonly isNamed: GlobMatcher;
  readonly checkedAt: number;
};

/** An editor keeps the rule loaded, so a package.json is read again after this time. */
const STALE_AFTER_MS = 10_000;

const MARKER_FILES: string[] = ['project.json', 'ng-package.json'];

/** A folder with one of these files is a project of its own, so its `index.ts` is the public barrel. */
const PROJECT_FILES: string[] = ['package.json', ...MARKER_FILES];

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

const hasOneOf = (directory: string, names: string[]): boolean => names.some((name) => existsSync(join(directory, name)));

const packageLookup = (directory: string): PackageLookup => {
  const now = Date.now();
  const cached = lookups.get(directory);
  const isFresh = cached !== undefined && now - cached.checkedAt <= STALE_AFTER_MS;

  if (isFresh) return cached;

  const root = packageRoot(directory);
  const manifest = readManifest(root);
  const targets = manifestTargets(manifest);
  const files = manifestFiles(manifest);
  const isProjectRoot = hasOneOf(directory, PROJECT_FILES);
  const hasMarker = hasOneOf(directory, MARKER_FILES);
  const isParsedRoot = root === directory && manifest !== undefined;
  const isProject = hasMarker || isParsedRoot;
  const isExported = targetMatcher(targets);
  const isNamed = targetMatcher([...files, ...targets]);
  const lookup: PackageLookup = { root, isProjectRoot, isProject, isExported, isNamed, checkedAt: now };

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

/** Whether the nearest package.json names `file`, as written or as the file it is built to. */
export const isNamedByPackage: GlobMatcher = (file) => {
  const { root, isNamed } = packageLookup(dirname(file));
  const packagePath = relative(root, file);

  return isNamed(packagePath);
};

/** Whether `directory` holds a `project.json`, an `ng-package.json`, or a `package.json` that parses. */
export const isProjectFolder = (directory: string): boolean => {
  const { isProject } = packageLookup(directory);

  return isProject;
};
