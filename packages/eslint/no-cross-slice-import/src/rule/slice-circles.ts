import { sliceFoldersIn } from '@lint-suite/rule-internals/slice-folders.ts';

import { importedSlicesOf } from './slice-imports.ts';

/** The slices that the slice imports, in the order of the alphabet, so that a message does not change between two runs. */
const sortedImports = (container: string, name: string): string[] => {
  const { slices } = sliceFoldersIn(container);
  const folders = importedSlicesOf(`${container}${name}`);
  const imported = Array.from(folders).filter((folder) => slices.has(folder));

  return imported.toSorted();
};

/** The slices of the shortest circle that an import of `target` in `source` closes. `undefined` when there is none. */
export const sliceCircle = (container: string, source: string, target: string): string[] | undefined => {
  const visited = new Set([target]);
  const open = [[target]];

  // The list grows while it is read, so every path of two slices comes before the first path of three.
  for (const path of open) {
    const last = path.at(-1) ?? target;

    for (const name of sortedImports(container, last)) {
      if (name === source) return [source, ...path, source];

      const isVisited = visited.has(name);

      if (isVisited) continue;

      visited.add(name);
      open.push([...path, name]);
    }
  }

  return undefined;
};
