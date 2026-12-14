import { relative } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';

import type { UsedPackages } from './common/dependency-checks.type.ts';
import type {
  Project,
  Validation,
  WorkspaceModel
} from './common/modular-boundaries.type.ts';
import { readResolvedSpecifiers, readSpecifiers } from './source-specifiers.ts';
import { toPosixPath } from './utils/posix-path.util.ts';
import { usedPackageName } from './utils/used-package-name.util.ts';
import { projectForFile } from './workspace-model.ts';

/** Imported and resolved specifiers of a file, each `null` when unreadable. */
type SpecifierLists = (string[] | null)[];

type Entry = {
  readonly used: UsedPackages;
  readonly sourceFiles: string[];
  readonly specifierRefs: Map<string, SpecifierLists>;
  validation: Validation;
};

const entries = new WeakMap<WorkspaceModel, Map<string, Entry>>();

const readSpecifierLists = (file: string): SpecifierLists => {
  return [readSpecifiers(file), readResolvedSpecifiers(file)];
};

/**
 * Adds `file` under each package it imports or resolves; returns the
 * specifier lists read.
 */
const addFileUses = (
  model: WorkspaceModel,
  file: string,
  owner: Project,
  byName: Map<string, string[]>
): SpecifierLists => {
  const lists = readSpecifierLists(file);
  const specifiers = lists.flatMap((list) => list ?? []);
  const names = new Set<string>();

  for (const specifier of specifiers) {
    const name = usedPackageName(specifier, file, model, owner);

    if (name !== undefined) names.add(name);
  }

  for (const name of names) {
    const files = byName.get(name) ?? [];

    files.push(file);
    byName.set(name, files);
  }

  return lists;
};

const buildEntry = (model: WorkspaceModel, ignoredFiles: string[]): Entry => {
  const isIgnored = compileGlobs(ignoredFiles);
  const sourceFiles = model.listing.sourceFiles.toSorted();
  const used: UsedPackages = new Map();
  const specifierRefs = new Map<string, SpecifierLists>();

  for (const project of model.projects) used.set(project, new Map());

  for (const file of sourceFiles) {
    const owner = projectForFile(model, file);
    const relativePath = toPosixPath(relative(model.root, file));
    const isIgnoredFile = isIgnored(relativePath);
    const isSkipped = owner === undefined || isIgnoredFile;

    if (isSkipped) continue;

    const byName = used.get(owner) ?? new Map<string, string[]>();
    const lists = addFileUses(model, file, owner, byName);

    used.set(owner, byName);
    specifierRefs.set(file, lists);
  }

  const { validation } = model;
  const entry: Entry = { used, sourceFiles, specifierRefs, validation };

  return entry;
};

const isEntryChanged = (entry: Entry, model: WorkspaceModel): boolean => {
  const sourceFiles = model.listing.sourceFiles.toSorted();
  const isSameList = isDeepStrictEqual(sourceFiles, entry.sourceFiles);
  const refs = [...entry.specifierRefs];
  const isChangedRef = ([file, read]: [string, SpecifierLists]): boolean => {
    const lists = readSpecifierLists(file);

    return lists.some((list, index) => list !== read[index]);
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
 * Packages each project imports or passes to `import.meta.resolve` /
 * `require.resolve` as a literal (npm names; other projects by package name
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
