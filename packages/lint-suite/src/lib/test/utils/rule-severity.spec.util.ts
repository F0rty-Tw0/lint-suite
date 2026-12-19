import type { ESLint } from 'eslint';

export const ruleSeverity = (
  config: ESLint.CalculatedConfig,
  ruleId: string
): unknown => {
  const entry = config.rules?.[ruleId];

  return Array.isArray(entry) ? entry[0] : entry;
};
