import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { withoutTypeWrapper } from '@lint-suite/rule-internals/utils/type-wrapper.util.ts';
import { ASTUtils, TSESLint, TSESTree } from '@typescript-eslint/utils';

type SourceCode = Readonly<TSESLint.SourceCode>;

/** The declaration of the plain `const` that `node` names, seen from its own scope: a parameter with the same name wins. */
const constantOf = (node: TSESTree.Identifier, sourceCode: SourceCode): TSESTree.VariableDeclarator | null => {
  const scope = sourceCode.getScope(node);
  const variable = ASTUtils.findVariable(scope, node);
  const definition = variable?.defs[0];

  if (definition?.type !== TSESLint.Scope.DefinitionType.Variable) return null;

  const { node: declaration, parent } = definition;
  const isPlainConst = parent.kind === 'const' && declaration.id.type === TSESTree.AST_NODE_TYPES.Identifier;

  return isPlainConst ? declaration : null;
};

/** The text of a string, of a template without values, or of a `const` of this file that holds one. */
export const constantText = (
  node: TSESTree.Node,
  sourceCode: SourceCode,
  followed: TSESTree.VariableDeclarator[] = []
): string | undefined => {
  const value = withoutTypeWrapper(node);

  if (value.type !== TSESTree.AST_NODE_TYPES.Identifier) return literalText(value);

  const constant = constantOf(value, sourceCode);

  if (!constant?.init) return undefined;

  // Two constants that name each other would be followed for ever.
  const isFollowed = followed.includes(constant);

  if (isFollowed) return undefined;

  return constantText(constant.init, sourceCode, [...followed, constant]);
};
