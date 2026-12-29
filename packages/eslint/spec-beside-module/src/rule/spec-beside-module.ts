import { readdirSync, statSync } from 'node:fs';
import { basename, dirname } from 'node:path';

import { sourcePath, workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { DECISION_SELECTOR, meta } from './common/spec-beside-module.const.ts';
import type { MessageIds, Options } from './common/spec-beside-module.type.ts';
import { isInStrictLayer } from './utils/file-layer.util.ts';
import { hasOwnSpec, isCheckedModule } from './utils/module-name.util.ts';

const FILE_START = { line: 1, column: 0 };

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/spec-beside-module#readme'
);

const isMissingSpec = (filename: string): boolean => {
  const folder = dirname(filename);
  const stats = statSync(folder, { throwIfNoEntry: false });

  // An editor can lint a file before its folder is saved.
  if (!stats) return true;

  const isFolder = stats.isDirectory();

  // A processor names a code block after the file that holds it: `README.md/0.ts`.
  if (!isFolder) return false;

  const module = basename(filename, '.ts');

  return !hasOwnSpec(module, readdirSync(folder));
};

export default createRule<Options, MessageIds>({
  name: 'spec-beside-module',
  meta,
  create(context, [{ ignore }]) {
    const { cwd, filename } = context;
    const path = workspacePath(filename, cwd);
    const isChecked = isCheckedModule(path);
    const matchesIgnore = compileGlobs(ignore);
    const isIgnored = matchesIgnore(path);
    const noListeners: TSESLint.RuleListener = {};

    if (!isChecked || isIgnored) return noListeners;

    let hasBehavior = false;
    let needsSpec = isInStrictLayer(sourcePath(filename, cwd));

    const markBehavior = (): void => {
      hasBehavior = true;
    };

    const markDecision = (): void => {
      needsSpec = true;
    };

    const listeners: TSESLint.RuleListener = {
      ClassDeclaration: markBehavior,
      ClassExpression: markBehavior,
      FunctionDeclaration: markBehavior,
      FunctionExpression: markBehavior,
      ArrowFunctionExpression: markBehavior,
      [DECISION_SELECTOR]: markDecision,
      'Program:exit'(node): void {
        if (!hasBehavior || !needsSpec) return;

        const isMissing = isMissingSpec(filename);

        if (!isMissing) return;

        const module = basename(filename);
        const spec = `${basename(filename, '.ts')}.spec.ts`;
        const data = { module, spec };

        context.report({ node, loc: FILE_START, messageId: 'missingSpec', data });
      }
    };

    return listeners;
  }
});
