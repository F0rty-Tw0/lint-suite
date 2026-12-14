import type {
  DeclaredEntry,
  DependencyCheck,
  DependencyChecksSuggestion,
  DependencySection
} from './common/dependency-checks.type.ts';
import { declaredEntries, sectionObject } from './declared-entries.ts';
import { typesPackageName } from './utils/external-imports.util.ts';
import { memberRemoval, objectRanges } from './utils/json-member-edits.util.ts';

const CHECKED_SECTIONS: DependencySection[] = [
  'dependencies',
  'optionalDependencies'
];

type UnusedData = {
  readonly name: string;
  readonly section: DependencySection;
};

/** The suggestion removing the entry; none when no removal edit exists. */
const removalSuggestions = (
  check: DependencyCheck,
  entry: DeclaredEntry,
  data: UnusedData
): DependencyChecksSuggestion[] => {
  const object = sectionObject(check.root, entry.section);

  if (object === undefined) return [];

  const index = object.members.indexOf(entry.member);
  const edit = memberRemoval(objectRanges(object), index);

  if (edit === undefined) return [];

  const suggestion: DependencyChecksSuggestion = {
    messageId: 'removeDependency',
    data,
    fix: (fixer) => fixer.replaceTextRange(edit.range, edit.text)
  };

  return [suggestion];
};

/**
 * Reports each `dependencies` or `optionalDependencies` entry the project
 * never imports, an `@types/` entry counting as used when a used package maps
 * to it. Removal is only a suggestion, never an autofix: some uses (plugin
 * names in settings, variable specifiers, bundled private packages) are
 * invisible to the scan.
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
    const data: UnusedData = { name, section };
    const suggest = removalSuggestions(check, entry, data);

    context.report({
      node: member,
      messageId: 'unusedDependency',
      data,
      suggest
    });
  }
};
