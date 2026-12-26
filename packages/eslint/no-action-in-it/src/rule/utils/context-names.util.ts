import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

const propertyOf = (name: TSESTree.Node): TSESTree.Node | undefined => {
  const { parent } = name;

  return parent?.type === TSESTree.AST_NODE_TYPES.AssignmentPattern ? parent.parent : parent;
};

const originalNameOf = ({ name, identifiers }: TSESLint.Scope.Variable): string => {
  const [identifier] = identifiers;

  if (identifier === undefined) return name;

  const property = propertyOf(identifier);

  if (property?.type !== TSESTree.AST_NODE_TYPES.Property) return name;

  return property.key.type === TSESTree.AST_NODE_TYPES.Identifier ? property.key.name : name;
};

/** The parameters of a test, each with the name it has in the test context: `e` → `expect` for `({ expect: e }) => {}`. */
export const contextNamesOf = (variables: Iterable<TSESLint.Scope.Variable>): Map<string, string> => {
  const names = new Map<string, string>();

  for (const variable of variables) {
    const originalName = originalNameOf(variable);

    names.set(variable.name, originalName);
  }

  return names;
};
