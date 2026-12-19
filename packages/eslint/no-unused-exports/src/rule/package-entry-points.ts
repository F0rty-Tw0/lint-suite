import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

import type { GlobMatcher } from '@lint-suite/rule-internals/common/glob-matcher.type.ts';

import { exportTargets, targetMatcher } from './utils/export-targets.util.ts';

type PackageLookup = {
  readonly root: string;
  readonly isExported: GlobMatcher;
  readonly checkedAt: number;
};

/** An editor keeps the rule loaded, so a package.json is read again after this time. */
const STALE_AFTER_MS = 10_000;

const lookups = new Map<string, PackageLookup>();

/** The nearest directory at or above `directory` with a package.json, else the file system root. */
const packageRoot = (directory: string): string => {
  const parent = dirname(directory);
  const hasManifest = existsSync(join(directory, 'package.json'));

  if (hasManifest || parent === directory) return directory;

  return packageRoot(parent);
};

const exportsField = (root: string): unknown => {
  try {
    const text = readFileSync(join(root, 'package.json'), 'utf8');
    const manifest: unknown = JSON.parse(text);
    const hasExports = typeof manifest === 'object' && manifest !== null && 'exports' in manifest;

    return hasExports ? manifest.exports : undefined;
  } catch {
    return undefined;
  }
};

const packageLookup = (directory: string): PackageLookup => {
  const now = Date.now();
  const cached = lookups.get(directory);
  const isFresh = cached !== undefined && now - cached.checkedAt <= STALE_AFTER_MS;

  if (isFresh) return cached;

  const root = packageRoot(directory);
  const targets = exportTargets(exportsField(root));
  const lookup: PackageLookup = { root, isExported: targetMatcher(targets), checkedAt: now };

  lookups.set(directory, lookup);

  return lookup;
};

/** Whether the `exports` field of the nearest package.json lists `file`, which makes its exports public. */
export const isPackageEntryPoint: GlobMatcher = (file) => {
  const { root, isExported } = packageLookup(dirname(file));
  const packagePath = relative(root, file);

  return isExported(packagePath);
};
