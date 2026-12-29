import type { OwnedRule, PageEntry, PageRules, RuleExample, RuleExamples, RulePage } from '../common/rule-docs.type.ts';
import { PAGES } from '../pages/pages.const.ts';
import { readPageRules } from '../rules/page-rules.ts';
import { renderEntry, renderShortEntry } from './entry.ts';
import { renderIndex, renderPage } from './page.ts';

const renderText = ({ active, owner }: OwnedRule, page: RulePage, example: RuleExample | undefined): string | null => {
  if (owner !== page) return renderShortEntry(active, owner, page);

  if (!example) return null;

  return renderEntry(active, example, page);
};

const entriesOf = ({ page, rules }: PageRules, examples: RuleExamples): PageEntry[] => {
  const pageExamples = examples[page.preset.linter];
  const entryOf = (owned: OwnedRule): PageEntry[] => {
    const { rule, section } = owned.active;
    const example = pageExamples.find((candidate) => candidate.rule === rule);
    const text = renderText(owned, page, example);

    if (text === null) return [];

    return [{ rule, section, text }];
  };

  return rules.flatMap(entryOf);
};

/** File name to content, for every page and the index. */
export const renderRuleDocs = async (examples: RuleExamples): Promise<ReadonlyMap<string, string>> => {
  const pages = await readPageRules();
  const docs = new Map<string, string>();

  for (const pageRules of pages) {
    const { page, extendedTitles } = pageRules;
    const entries = entriesOf(pageRules, examples);

    docs.set(`${page.id}.md`, renderPage(page, extendedTitles, entries));
  }

  docs.set('README.md', renderIndex(PAGES));

  return docs;
};
