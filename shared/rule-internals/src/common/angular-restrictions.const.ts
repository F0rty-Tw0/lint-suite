import type { GlobalRestriction, SyntaxRestriction, TypeRestriction } from './preset-options.type.ts';
import { TYPESCRIPT_RESTRICTIONS } from './restricted-syntax.const.ts';

const INJECTED_WINDOW =
  'The server has no browser globals: keep inject(DOCUMENT) in a field or constant, read it from its defaultView, and ask isPlatformBrowser() instead of `typeof`.';
const BROWSER_GLOBALS = [
  'window',
  'navigator',
  'sessionStorage',
  'matchMedia',
  'IntersectionObserver',
  'MutationObserver',
  'ResizeObserver',
  'requestAnimationFrame',
  'CSS'
];

const GUARD_TYPES = ['CanActivateFn', 'CanActivateChildFn', 'CanDeactivateFn', 'CanMatchFn', 'ResolveFn'];
const GUARD_RESTRICTION: TypeRestriction = {
  message: 'A route guard or resolver belongs below feature/; call domain logic from there.'
};

const RENDERED_CLASS = 'ClassDeclaration:has(> Decorator[expression.callee.name=/^(Component|Directive)$/])';
const ANGULAR_CLASS =
  'ClassDeclaration:has(> Decorator[expression.callee.name=/^(Component|Directive|Injectable|Pipe|Service|NgModule)$/])';
const ERROR_HANDLER_CLASS =
  ':matches(ClassDeclaration, ClassExpression):matches([superClass.name="ErrorHandler"], :has(> TSClassImplements[expression.name="ErrorHandler"]))';
// A typed `this` stands first, but the caller passes nothing for it.
const FIRST_PARAMETER = ':matches(Identifier.params:first-child[name!="this"], Identifier[name="this"] + Identifier.params)';
const BINDING = ':matches([value.callee.name=/^(input|output|model)$/], [value.callee.object.name=/^(input|model)$/])';
// It reads another field, so it may stand below that field. A binding after it is still in order.
const DERIVED_BINDING = '[value.callee.name="outputFromObservable"]';
// `@angular-eslint/inject-at-top` wants such a field before the inputs. A function calls `inject()` later, so it does not count.
const INJECTED_FIELD = ':has(CallExpression[callee.name="inject"]):not([value.type=/^(ArrowFunction|Function)Expression$/])';
const LEGACY_BINDING = ':has(> Decorator[expression.callee.name=/^(Input|Output)$/])';

// By house style, a method that returns an Observable ends in `$`. A private one may be the start that `defer()` calls.
const PUBLIC_STREAM_METHOD =
  ':matches(MethodDefinition, PropertyDefinition)[key.type="Identifier"][key.name=/\\$$/][accessibility!=/^(private|protected)$/]';

const browserGlobal = (name: string): GlobalRestriction => {
  const restriction: GlobalRestriction = { name, message: INJECTED_WINDOW };

  return restriction;
};

const guardEntry = (name: string): [string, TypeRestriction] => {
  return [name, GUARD_RESTRICTION];
};

const guardEntries = GUARD_TYPES.map(guardEntry);

export const BROWSER_GLOBAL_RESTRICTIONS: GlobalRestriction[] = BROWSER_GLOBALS.map(browserGlobal);

export const GUARD_TYPE_RESTRICTIONS: Record<string, TypeRestriction> = Object.fromEntries(guardEntries);

export const ERROR_HANDLER_RESTRICTION: SyntaxRestriction = {
  selector: `${ERROR_HANDLER_CLASS} > ClassBody > :matches(MethodDefinition, PropertyDefinition)[key.name="handleError"] > :function > ${FIRST_PARAMETER} > TSTypeAnnotation > :not(TSUnknownKeyword)`,
  message: 'Angular passes any thrown value to handleError; type the parameter as unknown and narrow it.'
};

/**
 * The order is: `inject()`, then inputs, outputs and models, then the rest.
 * An input whose default reads another field (`input(this.x)`) has to follow that field, so it is not reported.
 */
export const BINDINGS_FIRST_RESTRICTION: SyntaxRestriction = {
  selector: `${RENDERED_CLASS} > ClassBody > PropertyDefinition[static=false]:not(${BINDING}):not(${DERIVED_BINDING}):not(${LEGACY_BINDING}):not(${INJECTED_FIELD}) ~ PropertyDefinition${BINDING}:not(:has(ThisExpression))`,
  message: 'Declare inputs, outputs and models before the other fields. Only inject() stands above them.'
};

export const FIELD_AFTER_CONSTRUCTOR_RESTRICTION: SyntaxRestriction = {
  selector: `${ANGULAR_CLASS} > ClassBody > MethodDefinition[kind="constructor"] ~ PropertyDefinition`,
  message: 'Declare fields before the constructor.'
};

/** A pipe behind a cast, `!`, `?.` or a second `.pipe()` is not reported. */
export const RESOURCE_READ_RESTRICTION: SyntaxRestriction = {
  selector:
    'CallExpression[callee.name="toSignal"] > CallExpression.arguments:first-child[callee.property.name="pipe"] > CallExpression.arguments[callee.name="catchError"]',
  message:
    'This hides the loading and error state in the value. Read it with `rxResource({ stream: () => <the read> })` without `catchError` (Angular 22 or later): it has `isLoading()`, `error()` and `hasValue()`. Check `hasValue()` before `value()`, which throws after an error. If the read depends on a signal, return its value from `params` and use it in `stream`, without `toObservable()`.'
};

/**
 * Only `loading()` and `loading(true)` count, on any object: `toast.loading('Saving')` passes, `toast.loading()` does not.
 * Only a plain statement of the method body is read: no `if`, `try`, `void` or `?.`.
 */
export const EARLY_LOADING_RESTRICTION: SyntaxRestriction = {
  selector: `${PUBLIC_STREAM_METHOD} > :function > BlockStatement > ExpressionStatement > CallExpression[callee.property.name="loading"]:not(:has(> .arguments:not([value=true])))`,
  message:
    'This sets loading when the method is called, also when nobody subscribes, and a retry does not set it again. Move the body to a private method, such as `startRequest$()`, and return `defer(() => this.startRequest$())`. Pass the parameters of the method on.'
};

export const ANGULAR_RESTRICTIONS: SyntaxRestriction[] = [
  ...TYPESCRIPT_RESTRICTIONS,
  ERROR_HANDLER_RESTRICTION,
  BINDINGS_FIRST_RESTRICTION,
  FIELD_AFTER_CONSTRUCTOR_RESTRICTION,
  RESOURCE_READ_RESTRICTION,
  EARLY_LOADING_RESTRICTION
];
