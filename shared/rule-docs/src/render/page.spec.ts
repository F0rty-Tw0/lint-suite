import { describe, expect, it } from 'vitest';

import type { PageEntry } from '../common/rule-docs.type.ts';
import { PAGES } from '../pages/pages.const.ts';
import { activeRulesOf } from '../rules/active-rules.ts';
import { RULE_PAGE_STUB } from '../test/stubs/rule-docs.stub.ts';
import { ruleAnchor } from './entry.ts';
import { renderPage } from './page.ts';

const entryOf = (rule: string, section: string | null): PageEntry => {
  const entry: PageEntry = { rule, section, text: `### \`${rule}\`` };

  return entry;
};

const headingsOf = (markdown: string): string[] => {
  const headings = markdown.matchAll(/^#+ (.+)$/gmu);

  return Array.from(headings, ([, heading = '']) => heading);
};

describe('FEATURE: rule page', () => {
  describe('GIVEN rules from the preset and from extended configs', () => {
    const entries = [
      entryOf('z/second', 'second'),
      entryOf('b/first', 'first'),
      entryOf('a/first', 'first'),
      entryOf('eqeqeq', null),
      entryOf('@stylistic/semi', null),
      entryOf('modular-boundaries/a', null),
      entryOf('local/b', null),
      entryOf('lint-suite-rxjs/c', null)
    ];

    it('WHEN the page is rendered THEN own rules come first and sections follow in order', () => {
      const markdown = renderPage(
        RULE_PAGE_STUB,
        ['first', 'empty', 'second'],
        entries
      );

      expect(headingsOf(markdown)).toStrictEqual([
        'JSON',
        'Rules added by lint-suite',
        '`lint-suite-rxjs/c`',
        '`local/b`',
        '`modular-boundaries/a`',
        '`@stylistic/semi`',
        '`eqeqeq`',
        'From first',
        '`a/first`',
        '`b/first`',
        'From second',
        '`z/second`'
      ]);
    });

    it('WHEN the page is rendered THEN its top has the source, the intro and the section links', () => {
      const markdown = renderPage(RULE_PAGE_STUB, ['first'], entries);

      const expected = [
        '# JSON',
        '<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->',
        'This preset checks `.json` files.',
        '- [Rules added by lint-suite](#rules-added-by-lint-suite)\n- [From first](#from-first)'
      ];
      const [top] = markdown.split('\n\n## ');

      expect(top).toBe(expected.join('\n\n'));
    });

    it('WHEN the page has no entries THEN only its top is written', () => {
      const markdown = renderPage(RULE_PAGE_STUB, ['first'], []);

      expect(markdown).not.toMatch(/^## |^- /mu);
    });
  });

  describe('GIVEN the pages of the presets', () => {
    it.each(PAGES)(
      'WHEN the $id page has every rule THEN its anchors are unique',
      async (page) => {
        const activeRules = await activeRulesOf(page);
        const extended = await page.extended();
        const titles = extended.map(({ title }) => title);
        const entries = activeRules.map(({ rule, section }) =>
          entryOf(rule, section)
        );

        const markdown = renderPage(page, titles, entries);

        const anchors = headingsOf(markdown).map(ruleAnchor);
        const unique = new Set(anchors);

        expect(anchors).toHaveLength(unique.size);
      }
    );
  });
});
