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

/** `no-restricted-syntax` lists replace each other between config blocks, so every list starts from this one. */
export const TYPESCRIPT_RESTRICTIONS: SyntaxRestriction[] = [ENUM_RESTRICTION, NAMESPACE_RESTRICTION, VOID_VALUE_FROM_RESTRICTION];

/** NGXS groups related actions in a namespace; the rest stays banned. */
export const ACTION_RESTRICTIONS: SyntaxRestriction[] = [ENUM_RESTRICTION, VOID_VALUE_FROM_RESTRICTION];
