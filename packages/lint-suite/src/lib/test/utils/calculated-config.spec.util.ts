import assert from 'node:assert/strict';

import type { ESLint } from 'eslint';

export const calculatedConfig = async (eslint: ESLint, file: string): Promise<ESLint.CalculatedConfig> => {
  const config = await eslint.calculateConfigForFile(file);

  assert.ok(config, `${file} is ignored`);

  return config;
};
