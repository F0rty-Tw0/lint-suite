import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import { readJson } from './json-file.ts';
import { isRootMarker } from './utils/root-marker.util.ts';

const FILE_MARKERS = ['pnpm-workspace.yaml', 'nx.json', join('.moon', 'workspace.yml')];

const CONTENT_MARKERS = ['package.json', 'turbo.json'];

const isContentMarker = (directory: string, name: string): boolean => {
  const path = join(directory, name);
  const isPresent = existsSync(path);

  if (!isPresent) return false;

  const data = readJson(path);

  return isRootMarker(name, data);
};

const isWorkspaceRoot = (directory: string): boolean => {
  const hasFileMarker = FILE_MARKERS.some((marker) => existsSync(join(directory, marker)));

  if (hasFileMarker) return true;

  return CONTENT_MARKERS.some((name) => isContentMarker(directory, name));
};

/**
 * The nearest directory at or above `start` that holds a workspace: `pnpm-workspace.yaml`, `nx.json`, `.moon/workspace.yml`,
 * a `package.json` with `workspaces`, or a root `turbo.json`.
 */
export const findWorkspaceRoot = (start: string): string | undefined => {
  const first = resolve(start);

  for (let current = first; ; current = dirname(current)) {
    const isRoot = isWorkspaceRoot(current);

    if (isRoot) return current;

    const parent = dirname(current);

    if (parent === current) return undefined;
  }
};

/** The directory that `findWorkspaceRoot` finds. Without one, `start` itself. */
export const workspaceRoot = (start: string): string => findWorkspaceRoot(start) ?? resolve(start);
