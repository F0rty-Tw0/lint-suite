import type { SyntaxRestriction } from './preset-options.type.ts';

export const ENUM_RESTRICTION: SyntaxRestriction = {
  selector: 'TSEnumDeclaration[declare!=true]',
  message: 'enum is not erasable syntax; use a union of literals or an as-const object.'
};

export const NAMESPACE_RESTRICTION: SyntaxRestriction = {
  selector: 'TSModuleDeclaration[kind="namespace"][declare!=true]',
  message: 'namespace is not erasable syntax; use a module.'
};

/** A `catchError` in the pipe handles the rejection, so `void` hides nothing there. */
export const VOID_VALUE_FROM_RESTRICTION: SyntaxRestriction = {
  selector:
    'UnaryExpression[operator="void"] > CallExpression[callee.name=/^(first|last)ValueFrom$/]:not(:has(CallExpression[callee.name="catchError"]))',
  message: 'void hides a rejection of firstValueFrom() or lastValueFrom(); await it, or handle the error in the pipe or in .catch().'
};

const RETURN_TYPE = 'TSTypeReference[typeName.name="ReturnType"]';

/** A type alias may derive its type; a member of an object type in it may not. Storybook documents `Meta<typeof Button>`. */
export const DERIVED_TYPE_RESTRICTION: SyntaxRestriction = {
  selector: `:matches(${RETURN_TYPE}, TSTypeQuery:not(${RETURN_TYPE} TSTypeQuery)):not(TSTypeReference[typeName.name="Meta"] *):matches(:not(TSTypeAliasDeclaration *), TSTypeAliasDeclaration TSTypeLiteral *)`,
  message:
    'An inline typeof or ReturnType hides the type; use its exported type, or name it once: type Timer = ReturnType<typeof setTimeout>.'
};

/** `no-restricted-syntax` lists replace each other between config blocks, so every list starts from this one. */
export const TYPESCRIPT_RESTRICTIONS: SyntaxRestriction[] = [
  ENUM_RESTRICTION,
  NAMESPACE_RESTRICTION,
  VOID_VALUE_FROM_RESTRICTION,
  DERIVED_TYPE_RESTRICTION
];

/** NGXS groups related actions in a namespace; the rest stays banned. */
export const ACTION_RESTRICTIONS: SyntaxRestriction[] = [ENUM_RESTRICTION, VOID_VALUE_FROM_RESTRICTION, DERIVED_TYPE_RESTRICTION];
