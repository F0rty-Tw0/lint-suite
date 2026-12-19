import type { ActiveRule, RulePage } from '../../common/rule-docs.type.ts';
import { readPageRules } from '../../rules/page-rules.ts';

/** The rules that have their full entry on the page. */
export const ownedRulesOf = async ({ id }: RulePage): Promise<ActiveRule[]> => {
  const pages = await readPageRules();
  const pageRules = pages.find(({ page }) => page.id === id);
  const rules = pageRules?.rules ?? [];
  const owned = rules.filter(({ owner }) => owner.id === id);

  return owned.map(({ active }) => active);
};
