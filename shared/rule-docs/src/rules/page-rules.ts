import type { ActiveRule, OwnedRule, PageRules, RulePage } from '../common/rule-docs.type.ts';
import { PAGES } from '../pages/pages.const.ts';
import { activeRulesOf } from './active-rules.ts';

type PageReading = {
  readonly page: RulePage;
  readonly activeRules: ActiveRule[];
  readonly extendedTitles: string[];
};

type RuleOwner = [key: string, owner: RulePage];

const readPage = async (page: RulePage): Promise<PageReading> => {
  const activeRules = await activeRulesOf(page);
  const extended = await page.extended();
  const extendedTitles = extended.map(({ title }) => title);
  const reading: PageReading = { page, activeRules, extendedTitles };

  return reading;
};

const ruleKeyOf = (page: RulePage, rule: string): string => {
  return `${page.preset.linter} ${rule}`;
};

const ownersOf = (readings: PageReading[]): ReadonlyMap<string, RulePage> => {
  const owners = readings.flatMap(({ page, activeRules }) => activeRules.map(({ rule }): RuleOwner => [ruleKeyOf(page, rule), page]));

  // A Map keeps the last value of a key, and the first page owns the rule.
  return new Map(owners.toReversed());
};

const pageRulesOf = ({ page, activeRules, extendedTitles }: PageReading, owners: ReadonlyMap<string, RulePage>): PageRules => {
  const toOwnedRule = (active: ActiveRule): OwnedRule => {
    const owner = owners.get(ruleKeyOf(page, active.rule)) ?? page;
    const owned: OwnedRule = { active, owner };

    return owned;
  };
  const rules = activeRules.map(toOwnedRule);
  const pageRules: PageRules = { page, rules, extendedTitles };

  return pageRules;
};

/** The rules of every page in page order, each with the page that has its full entry. */
export const readPageRules = async (): Promise<PageRules[]> => {
  const readings = await Promise.all(PAGES.map(readPage));
  const owners = ownersOf(readings);

  return readings.map((reading) => pageRulesOf(reading, owners));
};
