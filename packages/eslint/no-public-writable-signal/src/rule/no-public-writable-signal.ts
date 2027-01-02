import { TEST_CODE_PATH } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { meta } from './common/no-public-writable-signal.const.ts';
import type { ClassNode, MessageIds, Options } from './common/no-public-writable-signal.type.ts';
import { classMembersOf } from './utils/class-members.util.ts';
import { isServiceClass } from './utils/service-class.util.ts';
import { publicWritableMembers } from './utils/writable-member.util.ts';

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-public-writable-signal#readme'
);

export default createRule<Options, MessageIds>({
  name: 'no-public-writable-signal',
  meta,
  create(context) {
    const { cwd, filename, sourceCode } = context;

    const checkClass = (node: ClassNode): void => {
      const isService = isServiceClass(node, sourceCode);

      if (!isService) return;

      const members = publicWritableMembers(classMembersOf(node), sourceCode);

      if (members.length === 0) return;

      const isTest = TEST_CODE_PATH.test(workspacePath(filename, cwd));

      if (isTest) return;

      for (const { name, nameNode } of members) {
        // The node of a parameter property spans its type too.
        const nameToken = sourceCode.getFirstToken(nameNode);
        const loc = nameToken?.loc ?? nameNode.loc;
        const data = { name: name ?? sourceCode.getText(nameNode) };

        context.report({ loc, messageId: 'publicWritableSignal', data });
      }
    };

    const listeners: TSESLint.RuleListener = {
      ClassDeclaration: checkClass,
      ClassExpression: checkClass
    };

    return listeners;
  }
});
