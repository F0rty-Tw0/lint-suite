import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { Linter } from 'eslint';

import { ruleName, templateConfig } from './rule-under-test.spec.util.ts';

const QUOTED_NAME = /'([^']+)'/u;

const nameIn = ({ message }: Linter.LintMessage): string => {
  const match = QUOTED_NAME.exec(message);

  return match?.[1] ?? message;
};

/** The class names that the rule reports for the template at `path` when ESLint runs in `root`. */
export const reportedClasses = (root: string, path: string, globalStyles: string[] = []): string[] => {
  const linter = new Linter({ cwd: root });
  const options = { globalStyles };
  const rules: Linter.RulesRecord = { [ruleName]: ['error', options] };
  const config: Linter.Config = { ...templateConfig, rules };
  const filename = join(root, path);
  const code = readFileSync(filename, 'utf8');
  const messages = linter.verify(code, config, { filename });

  return messages.map(nameIn);
};
