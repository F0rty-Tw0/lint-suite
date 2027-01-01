import { isRecord } from './record.util.ts';

const hasWorkspaces = (data: unknown): boolean => {
  if (!isRecord(data)) return false;

  const { workspaces } = data;
  const isList = Array.isArray(workspaces);

  if (isList) return true;

  if (!isRecord(workspaces)) return false;

  const { packages } = workspaces;

  return Array.isArray(packages);
};

const isRootTurbo = (data: unknown): boolean => {
  if (!isRecord(data)) return false;

  return !('extends' in data);
};

/**
 * Whether a marker file named `name` that holds `data` makes its folder a workspace root. A `package.json` needs `workspaces`,
 * and a `turbo.json` with `extends` belongs to a single package. Pass `undefined` for a file that does not parse.
 */
export const isRootMarker = (name: string, data: unknown): boolean => {
  if (name === 'package.json') return hasWorkspaces(data);

  if (name === 'turbo.json') return isRootTurbo(data);

  return true;
};
