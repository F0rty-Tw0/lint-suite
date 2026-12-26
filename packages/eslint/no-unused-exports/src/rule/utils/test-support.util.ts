import { dirname, relative } from 'node:path';

import type { GlobMatcher } from '@lint-suite/rule-internals/common/glob-matcher.type.ts';
import { TEST_FOLDER } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import type { CompilerOptions } from 'typescript';

/**
 * Matches the files in a test folder below the tsconfig of the program. A library leaves its specs out of that program, so
 * what they import from `test/` or `stubs/` looks unused.
 */
export const testSupportMatcher = (options: CompilerOptions): GlobMatcher => {
  const settings: Record<string, unknown> = options;
  const { configFilePath } = settings;

  if (typeof configFilePath !== 'string') return () => false;

  const directory = dirname(configFilePath);

  return (file) => {
    const path = relative(directory, file).replaceAll('\\', '/');

    return TEST_FOLDER.test(path);
  };
};
