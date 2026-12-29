import { isDeepStrictEqual } from 'node:util';

import type { ActiveRule, RulePage, RuleSetting, SampleSetting } from '../common/rule-docs.type.ts';
import { printableOptions } from './printable-options.ts';

type DifferentSetting = {
  readonly label: string;
  readonly setting: RuleSetting;
};

const MAX_OPTION_LINES = 40;
const SOURCE_URL = 'https://github.com/F0rty-Tw0/lint-suite/blob/master';

/** Empty when the options hold nothing that can be printed. */
const renderOptions = (rule: string, options: unknown[], page: RulePage): string => {
  const printed = printableOptions(options);

  if (printed.length === 0) return '';

  const json = JSON.stringify(printed, null, 2);
  const lines = json.split('\n');

  const source = page.longOptionSources[rule];
  const isShort = lines.length <= MAX_OPTION_LINES;

  if (isShort && !source) return `\`\`\`json\n${json}\n\`\`\``;

  if (!source) throw new Error(`${rule} has long options and no source on ${page.id}`);

  return `See [\`${source}\`](${SOURCE_URL}/${source})`;
};

const labelsOf = (samples: Pick<SampleSetting, 'label'>[]): string => {
  return samples.map(({ label }) => `\`${label}\``).join(', ');
};

const differentSettingOf = (sample: SampleSetting): DifferentSetting[] => {
  const { label, setting } = sample;

  if (!setting) return [];

  const different: DifferentSetting = { label, setting };

  return [different];
};

const renderOff = (others: SampleSetting[]): string[] => {
  const off = others.filter(({ setting }) => setting === null);

  if (off.length === 0) return [];

  return [`Off in ${labelsOf(off)}`];
};

const renderOtherSeverity = (active: ActiveRule, others: DifferentSetting[]): string[] => {
  const { severity } = active.setting;
  const different = others.filter(({ setting }) => setting.severity !== severity);

  if (different.length === 0) return [];

  const name = severity === 'error' ? 'Warning' : 'Error';

  return [`${name} in ${labelsOf(different)}`];
};

const renderOptionGroup = ([options, samples]: [string, DifferentSetting[]]): string[] => {
  const line = `Other options in ${labelsOf(samples)}`;

  if (options === '') return [line];

  return [line, options];
};

const renderOtherOptions = (active: ActiveRule, others: DifferentSetting[], page: RulePage): string[] => {
  const { rule, setting: main } = active;
  const different = others.filter(({ setting }) => !isDeepStrictEqual(setting.options, main.options));
  const byOptions = Map.groupBy(different, ({ setting }) => renderOptions(rule, setting.options, page));
  const groups = Array.from(byOptions);

  return groups.flatMap(renderOptionGroup);
};

const renderOthers = (active: ActiveRule, page: RulePage): string[] => {
  const { others, onlyIn } = active;

  if (onlyIn !== null) return [`Only in \`${onlyIn}\``];

  const different = others.flatMap(differentSettingOf);
  const lines = [renderOff(others), renderOtherSeverity(active, different), renderOtherOptions(active, different, page)];

  return lines.flat();
};

const renderMainOptions = (active: ActiveRule, page: RulePage): string[] => {
  const { rule, setting, hasDefaultOptions } = active;

  const printed = printableOptions(setting.options);
  const isTrue = isDeepStrictEqual(printed, [true]);
  const isBareStylelint = isTrue && page.preset.linter === 'stylelint';

  if (hasDefaultOptions || isBareStylelint || printed.length === 0) return [];

  return ['**Options**', renderOptions(rule, setting.options, page)];
};

/** The severity of a rule, the samples with another setting, and its options. */
export const renderSetting = (active: ActiveRule, page: RulePage): string[] => {
  const severity = active.setting.severity === 'error' ? '**Error**' : '**Warning**';
  const parts = [severity, renderOthers(active, page), renderMainOptions(active, page)];

  return parts.flat();
};
