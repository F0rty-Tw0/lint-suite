import { ASTUtils, TSESLint, TSESTree } from '@typescript-eslint/utils';

import type { Constant } from '../common/constant.type.ts';
import { lastNameOf } from './last-name.util.ts';

const FETCH_CALLEES = ['fetch', 'Request'];

export const variableOf = (node: TSESTree.Identifier, sourceCode: Readonly<TSESLint.SourceCode>): TSESLint.Scope.Variable | null => {
  const scope = sourceCode.getScope(node);

  return ASTUtils.findVariable(scope, node);
};

/** The `const` of this file that `node` names, with its first value. */
export const constantOf = (node: TSESTree.Identifier, sourceCode: Readonly<TSESLint.SourceCode>): Constant | null => {
  const variable = variableOf(node, sourceCode);
  const definition = variable?.defs[0];

  if (!variable || definition?.type !== TSESLint.Scope.DefinitionType.Variable) return null;

  const { id, init, range } = definition.node;
  const isPlainConst = definition.parent.kind === 'const' && id.type === TSESTree.AST_NODE_TYPES.Identifier;
  // Values are followed backwards only, so a constant that names itself cannot cause an endless loop.
  const isEarlier = range[1] <= node.range[0];

  if (!isPlainConst || !isEarlier || init === null) return null;

  const constant: Constant = { variable, value: init };

  return constant;
};

/** The first value of the `const` that `node` names. */
export const constantValueOf = (node: TSESTree.Node, sourceCode: Readonly<TSESLint.SourceCode>): TSESTree.Expression | null => {
  if (node.type !== TSESTree.AST_NODE_TYPES.Identifier) return null;

  const constant = constantOf(node, sourceCode);

  return constant?.value ?? null;
};

const isFetchArgument = (node: TSESTree.Node, parent: TSESTree.Node): boolean => {
  const isCall = parent.type === TSESTree.AST_NODE_TYPES.CallExpression || parent.type === TSESTree.AST_NODE_TYPES.NewExpression;

  if (!isCall || parent.callee === node) return false;

  const name = lastNameOf(parent.callee);

  return name !== null && FETCH_CALLEES.includes(name);
};

const isOtherProperty = (node: TSESTree.Node, parent: TSESTree.Node): boolean => {
  if (parent.type !== TSESTree.AST_NODE_TYPES.MemberExpression || parent.object !== node) return false;

  const name = lastNameOf(parent);

  return name !== null && name !== 'signal';
};

/** Whether a use of the options object leaves it without a new `signal`. */
const isHarmless = ({ identifier, init }: TSESLint.Scope.Reference): boolean => {
  const { parent } = identifier;

  if (init === true) return true;

  const isCopied = parent.type === TSESTree.AST_NODE_TYPES.SpreadElement || parent.type === TSESTree.AST_NODE_TYPES.TSTypeQuery;

  return isCopied || isFetchArgument(identifier, parent) || isOtherProperty(identifier, parent);
};

/** Whether other code can add a `signal` to the object after its declaration. */
export const canGainSignal = ({ variable }: Constant): boolean => {
  return !variable.references.every(isHarmless);
};
