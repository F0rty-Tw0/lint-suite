import semver from 'semver';

import type {
  Catalogs,
  DeclaredEntry,
  DependencyCheck,
  DependencyChecksFix,
  DependencyChecksOptions,
  DependencySection
} from './common/dependency-checks.type.ts';
import { declaredEntries } from './declared-entries.ts';
import { installedVersion } from './installed-version.ts';
import { catalogsFor } from './pnpm-catalogs.ts';
import {
  chooseCatalog,
  listingCatalogs,
  referencedCatalog
} from './utils/catalog-choice.util.ts';
import { editFix, valueReplacement } from './utils/json-member-edits.util.ts';
import { specKindOf } from './utils/spec-kind.util.ts';

type SpecPart = { readonly spec: string };

type CheckedEntry = DeclaredEntry & SpecPart;

type Report = Parameters<DependencyCheck['context']['report']>[0];

type Suggestion = NonNullable<Report['suggest']>[number];

const RANGE_SECTIONS: DependencySection[] = [
  'dependencies',
  'devDependencies',
  'optionalDependencies'
];

/** `*` and `>=2` accept `3.0.0-beta.1`: an installed prerelease is what the range resolved to. */
const PRERELEASE_RANGES: semver.RangeOptions = { includePrerelease: true };

/** Replaces the entry's value with `chosen`; no fix when no catalog is chosen. */
const catalogFix = (
  entry: DeclaredEntry,
  chosen: string | undefined
): DependencyChecksFix => {
  if (chosen === undefined) return null;

  const edit = valueReplacement(entry.member.value, chosen);

  return editFix(edit);
};

const reportMismatch = (check: DependencyCheck, entry: CheckedEntry): void => {
  const { context, model, project } = check;
  const { name, spec, member } = entry;
  const installed = installedVersion(model, project.root, name);

  if (installed === undefined) return;

  const isSatisfied = semver.satisfies(installed, spec, PRERELEASE_RANGES);

  if (isSatisfied) return;

  const suggested = `^${installed}`;
  const { range, text } = valueReplacement(member.value, suggested);
  const suggestionData = { suggested };
  const suggestion: Suggestion = {
    messageId: 'useInstalledVersion',
    data: suggestionData,
    fix: (fixer) => fixer.replaceTextRange(range, text)
  };
  const data = { name, spec, installed };
  const node = member.value;

  context.report({
    node,
    messageId: 'versionMismatch',
    data,
    suggest: [suggestion]
  });
};

const reportPreferCatalog = (
  check: DependencyCheck,
  catalogs: Catalogs,
  entry: CheckedEntry
): void => {
  const { name, spec, member } = entry;
  const listing = listingCatalogs(catalogs, name);

  if (listing.length === 0) return;

  const chosen = chooseCatalog(catalogs, name);
  const catalogSpec = listing.join("' or '");
  const data = { name, spec, catalogSpec };
  const fix = catalogFix(entry, chosen);

  check.context.report({
    node: member.value,
    messageId: 'preferCatalog',
    data,
    fix
  });
};

const reportMissingEntry = (
  check: DependencyCheck,
  catalogs: Catalogs,
  entry: CheckedEntry
): void => {
  const { name, spec, member } = entry;
  const [catalog, entries] = referencedCatalog(catalogs, spec);

  if (entries?.has(name) === true) return;

  const data = { name, spec, catalog };
  const node = member.value;

  check.context.report({ node, messageId: 'missingCatalogEntry', data });
};

/**
 * Reports raw ranges the installed version does not satisfy, catalog
 * references their catalog does not list, and raw ranges a catalog lists;
 * catalog checks need a `pnpm-workspace.yaml`.
 */
export const reportVersions = (
  check: DependencyCheck,
  options: DependencyChecksOptions
): void => {
  const isMismatchOn = options.checkVersionMismatches !== false;
  const isCatalogOn = options.checkCatalogs !== false;
  const catalogs = catalogsFor(check.model);
  const workspaceCatalogs = isCatalogOn ? catalogs : undefined;
  const isChecked = (entry: DeclaredEntry): entry is CheckedEntry => {
    return entry.spec !== undefined && !check.isIgnored(entry.name);
  };
  const entries = declaredEntries(check.root).filter(isChecked);

  for (const entry of entries) {
    const kind = specKindOf(entry.spec);
    const isRangeSection = RANGE_SECTIONS.includes(entry.section);
    const isRawRange = kind === 'raw' && isRangeSection;

    if (isRawRange && isMismatchOn) reportMismatch(check, entry);

    if (workspaceCatalogs === undefined) continue;

    if (isRawRange) reportPreferCatalog(check, workspaceCatalogs, entry);

    if (kind === 'catalog') reportMissingEntry(check, workspaceCatalogs, entry);
  }
};
