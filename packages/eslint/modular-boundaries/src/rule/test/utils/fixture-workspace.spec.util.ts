import { cpSync, readdirSync, renameSync } from 'node:fs';
import type { Dirent } from 'node:fs';
import { join } from 'node:path';

import type { FixtureWorkspace } from '@lint-suite/rule-test-support/common/fixture-workspace.type.ts';
import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';

const FIXTURE_INFIX = '.fixture.';

const fixtureDirectory = (name: string): string => {
  return join(import.meta.dirname, '..', 'fixtures', name);
};

const isFixtureFile = (entry: Dirent): boolean => {
  return entry.isFile() && entry.name.includes(FIXTURE_INFIX);
};

const dropFixtureInfix = (entry: Dirent): void => {
  const source = join(entry.parentPath, entry.name);
  const name = entry.name.replace(FIXTURE_INFIX, '.');
  const target = join(entry.parentPath, name);

  renameSync(source, target);
};

/** Copies `test/fixtures/<name>` to a temp dir and renames `x.fixture.ext` to `x.ext`. */
export const copyFixtureWorkspace = (name: string): FixtureWorkspace => {
  const workspace = writeTempWorkspace({});
  const { directory } = workspace;

  cpSync(fixtureDirectory(name), directory, { recursive: true });

  const entries = readdirSync(directory, {
    recursive: true,
    withFileTypes: true
  });
  const fixtureFiles = entries.filter(isFixtureFile);

  for (const entry of fixtureFiles) dropFixtureInfix(entry);

  return workspace;
};
