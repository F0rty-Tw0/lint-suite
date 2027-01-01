import type { TypeWrapper } from '@lint-suite/rule-internals/common/type-wrapper.type.ts';
import { isTypeWrapper } from '@lint-suite/rule-internals/utils/type-wrapper.util.ts';
import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { READONLY_TYPES, WRITABLE_CALLS, WRITABLE_TYPES } from '../common/no-public-writable-signal.const.ts';
import type { ClassMember, PackageNames } from '../common/no-public-writable-signal.type.ts';
import { isImportedFrom } from './imported-name.util.ts';
import { isFunction, returnedValues } from './returned-values.util.ts';

type MemberContext = {
  readonly sourceCode: TSESLint.SourceCode;
  /** Names of the members of the same class that are writable themselves. */
  readonly writableNames: ReadonlySet<string>;
};

const isTypeFrom = (names: PackageNames, type: TSESTree.TypeNode, sourceCode: TSESLint.SourceCode): boolean => {
  return type.type === TSESTree.AST_NODE_TYPES.TSTypeReference && isImportedFrom(names, type.typeName, sourceCode);
};

/** `WritableSignal<T>`, a union or intersection that holds it, or a function that returns it. */
const isWritableType = (type: TSESTree.TypeNode, sourceCode: TSESLint.SourceCode): boolean => {
  if (type.type === TSESTree.AST_NODE_TYPES.TSFunctionType) {
    const result = type.returnType?.typeAnnotation;

    return result !== undefined && isWritableType(result, sourceCode);
  }

  const isCombined = type.type === TSESTree.AST_NODE_TYPES.TSUnionType || type.type === TSESTree.AST_NODE_TYPES.TSIntersectionType;

  if (isCombined) return type.types.some((part) => isWritableType(part, sourceCode));

  return isTypeFrom(WRITABLE_TYPES, type, sourceCode);
};

/** `count` in `this.count`, `#count` in `this.#count`. */
const ownMemberName = ({ object, property, computed }: TSESTree.MemberExpression): string | null => {
  if (object.type !== TSESTree.AST_NODE_TYPES.ThisExpression || computed) return null;

  if (property.type === TSESTree.AST_NODE_TYPES.PrivateIdentifier) return `#${property.name}`;

  return property.name;
};

/** The type that `value as T` and `<T>value` get. `satisfies` and `!` leave the value writable. */
const castTypeOf = (node: TypeWrapper): TSESTree.TypeNode | null => {
  const isCast = node.type === TSESTree.AST_NODE_TYPES.TSAsExpression || node.type === TSESTree.AST_NODE_TYPES.TSTypeAssertion;

  return isCast ? node.typeAnnotation : null;
};

const isWritableValue = (node: TSESTree.Node, context: MemberContext): boolean => {
  const { sourceCode, writableNames } = context;

  if (isFunction(node)) {
    if (node.returnType) return isWritableType(node.returnType.typeAnnotation, sourceCode);

    const values = returnedValues(node, sourceCode.visitorKeys);

    return values.some((value) => isWritableValue(value, context));
  }

  if (node.type === TSESTree.AST_NODE_TYPES.CallExpression) return isImportedFrom(WRITABLE_CALLS, node.callee, sourceCode);

  if (node.type === TSESTree.AST_NODE_TYPES.MemberExpression) {
    const name = ownMemberName(node);

    return name !== null && writableNames.has(name);
  }

  if (!isTypeWrapper(node)) return false;

  const castType = castTypeOf(node);

  if (castType === null) return isWritableValue(node.expression, context);

  const isReadonly = isTypeFrom(READONLY_TYPES, castType, sourceCode);

  if (isReadonly) return false;

  return isWritableType(castType, sourceCode) || isWritableValue(node.expression, context);
};

const isWritableMember = ({ type, value }: ClassMember, context: MemberContext): boolean => {
  if (type) return isWritableType(type, context.sourceCode);

  return value !== null && isWritableValue(value, context);
};

/** The names of the writable members. A member that gives out another one counts too, so it looks again until nothing is added. */
const writableNamesOf = (members: ClassMember[], sourceCode: TSESLint.SourceCode): Set<string> => {
  const writableNames = new Set<string>();
  const context: MemberContext = { sourceCode, writableNames };
  let sizeBefore = -1;

  while (writableNames.size > sizeBefore) {
    sizeBefore = writableNames.size;

    for (const member of members) {
      const isWritable = isWritableMember(member, context);

      if (isWritable && member.name !== null) writableNames.add(member.name);
    }
  }

  return writableNames;
};

/** The public members that give away a signal or resource that can be written, one for each name. */
export const publicWritableMembers = (members: ClassMember[], sourceCode: TSESLint.SourceCode): ClassMember[] => {
  const context: MemberContext = { sourceCode, writableNames: writableNamesOf(members, sourceCode) };
  const found = members.filter((member) => member.isPublic && isWritableMember(member, context));

  // The overloads of a method are members of one name.
  return found.filter(({ name }, index) => name === null || found.findIndex((other) => other.name === name) === index);
};
