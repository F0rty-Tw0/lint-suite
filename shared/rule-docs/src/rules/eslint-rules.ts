import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

import { ESLint } from 'eslint';
import type { Linter, Rule } from 'eslint';
import { builtinRules } from 'eslint/use-at-your-own-risk';

import type {
  PresetReading,
  RuleDetails,
  RuleSetting,
  SampleFile,
  SampleRules
} from '../common/rule-docs.type.ts';

type NormalizedRule = [Linter.Severity, ...unknown[]];

const OFF = 0;
const WARN = 1;
const SAMPLE_FOLDER = import.meta.dirname;

const resolveSamples = async (
  config: Linter.Config[],
  samples: SampleFile[]
): Promise<(ESLint.CalculatedConfig | undefined)[]> => {
  const eslint = new ESLint({
    cwd: SAMPLE_FOLDER,
    overrideConfigFile: true,
    overrideConfig: config
  });
  const paths = samples.map(({ name }) => join(SAMPLE_FOLDER, name));

  return Promise.all(
    paths.map(async (path) => eslint.calculateConfigForFile(path))
  );
};

const settingOf = (entry: NormalizedRule): RuleSetting | null => {
  const [level, ...options] = entry;

  if (level === OFF) return null;

  const severity = level === WARN ? 'warning' : 'error';
  const setting: RuleSetting = { severity, options };

  return setting;
};

const moduleOf = (
  rule: string,
  plugins: ReadonlyMap<string, ESLint.Plugin>
): Rule.RuleModule | undefined => {
  const separator = rule.lastIndexOf('/');

  if (separator === -1) return builtinRules.get(rule);

  const pluginName = rule.slice(0, separator);
  const ruleName = rule.slice(separator + 1);
  const plugin = plugins.get(pluginName);

  return plugin?.rules?.[ruleName];
};

const sampleRulesOf = (
  label: string,
  config: ESLint.CalculatedConfig | undefined
): SampleRules => {
  const settings = new Map<string, RuleSetting | null>();
  const entries = Object.entries(config?.rules ?? {});

  for (const [rule, entry] of entries) settings.set(rule, settingOf(entry));

  const sampleRules: SampleRules = { label, settings };

  return sampleRules;
};

export const readEslintPreset = async (
  config: Linter.Config[],
  samples: SampleFile[]
): Promise<PresetReading> => {
  const resolved = await resolveSamples(config, samples);
  const pluginEntries = resolved.flatMap((calculated) =>
    Object.entries(calculated?.plugins ?? {})
  );
  const plugins = new Map(pluginEntries);

  const detailsOf = (rule: string, setting: RuleSetting): RuleDetails => {
    const meta = moduleOf(rule, plugins)?.meta;
    const url = meta?.docs?.url;

    if (!url) throw new Error(`${rule} has no documentation URL`);

    const description = meta.docs?.description ?? null;
    const { defaultOptions } = meta;
    const hasDefaultOptions = isDeepStrictEqual(
      defaultOptions,
      setting.options
    );
    const details: RuleDetails = { hasDefaultOptions, description, url };

    return details;
  };

  const sampleRules = samples.map(({ label }, index) =>
    sampleRulesOf(label, resolved[index])
  );
  const reading: PresetReading = { samples: sampleRules, detailsOf };

  return reading;
};

const markerOf = (index: number): string => `rule-docs/config-${index}`;

const withMarker = (config: Linter.Config, index: number): Linter.Config => {
  if (!config.rules) return config;

  const settings = { [markerOf(index)]: true };
  const marked: Linter.Config = { ...config, settings };

  return marked;
};

/** Rules of the config objects that match no sample. */
export const uncoveredEslintRules = async (
  config: Linter.Config[],
  samples: SampleFile[]
): Promise<string[]> => {
  const marked = config.map(withMarker);
  const resolved = await resolveSamples(marked, samples);
  const markers = resolved.flatMap((calculated) =>
    Object.keys(calculated?.settings ?? {})
  );
  const matched = new Set(markers);
  const uncovered = config.filter(
    (_config, index) => !matched.has(markerOf(index))
  );

  return uncovered.flatMap(({ rules }) => Object.keys(rules ?? {}));
};
