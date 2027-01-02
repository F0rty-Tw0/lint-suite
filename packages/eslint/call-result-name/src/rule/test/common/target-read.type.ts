import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

export type TargetRead = {
  /** The member expression in the code whose property is named `target`. */
  readonly member: TSESTree.MemberExpression;
  readonly context: Readonly<TSESLint.RuleContext<never, []>>;
};
