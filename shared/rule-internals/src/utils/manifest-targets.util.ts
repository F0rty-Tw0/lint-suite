import { exportTargets } from './export-targets.util.ts';
import { sourceTargets } from './source-targets.util.ts';

const FILE_FIELDS: string[] = ['main', 'module', 'types', 'typings'];

const RELATIVE_PREFIX = /^\.\//;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** The files that `exports`, `main`, `module`, `types` and `typings` of a package.json name, as written, without a leading `./`. */
export const manifestFiles = (manifest: unknown): string[] => {
  if (!isRecord(manifest)) return [];

  const exported = exportTargets(manifest['exports']);
  const fields = FILE_FIELDS.map((field) => manifest[field]);
  const files = fields.filter((value) => typeof value === 'string').map((file) => file.replace(RELATIVE_PREFIX, ''));

  return [...exported, ...files];
};

/** Globs, relative to the package, for the source files that a package.json names or that its named files are built from. */
export const manifestTargets = (manifest: unknown): string[] => {
  const files = manifestFiles(manifest);

  return files.flatMap(sourceTargets);
};
