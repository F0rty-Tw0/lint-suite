import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';
import type { RuleOptions as OptionDescription } from 'stylelint';

import { HYPHENATED_WORDS } from './common/bem-pattern.const.ts';
import type { RuleOptions } from './common/bem-pattern.type.ts';

const isUnset = (value: unknown): boolean => value === undefined;

const isString = (value: unknown): value is string => typeof value === 'string';

const isPrefix = (value: unknown): boolean => {
  return isString(value) && HYPHENATED_WORDS.test(value);
};

const isPattern = (value: unknown): boolean => {
  if (!isString(value)) return false;

  try {
    toRegExp(value);

    return true;
  } catch {
    return false;
  }
};

const possibleOptions = {
  prefixes: [isUnset, isPrefix],
  include: [isUnset, isString],
  exclude: [isUnset, isString],
  ignoreClassPatterns: [isUnset, isPattern],
  ignoreCustomProperties: [isUnset, isPattern]
};

// validateOptions flattens each value, so it cannot tell a list from its bare entry.
const hasListValues = (secondary: unknown): boolean => {
  if (typeof secondary !== 'object' || secondary === null) return true;

  const isListOrForeign = ([name, value]: [string, unknown]): boolean => {
    const isOwn = Object.hasOwn(possibleOptions, name);

    if (!isOwn || value === undefined) return true;

    return Array.isArray(value) && !value.includes(undefined);
  };
  const entries = Object.entries(secondary);

  return entries.every(isListOrForeign);
};

export const optionDescriptions = (
  primary: true,
  secondary: RuleOptions | undefined
): OptionDescription[] => {
  const primaryOptions = { actual: primary, possible: [true] };
  const secondaryOptions = {
    actual: secondary,
    possible: possibleOptions,
    optional: true
  };
  const listOptions = {
    actual: secondary,
    possible: hasListValues,
    optional: true
  };

  return [primaryOptions, secondaryOptions, listOptions];
};

export const withDefaults = (
  secondary: RuleOptions | undefined
): Required<RuleOptions> => {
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
