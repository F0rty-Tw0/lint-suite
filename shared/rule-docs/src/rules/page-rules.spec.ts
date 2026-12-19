import { describe, expect, it } from 'vitest';

import type { PageId } from '../common/rule-docs.type.ts';
import { readPageRules } from './page-rules.ts';

const ownersOf = async (rule: string): Promise<[PageId, PageId][]> => {
  const pages = await readPageRules();

  return pages.flatMap(({ page, rules }) => {
    const owned = rules.filter(({ active }) => active.rule === rule);

    return owned.map(({ owner }): [PageId, PageId] => [page.id, owner.id]);
  });
};

describe('FEATURE: page rules', () => {
  describe('GIVEN the pages of the presets', () => {
    it('WHEN a rule is on for several pages THEN the first page of its linter owns it', async () => {
      const owners = await ownersOf('no-irregular-whitespace');

      expect(owners).toStrictEqual([
        ['javascript', 'javascript'],
        ['typescript', 'javascript'],
        ['stylelint', 'stylelint']
      ]);
    });
  });
});
