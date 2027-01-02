# Fastify

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->

This preset checks the production `.ts` files of a server on Fastify and Pino, not its tests, stories, `*.config.ts` and `*.setup.ts` files. It is not part of `recommended`: add it after `recommended`. Here `no-console` reports every `console` call, also `console.warn` and `console.error`: log with Pino. `no-restricted-syntax` has three more checks than on the TypeScript page: choose your own status instead of `new HttpError(response.status)`, log an error as `{ err: error }`, and in `feature/` and `domain-logic/` use `request.log`, which knows the request, instead of `app.log`. Handing the logger to a function, as in `useAppLogger(app.log)`, passes. `no-restricted-properties` reports `process.stdout` and `process.stderr`.

- [Rules added by lint-suite](#rules-added-by-lint-suite)

## Rules added by lint-suite

### `local/fetch-needs-signal`

Pass a `signal` to every `fetch()`. Without one, a server that does not answer keeps your request waiting.

**Error**

**Wrong**

```ts
export const loadOrders = async (url: string): Promise<Response> => {
  return fetch(url, { method: 'POST' });
};
```

**Right**

```ts
export const loadOrders = async (url: string): Promise<Response> => {
  return fetch(url, { method: 'POST', signal: AbortSignal.timeout(5000) });
};
```

The rule follows a `const` in the same file. Options that come from somewhere else, such as a parameter or an import, are not reported.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/fetch-needs-signal#readme)

### `no-console`

**Error**

[Full entry on the Base page](base.md#no-console)

### `no-restricted-properties`

**Error**

Other options in `src/data-access/*.ts`, `src/feature/*.ts`

```json
[
  {
    "object": "process",
    "property": "stdout",
    "message": "Log with Pino instead."
  },
  {
    "object": "process",
    "property": "stderr",
    "message": "Log with Pino instead."
  },
  {
    "object": "process",
    "property": "env",
    "message": "Use the environment only in a *.schema.ts or config/ file, and pass the parsed value in."
  }
]
```

**Options**

```json
[
  {
    "object": "process",
    "property": "stdout",
    "message": "Log with Pino instead."
  },
  {
    "object": "process",
    "property": "stderr",
    "message": "Log with Pino instead."
  }
]
```

[Full entry on the Angular page](angular.md#no-restricted-properties)

### `no-restricted-syntax`

**Error**

Other options in `*.action.ts`

```json
[
  {
    "selector": "TSEnumDeclaration[declare!=true]",
    "message": "enum is not erasable syntax; use a union of literals or an as-const object."
  },
  {
    "selector": "UnaryExpression[operator=\"void\"] > CallExpression[callee.name=/^(first|last)ValueFrom$/]:not(:has(CallExpression[callee.name=\"catchError\"]))",
    "message": "void hides a rejection of firstValueFrom() or lastValueFrom(); await it, or handle the error in the pipe or in .catch()."
  },
  {
    "selector": ":matches(TSTypeReference[typeName.name=\"ReturnType\"], TSTypeQuery:not(TSTypeReference[typeName.name=\"ReturnType\"] TSTypeQuery)):not(TSTypeReference[typeName.name=\"Meta\"] *):matches(:not(TSTypeAliasDeclaration *), TSTypeAliasDeclaration TSTypeLiteral *)",
    "message": "An inline typeof or ReturnType hides the type; use its exported type, or name it once: type Timer = ReturnType<typeof setTimeout>."
  },
  {
    "selector": "NewExpression[callee.name=/^(Http|Rest|Api)(Exception|Error)$/] > MemberExpression[computed=false][property.name=\"status\"]:matches([object.name=\"response\"], [object.expression.name=\"response\"]).arguments, NewExpression[callee.name=/^(Http|Rest|Api)(Exception|Error)$/] > :matches(ChainExpression, TSAsExpression).arguments > MemberExpression[computed=false][property.name=\"status\"]:matches([object.name=\"response\"], [object.expression.name=\"response\"])",
    "message": "Choose your own status, such as 502, instead of passing on the status of another server."
  },
  {
    "selector": "CallExpression[callee.property.name=/^(trace|debug|info|warn|error|fatal|child)$/]:matches([callee.object.name=/^(log|logger)$/], [callee.object.property.name=/^(log|logger)$/]) > ObjectExpression:first-child > Property[computed=false][key.name=/^(e|error|exception)$/]:matches([value.name=/^(?!(has|is|was|should|can|did|will|show|no|on|handle)[A-Z]|\\w*On[A-Z])(e|ex|err|cause|error|exception|\\w+(Error|Exception))$/], [value.typeAnnotation.typeName.name=/(Error|Exception)$/])",
    "message": "Log the error as `{ err: error }`, because Pino prints an error only under the key `err`."
  }
]
```

Other options in `feature/**/*.ts`, `src/feature/*.ts`

```json
[
  {
    "selector": "TSEnumDeclaration[declare!=true]",
    "message": "enum is not erasable syntax; use a union of literals or an as-const object."
  },
  {
    "selector": "TSModuleDeclaration[kind=\"namespace\"][declare!=true]",
    "message": "namespace is not erasable syntax; use a module."
  },
  {
    "selector": "UnaryExpression[operator=\"void\"] > CallExpression[callee.name=/^(first|last)ValueFrom$/]:not(:has(CallExpression[callee.name=\"catchError\"]))",
    "message": "void hides a rejection of firstValueFrom() or lastValueFrom(); await it, or handle the error in the pipe or in .catch()."
  },
  {
    "selector": ":matches(TSTypeReference[typeName.name=\"ReturnType\"], TSTypeQuery:not(TSTypeReference[typeName.name=\"ReturnType\"] TSTypeQuery)):not(TSTypeReference[typeName.name=\"Meta\"] *):matches(:not(TSTypeAliasDeclaration *), TSTypeAliasDeclaration TSTypeLiteral *)",
    "message": "An inline typeof or ReturnType hides the type; use its exported type, or name it once: type Timer = ReturnType<typeof setTimeout>."
  },
  {
    "selector": "NewExpression[callee.name=/^(Http|Rest|Api)(Exception|Error)$/] > MemberExpression[computed=false][property.name=\"status\"]:matches([object.name=\"response\"], [object.expression.name=\"response\"]).arguments, NewExpression[callee.name=/^(Http|Rest|Api)(Exception|Error)$/] > :matches(ChainExpression, TSAsExpression).arguments > MemberExpression[computed=false][property.name=\"status\"]:matches([object.name=\"response\"], [object.expression.name=\"response\"])",
    "message": "Choose your own status, such as 502, instead of passing on the status of another server."
  },
  {
    "selector": "CallExpression[callee.property.name=/^(trace|debug|info|warn|error|fatal|child)$/]:matches([callee.object.name=/^(log|logger)$/], [callee.object.property.name=/^(log|logger)$/]) > ObjectExpression:first-child > Property[computed=false][key.name=/^(e|error|exception)$/]:matches([value.name=/^(?!(has|is|was|should|can|did|will|show|no|on|handle)[A-Z]|\\w*On[A-Z])(e|ex|err|cause|error|exception|\\w+(Error|Exception))$/], [value.typeAnnotation.typeName.name=/(Error|Exception)$/])",
    "message": "Log the error as `{ err: error }`, because Pino prints an error only under the key `err`."
  },
  {
    "selector": "MemberExpression[object.name=/^(app|server|fastify)$/]:matches([computed=false][property.name=\"log\"], [property.value=\"log\"]):not(:matches(CallExpression, NewExpression) > .arguments), VariableDeclarator[init.name=/^(app|server|fastify)$/] > ObjectPattern > Property[key.name=\"log\"]",
    "message": "Use `request.log`, which knows the request."
  }
]
```

Other options in `feature/**/*.action.ts`

```json
[
  {
    "selector": "TSEnumDeclaration[declare!=true]",
    "message": "enum is not erasable syntax; use a union of literals or an as-const object."
  },
  {
    "selector": "UnaryExpression[operator=\"void\"] > CallExpression[callee.name=/^(first|last)ValueFrom$/]:not(:has(CallExpression[callee.name=\"catchError\"]))",
    "message": "void hides a rejection of firstValueFrom() or lastValueFrom(); await it, or handle the error in the pipe or in .catch()."
  },
  {
    "selector": ":matches(TSTypeReference[typeName.name=\"ReturnType\"], TSTypeQuery:not(TSTypeReference[typeName.name=\"ReturnType\"] TSTypeQuery)):not(TSTypeReference[typeName.name=\"Meta\"] *):matches(:not(TSTypeAliasDeclaration *), TSTypeAliasDeclaration TSTypeLiteral *)",
    "message": "An inline typeof or ReturnType hides the type; use its exported type, or name it once: type Timer = ReturnType<typeof setTimeout>."
  },
  {
    "selector": "NewExpression[callee.name=/^(Http|Rest|Api)(Exception|Error)$/] > MemberExpression[computed=false][property.name=\"status\"]:matches([object.name=\"response\"], [object.expression.name=\"response\"]).arguments, NewExpression[callee.name=/^(Http|Rest|Api)(Exception|Error)$/] > :matches(ChainExpression, TSAsExpression).arguments > MemberExpression[computed=false][property.name=\"status\"]:matches([object.name=\"response\"], [object.expression.name=\"response\"])",
    "message": "Choose your own status, such as 502, instead of passing on the status of another server."
  },
  {
    "selector": "CallExpression[callee.property.name=/^(trace|debug|info|warn|error|fatal|child)$/]:matches([callee.object.name=/^(log|logger)$/], [callee.object.property.name=/^(log|logger)$/]) > ObjectExpression:first-child > Property[computed=false][key.name=/^(e|error|exception)$/]:matches([value.name=/^(?!(has|is|was|should|can|did|will|show|no|on|handle)[A-Z]|\\w*On[A-Z])(e|ex|err|cause|error|exception|\\w+(Error|Exception))$/], [value.typeAnnotation.typeName.name=/(Error|Exception)$/])",
    "message": "Log the error as `{ err: error }`, because Pino prints an error only under the key `err`."
  },
  {
    "selector": "MemberExpression[object.name=/^(app|server|fastify)$/]:matches([computed=false][property.name=\"log\"], [property.value=\"log\"]):not(:matches(CallExpression, NewExpression) > .arguments), VariableDeclarator[init.name=/^(app|server|fastify)$/] > ObjectPattern > Property[key.name=\"log\"]",
    "message": "Use `request.log`, which knows the request."
  }
]
```

**Options**

```json
[
  {
    "selector": "TSEnumDeclaration[declare!=true]",
    "message": "enum is not erasable syntax; use a union of literals or an as-const object."
  },
  {
    "selector": "TSModuleDeclaration[kind=\"namespace\"][declare!=true]",
    "message": "namespace is not erasable syntax; use a module."
  },
  {
    "selector": "UnaryExpression[operator=\"void\"] > CallExpression[callee.name=/^(first|last)ValueFrom$/]:not(:has(CallExpression[callee.name=\"catchError\"]))",
    "message": "void hides a rejection of firstValueFrom() or lastValueFrom(); await it, or handle the error in the pipe or in .catch()."
  },
  {
    "selector": ":matches(TSTypeReference[typeName.name=\"ReturnType\"], TSTypeQuery:not(TSTypeReference[typeName.name=\"ReturnType\"] TSTypeQuery)):not(TSTypeReference[typeName.name=\"Meta\"] *):matches(:not(TSTypeAliasDeclaration *), TSTypeAliasDeclaration TSTypeLiteral *)",
    "message": "An inline typeof or ReturnType hides the type; use its exported type, or name it once: type Timer = ReturnType<typeof setTimeout>."
  },
  {
    "selector": "NewExpression[callee.name=/^(Http|Rest|Api)(Exception|Error)$/] > MemberExpression[computed=false][property.name=\"status\"]:matches([object.name=\"response\"], [object.expression.name=\"response\"]).arguments, NewExpression[callee.name=/^(Http|Rest|Api)(Exception|Error)$/] > :matches(ChainExpression, TSAsExpression).arguments > MemberExpression[computed=false][property.name=\"status\"]:matches([object.name=\"response\"], [object.expression.name=\"response\"])",
    "message": "Choose your own status, such as 502, instead of passing on the status of another server."
  },
  {
    "selector": "CallExpression[callee.property.name=/^(trace|debug|info|warn|error|fatal|child)$/]:matches([callee.object.name=/^(log|logger)$/], [callee.object.property.name=/^(log|logger)$/]) > ObjectExpression:first-child > Property[computed=false][key.name=/^(e|error|exception)$/]:matches([value.name=/^(?!(has|is|was|should|can|did|will|show|no|on|handle)[A-Z]|\\w*On[A-Z])(e|ex|err|cause|error|exception|\\w+(Error|Exception))$/], [value.typeAnnotation.typeName.name=/(Error|Exception)$/])",
    "message": "Log the error as `{ err: error }`, because Pino prints an error only under the key `err`."
  }
]
```

[Full entry on the TypeScript page](typescript.md#no-restricted-syntax)
