import { join } from 'node:path';

import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { reportedRuleIds } from './test/utils/reported-rule-ids.spec.util.ts';
import { typescript } from './typescript.ts';

const RESTRICTED_SYNTAX = 'no-restricted-syntax';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: typescript
});

// The text replaces this file's content; a real path lets `projectService` find a project.
const lintedPath = join(import.meta.dirname, 'typescript-safety.ts');

const countReports = async (code: string): Promise<number> => {
  const ruleIds = await reportedRuleIds(eslint, `${code}\n`, lintedPath);

  expect(ruleIds).not.toContain(null);

  return ruleIds.filter((ruleId) => ruleId === RESTRICTED_SYNTAX).length;
};

describe('FEATURE: derived types have a name', () => {
  describe('GIVEN the preset typescript', () => {
    it.each([
      'let timer: ReturnType<typeof setInterval>;',
      "let create: ReturnType<Definition['create']>;",
      'const config: typeof baseConfig = [];',
      'const load = vi.fn<typeof fetch>();',
      'const original = importOriginal<typeof orders>();',
      'let first: Parameters<typeof fetch>[0];',
      'const read = (name: (typeof NAMES)[number]): string => name;',
      "let core: typeof import('./core.ts');",
      'const isFirst = (name: unknown): name is typeof FIRST => name === FIRST;',
      'let harness: ReturnType<typeof orderHarnessMock>;',
      'type Box = { readonly timer: ReturnType<typeof setTimeout> };',
      'type Box = { start(timer: ReturnType<typeof setTimeout>): void };',
      'type Box = { [name: string]: typeof FIRST };',
      'type Box = { read: (name: typeof FIRST) => void };',
      'interface Box { timer: typeof start }',
      'class Box { private timer: ReturnType<typeof setTimeout> | undefined; }'
    ])('WHEN a type is derived inline in %s THEN it is reported once', async (code) => {
      const reports = await countReports(code);

      expect(reports).toBe(1);
    });

    it.each([
      'type Timer = ReturnType<typeof setTimeout>;',
      'type Name = (typeof NAMES)[number];',
      'type Key = keyof typeof LABELS;',
      'type Order = z.infer<typeof orderSchema>;',
      'type Harness = ReturnType<typeof orderHarnessMock>;',
      'type Started = ReturnType<typeof start> & { readonly id: string };',
      'type Labels = { [Key in keyof typeof LABELS]: string };',
      'type Read = (name: typeof FIRST) => void;'
    ])('WHEN a type alias names the type in %s THEN it is not reported', async (code) => {
      const reports = await countReports(code);

      expect(reports).toBe(0);
    });

    it.each([
      'const meta: Meta<typeof Button> = {};',
      'const meta = {} satisfies Meta<typeof Button>;',
      "if (typeof value === 'string') read();"
    ])('WHEN the code is %s THEN it is not reported', async (code) => {
      const reports = await countReports(code);

      expect(reports).toBe(0);
    });
  });
});
