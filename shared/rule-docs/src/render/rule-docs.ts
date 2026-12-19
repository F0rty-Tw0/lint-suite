import type {
  ActiveRule,
  PageEntry,
  RuleExample,
  RuleExamples,
  RulePage
} from '../common/rule-docs.type.ts';
import { PAGES } from '../pages/pages.const.ts';
import { activeRulesOf } from '../rules/active-rules.ts';
import { renderEntry, renderShortEntry } from './entry.ts';
import { renderIndex, renderPage } from './page.ts';

type PageRules = {
  readonly page: RulePage;
  readonly activeRules: ActiveRule[];
  readonly extendedTitles: string[];
};

type OwnedRule = [key: string, owner: RulePage];

const readPage = async (page: RulePage): Promise<PageRules> => {
  const activeRules = await activeRulesOf(page);
  const extended = await page.extended();
  const extendedTitles = extended.map(({ title }) => title);
  const pageRules: PageRules = { page, activeRules, extendedTitles };

  return pageRules;
};

const ruleKeyOf = (page: RulePage, rule: string): string => {
  return `${page.preset.linter} ${rule}`;
};

const ownersOf = (pages: PageRules[]): ReadonlyMap<string, RulePage> => {
  const owned = pages.flatMap(({ page, activeRules }) =>
    activeRules.map(({ rule }): OwnedRule => [ruleKeyOf(page, rule), page])
  );

  // A Map keeps the last value of a key, and the first page owns the rule.
  return new Map(owned.toReversed());
};

const renderText = (
  active: ActiveRule,
  page: RulePage,
  owner: RulePage,
  example: RuleExample | undefined
): string | null => {
  if (owner !== page) return renderShortEntry(active, owner, page);

  if (!example) return null;

  return renderEntry(active, example, page);
};

const entriesOf = (
  { page, activeRules }: PageRules,
  owners: ReadonlyMap<string, RulePage>,
  examples: RuleExamples
): PageEntry[] => {
  const pageExamples = examples[page.preset.linter];

  return activeRules.flatMap((active): PageEntry[] => {
    const { rule, section } = active;
    const owner = owners.get(ruleKeyOf(page, rule)) ?? page;
    const example = pageExamples.find((candidate) => candidate.rule === rule);
    const text = renderText(active, page, owner, example);

    if (text === null) return [];

    return [{ rule, section, text }];
  });
};

/** File name to content, for every page and the index. */
export const renderRuleDocs = async (
  examples: RuleExamples
): Promise<ReadonlyMap<string, string>> => {
  const pages = await Promise.all(PAGES.map(readPage));
  const owners = ownersOf(pages);
  const docs = new Map<string, string>();

  for (const pageRules of pages) {
    const { page, extendedTitles } = pageRules;
    const entries = entriesOf(pageRules, owners, examples);

    docs.set(`${page.id}.md`, renderPage(page, extendedTitles, entries));
  }

  docs.set('README.md', renderIndex(PAGES));

  return docs;
};
