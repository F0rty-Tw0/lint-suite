import { isDeepStrictEqual } from 'node:util';

import type { ActiveRule, ExtendedConfig, PresetReading, RulePage, SampleRules, SampleSetting } from '../common/rule-docs.type.ts';
import { readEslintPreset, uncoveredEslintRules } from './eslint-rules.ts';
import { readStylelintPreset, uncoveredStylelintRules } from './stylelint-rules.ts';

const readPreset = async (page: RulePage): Promise<PresetReading> => {
  const { preset, samples } = page;

  if (preset.linter === 'eslint') return readEslintPreset(preset.config, samples);

  return readStylelintPreset(preset.config, samples);
};

const isOffSomewhere = (samples: SampleRules[], rule: string): boolean => {
  return samples.some(({ settings }) => settings.get(rule) === null);
};

/** Once the preset sets the rule to off for a sample, samples that never set it are left out. */
const comparedSamples = (samples: SampleRules[], rule: string): SampleRules[] => {
  const isOff = isOffSomewhere(samples, rule);

  if (!isOff) return samples;

  return samples.filter(({ settings }) => settings.has(rule));
};

const onlyLabelOf = (samples: SampleRules[], rule: string): string | null => {
  const isOff = isOffSomewhere(samples, rule);

  if (isOff || samples.length === 1) return null;

  const [first, ...rest] = samples.filter(({ settings }) => settings.has(rule));

  if (!first || rest.length > 0) return null;

  return first.label;
};

const activeRuleOf = (rule: string, reading: PresetReading, extended: ExtendedConfig[]): ActiveRule[] => {
  const { samples, detailsOf } = reading;
  const compared = comparedSamples(samples, rule);
  const toSampleSetting = ({ label, settings }: SampleRules): SampleSetting => {
    const sampleSetting = { label, setting: settings.get(rule) ?? null };

    return sampleSetting;
  };
  const sampleSettings = compared.map(toSampleSetting);
  const firstActive = sampleSettings.find((sample) => sample.setting);
  const setting = firstActive?.setting;

  if (!setting) return [];

  const others = sampleSettings.filter((sample) => !isDeepStrictEqual(sample.setting, setting));
  const source = extended.find(({ rules }) => rules.has(rule));
  const section = source?.title ?? null;
  const onlyIn = onlyLabelOf(samples, rule);
  const details = detailsOf(rule, setting);
  const active: ActiveRule = {
    rule,
    setting,
    others,
    onlyIn,
    section,
    ...details
  };

  return [active];
};

const ruleNamesOf = (samples: SampleRules[]): string[] => {
  const keys = samples.flatMap(({ settings }) => Array.from(settings.keys()));
  const names = new Set(keys);

  return [...names];
};

/** The rules that are on for at least one sample of the page. */
export const activeRulesOf = async (page: RulePage): Promise<ActiveRule[]> => {
  const reading = await readPreset(page);
  const extended = await page.extended();
  const names = ruleNamesOf(reading.samples);

  return names.flatMap((rule) => activeRuleOf(rule, reading, extended));
};

/** Rule names of the config objects that no sample of the page matches. */
export const uncoveredRulesOf = async (page: RulePage): Promise<string[]> => {
  const { preset, samples } = page;

  if (preset.linter === 'eslint') return uncoveredEslintRules(preset.config, samples);

  return uncoveredStylelintRules(preset.config, samples);
};
