import { basename, dirname } from 'node:path';

import type { Rule } from 'eslint';

import {
  DEFAULT_IGNORED_FILES,
  DEPENDENCY_CHECKS_DEFAULTS,
  DEPENDENCY_CHECKS_MESSAGES,
  DEPENDENCY_CHECKS_SCHEMA
} from './common/dependency-checks.const.ts';
import type {
  DependencyCheck,
  DependencyChecksContext,
  DependencyChecksDefinition,
  DependencyChecksOptions,
  DependencyChecksVisitor,
  DocumentNode,
  VersionToggles
} from './common/dependency-checks.type.ts';
import type { Project, WorkspaceModel } from './common/modular-boundaries.type.ts';
import { declaredEntries } from './declared-entries.ts';
import { reportMissing } from './dependency-checks-missing.ts';
import { reportUnused } from './dependency-checks-unused.ts';
import { reportVersions } from './dependency-checks-versions.ts';
import { usedPackagesFor } from './used-packages.ts';
import { bundledPackages } from './utils/bundled-packages.util.ts';
import { ignoredDependencyMatcher } from './utils/dependency-filters.util.ts';
import { workspaceModelFor } from './workspace-model.ts';

type DependencyChecksMeta = NonNullable<DependencyChecksDefinition['meta']>;

type Target = { readonly model: WorkspaceModel; readonly project: Project };

const PACKAGE_JSON = 'package.json';

/** The workspace project whose own package.json is `filename`, with its model; the workspace root manifest is not one. */
const targetOf = (filename: string, workspaceRoot?: string): Target | undefined => {
  const name = basename(filename);

  if (name !== PACKAGE_JSON) return undefined;

  const model = workspaceModelFor(filename, workspaceRoot);

  if (model === undefined) return undefined;

  const directory = dirname(filename);

  if (directory === model.root) return undefined;

  const project = model.projectByRoot.get(directory);

  if (project?.hasOwnPackageJson !== true) return undefined;

  const target: Target = { model, project };

  return target;
};

/** Runs the enabled checks on the linted package.json `document`. */
const checkDocument = (context: DependencyChecksContext, document: DocumentNode): void => {
  const [options] = context.options;
  const target = targetOf(context.filename, options.workspaceRoot);
  const root = document.body;

  if (target === undefined || root.type !== 'Object') return;

  const { model, project } = target;
  const ignoredFiles = options.ignoredFiles ?? DEFAULT_IGNORED_FILES;
  const usedByProject = usedPackagesFor(model, ignoredFiles);
  const used = usedByProject.get(project) ?? new Map<string, string[]>();
  const bundled = bundledPackages(model, project, usedByProject);
  const isIgnored = ignoredDependencyMatcher(options.ignoredDependencies ?? []);
  const entries = declaredEntries(root);
  const check: DependencyCheck = {
    context,
    model,
    project,
    root,
    entries,
    used,
    bundled,
    isIgnored
  };
  const toggles: VersionToggles = {
    isMismatchOn: options.checkVersionMismatches !== false,
    isCatalogOn: options.checkCatalogs !== false
  };

  if (options.checkMissingDependencies !== false) reportMissing(check);

  if (options.checkObsoleteDependencies !== false) reportUnused(check);

  reportVersions(check, toggles);
};

const docs: DependencyChecksMeta['docs'] = {
  description: "Keep a workspace project's package.json dependencies in step with its imports, installs and catalogs",
  url: 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/modular-boundaries#readme'
};

const defaultOptions: [DependencyChecksOptions] = [DEPENDENCY_CHECKS_DEFAULTS];

const meta: DependencyChecksMeta = {
  type: 'problem',
  docs,
  fixable: 'code',
  hasSuggestions: true,
  schema: DEPENDENCY_CHECKS_SCHEMA,
  defaultOptions,
  messages: DEPENDENCY_CHECKS_MESSAGES
};

const dependencyChecks: DependencyChecksDefinition = {
  meta,
  create(context): DependencyChecksVisitor {
    const visitor: DependencyChecksVisitor = {
      Document(document: DocumentNode): void {
        checkDocument(context, document);
      }
    };

    return visitor;
  }
};

const noListeners: Rule.RuleListener = {};

const ruleShell: Rule.RuleModule = {
  create: (): Rule.RuleListener => noListeners
};

// ESLint's Rule.RuleContext is the JS one, so the JSON-typed rule is merged onto a Rule.RuleModule shell:
// the published types then name only `eslint`, never `@eslint/json`.
export const dependencyChecksRule: Rule.RuleModule = Object.assign(ruleShell, dependencyChecks);
