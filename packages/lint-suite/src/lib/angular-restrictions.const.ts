const DEV_MODE_CALL = 'CallExpression[callee.name="isDevMode"]';
const DEV_MODE_MESSAGE = 'Take the value from isDevMode().';

// A name may hold the answer of an isDevMode() call elsewhere in the file.
const FIXED_VALUE = `:not(:has(${DEV_MODE_CALL})):not(Program:has(${DEV_MODE_CALL}) Property[value.type="Identifier"])`;

const NGXS_FILE = 'Program:has(ImportDeclaration[source.value=/^@ngxs/])';
const DEVTOOLS_CALL = 'CallExpression[callee.name="withNgxsReduxDevtoolsPlugin"]';

export const DEV_MODE_RESTRICTIONS = [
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
const TABLE_TYPE = 'ImportSpecifier[imported.name="Routes"], TSArrayType > TSTypeReference[typeName.name="Route"]';
const ROUTE_TABLE_FILE = `Program:has(${ROUTER_IMPORT}):has(${TABLE_TYPE})`;

const EXPORT = ':matches(ExportNamedDeclaration, ExportDefaultDeclaration)';
const TOP_LEVEL = `:matches(${ROUTE_TABLE_FILE}, ${ROUTE_TABLE_FILE} > ${EXPORT})`;
const FUNCTION_CONST = 'VariableDeclaration > VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression).init';

export const ROUTE_FUNCTION_RESTRICTION = {
  selector: `${TOP_LEVEL} > FunctionDeclaration, ${TOP_LEVEL} > ${FUNCTION_CONST}`,
  message: 'Keep only the table here and move the function to its own file.'
};
