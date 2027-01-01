const LOG_METHOD = '/^(trace|debug|info|warn|error|fatal|child)$/';
const LOG_NAME = '/^(log|logger)$/';
const ERROR_KEY = '/^(e|error|exception)$/';
// `{ error: message }`, `{ error: hasError }` and `{ error: exitOnError }` hold no Error, so only names of errors count.
const ERROR_NAME =
  '/^(?!(has|is|was|should|can|did|will|show|no|on|handle)[A-Z]|\\w*On[A-Z])(e|ex|err|cause|error|exception|\\w+(Error|Exception))$/';
const ERROR_VALUE = `:matches([value.name=${ERROR_NAME}], [value.typeAnnotation.typeName.name=/(Error|Exception)$/])`;

const LOG_OBJECT = `:matches([callee.object.name=${LOG_NAME}], [callee.object.property.name=${LOG_NAME}])`;
const LOG_CALL = `CallExpression[callee.property.name=${LOG_METHOD}]${LOG_OBJECT}`;

const OWN_ERROR = 'NewExpression[callee.name=/^(Http|Rest|Api)(Exception|Error)$/]';
const RESPONSE = ':matches([object.name="response"], [object.expression.name="response"])';
const RESPONSE_STATUS = `MemberExpression[computed=false][property.name="status"]${RESPONSE}`;
// `response?.status` and `response.status as number` hold the member expression one level deeper.
const WRAPPED_ARGUMENT = ':matches(ChainExpression, TSAsExpression).arguments';

const UPSTREAM_STATUS_RESTRICTION = {
  selector: `${OWN_ERROR} > ${RESPONSE_STATUS}.arguments, ${OWN_ERROR} > ${WRAPPED_ARGUMENT} > ${RESPONSE_STATUS}`,
  message: 'Choose your own status, such as 502, instead of passing on the status of another server.'
};

const ERROR_KEY_RESTRICTION = {
  selector: `${LOG_CALL} > ObjectExpression:first-child > Property[computed=false][key.name=${ERROR_KEY}]${ERROR_VALUE}`,
  message: 'Log the error as `{ err: error }`, because Pino prints an error only under the key `err`.'
};

/** Entries of `no-restricted-syntax`. */
export const FASTIFY_RESTRICTIONS = [UPSTREAM_STATUS_RESTRICTION, ERROR_KEY_RESTRICTION];

const SERVER_NAME = '/^(app|server|fastify)$/';
const LOG_PROPERTY = ':matches([computed=false][property.name="log"], [property.value="log"])';
// `useAppLogger(app.log)` writes no line itself, and it may run before there is a request.
const HANDED_ON = ':matches(CallExpression, NewExpression) > .arguments';
const LOG_READ = `MemberExpression[object.name=${SERVER_NAME}]${LOG_PROPERTY}:not(${HANDED_ON})`;
const LOG_TAKEN_OUT = `VariableDeclarator[init.name=${SERVER_NAME}] > ObjectPattern > Property[key.name="log"]`;

/** Entry of `no-restricted-syntax` for the files that handle requests. */
export const SERVER_LOG_RESTRICTION = {
  selector: `${LOG_READ}, ${LOG_TAKEN_OUT}`,
  message: 'Use `request.log`, which knows the request.'
};

const PINO_MESSAGE = 'Log with Pino instead.';

/** Entries of `no-restricted-properties`. */
export const PROCESS_OUTPUT_RESTRICTIONS = [
  { object: 'process', property: 'stdout', message: PINO_MESSAGE },
  { object: 'process', property: 'stderr', message: PINO_MESSAGE }
];
