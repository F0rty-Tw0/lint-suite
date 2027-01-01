import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { isRecord } from '@lint-suite/rule-internals/utils/record.util.ts';
import semver from 'semver';

import type { WorkspaceModel } from './common/modular-boundaries.type.ts';

type VersionCache = {
  readonly at: number;
  readonly versions: Map<string, string | undefined>;
};

const caches = new WeakMap<WorkspaceModel, VersionCache>();

const versionIn = (manifestPath: string): string | undefined => {
  try {
    const text = readFileSync(manifestPath, 'utf8');
    const manifest: unknown = JSON.parse(text);
    const version = isRecord(manifest) ? manifest['version'] : undefined;

    if (typeof version !== 'string') return undefined;

    const valid = semver.valid(version);

    if (valid === null) return undefined;

    return version;
  } catch {
    return undefined;
  }
};

/** Version in the nearest `node_modules/<name>/package.json` from `projectRoot` up to the workspace root. */
const nearestVersion = (root: string, projectRoot: string, name: string): string | undefined => {
  let directory = projectRoot;

  for (;;) {
    const manifestPath = join(directory, 'node_modules', name, 'package.json');
    const isInstalled = existsSync(manifestPath);

    if (isInstalled) return versionIn(manifestPath);

    const parent = dirname(directory);
    const isTop = directory === root || parent === directory;

    if (isTop) return undefined;

    directory = parent;
  }
};

const cacheFor = (model: WorkspaceModel): VersionCache => {
  const { at } = model.validation;
  const cached = caches.get(model);

  if (cached?.at === at) return cached;

  const fresh: VersionCache = { at, versions: new Map() };

  caches.set(model, fresh);

  return fresh;
};

/**
 * The installed `version` of `name` as resolved from `projectRoot`: the
 * nearest install up to the workspace root wins; `undefined` when none is
 * found, it is unreadable or its version is not semver. Cached per model
 * until it is revalidated.
 */
export const installedVersion = (model: WorkspaceModel, projectRoot: string, name: string): string | undefined => {
  const { versions } = cacheFor(model);
  const key = `${projectRoot}\0${name}`;
  const isCached = versions.has(key);

  if (isCached) return versions.get(key);

  const version = nearestVersion(model.root, projectRoot, name);

  versions.set(key, version);

  return version;
};
