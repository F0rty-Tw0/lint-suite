import { hasListValues, isPattern } from '@lint-suite/rule-internals/utils/list-options.util.ts';
import type { RuleOptions as OptionDescription } from 'stylelint';

import { HYPHENATED_WORDS } from './common/bem-pattern.const.ts';
import type { RuleOptions } from './common/bem-pattern.type.ts';

const isUnset = (value: unknown): boolean => value === undefined;

const isString = (value: unknown): value is string => typeof value === 'string';

const isPrefix = (value: unknown): boolean => {
  return isString(value) && HYPHENATED_WORDS.test(value);
};

const possibleOptions = {
  prefixes: [isUnset, isPrefix],
  include: [isUnset, isString],
  exclude: [isUnset, isString],
  ignoreClassPatterns: [isUnset, isPattern],
  ignoreCustomProperties: [isUnset, isPattern]
};

const hasLists = hasListValues(Object.keys(possibleOptions));

export const optionDescriptions = (primary: true, secondary: RuleOptions | undefined): OptionDescription[] => {
  const primaryOptions = { actual: primary, possible: [true] };
  const secondaryOptions = {
    actual: secondary,
    possible: possibleOptions,
    optional: true
  };
  const listOptions = {
    actual: secondary,
    possible: hasLists,
    optional: true
  };

  return [primaryOptions, secondaryOptions, listOptions];
};

export const withDefaults = (secondary: RuleOptions | undefined): Required<RuleOptions> => {
  const {
    prefixes = [],
    include = [],
    exclude = [],
    ignoreClassPatterns = ['^(is|has|js|qa)-'],
    ignoreCustomProperties = ['^--(mdc|sys)']
  } = secondary ?? {};
  const options: Required<RuleOptions> = {
    prefixes,
    include,
    exclude,
    ignoreClassPatterns,
    ignoreCustomProperties
  };

  return options;
};
