import { classDecorators } from '@lint-suite/rule-internals/utils/class-decorators.util.ts';
import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { TSESTree } from '@typescript-eslint/utils';

import type { ClassNode } from '../common/component-folder.type.ts';

const FILE_KEYS = ['templateUrl', 'styleUrl', 'styleUrls'];

const keyText = ({ key, computed }: TSESTree.Property): string | undefined => {
  if (computed) return undefined;

  if (key.type === TSESTree.AST_NODE_TYPES.Identifier) return key.name;

  return literalText(key);
};

const namesFile = (value: TSESTree.Node | null): boolean => {
  if (value?.type !== TSESTree.AST_NODE_TYPES.ArrayExpression) return literalText(value) !== undefined;

  return value.elements.some(namesFile);
};

const isFileProperty = (property: TSESTree.ObjectLiteralElement): boolean => {
  if (property.type !== TSESTree.AST_NODE_TYPES.Property) return false;

  const key = keyText(property);
  const isFileKey = key !== undefined && FILE_KEYS.includes(key);

  return isFileKey && namesFile(property.value);
};

const isFileComponent = ({ expression }: TSESTree.Decorator): boolean => {
  if (expression.type !== TSESTree.AST_NODE_TYPES.CallExpression) return false;

  const { callee } = expression;

  if (callee.type !== TSESTree.AST_NODE_TYPES.Identifier || callee.name !== 'Component') return false;

  const [metadata] = expression.arguments;

  if (metadata?.type !== TSESTree.AST_NODE_TYPES.ObjectExpression) return false;

  return metadata.properties.some(isFileProperty);
};

/** The `@Component` of a class with a template or style file of its own. It reads the same as `componentMetadata` of a sibling. */
export const fileComponentDecorator = (node: ClassNode): TSESTree.Decorator | undefined => {
  return classDecorators(node).find(isFileComponent);
};
