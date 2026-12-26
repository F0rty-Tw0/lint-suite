import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { base } from './base.ts';
import { calculatedConfig } from './test/utils/calculated-config.spec.util.ts';
import { reportedRuleIds } from './test/utils/reported-rule-ids.spec.util.ts';

const NO_UNLIMITED_DISABLE = '@eslint-community/eslint-comments/no-unlimited-disable';
const REQUIRE_DESCRIPTION = '@eslint-community/eslint-comments/require-description';

const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: base });

describe('basePractices', () => {
  it.each(['x.js', 'x.ts', 'x.spec.ts'])('checks the disable comments in %s', async (file) => {
    const config = await calculatedConfig(eslint, file);

    expect(config.rules?.[NO_UNLIMITED_DISABLE]).toStrictEqual([2]);
    expect(config.rules?.[REQUIRE_DESCRIPTION]).toStrictEqual([2, { ignore: ['eslint-enable', 'exported', 'global', 'globals'] }]);
  });

  it('reports a blanket disable comment that hides every rule', async () => {
    const ruleIds = await reportedRuleIds(eslint, '/* eslint-disable */\nalert(1);\n', 'x.js');

    expect(ruleIds).toContain(NO_UNLIMITED_DISABLE);
    expect(ruleIds).toContain(REQUIRE_DESCRIPTION);
  });

  it('reports a disable comment without a reason', async () => {
    const ruleIds = await reportedRuleIds(eslint, '// eslint-disable-next-line no-alert\nalert(1);\n', 'x.js');

    expect(ruleIds).toContain(REQUIRE_DESCRIPTION);
    expect(ruleIds).not.toContain(NO_UNLIMITED_DISABLE);
  });

  it('reports a comment that turns a rule off without a reason', async () => {
    const ruleIds = await reportedRuleIds(eslint, '/* eslint no-alert: "off" */\nalert(1);\n', 'x.js');

    expect(ruleIds).toContain(REQUIRE_DESCRIPTION);
  });

  it.each(['/* global FOO */', '/* globals FOO */', '/* exported FOO */'])('allows %s without a reason', async (comment) => {
    const ruleIds = await reportedRuleIds(eslint, `${comment}\n`, 'x.js');

    expect(ruleIds).not.toContain(REQUIRE_DESCRIPTION);
  });

  it('allows a disable comment with a rule and a reason, and an enable comment without a reason', async () => {
    const code = '/* eslint-disable no-alert -- the demo needs it */\nalert(1);\n/* eslint-enable no-alert */\n';
    const ruleIds = await reportedRuleIds(eslint, code, 'x.js');

    expect(ruleIds).not.toContain(REQUIRE_DESCRIPTION);
    expect(ruleIds).not.toContain(NO_UNLIMITED_DISABLE);
  });
});
