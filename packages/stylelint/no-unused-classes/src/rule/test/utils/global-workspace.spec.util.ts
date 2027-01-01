import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import stylelintApi from 'stylelint';
import type { Config, LinterOptions } from 'stylelint';

import plugin from '../../../index.ts';
import type { RuleOptions } from '../../common/no-unused-classes.type.ts';
import { ruleName } from '../../no-unused-classes.ts';

/** The manifest of a project whose build names `styles` and searches `includePaths`. */
export const projectManifest = (styles: string[], includePaths: string[] = []): string => {
  const stylePreprocessorOptions = { includePaths };
  const options = { styles, stylePreprocessorOptions };
  const build = { options };
  const targets = { build };

  return JSON.stringify({ targets });
};

/** A temporary Nx workspace whose app `web` names `apps/web/styles.scss` as its global stylesheet. */
export const globalStylesWorkspace = (files: Record<string, string>): string => {
  return buildWorkspace({
    'nx.json': '{}',
    'package.json': '{}',
    'apps/web/project.json': projectManifest(['apps/web/styles.scss']),
    'apps/web/styles.scss': '',
    ...files
  });
};

export const initGit = (root: string): void => {
  const { status, stderr } = spawnSync('git', ['init', '-q'], { cwd: root, encoding: 'utf8' });

  assert.equal(status, 0, stderr);
};

/** The texts of the warnings for the stylesheet at `path` below `root`. */
export const lintWorkspaceFile = async (root: string, path: string, secondary?: RuleOptions): Promise<string[]> => {
  const codeFilename = join(root, path);
  const settings = [true, secondary ?? {}];
  const rules = { [ruleName]: settings };
  const config: Config = { customSyntax: 'postcss-scss', plugins: [plugin], rules };
  const options: LinterOptions = { code: readFileSync(codeFilename, 'utf8'), codeFilename, config };
  const { results } = await stylelintApi.lint(options);
  const warnings = results.flatMap((result) => result.warnings);

  return warnings.map(({ text }) => text);
};
