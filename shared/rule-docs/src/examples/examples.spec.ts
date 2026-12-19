import { beforeAll, describe, expect, it } from 'vitest';

import type {
  ExampleReport,
  RuleExample,
  RulePage
} from '../common/rule-docs.type.ts';
import { lintExamples } from '../lint/lint-examples.ts';
import { PAGES } from '../pages/pages.const.ts';
import { ownedRulesOf } from '../test/utils/owned-rules.spec.util.ts';
import { RULE_EXAMPLES } from './index.ts';

const examplesOf = async (page: RulePage): Promise<RuleExample[]> => {
  const owned = await ownedRulesOf(page);
  const names = new Set(owned.map(({ rule }) => rule));

  return RULE_EXAMPLES[page.preset.linter].filter(({ rule }) =>
    names.has(rule)
  );
};

const wrongProblemOf = (report: ExampleReport): string | null => {
  const { ownReports, messages } = report;

  if (ownReports > 0) return null;

  if (messages.length === 0) return 'reported nothing';

  return `reported only other rules: ${messages.join('; ')}`;
};

const rightProblemOf = (report: ExampleReport): string | null => {
  const { rule, ownReports, messages } = report;

  if (ownReports === 0) return null;

  const own = messages.filter((message) => message.startsWith(`${rule}: `));

  return `reported ${own.join('; ')}`;
};

const problemOf = (report: ExampleReport): string | null => {
  const { side, hasParseError, messages } = report;

  if (hasParseError) return `does not parse: ${messages.join('; ')}`;

  if (side === 'wrong') return wrongProblemOf(report);

  return rightProblemOf(report);
};

const failureOf = (report: ExampleReport): string[] => {
  const problem = problemOf(report);

  if (problem === null) return [];

  return [`${report.rule} ${report.side}: ${problem}`];
};

describe('FEATURE: example behavior', () => {
  describe.each(PAGES)('GIVEN the $id page', (page) => {
    let examples: RuleExample[] = [];
    let reports: ExampleReport[] = [];

    // One run for both cases: linting changes the working directory, and a second run could read cached templates.
    beforeAll(async () => {
      examples = await examplesOf(page);
      reports = await lintExamples(page, examples);
    });

    it('WHEN its examples are linted THEN only Wrong reports its own rule', () => {
      const tested = examples.filter(({ untested }) => !untested);
      const names = new Set(tested.map(({ rule }) => rule));
      const own = reports.filter(({ rule }) => names.has(rule));

      const failures = own.flatMap(failureOf);

      expect(failures, 'examples that do not behave').toStrictEqual([]);
    });

    it('WHEN its untested examples are linted THEN each of them fails', () => {
      const untested = examples.filter((example) => example.untested);
      const names = untested.map(({ rule }) => rule);
      const failing = reports.filter((report) => failureOf(report).length > 0);
      const failingNames = new Set(failing.map(({ rule }) => rule));

      const stale = names.filter((rule) => !failingNames.has(rule));

      expect(stale, 'untested examples that pass').toStrictEqual([]);
    });
  });
});
