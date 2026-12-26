import { TSESTree } from '@typescript-eslint/utils';

import type { AssertionCheck, AssertionScope } from '../common/no-action-in-it.type.ts';
import { isFunction, nameOf, rootOf } from './call-chain.util.ts';

const CONTEXT_CALLS = ['annotate', 'skip'];

const calledNameOf = (node: TSESTree.Node): string => {
  if (node.type !== TSESTree.AST_NODE_TYPES.CallExpression) return '';

  return nameOf(node.callee) ?? '';
};

const isNode = (value: unknown): value is TSESTree.Node => {
  return typeof value === 'object' && value !== null && 'type' in value;
};

const childrenOf = (node: TSESTree.Node, scope: AssertionScope): TSESTree.Node[] => {
  const keys = scope.visitorKeys[node.type] ?? [];
  const entries = Object.entries(node);
  const fields = new Map<string, unknown>(entries);
  const children = keys.flatMap((key) => fields.get(key));

  return children.filter(isNode);
};

const holdsAssertion = (node: TSESTree.Node, scope: AssertionScope, isAssertion: AssertionCheck): boolean => {
  const isCall = node.type === TSESTree.AST_NODE_TYPES.CallExpression;
  const isAsserting = isAssertion(node);

  if (isCall && isAsserting) return true;

  const children = childrenOf(node, scope);

  return children.some((child) => holdsAssertion(child, scope, isAssertion));
};

const isListOfAssertions = (node: TSESTree.Node, isAssertion: AssertionCheck): boolean => {
  if (node.type !== TSESTree.AST_NODE_TYPES.ArrayExpression) return isAssertion(node);

  return node.elements.length > 0 && node.elements.every((element) => element !== null && isAssertion(element));
};

/** Tells whether a call asserts: `expect(a).toBe(1)`, or a call whose inline callback holds such a call. */
export const isAssertionIn = (node: TSESTree.Node, scope: AssertionScope): boolean => {
  const root = rootOf(node);
  const rootName = nameOf(root) ?? '';
  const calledName = calledNameOf(node);
  const isNamedAssertion = scope.patterns.some((pattern) => pattern.test(rootName) || pattern.test(calledName));

  if (isNamedAssertion) return true;

  if (node.type !== TSESTree.AST_NODE_TYPES.CallExpression) return false;

  const isFromContext = scope.contextNames.includes(rootName);
  const isContextCall = CONTEXT_CALLS.includes(calledName);

  if (isFromContext && isContextCall) return true;

  const isAssertion: AssertionCheck = (each) => isAssertionIn(each, scope);

  if (rootName === 'Promise') return node.arguments.some((argument) => isListOfAssertions(argument, isAssertion));

  const callbacks = node.arguments.filter(isFunction);

  return callbacks.some((callback) => holdsAssertion(callback.body, scope, isAssertion));
};
