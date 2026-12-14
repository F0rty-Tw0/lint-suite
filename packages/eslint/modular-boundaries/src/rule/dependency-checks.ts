import { basename, dirname } from 'node:path';

import type { JSONRuleDefinition } from '@eslint/json';
import type { Rule } from 'eslint';

import {
  DEPENDENCY_CHECKS_DEFAULTS,
  DEPENDENCY_CHECKS_MESSAGES,
  DEPENDENCY_CHECKS_SCHEMA
} from './common/dependency-checks.const.ts';
import type {
  DependencyChecksMessageIds,
  DependencyChecksOptions
} from './common/dependency-checks.type.ts';
import type { Project } from './common/modular-boundaries.type.ts';
import { workspaceModelFor } from './workspace-model.ts';

type DependencyChecksTypes = {
  RuleOptions: [DependencyChecksOptions];
  MessageIds: DependencyChecksMessageIds;
};

type DependencyChecksDefinition = JSONRuleDefinition<DependencyChecksTypes>;

type DependencyChecksMeta = NonNullable<DependencyChecksDefinition['meta']>;

const PACKAGE_JSON = 'package.json';

/** The workspace project whose own package.json is `filename`; the workspace root manifest is not one. */
const targetProject = (
  filename: string,
  workspaceRoot?: string
): Project | undefined => {
  const name = basename(filename);

  if (name !== PACKAGE_JSON) return undefined;

  const model = workspaceModelFor(filename, workspaceRoot);

  if (model === undefined) return undefined;

  const directory = dirname(filename);

  if (directory === model.root) return undefined;

  const project = model.projectByRoot.get(directory);

  if (project?.hasOwnPackageJson !== true) return undefined;

  return project;
};

const docs: DependencyChecksMeta['docs'] = {
  description:
    "Keep a workspace project's package.json dependencies in step with its imports, installs and catalogs",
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
  create(context) {
    const [options] = context.options;
    const visitor = {
      Document(): void {
        const project = targetProject(context.filename, options.workspaceRoot);

        if (project === undefined) return;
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
export const dependencyChecksRule: Rule.RuleModule = Object.assign(
  ruleShell,
  dependencyChecks
);
