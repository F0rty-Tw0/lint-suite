import { isTypeWrapper } from '@lint-suite/rule-internals/utils/type-wrapper.util.ts';
import { TSESLint, TSESTree } from '@typescript-eslint/utils';

type Reference = TSESLint.Scope.Reference;
type Variable = TSESLint.Scope.Variable;

/** They come with every function, so they hold nothing of their own. */
const CALL_METHODS = new Set(['apply', 'bind', 'call']);

/** The places that use the names, without the declaration itself. */
const usesOf = (names: Variable[]): Reference[] => {
  const references = names.flatMap((name) => name.references);

  return references.filter((reference) => !reference.init);
};

const isDirectCall = ({ identifier }: Reference): boolean => {
  const { parent } = identifier;

  return parent.type === TSESTree.AST_NODE_TYPES.CallExpression && parent.callee === identifier;
};

/** Whether all uses of the names are calls, and there is one. */
export const isOnlyCalled = (names: Variable[]): boolean => {
  const uses = usesOf(names);

  return uses.length > 0 && uses.every(isDirectCall);
};

/** Whether the place reads or writes a property on the function: `handler.calls`, also behind a cast. */
const isPropertyUse = ({ identifier }: Reference): boolean => {
  let node: TSESTree.Node = identifier;
  let { parent } = identifier;

  while (isTypeWrapper(parent)) {
    node = parent;
    parent = parent.parent;
  }

  if (parent.type !== TSESTree.AST_NODE_TYPES.MemberExpression || parent.object !== node) return false;

  const { property } = parent;
  const isCallMethod = property.type === TSESTree.AST_NODE_TYPES.Identifier && CALL_METHODS.has(property.name);

  return parent.computed || !isCallMethod;
};

/** Whether the function holds a property of its own. */
export const hasOwnProperty = (names: Variable[]): boolean => usesOf(names).some(isPropertyUse);

/** Whether the function that declares `value` uses the names before the value is there. */
export const isUsedBefore = (names: Variable[], { defs, scope }: Variable): boolean => {
  const uses = usesOf(names).filter(({ from }) => from.variableScope === scope.variableScope);
  const declarations = defs.filter(({ type }) => type === TSESLint.Scope.DefinitionType.Variable);

  return declarations.some(({ node }) => uses.some(({ identifier }) => identifier.range[0] < node.range[1]));
};
