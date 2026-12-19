import { describe, expect, it } from 'vitest';

import type {
  ActiveRule,
  PageId,
  RulePage,
  SampleSetting
} from '../common/rule-docs.type.ts';
import { PAGES } from '../pages/pages.const.ts';
import { activeRulesOf, uncoveredConfigsOf } from './active-rules.ts';

const pageOf = (id: PageId): RulePage => {
  const page = PAGES.find((candidate) => candidate.id === id);

  if (!page) throw new Error(`No page ${id}`);

  return page;
};

const activeRuleOf = async (id: PageId, rule: string): Promise<ActiveRule> => {
  const page = pageOf(id);
  const activeRules = await activeRulesOf(page);
  const activeRule = activeRules.find((active) => active.rule === rule);

  if (!activeRule) throw new Error(`${rule} is off on ${id}`);

  return activeRule;
};

const offIn = (label: string): SampleSetting => {
  const sampleSetting: SampleSetting = { label, setting: null };

  return sampleSetting;
};

describe('FEATURE: active rules', () => {
  describe('GIVEN the pages of the presets', () => {
    it.each<[PageId, number]>([
      ['base', 105],
      ['javascript', 71],
      ['typescript', 147],
      ['angular', 33],
      ['angular-template', 41],
      ['rxjs', 26],
      ['vitest', 28],
      ['playwright', 49],
      ['json', 4],
      ['storybook', 14],
      ['boundaries', 3],
      ['stylelint', 112]
    ])(
      'WHEN the %s rules are read THEN %i rules are on',
      async (id, expected) => {
        const page = pageOf(id);

        const activeRules = await activeRulesOf(page);

        expect(activeRules).toHaveLength(expected);
      }
    );

    it.each(PAGES)(
      'WHEN the $id samples are checked THEN they match every config object',
      async (page) => {
        const uncovered = await uncoveredConfigsOf(page);

        expect(uncovered).toEqual([]);
      }
    );
  });

  describe('GIVEN a page with its first sample only', () => {
    it.each<[PageId, string]>([
      ['boundaries', 'modular-boundaries/dependency-checks'],
      ['stylelint', 'lint-suite/no-unused-classes']
    ])(
      'WHEN the %s samples are checked THEN the unmatched rule %s is listed',
      async (id, rule) => {
        const page = pageOf(id);
        const samples = page.samples.slice(0, 1);

        const uncovered = await uncoveredConfigsOf({ ...page, samples });

        expect(uncovered).toContain(rule);
      }
    );
  });

  describe('GIVEN rules with and without default options', () => {
    it.each<[PageId, string, boolean]>([
      ['base', '@stylistic/arrow-spacing', true],
      ['base', 'max-lines', false],
      ['stylelint', 'lint-suite/bem-pattern', true],
      ['stylelint', 'selector-class-pattern', false]
    ])(
      'WHEN the %s rule %s is read THEN hasDefaultOptions is %s',
      async (id, rule, expected) => {
        const active = await activeRuleOf(id, rule);

        expect(active.hasDefaultOptions).toBe(expected);
      }
    );
  });

  describe('GIVEN a rule with another setting in some samples', () => {
    it('WHEN it is set for one sample only THEN that sample is named', async () => {
      const active = await activeRuleOf(
        'boundaries',
        'modular-boundaries/dependency-checks'
      );

      expect(active.onlyIn).toBe('package.json');
    });

    it.each<[PageId, string, string]>([
      ['boundaries', 'boundaries/dependencies', '*.stories.ts'],
      ['rxjs', '@smarttools/rxjs/no-ignored-subscription', '*.spec.ts']
    ])(
      'WHEN the %s preset turns %s off for %s THEN only that sample is off',
      async (id, rule, label) => {
        const active = await activeRuleOf(id, rule);

        expect(active).toMatchObject({ onlyIn: null, others: [offIn(label)] });
      }
    );
  });

  describe('GIVEN a page with extended configs', () => {
    it('WHEN the stylelint rules are read THEN each belongs to the first config that has it', async () => {
      const page = pageOf('stylelint');

      const activeRules = await activeRulesOf(page);

      const bySection = Map.groupBy(activeRules, ({ section }) => section);
      const sections = [...bySection];
      const sizes = sections.map(([title, rules]) => [title, rules.length]);

      expect(sizes).toHaveLength(4);
      expect(sizes).toEqual(
        expect.arrayContaining([
          ['stylelint-config-standard', 72],
          ['stylelint-config-standard-scss', 37],
          ['stylelint-config-recess-order', 1],
          [null, 2]
        ])
      );
    });

    it('WHEN the preset changes the options of an extended rule THEN the rule stays in its section', async () => {
      const active = await activeRuleOf(
        'boundaries',
        'boundaries/dependencies'
      );

      expect(active.section).toBe('eslint-plugin-boundaries `recommended`');
    });
  });
});
