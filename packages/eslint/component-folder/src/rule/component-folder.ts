import { basename, dirname, resolve } from 'node:path';

import { TEST_CODE_PATH } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { sourcePath, workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

import { meta } from './common/component-folder.const.ts';
import type { ClassNode, MessageIds, Options } from './common/component-folder.type.ts';
import { hasSiblingComponent } from './sibling-components.ts';
import { fileComponentDecorator } from './utils/component-files.util.ts';
import { componentPlaceOf, folderProblemOf } from './utils/component-place.util.ts';

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/component-folder#readme'
);

export default createRule<Options, MessageIds>({
  name: 'component-folder',
  meta,
  create(context, [{ requireFolder }]) {
    const { cwd, filename } = context;
    const reportNodes: TSESTree.Node[] = [];

    const collectComponent = (node: ClassNode): void => {
      const decorator = fileComponentDecorator(node, filename);

      if (decorator) reportNodes.push(node.id ?? decorator);
    };

    const listeners: TSESLint.RuleListener = {
      ClassDeclaration: collectComponent,
      ClassExpression: collectComponent,
      'Program:exit'(): void {
        if (reportNodes.length === 0) return;

        const isTest = TEST_CODE_PATH.test(workspacePath(filename, cwd));

        if (isTest) return;

        const file = resolve(cwd, filename);
        const place = componentPlaceOf(sourcePath(filename, cwd), basename(dirname(file)));
        const isShared = reportNodes.length > 1 || hasSiblingComponent(file);
        const problem = folderProblemOf(place, { isShared, requireFolder });

        if (!problem) return;

        const { messageId, target } = problem;
        const data = { target };

        for (const node of reportNodes) context.report({ node, messageId, data });
      }
    };

    return listeners;
  }
});
