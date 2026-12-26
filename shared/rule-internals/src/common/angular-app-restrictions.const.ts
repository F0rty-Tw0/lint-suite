import type { SyntaxRestriction } from './preset-options.type.ts';

const DEV_MODE_MESSAGE = 'Take the value from isDevMode().';

// Any other value, such as `!isDev`, may hold the answer of isDevMode().
const CONSTANT = '[value.type="Literal"], [value.argument.type="Literal"]';
const ENVIRONMENT = '[object.name=/^env(ironment)?$/], [object.name="process"][property.name="env"], [object.type="MetaProperty"]';
const FIXED_VALUE = `:matches(${CONSTANT}, :has(MemberExpression:matches(${ENVIRONMENT}))):not(:has([name="isDevMode"]))`;

const NGXS_FILE = 'Program:has(ImportDeclaration[source.value=/^@ngxs/])';
const DEVTOOLS_CALL = 'CallExpression[callee.name="withNgxsReduxDevtoolsPlugin"]';

export const DEV_MODE_RESTRICTIONS: SyntaxRestriction[] = [
  {
    selector: `${NGXS_FILE} ObjectExpression > Property[key.name="developmentMode"]${FIXED_VALUE}`,
    message: DEV_MODE_MESSAGE
  },
  {
    selector: `${DEVTOOLS_CALL} > ObjectExpression > Property[key.name="disabled"]${FIXED_VALUE}`,
    message: DEV_MODE_MESSAGE
  }
];

const ROUTER_IMPORT = 'ImportDeclaration[source.value="@angular/router"]';
const ROUTE_ARRAY =
  'TSArrayType > TSTypeReference[typeName.name="Route"], TSTypeReference[typeName.name=/^(Readonly)?Array$/] TSTypeReference[typeName.name="Route"]';
const ROUTE_TABLE_FILE = `Program:has(${ROUTER_IMPORT}):has(ImportSpecifier[imported.name="Routes"], ${ROUTE_ARRAY})`;

// A function that returns the table is the table.
const NO_TABLE_BUILDER = `:not(:has(> TSTypeAnnotation:has(TSTypeReference[typeName.name="Routes"], ${ROUTE_ARRAY})))`;

const EXPORT = ':matches(ExportNamedDeclaration, ExportDefaultDeclaration)';
const TOP_LEVEL = `:matches(${ROUTE_TABLE_FILE}, ${ROUTE_TABLE_FILE} > ${EXPORT})`;
const FUNCTION_CONST = 'VariableDeclaration > VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression)';

export const ROUTE_FUNCTION_RESTRICTION: SyntaxRestriction = {
  selector: `${TOP_LEVEL} > FunctionDeclaration${NO_TABLE_BUILDER}, ${TOP_LEVEL} > ${FUNCTION_CONST}${NO_TABLE_BUILDER}`,
  message: 'Keep only the table here and move the function to its own file.'
};
