import { relative } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';

import type { UsedPackages } from './common/dependency-checks.type.ts';
import type {
  Project,
  Validation,
  WorkspaceModel
} from './common/modular-boundaries.type.ts';
import { readSpecifiers } from './source-specifiers.ts';
import { toPosixPath } from './utils/posix-path.util.ts';
import { resolveTarget } from './utils/resolve-target.util.ts';
import { projectForFile } from './workspace-model.ts';

type Entry = {
  readonly used: UsedPackages;
  readonly sourceFiles: string[];
  readonly specifierRefs: Map<string, unknown>;
  validation: Validation;
};

const entries = new WeakMap<WorkspaceModel, Map<string, Entry>>();

const packageNameOf = (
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

/** Adds `file` under each package it imports; returns the specifiers read. */
const addFileUses = (
  model: WorkspaceModel,
  file: string,
  owner: Project,
  byName: Map<string, string[]>
): string[] | null => {
  const specifiers = readSpecifiers(file);
  const names = new Set<string>();

  for (const specifier of specifiers ?? []) {
    const name = packageNameOf(specifier, file, model, owner);

    if (name !== undefined) names.add(name);
  }

  for (const name of names) {
    const files = byName.get(name) ?? [];

    files.push(file);
    byName.set(name, files);
  }

  return specifiers;
};

const buildEntry = (model: WorkspaceModel, ignoredFiles: string[]): Entry => {
  const isIgnored = compileGlobs(ignoredFiles);
  const sourceFiles = model.listing.sourceFiles.toSorted();
  const used: UsedPackages = new Map();
  const specifierRefs = new Map<string, unknown>();

  for (const project of model.projects) used.set(project, new Map());

  for (const file of sourceFiles) {
    const owner = projectForFile(model, file);
    const relativePath = toPosixPath(relative(model.root, file));
    const isIgnoredFile = isIgnored(relativePath);
    const isSkipped = owner === undefined || isIgnoredFile;

    if (isSkipped) continue;

    const byName = used.get(owner) ?? new Map<string, string[]>();
    const specifiers = addFileUses(model, file, owner, byName);

    used.set(owner, byName);
    specifierRefs.set(file, specifiers);
  }

  const { validation } = model;
  const entry: Entry = { used, sourceFiles, specifierRefs, validation };

  return entry;
};

const isEntryChanged = (entry: Entry, model: WorkspaceModel): boolean => {
  const sourceFiles = model.listing.sourceFiles.toSorted();
  const isSameList = isDeepStrictEqual(sourceFiles, entry.sourceFiles);
  const refs = [...entry.specifierRefs];
  const isChangedRef = ([file, ref]: [string, unknown]): boolean => {
    return readSpecifiers(file) !== ref;
  };

  return !isSameList || refs.some(isChangedRef);
};

const rebuilt = (
  byKey: Map<string, Entry>,
  model: WorkspaceModel,
  ignoredFiles: string[]
): UsedPackages => {
  const entry = buildEntry(model, ignoredFiles);

  byKey.set(JSON.stringify(ignoredFiles), entry);

  return entry.used;
};

/**
 * Packages each project imports (npm names; other projects by package name
 * only), skipping `ignoredFiles` globs. Cached per model and `ignoredFiles`;
 * after revalidation, rebuilt only when source files or specifiers changed.
 */
export const usedPackagesFor = (
  model: WorkspaceModel,
  ignoredFiles: string[]
): UsedPackages => {
  const key = JSON.stringify(ignoredFiles);
  const byKey = entries.get(model) ?? new Map<string, Entry>();
  const cached = byKey.get(key);

  entries.set(model, byKey);

  if (cached === undefined) return rebuilt(byKey, model, ignoredFiles);

  if (cached.validation.at >= model.validation.at) return cached.used;

  const isChanged = isEntryChanged(cached, model);

  if (isChanged) return rebuilt(byKey, model, ignoredFiles);

  cached.validation = model.validation;

  return cached.used;
};
