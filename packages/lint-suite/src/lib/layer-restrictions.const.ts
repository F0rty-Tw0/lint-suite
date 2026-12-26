import type { RestrictedModule } from './common/restricted-import.type.ts';

const NODE_MODULES: string[] = ['fs', 'fs/promises', 'http', 'https', 'sqlite'];
const NODE_NAMES: string[] = NODE_MODULES.flatMap((name) => [name, `node:${name}`]);

const OUTSIDE_MESSAGE = 'Read and write the outside world in data-access/ or config/, and pass the result in.';

const nodeImport = (name: string): RestrictedModule => {
  const restriction = { name, message: OUTSIDE_MESSAGE, allowTypeImports: true };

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

const FETCH = { name: 'fetch', message: OUTSIDE_MESSAGE };

export const LAYER_FETCH = { globals: [FETCH], checkGlobalObject: true };

export const PROCESS_ENV = {
  object: 'process',
  property: 'env',
  message: 'Read it once in a *.schema.ts or config/ file, and pass the parsed value in.'
};
