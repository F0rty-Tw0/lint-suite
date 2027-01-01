import { isAbsolute, resolve } from 'node:path';

import { normalizeDependenciesRuleOptions, normalizeSettings } from '@boundaries/config';
import type { DependenciesRuleOptionsNormalized, SettingsNormalized } from '@boundaries/config';
import { describeDependency, describeEntity, evaluateDependency } from '@boundaries/policies';

import type { BarrelLayersOptions, ImportVerdict, JudgedImport } from './common/barrel-layers.type.ts';

type RawSettings = Readonly<Record<string, unknown>>;

const ROOT_PATH_SETTING = 'boundaries/root-path';

const isText = (value: unknown): value is string => typeof value === 'string';

const settingsCache = new WeakMap<RawSettings, SettingsNormalized>();
const optionsCache = new WeakMap<BarrelLayersOptions, DependenciesRuleOptionsNormalized>();

/** The root path as `eslint-plugin-boundaries` finds it: its environment variable first, then the setting. */
const rootPathOf = (settings: RawSettings): string => {
  const { ESLINT_PLUGIN_BOUNDARIES_ROOT_PATH: fromEnvironment = '' } = process.env;
  const setting = settings[ROOT_PATH_SETTING];
  const fromSetting = typeof setting === 'string' ? setting : '';

  const isUsable = isAbsolute(fromEnvironment);

  // The plugin ignores a relative path in the variable when there is no setting.
  if (!fromSetting && !isUsable) return process.cwd();

  return resolve(fromEnvironment || fromSetting);
};

/** The `boundaries/*` settings of the config. The rule of the plugin prints the problems in them. */
export const boundarySettings = (settings: RawSettings): SettingsNormalized => {
  const cached = settingsCache.get(settings);

  if (cached) return cached;

  const { value } = normalizeSettings(settings, { rootPath: rootPathOf(settings) });

  settingsCache.set(settings, value);

  return value;
};

const ruleOptions = (options: BarrelLayersOptions): DependenciesRuleOptionsNormalized => {
  const cached = optionsCache.get(options);

  if (cached) return cached;

  const { policies } = options;
  const normalized = normalizeDependenciesRuleOptions({ default: 'disallow', policies });

  optionsCache.set(options, normalized);

  return normalized;
};

/** Whether `boundaries/dependencies` checks the imports of this file: it has a layer or a category, and is not ignored. */
export const hasPolicies = (settings: SettingsNormalized, file: string): boolean => {
  const { element, file: description } = describeEntity(settings, file);

  if (description.isIgnored) return false;

  return !element.isUnknown || !description.isUnknown;
};

/** The verdict of `boundaries/dependencies` for an import of `to`. */
export const importVerdict = (
  settings: SettingsNormalized,
  options: BarrelLayersOptions,
  site: JudgedImport,
  to: string
): ImportVerdict => {
  const dependency = describeDependency(settings, { ...site, to });
  const evaluation = evaluateDependency(settings, ruleOptions(options), dependency);
  const isForbidden = evaluation.checked && !evaluation.allowed;
  const match = evaluation.checked ? evaluation.match : undefined;
  const matchedCategories = [match?.to?.file?.categories];
  const categories = matchedCategories.flat().filter(isText);
  const verdict: ImportVerdict = {
    isForbidden,
    importerLayer: dependency.from.element.types?.[0],
    layer: dependency.to.element.types?.[0],
    categories
  };

  return verdict;
};
