import { join } from 'node:path';

import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { reportedRuleIds } from './test/utils/reported-rule-ids.spec.util.ts';
import { typescript } from './typescript.ts';

const CALL_RESULT_NAME = 'local/call-result-name';

// The text replaces this file's content; a real path lets `projectService` find a project.
const LINTED_PATH = join(import.meta.dirname, 'typescript-safety.ts');

const SOURCE = `import { computed, DestroyRef, inject, signal, type Signal } from '@angular/core';

type Order = { readonly name: string };
type Card = { readonly order?: () => Order; readonly shown?: Signal<Order> };

declare const getData: () => Order;
declare const find: (id: number) => Order | undefined;
declare const card: Card | undefined;

const shown = signal<Order>({ name: 'Ann' });
const upper = computed(() => ({ name: 'ANN' }));
`;

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: typescript
});

const countReports = async (line: string): Promise<number> => {
  const ruleIds = await reportedRuleIds(eslint, `${SOURCE}\n${line}\n`, LINTED_PATH);

  expect(ruleIds).not.toContain(null);

  const reports = ruleIds.filter((ruleId) => ruleId === CALL_RESULT_NAME);

  return reports.length;
};

describe('FEATURE: call result name in the typescript preset', () => {
  describe('GIVEN a file with type information', () => {
    it.each([
      'export const name = getData().name;',
      'export const name = card?.order?.().name;',
      'export const name = find(1)?.name;',
      'export const register = inject(DestroyRef).onDestroy(() => undefined);'
    ])('WHEN a call result has no name in %s THEN it is reported once', async (line) => {
      const reports = await countReports(line);

      expect(reports).toBe(1);
    });

    it.each([
      'export const name = shown().name;',
      'export const name = upper().name;',
      'export const name = card?.shown?.().name;',
      'export const { name } = getData();'
    ])('WHEN a signal is read or the result is destructured in %s THEN it is not reported', async (line) => {
      const reports = await countReports(line);

      expect(reports).toBe(0);
    });
  });
});
