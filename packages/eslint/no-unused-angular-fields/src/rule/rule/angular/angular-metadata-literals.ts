import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { TSESTree } from '@typescript-eslint/utils';

export const text = (node: TSESTree.Node | null | undefined): string | null => literalText(node) ?? null;

export const key = (property: TSESTree.ObjectLiteralElement): string | null => {
  if (property.type !== TSESTree.AST_NODE_TYPES.Property || property.computed) return null;

  if (property.key.type === TSESTree.AST_NODE_TYPES.Identifier) return property.key.name;

  return text(property.key);
};

export const metadataValue = (metadata: TSESTree.ObjectExpression, name: string): TSESTree.Property['value'] | undefined => {
  for (const property of metadata.properties) {
    if (property.type !== TSESTree.AST_NODE_TYPES.Property) continue;

    const propertyKey = key(property);

    if (propertyKey === name) return property.value;
  }

  return undefined;
};
