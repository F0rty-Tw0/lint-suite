import { describe, expect, it } from 'vitest';

import { messages } from './bem-pattern.ts';
import type { RuleOptions } from './common/bem-pattern.type.ts';
import {
  lintStylesheet,
  reportedTexts
} from './test/utils/lint-stylesheet.spec.util.ts';

const rejectedTexts = (compounds: string[], block = 'table'): string[] => {
  return compounds.map((each) => messages.rejectedSelector(each, block));
};

describe('FEATURE: bem-pattern selectors', () => {
  describe('GIVEN default options and names of the block', () => {
    it.each([
      '.table',
      '.table__row--active',
      '.table_active',
      '.table--a--b',
      ':host',
      ':root',
      '::before',
      ':host[disabled]',
      ':host(.card)',
      ':host-context(.card)',
      ':host .table__row',
      '.table:not(.card)',
      '.table[disabled]',
      '.table.table--big',
      '.table__row.table__row--active'
    ])('WHEN the selector is %s THEN nothing is reported', async (selector) => {
      const texts = await reportedTexts(`${selector} {}`);

      expect(texts).toStrictEqual([]);
    });
  });

  describe('GIVEN default options and names outside the block that are allowed', () => {
    it.each(['.table.is-open', '.table .has-x', '.js-hook'])(
      'WHEN the ignored class is in %s THEN nothing is reported',
      async (selector) => {
        const texts = await reportedTexts(`${selector} {}`);

        expect(texts).toStrictEqual([]);
      }
    );

    it.each([
      '::ng-deep .mat-icon',
      '.table ::ng-deep .mat-icon',
      '.table /deep/ .card',
      '.table >>> .card'
    ])(
      'WHEN the class is behind the boundary of %s THEN nothing is reported',
      async (selector) => {
        const texts = await reportedTexts(`${selector} {}`);

        expect(texts).toStrictEqual([]);
      }
    );
  });

  describe('GIVEN default options and one name outside the block', () => {
    it.each([
      ['.card', '.card'],
      ['.table-row', '.table-row'],
      ['.table--a--b--c', '.table--a--b--c'],
      ['.-table', '.-table'],
      ['.sng-table', '.sng-table'],
      ['table', 'table'],
      ['*', '*'],
      ['#x', '#x'],
      ['button.table', 'button.table'],
      ['[disabled]', '[disabled]'],
      ['[disabled]:hover', '[disabled]'],
      ['.table tr', 'tr'],
      [':host tr', 'tr'],
      [':host .card', '.card'],
      ['.table:hover .card', '.card'],
      ['.table > .card', '.card'],
      ['.table + .card', '.card'],
      ['.table ~ .card', '.card'],
      [':host.card', '.card'],
      ['.card::ng-deep .x', '.card'],
      ['.card, .card::before', '.card']
    ])(
      'WHEN the selector is %s THEN %s is reported once',
      async (selector, compound) => {
        const texts = await reportedTexts(`${selector} {}`);

        expect(texts).toStrictEqual(rejectedTexts([compound]));
      }
    );
  });

  describe('GIVEN nested rules', () => {
    it.each([
      ['.table { .card {} }', ['.card']],
      ['.table { &__row {} &--big {} &-row {} }', ['.table-row']],
      [
        '.table { @media print { &__row {} } @include mq { .card {} } }',
        ['.card']
      ],
      ['.card { .other {} }', ['.card', '.other']],
      ['.a, .b { .card {} }', ['.a', '.b', '.card']]
    ])('WHEN the code is %s THEN %j is reported', async (code, compounds) => {
      const texts = await reportedTexts(code);

      expect(texts).toStrictEqual(rejectedTexts(compounds));
    });

    it('WHEN only the inner rule has a declaration THEN the outer rule is reported once', async () => {
      const code = '.card {\n  &:hover {\n    color: red;\n  }\n}';

      const result = await lintStylesheet({ code, settings: true });

      const [text] = rejectedTexts(['.card']);
      const problem: unknown = expect.objectContaining({ line: 1, text });

      expect(result.warnings).toStrictEqual([problem]);
    });

    it('WHEN the nested selector follows @at-root THEN nothing is reported', async () => {
      const texts = await reportedTexts('.table { @at-root .card {} }');

      expect(texts).toStrictEqual([]);
    });
  });

  describe('GIVEN names that are only known after compilation', () => {
    it.each([
      '.table__row-#{$i} {}',
      '.card.table__row-#{$i} {}',
      '.card[data-#{$name}] {}',
      '%base {}',
      '.card%base {}',
      '@mixin m { &__row {} }'
    ])('WHEN the code is %s THEN nothing is reported', async (code) => {
      const texts = await reportedTexts(code);

      expect(texts).toStrictEqual([]);
    });

    it.each([
      '.card .table__row-#{$i} {}',
      '.card:nth-child(#{$n}) {}',
      '@mixin m { & .card {} }'
    ])('WHEN the code is %s THEN .card is reported', async (code) => {
      const texts = await reportedTexts(code);

      expect(texts).toStrictEqual(rejectedTexts(['.card']));
    });
  });

  describe('GIVEN rules whose selectors cannot be judged', () => {
    it.each([
      '@keyframes spin { from {} 50% {} to {} }',
      '@-webkit-keyframes spin { from {} }',
      '@keyframes fade { entry 0% {} exit 100% {} }',
      '@include keyframes(spin) { from {} to {} }',
      '@include keyframes(spin) { FROM, 12.5% {} .5%, to {} }',
      '.table { @include keyframes(spin) { from {} to {} } }',
      '.card[] {}'
    ])('WHEN the code is %s THEN nothing is reported', async (code) => {
      const texts = await reportedTexts(code);

      expect(texts).toStrictEqual([]);
    });
  });

  describe('GIVEN an element name beside a keyframe step', () => {
    it('WHEN they share a selector list THEN the rule is checked', async () => {
      const texts = await reportedTexts('from, tr {}');

      expect(texts).toStrictEqual(rejectedTexts(['from', 'tr']));
    });
  });

  describe('GIVEN a file name with a capital letter', () => {
    it('WHEN the case of a class differs THEN only that class is reported', async () => {
      const code = '.Table {} .table {}';

      const texts = await reportedTexts(code, {}, 'Table.component.scss');

      expect(texts).toStrictEqual(rejectedTexts(['.table'], 'Table'));
    });
  });

  describe('GIVEN two prefixes', () => {
    const options: RuleOptions = { prefixes: ['sng', 'my-lib'] };

    it.each(['.table', '.sng-table__row', '.my-lib-table--big'])(
      'WHEN the selector is %s THEN nothing is reported',
      async (selector) => {
        const texts = await reportedTexts(`${selector} {}`, options);

        expect(texts).toStrictEqual([]);
      }
    );

    it.each(['.sng-button', '.sngtable', '.sng-my-lib-table'])(
      'WHEN the selector is %s THEN it is reported',
      async (selector) => {
        const texts = await reportedTexts(`${selector} {}`, options);

        expect(texts).toStrictEqual(rejectedTexts([selector]));
      }
    );

    it('WHEN a class matches a default ignore pattern THEN nothing is reported', async () => {
      const texts = await reportedTexts('.table.is-open {}', {
        prefixes: ['sng']
      });

      expect(texts).toStrictEqual([]);
    });
  });

  describe('GIVEN ignoreClassPatterns', () => {
    const options: RuleOptions = { ignoreClassPatterns: ['^mat-'] };

    it('WHEN a class matches THEN nothing is reported', async () => {
      const texts = await reportedTexts('.table .mat-icon {}', options);

      expect(texts).toStrictEqual([]);
    });

    it('WHEN a class matches only the replaced default THEN it is reported', async () => {
      const texts = await reportedTexts('.table.is-open {}', options);

      expect(texts).toStrictEqual(rejectedTexts(['.table.is-open']));
    });
  });
});
