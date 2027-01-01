import { toRegExp } from './to-regexp.util.ts';

type OptionEntry = [string, unknown];
type OptionCheck = (secondary: unknown) => boolean;

/** True for the source of a regular expression that compiles with the `u` flag. */
export const isPattern = (value: unknown): boolean => {
  if (typeof value !== 'string') return false;

  try {
    toRegExp(value);

    return true;
  } catch {
    return false;
  }
};

/**
 * Checks that every option of `names` that is set holds a list without `undefined`. Stylelint's `validateOptions` flattens each
 * value, so it cannot tell a list from its bare entry. Other options are left to it.
 */
export const hasListValues = (names: string[]): OptionCheck => {
  const isListOrForeign = ([name, value]: OptionEntry): boolean => {
    const isListOption = names.includes(name);

    if (!isListOption || value === undefined) return true;

    return Array.isArray(value) && !value.includes(undefined);
  };
  const check = (secondary: unknown): boolean => {
    if (typeof secondary !== 'object' || secondary === null) return true;

    const entries = Object.entries(secondary);

    return entries.every(isListOrForeign);
  };

  return check;
};
