import { workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { exportOrigin } from '@lint-suite/rule-internals/module-exports.ts';
import { realPathOf, workspaceFile } from '@lint-suite/rule-internals/module-resolver.ts';

import type { ApiIndexFile, TakenName } from './common/no-cross-slice-import.type.ts';
import { isInFolder } from './utils/folder-path.util.ts';

/**
 * Where a name of an API index comes from, when that is not its own slice: the path of the file below the workspace, or the
 * source for a package and a module of Node. `undefined` for a name of the own slice, and for one that is not found in it.
 */
export const foreignOrigin = (apiIndex: ApiIndexFile, { name, source }: TakenName): string | undefined => {
  const { filename, cwd, folder } = apiIndex;
  const target = workspaceFile(source, filename);
  const isRelative = source.startsWith('.');

  // TypeScript reports a relative path without a file.
  if (target === undefined) return isRelative ? undefined : source;

  const declaration = exportOrigin(target, [name]);
  const file = declaration?.file ?? target;
  // The found file has its real path, and a checkout can be a link.
  const isOwn = isInFolder(realPathOf(folder), file);

  if (isOwn) return undefined;

  return workspacePath(file, cwd);
};
