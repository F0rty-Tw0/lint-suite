import type { Project, WorkspaceModel } from '../common/modular-boundaries.type.ts';
import { packageNameOf, resolveTarget } from './resolve-target.util.ts';

/**
 * The package `specifier` uses from `file` of `owner`: an npm name (sub-path
 * dropped) or another project's package name, never a self, relative or builtin
 * import. A path alias uses the package that its target file is in, unless
 * `owner` declares the alias itself as a dependency.
 */
export const usedPackageName = (specifier: string, file: string, model: WorkspaceModel, owner: Project): string | undefined => {
  const target = resolveTarget(specifier, file, model, undefined);

  if (target.kind === 'npm') return target.name;

  const isOtherPackage = target.kind === 'project' && target.via !== 'relative' && target.project !== owner;

  if (!isOtherPackage) return undefined;

  const name = packageNameOf(specifier);
  const isDeclared = owner.declaredDependencies.includes(name);

  if (target.via === 'alias' && isDeclared) return name;

  return target.project.packageName;
};
