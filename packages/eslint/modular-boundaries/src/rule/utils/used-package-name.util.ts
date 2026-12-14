import { resolveTarget } from './resolve-target.util.ts';
import type {
  Project,
  WorkspaceModel
} from '../common/modular-boundaries.type.ts';

/**
 * The package `specifier` uses from `file` of `owner`: an npm name (sub-path
 * dropped) or another project's package name, never a self, relative, alias or
 * builtin import.
 */
export const usedPackageName = (
  specifier: string,
  file: string,
  model: WorkspaceModel,
  owner: Project
): string | undefined => {
  const target = resolveTarget(specifier, file, model, undefined);

  if (target.kind === 'npm') return target.name;

  const isOtherPackage =
    target.kind === 'project' &&
    target.via === 'package' &&
    target.project !== owner;

  if (!isOtherPackage) return undefined;

  return target.project.packageName;
};
