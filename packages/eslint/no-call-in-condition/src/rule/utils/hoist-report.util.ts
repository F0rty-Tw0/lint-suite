import type { ConstHoister } from '@lint-suite/rule-internals/common/hoist.type.ts';
import { constHoister } from '@lint-suite/rule-internals/constant-names.ts';
import { shortCode } from '@lint-suite/rule-internals/utils/short-code.util.ts';
import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

import type { CallReporter, MessageIds, RuleContext } from '../common/no-call-in-condition.type.ts';
import { isExemptCall } from './call-exemptions.util.ts';
import { calleeName } from './condition-calls.util.ts';

type Suggestions = TSESLint.SuggestionReportDescriptor<MessageIds>[];

const suggestionsOf = (call: TSESTree.CallExpression, hoist: ConstHoister): Suggestions => {
  const calledName = calleeName(call.callee);

  if (calledName === undefined) return [];

  const name = `${calledName}Result`;
  // The message says what to do when the call may only run after an earlier check.
  const fix = hoist({ node: call, name, includesSkippedCalls: true });

  if (fix === null) return [];

  const data = { name };

  return [{ messageId: 'hoistCall', data, fix }];
};

const reportOf = (
  call: TSESTree.CallExpression,
  sourceCode: TSESLint.SourceCode,
  hoist: ConstHoister
): TSESLint.ReportDescriptor<MessageIds> => {
  const suggest = suggestionsOf(call, hoist);
  const callee = sourceCode.getText(call.callee);
  const code = shortCode(call, sourceCode);
  const data = { callee, code };
  const report: TSESLint.ReportDescriptor<MessageIds> = {
    node: call,
    messageId: 'callInCondition',
    data,
    suggest
  };

  return report;
};

export const callReporter = (context: RuleContext): CallReporter => {
  const { sourceCode } = context;
  const hoist = constHoister(sourceCode);
  const reported = new Set<TSESTree.CallExpression>();
  const reportCalls: CallReporter = (calls, exemptions) => {
    for (const call of calls) {
      const isReported = reported.has(call);

      if (isReported) continue;

      const isExempt = isExemptCall(call, exemptions);

      if (isExempt) continue;

      reported.add(call);

      const report = reportOf(call, sourceCode, hoist);

      context.report(report);
    }
  };

  return reportCalls;
};
