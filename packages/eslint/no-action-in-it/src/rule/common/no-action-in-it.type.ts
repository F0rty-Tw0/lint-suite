import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

type NoActionInItOptions = {
  readonly assertionPatterns: string[];
  readonly allowAwaitedValues: boolean;
};

export type Options = [NoActionInItOptions];

export type MessageIds = 'actionInTest' | 'awaitedValueInTest';

export type TestCallback = TSESTree.ArrowFunctionExpression | TSESTree.FunctionExpression;

export type AssertionCheck = (node: TSESTree.Node) => boolean;

export type AssertionScope = {
  readonly patterns: RegExp[];
  readonly contextNames: string[];
  readonly visitorKeys: TSESLint.SourceCode.VisitorKeys;
};
