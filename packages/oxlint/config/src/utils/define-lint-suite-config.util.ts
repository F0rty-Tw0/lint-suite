import type { OxlintConfig } from 'oxlint';

import type { RootRecordPicker } from '../common/define-lint-suite-config.type.ts';

const collectIgnorePatterns = (config: OxlintConfig): string[] => {
  const extended = config.extends ?? [];
  const inherited = extended.flatMap(collectIgnorePatterns);
  const own = config.ignorePatterns ?? [];

  return [...inherited, ...own];
};

const collectRecord = <Value>(config: OxlintConfig, pick: RootRecordPicker<Value>): Record<string, Value> => {
  const extended = config.extends ?? [];
  const merged: Record<string, Value> = {};

  for (const parent of extended) {
    const inherited = collectRecord(parent, pick);

    Object.assign(merged, inherited);
  }

  const own = pick(config);

  Object.assign(merged, own);

  return merged;
};

const nonEmpty = (record: Readonly<Record<string, unknown>>): boolean => {
  const keys = Object.keys(record);

  return keys.length > 0;
};

/**
 * Composes oxlint configs into one root config: extends them in order and hoists their `settings`, `globals`, `env` and
 * `ignorePatterns` to the root, because oxlint ignores those fields in an extended config. Later configs win, so put
 * your own config last. A top-level rule does not beat a preset's file-scoped `overrides`: change those rules in an
 * `overrides` entry of your own.
 *
 * @example
 * ```ts
 * export default defineLintSuiteConfig(recommended, angular, vitest, {
 *   rules: { 'eslint/no-console': 'warn' }
 * });
 * ```
 */
export const defineLintSuiteConfig = (...configs: OxlintConfig[]): OxlintConfig => {
  const tree: OxlintConfig = { extends: [...configs] };
  const settings = collectRecord(tree, (config) => config.settings);
  const globals = collectRecord(tree, (config) => config.globals);
  const env = collectRecord(tree, (config) => config.env);
  const ignorePatterns = collectIgnorePatterns(tree);
  const result: OxlintConfig = { extends: [...configs] };

  const hasSettings = nonEmpty(settings);
  const hasGlobals = nonEmpty(globals);
  const hasEnv = nonEmpty(env);

  if (hasSettings) {
    result.settings = settings;
  }

  if (hasGlobals) {
    result.globals = globals;
  }

  if (hasEnv) {
    result.env = env;
  }

  if (ignorePatterns.length > 0) {
    result.ignorePatterns = ignorePatterns;
  }

  return result;
};
