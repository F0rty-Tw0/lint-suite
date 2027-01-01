import { join } from 'node:path';

import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { boundaries } from './boundaries.ts';

const FILE = 'libs/orders/src/lib/ui/order-card.js';

const CODE = `import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Button } from '@shop/ui';

export const parts = [HttpClient, Router, Button];
`;

/** A consumer forbids an import of its own. An entry of the same rule replaces an earlier one, so the presets may not share it. */
const screenPattern = { regex: '^@shop/ui$', message: 'This library knows no screen.' };

const screenBan: Linter.RuleEntry = ['error', { patterns: [screenPattern] }];
const ownRules: Linter.RulesRecord = { 'no-restricted-imports': screenBan };
const ownBan: Linter.Config = { files: ['**/*.js'], rules: ownRules };

const dependencies = { '@angular/common': '*', '@angular/router': '*', '@shop/ui': '*' };
const manifest = { name: '@shop/orders', dependencies };

const { directory: workspace, dispose } = writeTempWorkspace({
  'pnpm-workspace.yaml': "packages:\n  - 'libs/*'\n",
  'libs/orders/package.json': JSON.stringify(manifest),
  [FILE]: CODE
});

afterAll(() => {
  dispose();
});

describe('FEATURE: import bans of a consumer beside the boundaries preset', () => {
  describe('GIVEN a file in ui/ that breaks a ban of the consumer and two of the preset', () => {
    let reports: string[] = [];

    beforeAll(async () => {
      const eslint = new ESLint({ cwd: workspace, overrideConfigFile: true, overrideConfig: [...boundaries, ownBan] });
      const [result] = await eslint.lintFiles([join(workspace, FILE)]);
      const messages = result?.messages ?? [];
      const importMessages = messages.filter(({ line }) => line <= 3);

      reports = importMessages.map(({ line, ruleId }) => `${line} ${ruleId}`);
    });

    it('WHEN it is linted THEN no ban replaces another', () => {
      expect(reports).toStrictEqual([
        '1 @typescript-eslint/no-restricted-imports',
        '2 local/layer-packages',
        '3 no-restricted-imports'
      ]);
    });
  });
});
