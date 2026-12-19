// TS anchor: without an entry whose `files` matches x.ts, calculateConfigForFile('x.ts') returns undefined,
// and a leaked file-less entry would be invisible.
import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import { javascript } from './javascript.ts';
import { ruleSeverity } from './test/utils/rule-severity.spec.util.ts';

const tsAnchor: Linter.Config = { files: ['**/*.ts'] };

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [...javascript, tsAnchor]
});

const globalNames = (config: ESLint.CalculatedConfig): string[] => {
  const globals = config.languageOptions['globals'] ?? {};

  return Object.keys(globals);
};

describe('javascript', () => {
  it('reports core bug rules on JS files', async () => {
    const config = (await eslint.calculateConfigForFile(
      'x.js'
    )) as ESLint.CalculatedConfig;

    expect(ruleSeverity(config, 'no-undef')).toBe(2);
    expect(ruleSeverity(config, 'no-dupe-keys')).toBe(2);
    expect(ruleSeverity(config, 'prefer-spread')).toBe(2);
  });
  it.each([
    'no-unused-expressions',
    'no-array-constructor',
    'no-empty-function',
    'prefer-rest-params',
    'prefer-spread',
    'no-var',
    'prefer-const'
  ])('errors on %s in JS files', async (ruleId) => {
    const config = (await eslint.calculateConfigForFile(
      'x.js'
    )) as ESLint.CalculatedConfig;

    expect(ruleSeverity(config, ruleId)).toBe(2);
  });
  it('parses JS files with an ecmaVersion newer than 2020', async () => {
    const config = (await eslint.calculateConfigForFile(
      'x.js'
    )) as ESLint.CalculatedConfig;
    const ecmaVersion = config.languageOptions['ecmaVersion'];

    expect(ecmaVersion).toBeGreaterThan(2020);
  });
  it('configures no typescript-eslint rules on JS files', async () => {
    const config = (await eslint.calculateConfigForFile(
      'x.js'
    )) as ESLint.CalculatedConfig;
    const ruleIds = Object.keys(config.rules ?? {});

    expect(
      ruleIds.filter((ruleId) => ruleId.startsWith('@typescript-eslint/'))
    ).toStrictEqual([]);
  });
  it('knows browser and node globals on JS files', async () => {
    const config = (await eslint.calculateConfigForFile(
      'x.js'
    )) as ESLint.CalculatedConfig;

    expect(globalNames(config)).toStrictEqual(
      expect.arrayContaining(['window', 'process'])
    );
  });
  it('parses .cjs files as CommonJS', async () => {
    const config = (await eslint.calculateConfigForFile(
      'x.cjs'
    )) as ESLint.CalculatedConfig;

    expect(config.languageOptions).toMatchObject({ sourceType: 'commonjs' });
  });
  it('scopes .cjs top-level declarations to the module', async () => {
    const source =
      "const crypto = require('crypto');\nconst status = 1;\nmodule.exports = { crypto, status };\n";

    const [result] = await eslint.lintText(source, { filePath: 'x.cjs' });

    expect(result?.messages).toStrictEqual([]);
  });
  it('reports undeclared identifiers in .cjs files', async () => {
    const [result] = await eslint.lintText('module.exports = missing;\n', {
      filePath: 'x.cjs'
    });
    const ruleIds = result?.messages.map((message) => message.ruleId);

    expect(ruleIds).toStrictEqual(['no-undef']);
  });
  it('runs file-less typescript-eslint rules on JS files', async () => {
    const consumerRules: Linter.RulesRecord = {
      '@typescript-eslint/naming-convention': 'error'
    };
    const consumerConfig: Linter.Config = { rules: consumerRules };
    const withConsumerRule = new ESLint({
      overrideConfigFile: true,
      overrideConfig: [...javascript, consumerConfig]
    });
    const [result] = await withConsumerRule.lintText(
      'export const Bad_Name = 1;\n',
      { filePath: 'x.js' }
    );
    const ruleIds = result?.messages.map((message) => message.ruleId);

    expect(ruleIds).toContain('@typescript-eslint/naming-convention');
  });
  it('keeps JS language options off TS files', async () => {
    const config = (await eslint.calculateConfigForFile(
      'x.ts'
    )) as ESLint.CalculatedConfig;

    expect(globalNames(config)).not.toContain('window');
  });
  it('keeps every rule off TS files', async () => {
    const config = (await eslint.calculateConfigForFile(
      'x.ts'
    )) as ESLint.CalculatedConfig;

    expect(config.rules ?? {}).toStrictEqual({});
  });
});
