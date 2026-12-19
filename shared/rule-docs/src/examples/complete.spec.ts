import { describe, expect, it } from 'vitest';

import type {
  ActiveRule,
  PageRules,
  RuleExample,
  RuleExamples
} from '../common/rule-docs.type.ts';
import { PAGES } from '../pages/pages.const.ts';
import { readPageRules } from '../rules/page-rules.ts';
import { ownedRulesOf } from '../test/utils/owned-rules.spec.util.ts';
import { RULE_EXAMPLES } from './index.ts';

type LinterName = keyof RuleExamples;

const LINTERS: LinterName[] = ['eslint', 'stylelint'];

const namedByLinter = (rulesOf: (linter: LinterName) => string[]): string[] => {
  return LINTERS.flatMap((linter) =>
    rulesOf(linter).map((rule) => `${linter} ${rule}`)
  );
};

const hasSentence = (active: ActiveRule, example: RuleExample): boolean => {
  const sentence = example.summary ?? active.description;

  return Boolean(sentence);
};

const missingOf = (active: ActiveRule, examples: RuleExample[]): string[] => {
  const { rule } = active;
  const example = examples.find((candidate) => candidate.rule === rule);

  if (!example) return [rule];

  const isDescribed = hasSentence(active, example);

  if (!isDescribed) return [`${rule} (no summary)`];

  return [];
};

const activeNames = (pages: PageRules[], linter: LinterName): Set<string> => {
  const own = pages.filter(({ page }) => page.preset.linter === linter);
  const rules = own.flatMap((pageRules) => pageRules.rules);

  return new Set(rules.map(({ active }) => active.rule));
};

describe('FEATURE: complete examples', () => {
  describe('GIVEN the rules that are on', () => {
    it.each(PAGES)(
      'WHEN the $id page is read THEN each of its full entries has an example',
      async (page) => {
        const examples = RULE_EXAMPLES[page.preset.linter];
        const owned = await ownedRulesOf(page);

        const missing = owned.flatMap((active) => missingOf(active, examples));

        expect(missing, 'rules without an example').toStrictEqual([]);
      }
    );

    it('WHEN the examples are read THEN none is for a rule that is off', async () => {
      const pages = await readPageRules();

      const inactive = namedByLinter((linter) => {
        const active = activeNames(pages, linter);
        const rules = RULE_EXAMPLES[linter].map(({ rule }) => rule);

        return rules.filter((rule) => !active.has(rule));
      });

      expect(inactive, 'examples for rules that are off').toStrictEqual([]);
    });

    it('WHEN the examples are read THEN no rule has two', () => {
      const repeated = namedByLinter((linter) => {
        const rules = RULE_EXAMPLES[linter].map(({ rule }) => rule);

        return rules.filter((rule, index) => rules.indexOf(rule) !== index);
      });

      expect(repeated, 'rules with two examples').toStrictEqual([]);
    });
  });
});
