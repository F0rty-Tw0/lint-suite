import jsonPlugin from '@eslint/json';
import modularBoundariesPlugin from '@lint-suite/eslint-modular-boundaries';
import { defineConfig } from 'eslint/config';
import boundariesPlugin from 'eslint-plugin-boundaries';

export const boundaries = defineConfig([
  {
    files: [
      '**/*.js',
      '**/*.jsx',
      '**/*.ts',
      '**/*.tsx',
      '**/*.cts',
      '**/*.mts'
    ],
    plugins: {
      boundaries: boundariesPlugin,
      'modular-boundaries': modularBoundariesPlugin
    },
    settings: {
      'boundaries/elements': [
        {
          type: 'feature',
          pattern: '**/feature/**'
        },
        {
          type: 'data-access',
          pattern: '**/data-access/**'
        },
        {
          type: 'domain-logic',
          pattern: '**/domain-logic/**'
        },
        {
          type: 'ui',
          pattern: '**/ui/**'
        },
        {
          type: 'common',
          pattern: '**/common/**'
        },
        {
          type: 'utils',
          pattern: '**/utils/**'
        }
      ],
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true
        }
      }
    },
    rules: {
      // Workspace projects tagged type:app are leaves: no lib or app imports
      // them. The '*' entry keeps untagged projects free to import.
      // Bad: libs/ui (type:lib) imports apps/web (type:app)
      // Good: move the shared code from apps/web into a type:lib project
      'modular-boundaries/modular-boundaries': [
        'error',
        {
          depConstraints: [
            { sourceTag: 'type:lib', notDependOnLibsWithTags: ['type:app'] },
            { sourceTag: 'type:app', notDependOnLibsWithTags: ['type:app'] },
            { sourceTag: '*', onlyDependOnLibsWithTags: ['*'] }
          ]
        }
      ],
      ...boundariesPlugin.configs.recommended.rules,
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          message:
            '{{to.element.types}} is not allowed to be imported in {{from.element.types}}',
          policies: [
            {
              from: { element: { type: 'feature' } },
              allow: [
                { to: { element: { type: 'feature' } } },
                { to: { element: { type: 'ui' } } },
                { to: { element: { type: 'domain-logic' } } },
                { to: { element: { type: 'utils' } } },
                { to: { element: { type: 'common' } } }
              ]
            },
            {
              from: { element: { type: 'domain-logic' } },
              allow: [
                { to: { element: { type: 'domain-logic' } } },
                { to: { element: { type: 'data-access' } } },
                { to: { element: { type: 'utils' } } },
                { to: { element: { type: 'common' } } }
              ]
            },
            {
              from: { element: { type: 'data-access' } },
              allow: [
                { to: { element: { type: 'data-access' } } },
                { to: { element: { type: 'utils' } } },
                { to: { element: { type: 'common' } } }
              ]
            },
            {
              from: { element: { type: 'ui' } },
              allow: [
                { to: { element: { type: 'ui' } } },
                { to: { element: { type: 'utils' } } },
                { to: { element: { type: 'common' } } }
              ]
            },
            {
              from: { element: { type: 'utils' } },
              allow: [
                { to: { element: { type: 'utils' } } },
                { to: { element: { type: 'common' } } }
              ]
            },
            {
              from: { element: { type: 'common' } },
              allow: [{ to: { element: { type: 'common' } } }]
            }
          ]
        }
      ]
    }
  },
  {
    // Registers json itself: boundaries is exported and used without the json preset.
    files: ['**/package.json'],
    language: 'json/json',
    plugins: {
      json: jsonPlugin,
      'modular-boundaries': modularBoundariesPlugin
    },
    rules: {
      'modular-boundaries/dependency-checks': 'error'
    }
  },
  {
    files: ['**/*.stories.ts'],
    rules: {
      'boundaries/dependencies': 'off'
    }
  }
]);
