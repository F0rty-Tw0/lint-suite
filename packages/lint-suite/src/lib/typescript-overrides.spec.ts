import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { javascript } from './javascript.ts';
import {
  ENUM_RESTRICTION,
  NAMESPACE_RESTRICTION
} from './restricted-syntax.const.ts';
import { ruleSeverity } from './test/utils/rule-severity.spec.util.ts';
import { typescriptOverrides } from './typescript-overrides.ts';
import { typescript } from './typescript.ts';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [...javascript, ...typescriptOverrides]
});

const typescriptEslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: typescript
});

describe('typescriptOverrides', () => {
  it('allows empty functions in JS test files', async () => {
    const config = (await eslint.calculateConfigForFile(
      'x.spec.js'
    )) as ESLint.CalculatedConfig;

    expect(ruleSeverity(config, 'no-empty-function')).toBe(0);
  });

  it('allows NGXS action namespaces but still bans enums in action files', async () => {
    const config = (await typescriptEslint.calculateConfigForFile(
      'todo.action.ts'
    )) as ESLint.CalculatedConfig;

    expect(config.rules?.['no-restricted-syntax']).toStrictEqual([
      2,
      ENUM_RESTRICTION
    ]);
  });

  it('bans enums and namespaces in other TypeScript files', async () => {
    const config = (await typescriptEslint.calculateConfigForFile(
      'todo.ts'
    )) as ESLint.CalculatedConfig;

    expect(config.rules?.['no-restricted-syntax']).toStrictEqual([
      2,
      ENUM_RESTRICTION,
      NAMESPACE_RESTRICTION
    ]);
  });
});
