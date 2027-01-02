import { TEST_FOLDER } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { shortCode } from '@lint-suite/rule-internals/utils/short-code.util.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { ParserServicesWithTypeInformation, TSESLint, TSESTree } from '@typescript-eslint/utils';

import { meta } from './common/call-result-name.const.ts';
import type { MessageIds, Options, RuleContext } from './common/call-result-name.type.ts';
import { callBehind, isCalled, isInLoopTest } from './utils/call-member.util.ts';
import { isInjectCall } from './utils/inject-call.util.ts';
import { canBeSignal } from './utils/signal-type.util.ts';

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/call-result-name#readme'
);

const typedServices = (context: RuleContext): ParserServicesWithTypeInformation | undefined => {
  const { parserServices } = context.sourceCode;

  if (!parserServices?.program) return undefined;

  return ESLintUtils.getParserServices(context);
};

/** Whether the call can be the read of a signal. Without types each call without arguments can be one. */
const canReadSignal = (call: TSESTree.CallExpression, context: RuleContext): boolean => {
  // Reading a signal takes no argument.
  if (call.arguments.length > 0) return false;

  const services = typedServices(context);

  if (!services) return true;

  const calleeType = services.getTypeAtLocation(call.callee);
  const checker = services.program.getTypeChecker();

  return canBeSignal(calleeType, checker);
};

/** The message for `member`, which stands directly on `call`; `undefined` when it is allowed. */
const messageFor = (
  member: TSESTree.MemberExpression,
  call: TSESTree.CallExpression,
  context: RuleContext
): MessageIds | undefined => {
  // A name before the loop would read the value only once.
  const isRepeated = isInLoopTest(member);

  if (isRepeated) return undefined;

  const isInjected = isInjectCall(call, context.sourceCode);

  if (isInjected) return 'nameInjected';

  const isMethodCall = isCalled(member);

  if (isMethodCall) return undefined;

  const isSignalRead = canReadSignal(call, context);

  if (isSignalRead) return undefined;

  return 'nameResult';
};

export default createRule<Options, MessageIds>({
  name: 'call-result-name',
  meta,
  create(context) {
    const { cwd, filename, sourceCode } = context;
    let isTestCode: boolean | undefined;

    const listeners: TSESLint.RuleListener = {
      MemberExpression(node): void {
        const call = callBehind(node.object);

        if (!call) return;

        const messageId = messageFor(node, call, context);

        if (!messageId) return;

        // The globs of a config start at its own folder, so a config inside `apps/shop-e2e/` cannot exempt that folder.
        // The lookup reads the disk, so it waits for the first report.
        isTestCode ??= TEST_FOLDER.test(workspacePath(filename, cwd));

        if (isTestCode) return;

        const { property } = node;
        const data = { call: shortCode(call, sourceCode), property: shortCode(property, sourceCode) };

        context.report({ node: property, messageId, data });
      }
    };

    return listeners;
  }
});
