import { classDecorators } from '@lint-suite/rule-internals/utils/class-decorators.util.ts';
import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { TSESTree } from '@typescript-eslint/utils';

import type { ClassNode } from '../common/component-folder.type.ts';
import { componentNameOf } from './component-name.util.ts';

const FILE_KEYS = ['templateUrl', 'styleUrl', 'styleUrls'];

const keyText = ({ key, computed }: TSESTree.Property): string | undefined => {
  if (computed) return undefined;

  if (key.type === TSESTree.AST_NODE_TYPES.Identifier) return key.name;

  return literalText(key);
};

const namesOwnFile = (value: TSESTree.Node | null, name: string): boolean => {
  if (value?.type === TSESTree.AST_NODE_TYPES.ArrayExpression) return value.elements.some((element) => namesOwnFile(element, name));

  const url = literalText(value);

  return url !== undefined && componentNameOf(url) === name;
};

const isFileProperty = (property: TSESTree.ObjectLiteralElement, name: string): boolean => {
  if (property.type !== TSESTree.AST_NODE_TYPES.Property) return false;

  const key = keyText(property);
  const isFileKey = key !== undefined && FILE_KEYS.includes(key);

  return isFileKey && namesOwnFile(property.value, name);
};

const isFileComponent = ({ expression }: TSESTree.Decorator, name: string): boolean => {
  if (expression.type !== TSESTree.AST_NODE_TYPES.CallExpression) return false;

  const { callee } = expression;

  if (callee.type !== TSESTree.AST_NODE_TYPES.Identifier || callee.name !== 'Component') return false;

  const [metadata] = expression.arguments;

  if (metadata?.type !== TSESTree.AST_NODE_TYPES.ObjectExpression) return false;

  return metadata.properties.some((property) => isFileProperty(property, name));
};

/**
 * The `@Component` of a class with a template or style file that has the name of `file`, its module.
 * It reads the same as `componentMetadata` of a sibling.
 */
export const fileComponentDecorator = (node: ClassNode, file: string): TSESTree.Decorator | undefined => {
  const name = componentNameOf(file);

  return classDecorators(node).find((decorator) => isFileComponent(decorator, name));
};
