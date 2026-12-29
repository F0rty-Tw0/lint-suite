import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

import { ESLint } from 'eslint';
import type { Linter } from 'eslint';

import type { PresetReading, RuleDetails, RuleSetting, SampleFile, SampleRules } from '../common/rule-docs.type.ts';
import { markerOf } from './config-marker.ts';

type NormalizedRule = [Linter.Severity, ...unknown[]];

type SampleReading = {
  readonly rules: SampleRules;
  readonly result: ESLint.LintResult;
};

const OFF = 0;
const WARN = 1;
const SAMPLE_FOLDER = import.meta.dirname;

const eslintWith = (config: Linter.Config[]): ESLint => {
  return new ESLint({
    cwd: SAMPLE_FOLDER,
    overrideConfigFile: true,
    overrideConfig: config
  });
};

const pathOf = ({ name }: SampleFile): string => join(SAMPLE_FOLDER, name);

const resolveSamples = async (eslint: ESLint, samples: SampleFile[]): Promise<(ESLint.CalculatedConfig | undefined)[]> => {
  return Promise.all(samples.map(async (sample) => eslint.calculateConfigForFile(pathOf(sample))));
};

const settingOf = (entry: NormalizedRule): RuleSetting | null => {
  const [level, ...options] = entry;

  if (level === OFF) return null;

  const severity = level === WARN ? 'warning' : 'error';
  const setting: RuleSetting = { severity, options };

  return setting;
};

const messageNamingRule = ([ruleId]: [string, RuleSetting | null]): Linter.LintMessage => {
  const message: Linter.LintMessage = { ruleId, message: '', severity: 2, line: 1, column: 1 };

  return message;
};

/** A lint result with one message per enabled rule: ESLint only gives rule metadata for the rules in a result. */
const resultNamingRules = (sample: SampleFile, { settings }: SampleRules): ESLint.LintResult => {
  const entries = [...settings];
  const enabled = entries.filter(([, setting]) => setting !== null);
  const messages = enabled.map(messageNamingRule);
  const result: ESLint.LintResult = {
    filePath: pathOf(sample),
    messages,
    suppressedMessages: [],
    errorCount: messages.length,
    fatalErrorCount: 0,
    warningCount: 0,
    fixableErrorCount: 0,
    fixableWarningCount: 0,
    usedDeprecatedRules: []
  };

  return result;
};

const sampleRulesOf = (label: string, config: ESLint.CalculatedConfig | undefined): SampleRules => {
  const settings = new Map<string, RuleSetting | null>();
  const entries = Object.entries(config?.rules ?? {});

  for (const [rule, entry] of entries) settings.set(rule, settingOf(entry));

  const sampleRules: SampleRules = { label, settings };

  return sampleRules;
};

export const readEslintPreset = async (config: Linter.Config[], samples: SampleFile[]): Promise<PresetReading> => {
  const eslint = eslintWith(config);
  const resolved = await resolveSamples(eslint, samples);
  const toReading = (sample: SampleFile, index: number): SampleReading => {
    const rules = sampleRulesOf(sample.label, resolved[index]);
    const reading: SampleReading = { rules, result: resultNamingRules(sample, rules) };

    return reading;
  };
  const readings = samples.map(toReading);
  const metas = eslint.getRulesMetaForResults(readings.map(({ result }) => result));

  const detailsOf = (rule: string, setting: RuleSetting): RuleDetails => {
    const meta = metas[rule];
    const url = meta?.docs?.url;

    if (!url) throw new Error(`${rule} has no documentation URL`);

    const description = meta.docs?.description ?? null;
    const { defaultOptions } = meta;
    const hasDefaultOptions = isDeepStrictEqual(defaultOptions, setting.options);
    const details: RuleDetails = { hasDefaultOptions, description, url };

    return details;
  };

  const sampleRules = readings.map(({ rules }) => rules);
  const reading: PresetReading = { samples: sampleRules, detailsOf };

  return reading;
};

const withMarker = (config: Linter.Config, index: number): Linter.Config => {
  if (!config.rules) return config;

  const settings = { [markerOf(index)]: true };
  const marked: Linter.Config = { ...config, settings };

  return marked;
};

/** Rules of the config objects that match no sample. */
export const uncoveredEslintRules = async (config: Linter.Config[], samples: SampleFile[]): Promise<string[]> => {
  const marked = config.map(withMarker);
  const resolved = await resolveSamples(eslintWith(marked), samples);
  const markers = resolved.flatMap((calculated) => Object.keys(calculated?.settings ?? {}));
  const matched = new Set(markers);
  const uncovered = config.filter((_config, index) => !matched.has(markerOf(index)));

  return uncovered.flatMap(({ rules }) => Object.keys(rules ?? {}));
};
