import { withoutTypeWrapper } from '@lint-suite/rule-internals/utils/type-wrapper.util.ts';
import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { constantValueOf, variableOf } from './constant.util.ts';
import { lastNameOf } from './last-name.util.ts';

type SourceCode = Readonly<TSESLint.SourceCode>;

const STRING_EXPRESSIONS = [
  TSESTree.AST_NODE_TYPES.Literal,
  TSESTree.AST_NODE_TYPES.TemplateLiteral,
  TSESTree.AST_NODE_TYPES.BinaryExpression
];
const STRING_CALLS = ['String', 'toString'];
// `requestFromUrl` and `ordersByUrl` do not name a URL.
const URL_NAME = /(?<!(?:by|for|from|with)_?)(?:url|uri|href|endpoint)$/iu;
const URL_TYPE = /^:\s*(?:string|URL)(?:\s*\|\s*(?:string|URL|null|undefined))*$/u;
const REQUEST_TYPE = /\bRequest(?:Info)?\b/u;

const isUrlName = (node: TSESTree.Node): boolean => {
  const name = lastNameOf(node);

  if (name === null) return false;

  return STRING_CALLS.includes(name) || URL_NAME.test(name);
};

const typeTextOf = (node: TSESTree.Identifier, sourceCode: SourceCode): string => {
  const variable = variableOf(node, sourceCode);
  const declared = variable?.defs[0]?.name;

  if (declared?.type !== TSESTree.AST_NODE_TYPES.Identifier || !declared.typeAnnotation) return '';

  return sourceCode.getText(declared.typeAnnotation);
};

/** The values that `value` can turn into, such as both sides of `a ?? b`; empty when it stands for itself. */
const alternativesOf = (value: TSESTree.Node): TSESTree.Node[] => {
  if (value.type === TSESTree.AST_NODE_TYPES.AwaitExpression) return [value.argument];

  if (value.type === TSESTree.AST_NODE_TYPES.ChainExpression) return [value.expression];

  if (value.type === TSESTree.AST_NODE_TYPES.ConditionalExpression) return [value.consequent, value.alternate];

  if (value.type === TSESTree.AST_NODE_TYPES.LogicalExpression) return [value.left, value.right];

  return [];
};

const isUrlExpression = (value: TSESTree.Node): boolean => {
  if (value.type === TSESTree.AST_NODE_TYPES.NewExpression) return lastNameOf(value.callee) === 'URL';

  return STRING_EXPRESSIONS.includes(value.type) || isUrlName(value);
};

/**
 * Whether the first argument of `fetch` is a string or a `URL`. Everything else may be a `Request` with its own signal.
 * Without type information, only the syntax, the type annotation and the name show it.
 */
export const isClearlyUrl = (input: TSESTree.Node, sourceCode: SourceCode): boolean => {
  const value = withoutTypeWrapper(input);
  const alternatives = alternativesOf(value);

  if (alternatives.length > 0) return alternatives.every((alternative) => isClearlyUrl(alternative, sourceCode));

  if (value.type !== TSESTree.AST_NODE_TYPES.Identifier) return isUrlExpression(value);

  const type = typeTextOf(value, sourceCode);
  const isRequestType = REQUEST_TYPE.test(type);

  if (isRequestType) return false;

  const isUrlType = URL_TYPE.test(type);
  const isNamedUrl = isUrlName(value);

  if (isUrlType || isNamedUrl) return true;

  const constantValue = constantValueOf(value, sourceCode);

  return constantValue !== null && isClearlyUrl(constantValue, sourceCode);
};
