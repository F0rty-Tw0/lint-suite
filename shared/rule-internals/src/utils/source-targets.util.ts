const BUILT_EXTENSION = /(\.d)?\.[cm]?[jt]sx?$/;

const SOURCE_EXTENSION = /(?<!\.d)\.[cm]?tsx?$/;

const SOURCE_SUFFIX = '.{ts,tsx,mts,cts}';

const OUTPUT_FOLDERS: ReadonlySet<string> = new Set(['build', 'cjs', 'dist', 'es', 'esm', 'lib', 'out', 'src', 'types']);

/** `dist/esm/a` gives `esm/a` and `a`: each path that is left after one more leading output folder is dropped. */
const pathsBelowOutput = (path: string): string[] => {
  const [folder, ...rest] = path.split('/');

  if (folder === undefined) return [];

  const isOutput = OUTPUT_FOLDERS.has(folder);

  if (!isOutput) return [];

  const below = rest.join('/');
  const deeper = pathsBelowOutput(below);

  return [below, ...deeper];
};

/**
 * Globs for the source files that a package.json target can come from: the target itself when it is a source file, else
 * the same path as TypeScript, beside the built file or below `src/`.
 */
export const sourceTargets = (target: string): string[] => {
  const isSource = SOURCE_EXTENSION.test(target);

  if (isSource) return [target];

  const isBuilt = BUILT_EXTENSION.test(target);

  if (!isBuilt) return [target];

  const path = target.replace(BUILT_EXTENSION, '');
  const belowOutput = pathsBelowOutput(path);
  const inSource = belowOutput.map((below) => `src/${below}`);
  const sources = [path, `src/${path}`, ...inSource];

  return sources.map((source) => `${source}${SOURCE_SUFFIX}`);
};
