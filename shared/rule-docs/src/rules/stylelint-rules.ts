import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

import stylelint from 'stylelint';
import type { Config } from 'stylelint';

import type {
  PresetReading,
  RuleDetails,
  RuleSetting,
  SampleFile,
  SampleRules
} from '../common/rule-docs.type.ts';

type ConfigOverride = NonNullable<Config['overrides']>[number];

type RuleEntry = [rule: string, entry: unknown];

type RuleUrl = [rule: string, url: string | undefined];

const SAMPLE_FOLDER = import.meta.dirname;

const resolveRules = async (
  config: Config,
  sample: SampleFile
): Promise<RuleEntry[]> => {
  const path = join(SAMPLE_FOLDER, sample.name);
  const options = { config, cwd: SAMPLE_FOLDER };
  const resolved = await stylelint.resolveConfig(path, options);

  return Object.entries(resolved?.rules ?? {});
};

const severityOf = (secondary: unknown): RuleSetting['severity'] => {
  const isObject = typeof secondary === 'object' && secondary !== null;

  if (!isObject || !('severity' in secondary)) return 'error';

  if (secondary.severity === 'warning') return 'warning';

  return 'error';
};

const settingOf = (entry: unknown): RuleSetting | null => {
  const bare = [entry];
  const options: unknown[] = Array.isArray(entry) ? entry : bare;
  const [primary, secondary] = options;

  if (primary === null) return null;

  const severity = severityOf(secondary);
  const setting: RuleSetting = { severity, options };

  return setting;
};

const readSample = async (
  config: Config,
  sample: SampleFile
): Promise<SampleRules> => {
  const settings = new Map<string, RuleSetting | null>();
  const entries = await resolveRules(config, sample);

  for (const [rule, entry] of entries) settings.set(rule, settingOf(entry));

  const sampleRules: SampleRules = { label: sample.label, settings };

  return sampleRules;
};

const readUrls = async (
  config: Config,
  sample: SampleFile
): Promise<RuleUrl[]> => {
  const { ruleMetadata } = await stylelint.lint({
    code: '',
    codeFilename: join(SAMPLE_FOLDER, sample.name),
    config,
    cwd: SAMPLE_FOLDER
  });

  return Object.entries(ruleMetadata).map(([rule, { url }]) => [rule, url]);
};

export const readStylelintPreset = async (
  config: Config,
  samples: SampleFile[]
): Promise<PresetReading> => {
  const sampleRules = await Promise.all(
    samples.map(async (sample) => readSample(config, sample))
  );
  const sampleUrls = await Promise.all(
    samples.map(async (sample) => readUrls(config, sample))
  );
  const urls = new Map(sampleUrls.flat());

  const detailsOf = (rule: string, setting: RuleSetting): RuleDetails => {
    const url = urls.get(rule);

    if (!url) throw new Error(`${rule} has no documentation URL`);

    const hasDefaultOptions = isDeepStrictEqual(setting.options, [true]);
    const details: RuleDetails = { hasDefaultOptions, description: null, url };

    return details;
  };

  const reading: PresetReading = { samples: sampleRules, detailsOf };

  return reading;
};

const markerOf = (index: number): string => `rule-docs/config-${index}`;

const withMarker = (
  override: ConfigOverride,
  index: number
): ConfigOverride => {
  const rules = { ...override.rules, [markerOf(index)]: true };
  const marked: ConfigOverride = { ...override, rules };

  return marked;
};

/** Rules of the overrides that match no sample. */
export const uncoveredStylelintRules = async (
  config: Config,
  samples: SampleFile[]
): Promise<string[]> => {
  const overrides = config.overrides ?? [];
  const markedOverrides = overrides.map(withMarker);
  const marked: Config = { ...config, overrides: markedOverrides };
  const resolved = await Promise.all(
    samples.map(async (sample) => resolveRules(marked, sample))
  );
  const matched = new Set(resolved.flat().map(([rule]) => rule));
  const uncovered = overrides.filter(
    (_override, index) => !matched.has(markerOf(index))
  );

  return uncovered.flatMap(({ rules }) => Object.keys(rules ?? {}));
};
