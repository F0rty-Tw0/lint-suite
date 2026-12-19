import { defineConfig, globalIgnores } from 'eslint/config';
import {
  createTypeScriptImportResolver,
  defaultConditionNames
} from 'eslint-import-resolver-typescript';

import { base } from './packages/lint-suite/src/lib/base.ts';
import { boundaries } from './packages/lint-suite/src/lib/boundaries.ts';
import { javascript } from './packages/lint-suite/src/lib/javascript.ts';
import { prettier } from './packages/lint-suite/src/lib/prettier.ts';
import { typescript } from './packages/lint-suite/src/lib/typescript.ts';

const packageEntryPoints = [
  '**/src/*.ts',
  '**/index.ts',
  '**/*.config.ts',
  '**/*.spec.ts',
  '**/*.spec.util.ts',
  '**/*.stub.ts',
  '**/*.d.ts'
];

const developmentResolver = createTypeScriptImportResolver({
  alwaysTryTypes: true,
  conditionNames: ['development', ...defaultConditionNames]
});

// Lint targets run with `node --conditions=development` (nx.json) so the presets load rule sources; imports resolve the same way.
export const baseConfig = defineConfig(
  base,
  javascript,
  typescript,
  boundaries,
  prettier,
  globalIgnores(['**/dist/**', '**/fixtures/**'], 'base/ignores'),
  {
    name: 'base/repo-style',
    files: ['**/*.ts'],
    settings: {
      'import-x/resolver-next': [developmentResolver]
    },
    rules: {
      'local/one-line-guard': ['error', { maxLineLength: 80 }],
      'local/no-unused-exports': ['error', { entryPoints: packageEntryPoints }]
    }
  },
  {
    // Each project lints from its own folder, so `files` cannot name one project's manifest.
    name: 'base/dependency-checks',
    files: ['package.json'],
    rules: {
      'modular-boundaries/dependency-checks': [
        'error',
        {
          ignoredDependencies: [
            // oxlint-config: loaded by name from the `import/resolver` settings, never imported.
            'eslint-import-resolver-typescript',
            // Imported by the private @lint-suite/rule-internals, which the package bundle inlines.
            'postcss-selector-parser'
          ]
        }
      ]
    }
  }
);

export const sharedPackageConfig = defineConfig(baseConfig, {
  name: 'base/shared-package',
  files: ['**/*.ts'],
  rules: {
    // Every module is public through the package.json exports wildcard, and its importers live in other packages' programs.
    'local/no-unused-exports': 'off'
  }
});
