import js from '@eslint/js';
import json from '@eslint/json';
import rxjs from '@smarttools/eslint-plugin-rxjs';
import stylistic from '@stylistic/eslint-plugin';
import vitest from '@vitest/eslint-plugin';
import { configs as angularConfigs } from 'angular-eslint';
import type { Linter } from 'eslint';
import boundaries from 'eslint-plugin-boundaries';
import { flatConfigs as importXConfigs } from 'eslint-plugin-import-x';
import playwright from 'eslint-plugin-playwright';
import { configs as storybookConfigs } from 'eslint-plugin-storybook';
import stylelint from 'stylelint';
import { configs as typescriptConfigs } from 'typescript-eslint';

import type { ExtendedConfig, PageId } from '../common/rule-docs.type.ts';

type ExtendedReader = () => Promise<ExtendedConfig[]>;

type ExtendedSource = [title: string, config: Linter.Config[]];

const isOn = (entry: Linter.RuleEntry | undefined): boolean => {
  const severity = Array.isArray(entry) ? entry[0] : entry;

  return severity !== undefined && severity !== 'off' && severity !== 0;
};

const readEslintConfig = (source: ExtendedSource): ExtendedConfig => {
  const [title, config] = source;
  const entries = config.flatMap(({ rules }) => Object.entries(rules ?? {}));
  const lastEntries = Array.from(new Map(entries));
  const on = lastEntries.filter(([, entry]) => isOn(entry));
  const rules = new Set(on.map(([rule]) => rule));
  const extended: ExtendedConfig = { title, rules };

  return extended;
};

const eslintReader = (...sources: ExtendedSource[]): ExtendedReader => {
  return async () => Promise.resolve(sources.map(readEslintConfig));
};

const isStylelintOn = (entry: unknown): boolean => {
  const primary: unknown = Array.isArray(entry) ? entry[0] : entry;

  return primary !== null && primary !== undefined;
};

const readStylelintConfig = async (title: string): Promise<ExtendedConfig> => {
  const config = { extends: [title] };
  const options = { config, configBasedir: import.meta.dirname };
  const resolved = await Promise.all([
    stylelint.resolveConfig('x.scss', options),
    stylelint.resolveConfig('x.css', options)
  ]);
  const entries = resolved.flatMap((file) => Object.entries(file?.rules ?? {}));
  const on = entries.filter(([, entry]) => isStylelintOn(entry));
  const rules = new Set(on.map(([rule]) => rule));
  const extended: ExtendedConfig = { title, rules };

  return extended;
};

const stylelintReader = (...titles: string[]): ExtendedReader => {
  return async () => Promise.all(titles.map(readStylelintConfig));
};

/** The configs each preset extends, in the order that decides the section of a rule. */
export const extendedRules: Readonly<Record<PageId, ExtendedReader>> = {
  base: eslintReader(
    ['eslint-plugin-import-x `recommended`', [importXConfigs.recommended]],
    ['@stylistic `recommended`', [stylistic.configs.recommended]]
  ),
  javascript: eslintReader([
    '@eslint/js `recommended`',
    [js.configs.recommended]
  ]),
  typescript: eslintReader(
    ['eslint-plugin-import-x `typescript`', [importXConfigs.typescript]],
    ['@eslint/js `recommended`', [js.configs.recommended]],
    ['typescript-eslint `recommended`', typescriptConfigs.recommended]
  ),
  angular: eslintReader([
    'angular-eslint `tsRecommended`',
    angularConfigs.tsRecommended
  ]),
  'angular-template': eslintReader(
    [
      'angular-eslint `templateAccessibility`',
      angularConfigs.templateAccessibility
    ],
    ['angular-eslint `templateRecommended`', angularConfigs.templateRecommended]
  ),
  rxjs: eslintReader([
    '@smarttools/eslint-plugin-rxjs `recommended`',
    [rxjs.configs.recommended]
  ]),
  vitest: eslintReader([
    '@vitest/eslint-plugin `recommended`',
    [vitest.configs.recommended]
  ]),
  playwright: eslintReader([
    'eslint-plugin-playwright `flat/recommended`',
    [playwright.configs['flat/recommended']]
  ]),
  json: eslintReader([
    '@eslint/json `recommended`',
    [json.configs.recommended]
  ]),
  storybook: eslintReader([
    'eslint-plugin-storybook `flat/recommended`',
    storybookConfigs['flat/recommended']
  ]),
  boundaries: eslintReader([
    'eslint-plugin-boundaries `recommended`',
    [boundaries.configs.recommended]
  ]),
  stylelint: stylelintReader(
    'stylelint-config-standard',
    'stylelint-config-standard-scss',
    'stylelint-config-recess-order'
  )
};
