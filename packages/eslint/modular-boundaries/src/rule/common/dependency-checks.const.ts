import type { JSONSchema } from '@typescript-eslint/utils';

import type {
  DependencyChecksMessageIds,
  DependencyChecksOptions
} from './dependency-checks.type.ts';

export const DEFAULT_IGNORED_FILES: string[] = [
  '**/fixtures/**',
  '**/__fixtures__/**',
  '**/dist/**'
];

export const DEPENDENCY_CHECKS_DEFAULTS: DependencyChecksOptions = {
  checkMissingDependencies: true,
  checkObsoleteDependencies: true,
  checkVersionMismatches: true,
  checkCatalogs: true,
  ignoredDependencies: [],
  ignoredFiles: DEFAULT_IGNORED_FILES
};

export const DEPENDENCY_CHECKS_MESSAGES: Record<
  DependencyChecksMessageIds,
  string
> = {
  missingDependency:
    "'{{name}}' is imported in '{{file}}' but not declared in this package.json.",
  unusedDependency:
    "'{{name}}' is declared in {{section}} but never imported by this project.",
  removeDependency: "Remove '{{name}}' from {{section}}.",
  versionMismatch:
    "'{{name}}' requires '{{spec}}' but '{{installed}}' is installed.",
  useInstalledVersion: "Change the range to '{{suggested}}'.",
  missingCatalogEntry:
    "'{{name}}' uses '{{spec}}' but the {{catalog}} catalog has no '{{name}}' entry.",
  preferCatalog:
    "'{{name}}' is pinned to '{{spec}}'; use '{{catalogSpec}}' from the workspace catalog."
};

const booleanSchema: JSONSchema.JSONSchema4 = { type: 'boolean' };

const stringSchema: JSONSchema.JSONSchema4 = { type: 'string' };

const stringArraySchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: stringSchema
};

const properties: Record<string, JSONSchema.JSONSchema4> = {
  checkMissingDependencies: booleanSchema,
  checkObsoleteDependencies: booleanSchema,
  checkVersionMismatches: booleanSchema,
  checkCatalogs: booleanSchema,
  ignoredDependencies: stringArraySchema,
  ignoredFiles: stringArraySchema,
  workspaceRoot: stringSchema
};

const optionsSchema: JSONSchema.JSONSchema4 = {
  type: 'object',
  properties,
  additionalProperties: false
};

export const DEPENDENCY_CHECKS_SCHEMA: JSONSchema.JSONSchema4[] = [
  optionsSchema
];
