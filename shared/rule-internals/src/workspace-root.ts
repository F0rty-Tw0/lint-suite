import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const FILE_MARKERS = ['pnpm-workspace.yaml', 'nx.json', join('.moon', 'workspace.yml')];

const NO_FIELDS: object = {};

const readRecord = (file: string): object => {
  const isPresent = existsSync(file);

  if (!isPresent) return NO_FIELDS;

  try {
    const data: unknown = JSON.parse(readFileSync(file, 'utf8'));
    const isRecord = typeof data === 'object' && data !== null;

    return isRecord ? data : NO_FIELDS;
  } catch {
    return NO_FIELDS;
  }
};

const isWorkspaceRoot = (directory: string): boolean => {
  const hasFileMarker = FILE_MARKERS.some((marker) => existsSync(join(directory, marker)));

  if (hasFileMarker) return true;

  const manifest = readRecord(join(directory, 'package.json'));

  if ('workspaces' in manifest) return true;

  const turboPath = join(directory, 'turbo.json');
  const hasTurbo = existsSync(turboPath);

  // The turbo.json of a single package extends the one of the root.
  return hasTurbo && !('extends' in readRecord(turboPath));
};

/**
 * The nearest directory at or above `start` that holds a workspace: `pnpm-workspace.yaml`, `nx.json`, `.moon/workspace.yml`,
 * a `package.json` with `workspaces`, or a root `turbo.json`. Without one, `start` itself.
 */
export const workspaceRoot = (start: string): string => {
  const first = resolve(start);

  for (let current = first; ; current = dirname(current)) {
    const isRoot = isWorkspaceRoot(current);

    if (isRoot) return current;

    const parent = dirname(current);

    if (parent === current) return first;
  }
};
