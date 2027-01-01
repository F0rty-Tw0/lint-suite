import { join } from 'node:path';

import { isRecord } from '@lint-suite/rule-internals/utils/record.util.ts';

import type { Catalogs } from './common/dependency-checks.type.ts';
import type { WorkspaceModel } from './common/modular-boundaries.type.ts';
import { readTracked } from './utils/tracked-read.util.ts';

const DEFAULT_CATALOG = 'default';

/** Name → spec of a catalog object; non-string specs are dropped. */
const catalogEntries = (value: unknown): Map<string, string> | undefined => {
  if (!isRecord(value)) return undefined;

  const entries = new Map<string, string>();

  for (const [name, spec] of Object.entries(value)) {
    if (typeof spec === 'string') entries.set(name, spec);
  }

  return entries;
};

const namedCatalogs = (value: unknown): Map<string, Map<string, string>> => {
  const named = new Map<string, Map<string, string>>();

  if (!isRecord(value)) return named;

  for (const [name, catalog] of Object.entries(value)) {
    const entries = catalogEntries(catalog);
    const isNamed = name !== DEFAULT_CATALOG && entries !== undefined;

    if (isNamed) named.set(name, entries);
  }

  return named;
};

/**
 * The pnpm catalogs of the workspace: `undefined` without a
 * `pnpm-workspace.yaml`. The file joins the model's read set, so editing it
 * rebuilds the model.
 */
export const catalogsFor = (model: WorkspaceModel): Catalogs | undefined => {
  const path = join(model.root, 'pnpm-workspace.yaml');
  const result = readTracked(model.readSet, path);

  if (result === null) return undefined;

  const empty: Record<string, unknown> = {};
  const data = result.ok ? result.data : undefined;
  const workspace = isRecord(data) ? data : empty;
  const { catalog, catalogs } = workspace;
  const groups = isRecord(catalogs) ? catalogs : empty;
  const topLevel = catalogEntries(catalog);
  const defaultCatalog = topLevel ?? catalogEntries(groups[DEFAULT_CATALOG]);
  const named = namedCatalogs(groups);
  const found: Catalogs = { named };

  if (defaultCatalog !== undefined) found.default = defaultCatalog;

  return found;
};
