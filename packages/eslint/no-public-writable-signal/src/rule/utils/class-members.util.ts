import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { TSESTree } from '@typescript-eslint/utils';

import type { ClassMember, ClassNode } from '../common/no-public-writable-signal.type.ts';

type NamedMember =
  | TSESTree.AccessorProperty
  | TSESTree.MethodDefinition
  | TSESTree.PropertyDefinition
  | TSESTree.TSAbstractAccessorProperty
  | TSESTree.TSAbstractMethodDefinition
  | TSESTree.TSAbstractPropertyDefinition;

/** Without a keyword, ESLint gives `undefined` and Oxlint gives `null`. */
const isPublic = (accessibility: TSESTree.Accessibility | undefined): boolean => {
  return accessibility !== 'private' && accessibility !== 'protected';
};

const keyName = ({ key, computed }: NamedMember): string | null => {
  if (key.type === TSESTree.AST_NODE_TYPES.PrivateIdentifier) return `#${key.name}`;

  if (key.type === TSESTree.AST_NODE_TYPES.Identifier && !computed) return key.name;

  return literalText(key) ?? null;
};

const isMethod = (member: NamedMember): member is TSESTree.MethodDefinition | TSESTree.TSAbstractMethodDefinition => {
  return (
    member.type === TSESTree.AST_NODE_TYPES.MethodDefinition || member.type === TSESTree.AST_NODE_TYPES.TSAbstractMethodDefinition
  );
};

const annotationOf = (member: NamedMember): TSESTree.TypeNode | undefined => {
  if (isMethod(member)) return undefined;

  return member.typeAnnotation?.typeAnnotation;
};

const namedMember = (member: NamedMember): ClassMember => {
  const { accessibility, key, value } = member;
  const isPrivateName = key.type === TSESTree.AST_NODE_TYPES.PrivateIdentifier;
  const found: ClassMember = {
    name: keyName(member),
    nameNode: key,
    isPublic: !isPrivateName && isPublic(accessibility),
    type: annotationOf(member),
    value
  };

  return found;
};

const parameterMember = (parameter: TSESTree.Parameter): ClassMember[] => {
  if (parameter.type !== TSESTree.AST_NODE_TYPES.TSParameterProperty) return [];

  const { accessibility, parameter: property } = parameter;
  const hasDefault = property.type === TSESTree.AST_NODE_TYPES.AssignmentPattern;
  const nameNode = hasDefault ? property.left : property;
  const value = hasDefault ? property.right : null;

  const member: ClassMember = {
    name: nameNode.name,
    nameNode,
    isPublic: isPublic(accessibility),
    type: nameNode.typeAnnotation?.typeAnnotation,
    value
  };

  return [member];
};

const membersOf = (element: TSESTree.ClassElement): ClassMember[] => {
  const isOther = element.type === TSESTree.AST_NODE_TYPES.StaticBlock || element.type === TSESTree.AST_NODE_TYPES.TSIndexSignature;

  if (isOther) return [];

  if (!isMethod(element)) return [namedMember(element)];

  if (element.kind === 'set') return [];

  if (element.kind === 'constructor') return element.value.params.flatMap(parameterMember);

  return [namedMember(element)];
};

const isOverload = (element: TSESTree.ClassElement | undefined): element is TSESTree.MethodDefinition => {
  if (element?.type !== TSESTree.AST_NODE_TYPES.MethodDefinition) return false;

  return element.kind === 'method' && element.value.type === TSESTree.AST_NODE_TYPES.TSEmptyBodyFunctionExpression;
};

/** The body of a method stands right behind its last overload. An optional method has no body, so the name has to match. */
const isBodyOfOverload = (element: TSESTree.ClassElement, before: TSESTree.ClassElement | undefined): boolean => {
  if (element.type !== TSESTree.AST_NODE_TYPES.MethodDefinition || isOverload(element)) return false;

  return isOverload(before) && keyName(element) === keyName(before);
};

/**
 * The fields, getters and methods of a class, and the parameter properties of its constructor. No setters: they return nothing.
 * Of a method with overloads only the overloads count, because a caller sees nothing else.
 */
export const classMembersOf = (node: ClassNode): ClassMember[] => {
  const elements = node.body.body;
  const visible = elements.filter((element, index) => !isBodyOfOverload(element, elements[index - 1]));

  return visible.flatMap(membersOf);
};
