import { join } from 'node:path';

import { afterAll, beforeAll } from 'vitest';

const FIXTURES = join(import.meta.dirname, '..', 'fixtures');

export const fixtureFile = (path: string): string => join(FIXTURES, path);

export const useFixtureWorkingDirectory = (): void => {
  const previousDirectory = process.cwd();

  beforeAll(() => {
    process.chdir(FIXTURES);
  });

  afterAll(() => {
    process.chdir(previousDirectory);
  });
};
