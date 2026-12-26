import { OUTSIDE_MESSAGE } from '@lint-suite/rule-internals/common/layer-fetch.const.ts';

import type { RestrictedModule } from './common/restricted-import.type.ts';

const NODE_MODULES: string[] = ['fs', 'fs/promises', 'http', 'https', 'sqlite'];
const NODE_NAMES: string[] = NODE_MODULES.flatMap((name) => [name, `node:${name}`]);

const PROCESS_NAMES: string[] = ['process', 'node:process'];

const ENVIRONMENT_MESSAGE = 'Use the environment only in a *.schema.ts or config/ file, and pass the parsed value in.';

const nodeImport = (name: string): RestrictedModule => {
  const restriction = { name, message: OUTSIDE_MESSAGE, allowTypeImports: true };

  return restriction;
};

const environmentImport = (name: string): RestrictedModule => {
  const restriction = { name, importNames: ['env'], message: ENVIRONMENT_MESSAGE, allowTypeImports: true };

  return restriction;
};

const ANGULAR_HTTP = {
  name: '@angular/common/http',
  importNames: ['HttpClient', 'HttpBackend', 'httpResource'],
  message: OUTSIDE_MESSAGE,
  allowTypeImports: true
};

const NODE_IMPORTS = NODE_NAMES.map(nodeImport);

export const LAYER_IMPORTS = [ANGULAR_HTTP, ...NODE_IMPORTS];

export const PROCESS_ENV = {
  object: 'process',
  property: 'env',
  message: ENVIRONMENT_MESSAGE
};

/** The same read as `process.env`, without the name `process`. */
export const ENVIRONMENT_IMPORTS: RestrictedModule[] = PROCESS_NAMES.map(environmentImport);
