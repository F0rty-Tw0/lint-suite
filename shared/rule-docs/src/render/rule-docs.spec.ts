import { describe, expect, it } from 'vitest';

import type { RuleExample, RuleExamples } from '../common/rule-docs.type.ts';
import { PAGES } from '../pages/pages.const.ts';
import { RULE_EXAMPLE_STUB } from '../test/stubs/rule-docs.stub.ts';
import { renderRuleDocs } from './rule-docs.ts';

const SHARED_RULE = 'no-irregular-whitespace';

const NO_EXAMPLES: RuleExamples = { eslint: [], stylelint: [] };

describe('FEATURE: rule docs', () => {
  describe('GIVEN the pages of the presets', () => {
    it('WHEN there are no examples THEN every page and the index are written', async () => {
      const docs = await renderRuleDocs(NO_EXAMPLES);

      const files = Array.from(docs.keys());
      const pageFiles = PAGES.map(({ id }) => `${id}.md`);

      expect(files).toStrictEqual([...pageFiles, 'README.md']);
    });

    it('WHEN there are no examples THEN a later page still has its short entries', async () => {
      const docs = await renderRuleDocs(NO_EXAMPLES);

      const typescript = docs.get('typescript.md');

      expect(typescript).toContain(
        `[Full entry on the JavaScript page](javascript.md#${SHARED_RULE})`
      );
    });

    it('WHEN both linters have a rule of one name THEN each has its own full entry', async () => {
      const example: RuleExample = {
        ...RULE_EXAMPLE_STUB,
        rule: SHARED_RULE,
        summary: 'For ESLint.'
      };
      const other: RuleExample = { ...example, summary: 'For Stylelint.' };

      const docs = await renderRuleDocs({
        eslint: [example],
        stylelint: [other]
      });

      const written = Array.from(docs);
      const withSummary = written.filter(([, text]) =>
        text.includes('\n\nFor ')
      );
      const files = withSummary.map(([file]) => file);

      expect(files).toStrictEqual(['javascript.md', 'stylelint.md']);
      expect(docs.get('stylelint.md')).toContain('For Stylelint.');
    });
  });
});
