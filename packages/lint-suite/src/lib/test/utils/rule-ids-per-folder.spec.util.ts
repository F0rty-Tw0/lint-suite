import { join, resolve } from 'node:path';

import { ESLint } from 'eslint';
import type { Linter } from 'eslint';

import { reportedRuleIds } from './reported-rule-ids.spec.util.ts';

type RuleIds = (string | null)[];

/** Lints one file of a project twice: with the workspace root as base path of the config, and with the project folder. */
export const ruleIdsPerFolder = async (config: Linter.Config[], code: string, project: string, file: string): Promise<RuleIds[]> => {
  const root = resolve('/workspace');
  const projectFolder = join(root, project);
  const filePath = join(projectFolder, file);
  const lintFrom = async (cwd: string): Promise<RuleIds> => {
    const eslint = new ESLint({ cwd, overrideConfigFile: true, overrideConfig: config });

    return reportedRuleIds(eslint, code, filePath);
  };

  return Promise.all([lintFrom(root), lintFrom(projectFolder)]);
};
