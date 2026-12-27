import { exportTargets } from './export-targets.util.ts';
import { sourceTargets } from './source-targets.util.ts';

const FILE_FIELDS: string[] = ['main', 'module', 'types', 'typings'];

const RELATIVE_PREFIX = /^\.\//;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** Globs, relative to the package, for the source files that `exports`, `main`, `module` and `types` of a package.json name. */
export const manifestTargets = (manifest: unknown): string[] => {
  if (!isRecord(manifest)) return [];

  const exported = exportTargets(manifest['exports']);
  const fields = FILE_FIELDS.map((field) => manifest[field]);
  const files = fields.filter((value) => typeof value === 'string').map((file) => file.replace(RELATIVE_PREFIX, ''));

  const targets = [...exported, ...files];

  return targets.flatMap(sourceTargets);
};
