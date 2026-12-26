import { describe, expect, it } from 'vitest';

import { messages } from './no-commented-out-code.ts';
import { lintCode, reportedTexts } from './test/utils/lint-code.spec.util.ts';

const RULE = '.order { gap: 1px; }';

const PROSE = [
  '// The gap of the order',
  '// order: (id, price, count)',
  '// The gap of the order;',
  '// note: keep this;',
  '// hint: keep this;',
  '// name: id, price;',
  '// follow-up: remove this;',
  '// see-also: the other file;',
  '// color: inherited from the theme;',
  '// top: see the header;',
  '// order: first comes the title;',
  '// z-index: must be above the dialog;',
  '// position: sticky does not work here;',
  '// $gap: see the theme;',
  '// Note: keep this;',
  '// TODO: remove this;',
  '// Default: 1px;',
  '// Wrong: .order {}',
  '// use .order {…}',
  '// the .order { } block',
  '// .order',
  '// .order {}',
  '// .order { }',
  '// { gap: 1px; }',
  '// https://example.com/order;',
  '// #region order',
  '// ----------;',
  '//',
  '// see below;',
  '// 1px + 2px;',
  '// @see .order;',
  '// @todo rename;',
  '// @media',
  '/* The gap of the order */',
  '/* stylelint-disable-next-line color-named -- see the order; */',
  '/*! Copyright 2026 Books Inc.; */',
  '/*! gap: 1px; */',
  '/// @example\n/// gap: 1px;',
  '/** gap: 1px; */',
  '/**\n * gap: 1px;\n */',
  '.order { gap: 1px; } // gap: 2px',
  '.order {\n  gap: 1px; // was: 2px;\n}',
  '.order {\n  gap: 1px; // margin: 1px;\n}'
];

const CODE = [
  '// gap: 1px;',
  '//gap: 1px;',
  '// right: 1px;',
  '// line-height: 1;',
  '// font: italic bold small-caps serif;',
  '// flex-flow: row wrap;',
  "// content: 'see the header';",
  '// background: url(the.png);',
  '// will-change: transform, opacity;',
  '// --order-gap: 1px;',
  '// $gap: 1px;',
  '// $gap: 1px !default;',
  '// -webkit-line-clamp: 2;',
  '// #{$side}: 1px;',
  '// .order { gap: 1px; }',
  '// .order {\n//   gap: 1px;\n// }',
  '// .order {\n//   &__name { gap: 1px; }\n// }',
  '// &:hover { gap: 1px; }',
  '// a, button { gap: 1px; }',
  '// ul li { gap: 1px; }',
  '// gap: 1px;\n// margin: 1px;',
  '// @include order;',
  '// @include order(1px);',
  "// @use 'order';",
  "// @import 'order';",
  '// @extend %order;',
  '// @media (width > 1px) { .order { gap: 1px; } }',
  '// @if $isOpen { gap: 1px; }',
  '// @mixin order { gap: 1px; }',
  '// @return $gap;',
  '/* gap: 1px; */',
  '/*\n  .order { gap: 1px; }\n*/',
  '/*\n * gap: 1px;\n * margin: 1px;\n */'
];

describe('FEATURE: no-commented-out-code', () => {
  describe('GIVEN a comment that holds words', () => {
    it.each(PROSE)('WHEN the comment is %j THEN nothing is reported', async (comment) => {
      const texts = await reportedTexts(`${RULE}\n${comment}`);

      expect(texts).toStrictEqual([]);
    });
  });

  describe('GIVEN a comment that holds code', () => {
    it.each(CODE)('WHEN the comment is %j THEN it is reported once', async (comment) => {
      const texts = await reportedTexts(`${RULE}\n${comment}`);

      expect(texts).toStrictEqual([messages.rejected]);
    });

    it('WHEN it sits inside a rule THEN it is reported from its first to its last line', async () => {
      const code = '.order {\n  margin: 1px;\n  // gap: 1px;\n  // gap: 2px;\n}';

      const { warnings } = await lintCode(code);

      const problem: unknown = expect.objectContaining({ line: 3, column: 3, endLine: 4, endColumn: 15 });

      expect(warnings).toStrictEqual([problem]);
    });

    it('WHEN an empty line splits a rule THEN the whole rule is reported once', async () => {
      const code = `${RULE}\n// .total {\n//   gap: 1px;\n\n//   margin: 1px;\n// }`;

      const { warnings } = await lintCode(code);

      const problem: unknown = expect.objectContaining({ line: 2, endLine: 6 });

      expect(warnings).toStrictEqual([problem]);
    });

    it('WHEN words separate two of them THEN both are reported', async () => {
      const code = `${RULE}\n// gap: 1px;\n\n// The margin\n\n// margin: 1px;`;

      const { warnings } = await lintCode(code);

      expect(warnings.map(({ line }) => line)).toStrictEqual([2, 6]);
    });

    it('WHEN a comment behind code sits above it THEN only the comment below is reported', async () => {
      const code = '.order {\n  gap: 1px; // the gap\n  // margin: 1px;\n}';

      const { warnings } = await lintCode(code);

      expect(warnings.map(({ line }) => line)).toStrictEqual([3]);
    });
  });

  describe('GIVEN a stylesheet with only comments', () => {
    it.each(['// The styles of the order', '/* The styles */\n\n// of the order', '// gap: 1px;', '/// The order', '/* */'])(
      'WHEN the stylesheet is %j THEN the stylesheet is reported once',
      async (code) => {
        const texts = await reportedTexts(code);

        expect(texts).toStrictEqual([messages.rejectedStylesheet]);
      }
    );
  });

  describe('GIVEN a stylesheet with nothing to report', () => {
    it.each(['', '\n', "@use 'order';", `// The order\n${RULE}`])(
      'WHEN the stylesheet is %j THEN nothing is reported',
      async (code) => {
        const texts = await reportedTexts(code);

        expect(texts).toStrictEqual([]);
      }
    );
  });

  describe('GIVEN an invalid setting', () => {
    it('WHEN the primary option is a word THEN the option is invalid', async () => {
      const { invalidOptionWarnings } = await lintCode(RULE, 'always');

      expect(invalidOptionWarnings).toHaveLength(1);
    });
  });
});
