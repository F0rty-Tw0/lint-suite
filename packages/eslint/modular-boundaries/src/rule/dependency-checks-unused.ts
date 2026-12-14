import type {
  DeclaredEntry,
  DependencyCheck,
  DependencyChecksFix,
  DependencySection
} from './common/dependency-checks.type.ts';
import { declaredEntries, sectionObject } from './declared-entries.ts';
import { typesPackageName } from './utils/external-imports.util.ts';
import {
  editFix,
  memberRemoval,
  objectRanges
} from './utils/json-member-edits.util.ts';

const CHECKED_SECTIONS: DependencySection[] = [
  'dependencies',
  'optionalDependencies'
];

const removalFix = (
  check: DependencyCheck,
  entry: DeclaredEntry
): DependencyChecksFix => {
  const object = sectionObject(check.root, entry.section);

  if (object === undefined) return null;

  const index = object.members.indexOf(entry.member);
  const edit = memberRemoval(objectRanges(object), index);

  return editFix(edit);
};

/**
 * Reports each `dependencies` or `optionalDependencies` entry the project
 * never imports, an `@types/` entry counting as used when a used package maps
 * to it; the fix removes the entry.
 */
export const reportUnused = (check: DependencyCheck): void => {
  const { context, root, used } = check;
  const usedKeys = used.keys();
  const usedNames = [...usedKeys];
  const usedTypes = new Set(usedNames.map(typesPackageName));
  const isUnused = (entry: DeclaredEntry): boolean => {
    const isChecked = CHECKED_SECTIONS.includes(entry.section);
    const isUsed = used.has(entry.name) || usedTypes.has(entry.name);

    return isChecked && !isUsed && !check.isIgnored(entry.name);
  };
  const unused = declaredEntries(root).filter(isUnused);

  for (const entry of unused) {
    const { name, section, member } = entry;
    const data = { name, section };
    const fix = removalFix(check, entry);

    context.report({ node: member, messageId: 'unusedDependency', data, fix });
  }
};
