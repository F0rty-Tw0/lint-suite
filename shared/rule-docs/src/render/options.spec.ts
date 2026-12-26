import { describe, expect, it } from 'vitest';

import type { ActiveRule, RulePage, RuleSetting, SampleSetting } from '../common/rule-docs.type.ts';
import { ACTIVE_RULE_STUB, RULE_PAGE_STUB, RULE_SETTING_STUB } from '../test/stubs/rule-docs.stub.ts';
import { renderSetting } from './options.ts';

const message = (): string => 'text';

const onlyFunction = { message };
const onlyFunctions = [message];
const mixedList = [onlyFunction, 'a'];
const cleanList = ['a'];

const blockOf = (options: unknown[]): string => {
  const json = JSON.stringify(options, null, 2);

  return `\`\`\`json\n${json}\n\`\`\``;
};

const activeWith = (options: unknown[]): ActiveRule => {
  const setting: RuleSetting = { ...RULE_SETTING_STUB, options };
  const active: ActiveRule = { ...ACTIVE_RULE_STUB, setting };

  return active;
};

describe('FEATURE: rule options', () => {
  describe('GIVEN options that hold functions', () => {
    it.each<[string, unknown[], unknown[]]>([
      ['an object', ['a', { message }], ['a']],
      ['a nested object', [{ max: 1, deep: onlyFunction }], [{ max: 1 }]],
      ['a nested array', [{ max: 1, list: onlyFunctions }], [{ max: 1 }]],
      ['an object in an array', [{ list: mixedList }], [{ list: cleanList }]]
    ])('WHEN %s held only functions THEN it is left out', (_name, options, expected) => {
      const parts = renderSetting(activeWith(options), RULE_PAGE_STUB);

      expect(parts).toStrictEqual(['**Error**', '**Options**', blockOf(expected)]);
    });

    it('WHEN nothing else is left THEN there is no options block', () => {
      const active = activeWith([{ message }]);

      const parts = renderSetting(active, RULE_PAGE_STUB);

      expect(parts).toStrictEqual(['**Error**']);
    });
  });

  describe('GIVEN options that the preset set empty', () => {
    it('WHEN they are rendered THEN they stay', () => {
      const options = [{ customGroups: [], groups: {}, none: null }, {}, []];

      const parts = renderSetting(activeWith(options), RULE_PAGE_STUB);

      expect(parts).toStrictEqual(['**Error**', '**Options**', blockOf(options)]);
    });
  });

  describe('GIVEN another sample with nothing to print', () => {
    it.each<[string, unknown[]]>([
      ['no options', []],
      ['only functions', [{ message }]]
    ])('WHEN it has %s THEN it is named without a block', (_name, options) => {
      const { setting } = activeWith(options);
      const main = activeWith(['a']);
      const others: SampleSetting[] = [{ label: '*.spec.ts', setting }];
      const active: ActiveRule = { ...main, others };

      const parts = renderSetting(active, RULE_PAGE_STUB);

      expect(parts).toStrictEqual(['**Error**', 'Other options in `*.spec.ts`', '**Options**', blockOf(['a'])]);
    });
  });

  describe('GIVEN short options that differ between samples', () => {
    const source = 'packages/a/src/b.ts';
    const link = `See [\`${source}\`](https://github.com/F0rty-Tw0/lint-suite/blob/master/${source})`;

    it('WHEN the page names the source THEN one link stands for all of them', () => {
      const main = activeWith(['a']);
      const others: SampleSetting[] = [
        { label: '*.b.ts', setting: activeWith(['b']).setting },
        { label: '*.c.ts', setting: activeWith(['c']).setting }
      ];
      const active: ActiveRule = { ...main, others };
      const longOptionSources = { [active.rule]: source };
      const page: RulePage = { ...RULE_PAGE_STUB, longOptionSources };

      const parts = renderSetting(active, page);

      expect(parts).toStrictEqual(['**Error**', 'Other options in `*.b.ts`, `*.c.ts`', link, '**Options**', link]);
    });
  });

  describe('GIVEN the primary option true and a secondary function', () => {
    const active = activeWith([true, { message }]);

    it('WHEN it is a Stylelint rule THEN there is no options block', () => {
      const preset: RulePage['preset'] = { linter: 'stylelint', config: {} };
      const page: RulePage = { ...RULE_PAGE_STUB, preset };

      const parts = renderSetting(active, page);

      expect(parts).toStrictEqual(['**Error**']);
    });

    it('WHEN it is an ESLint rule THEN the option is shown', () => {
      const parts = renderSetting(active, RULE_PAGE_STUB);

      expect(parts).toStrictEqual(['**Error**', '**Options**', blockOf([true])]);
    });
  });
});
