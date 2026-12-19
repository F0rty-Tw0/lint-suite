import type { PageId, RulePage } from '../../common/rule-docs.type.ts';
import { PAGES } from '../../pages/pages.const.ts';

export const pageOf = (id: PageId): RulePage => {
  const page = PAGES.find((candidate) => candidate.id === id);

  if (!page) throw new Error(`No page ${id}`);

  return page;
};
