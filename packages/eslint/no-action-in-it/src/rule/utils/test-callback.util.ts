import { TSESTree } from '@typescript-eslint/utils';

import type { TestCallback } from '../common/no-action-in-it.type.ts';
import { innerOf, isFunction, nameOf } from './call-chain.util.ts';

const TEST_NAMES = ['it', 'test'];
const MODIFIERS = ['concurrent', 'each', 'fails', 'for', 'only', 'runIf', 'sequential', 'skip', 'skipIf'];

/** `it`, `it.only`, `it.each(rows)`. Not `test.describe` or `test.beforeEach`. */
const isTestCallee = (callee: TSESTree.Node): boolean => {
  if (callee.type === TSESTree.AST_NODE_TYPES.Identifier) return TEST_NAMES.includes(callee.name);

  const isMember = callee.type === TSESTree.AST_NODE_TYPES.MemberExpression;
  const name = nameOf(callee) ?? '';
  const isModifier = MODIFIERS.includes(name);

  if (isMember && !isModifier) return false;

  const inner = innerOf(callee);

  if (inner === null) return false;

  return isTestCallee(inner);
};

/** The function that runs as the test, `null` when the call is no test or passes no function. */
export const testCallbackOf = (node: TSESTree.CallExpression): TestCallback | null => {
  const isTest = isTestCallee(node.callee);

  if (!isTest) return null;

  const afterTitle = node.arguments.slice(1);

  return afterTitle.find(isFunction) ?? null;
};
