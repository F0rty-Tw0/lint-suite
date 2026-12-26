import { TSESTree } from '@typescript-eslint/utils';

import type { AssertionCheck, AssertionScope } from '../common/no-action-in-it.type.ts';
import { innerOf, isFunction, nameOf, rootOf } from './call-chain.util.ts';

const ASSERTION_MEMBERS = ['assert', 'expect'];
const HOOK_CALLS = ['onTestFailed', 'onTestFinished'];
const CONTEXT_CALLS = [...HOOK_CALLS, 'annotate', 'skip'];

/** The name that code uses for a node. A parameter goes by its name in the test context. */
const resolvedNameOf = (node: TSESTree.Node, { contextNames }: AssertionScope): string => {
  const name = nameOf(node) ?? '';

  if (node.type !== TSESTree.AST_NODE_TYPES.Identifier) return name;

  return contextNames.get(name) ?? name;
};

const calledNameOf = (node: TSESTree.Node, scope: AssertionScope): string => {
  if (node.type !== TSESTree.AST_NODE_TYPES.CallExpression) return '';

  return resolvedNameOf(node.callee, scope);
};

/**
 * `t.expect(a).toBe(1)` and `chai.assert.equal(a, 1)`. Only these two names count in the middle of a chain:
 * `http.expectOne(url).flush(order)` is an action.
 */
const hasAssertionMember = (node: TSESTree.Node, patterns: AssertionScope['patterns']): boolean => {
  const name = nameOf(node) ?? '';
  const isMember = node.type === TSESTree.AST_NODE_TYPES.MemberExpression;
  const isAssertionName = ASSERTION_MEMBERS.includes(name);
  const isAllowed = patterns.some((pattern) => pattern.test(name));

  if (isMember && isAssertionName && isAllowed) return true;

  const inner = innerOf(node);

  return inner !== null && hasAssertionMember(inner, patterns);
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
  const rootName = resolvedNameOf(root, scope);
  const calledName = calledNameOf(node, scope);
  const isNamedAssertion = scope.patterns.some((pattern) => pattern.test(rootName) || pattern.test(calledName));
  const isMemberAssertion = hasAssertionMember(node, scope.patterns);

  if (isNamedAssertion || isMemberAssertion) return true;

  if (node.type !== TSESTree.AST_NODE_TYPES.CallExpression) return false;

  const localName = nameOf(root) ?? '';
  const isFromContext = scope.contextNames.has(localName);
  const isContextCall = CONTEXT_CALLS.includes(calledName);
  const isHook = HOOK_CALLS.includes(calledName);
  const isDirectCall = node.callee === root;

  if (isFromContext && isContextCall) return true;

  if (isDirectCall && isHook) return true;

  const isAssertion: AssertionCheck = (each) => isAssertionIn(each, scope);

  if (rootName === 'Promise') return node.arguments.some((argument) => isListOfAssertions(argument, isAssertion));

  const callbacks = node.arguments.filter(isFunction);

  return callbacks.some((callback) => holdsAssertion(callback.body, scope, isAssertion));
};
