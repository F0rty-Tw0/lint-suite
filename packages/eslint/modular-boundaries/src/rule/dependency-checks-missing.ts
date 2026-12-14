import { relative } from 'node:path';

import type {
  Catalogs,
  DeclaredEntry,
  DependencyCheck,
  DependencyChecksFix,
  DependencySection
} from './common/dependency-checks.type.ts';
import {
  declaredEntries,
  sectionMember,
  sectionObject
} from './declared-entries.ts';
import { installedVersion } from './installed-version.ts';
import { catalogsFor } from './pnpm-catalogs.ts';
import { chooseCatalog } from './utils/catalog-choice.util.ts';
import { isDevOnlyFile } from './utils/dependency-filters.util.ts';
import { typesPackageName } from './utils/external-imports.util.ts';
import {
  editFix,
  memberInsertion,
  objectRanges
} from './utils/json-member-edits.util.ts';
import { toPosixPath } from './utils/posix-path.util.ts';

const NO_CATALOGS: Catalogs = { named: new Map() };

/** `devDependencies` when every importer is a test or config file, else `dependencies`. */
const targetSection = (
  projectRoot: string,
  files: string[]
): DependencySection => {
  const isDevOnly = (file: string): boolean => {
    const projectPath = toPosixPath(relative(projectRoot, file));

    return isDevOnlyFile(projectPath);
  };
  const isDevOnlyUse = files.every(isDevOnly);

  return isDevOnlyUse ? 'devDependencies' : 'dependencies';
};

/**
 * `workspace:*` for a workspace package (pnpm only: npm has no `workspace:`
 * protocol), else the chosen catalog reference, else `^<installed version>`.
 */
const specFor = (check: DependencyCheck, name: string): string | undefined => {
  const { model, project } = check;
  const catalogs = catalogsFor(model);
  const isWorkspacePackage = model.projectByPackageName.has(name);

  if (isWorkspacePackage) {
    if (catalogs === undefined) return undefined;

    return 'workspace:*';
  }

  const available = catalogs ?? NO_CATALOGS;
  const catalogSpec = chooseCatalog(available, name);

  if (catalogSpec !== undefined) return catalogSpec;

  const version = installedVersion(model, project.root, name);

  if (version === undefined) return undefined;

  return `^${version}`;
};

/** Inserts `name` before the first entry of `section` with a greater name, else after the last one. */
const missingFix = (
  check: DependencyCheck,
  name: string,
  files: string[]
): DependencyChecksFix => {
  const section = targetSection(check.project.root, files);
  const object = sectionObject(check.root, section);
  const spec = specFor(check, name);
  const hasMembers = object !== undefined && object.members.length > 0;

  if (!hasMembers || spec === undefined) return null;

  const isInSection = (entry: DeclaredEntry): boolean => {
    return entry.section === section;
  };
  const isGreater = (entry: DeclaredEntry): boolean => entry.name > name;
  const entries = declaredEntries(check.root).filter(isInSection);
  const greater = entries.findIndex(isGreater);
  const index = greater === -1 ? entries.length : greater;
  const member = `${JSON.stringify(name)}: ${JSON.stringify(spec)}`;
  const { text } = check.context.sourceCode;
  const ranges = objectRanges(object);
  const edit = memberInsertion(text, ranges, member, index);

  return editFix(edit);
};

/**
 * Reports each used package that neither it nor its `@types/` name declares,
 * once, on the `dependencies` key (else the root object), naming the first
 * importer; the fix inserts it into the section its importers call for.
 */
export const reportMissing = (check: DependencyCheck): void => {
  const { context, model, root, used } = check;
  const entries = declaredEntries(root);
  const declared = new Set(entries.map((entry) => entry.name));
  const node = sectionMember(root, 'dependencies')?.name ?? root;
  const usedKeys = used.keys();
  const usedNames = [...usedKeys];
  const names = usedNames.toSorted();
  const isMissing = (name: string): boolean => {
    const typesName = typesPackageName(name);
    const isDeclared = declared.has(name) || declared.has(typesName);
    const isIgnored = check.isIgnored(name);

    return !isDeclared && !isIgnored;
  };
  const missing = names.filter(isMissing);

  for (const name of missing) {
    const files = used.get(name) ?? [];
    const [first = ''] = files;
    const file = toPosixPath(relative(model.root, first));
    const data = { name, file };
    const fix = missingFix(check, name, files);

    context.report({ node, messageId: 'missingDependency', data, fix });
  }
};
