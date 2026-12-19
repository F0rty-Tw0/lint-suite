import type { PageEntry, RulePage } from '../common/rule-docs.type.ts';
import { ruleAnchor } from './entry.ts';

type PageSection = {
  readonly heading: string;
  readonly entries: PageEntry[];
};

const GENERATED_COMMENT =
  '<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: node --conditions=development shared/rule-docs/src/build-rule-docs.ts -->';

const OWN_RULE = /^(?:local|lint-suite[^/]*|modular-boundaries)\//u;

const isOwn = ({ rule }: PageEntry): boolean => OWN_RULE.test(rule);

const byRule = (left: PageEntry, right: PageEntry): number => {
  return left.rule < right.rule ? -1 : 1;
};

const addedSectionOf = (entries: PageEntry[]): PageSection => {
  const added = entries.filter(({ section }) => section === null);
  const sorted = added.toSorted(byRule);
  const own = sorted.filter(isOwn);
  const others = sorted.filter((entry) => !isOwn(entry));
  const section: PageSection = {
    heading: 'Rules added by lint-suite',
    entries: [...own, ...others]
  };

  return section;
};

const extendedSectionOf = (
  title: string,
  entries: PageEntry[]
): PageSection => {
  const extended = entries.filter(({ section }) => section === title);
  const section: PageSection = {
    heading: `From ${title}`,
    entries: extended.toSorted(byRule)
  };

  return section;
};

const renderSection = ({ heading, entries }: PageSection): string => {
  const texts = entries.map(({ text }) => text);
  const parts = [`## ${heading}`, ...texts];

  return parts.join('\n\n');
};

const renderDocument = (title: string, parts: string[]): string => {
  const allParts = [`# ${title}`, GENERATED_COMMENT, ...parts];
  const document = allParts.join('\n\n');

  return `${document}\n`;
};

/** `extendedTitles` gives the order of the sections after the first one. */
export const renderPage = (
  page: RulePage,
  extendedTitles: string[],
  entries: PageEntry[]
): string => {
  const extended = extendedTitles.map((title) =>
    extendedSectionOf(title, entries)
  );
  const all = [addedSectionOf(entries), ...extended];
  const sections = all.filter((section) => section.entries.length > 0);
  const links = sections.map(
    ({ heading }) => `- [${heading}](#${ruleAnchor(heading)})`
  );
  const texts = sections.map(renderSection);

  if (sections.length === 0) return renderDocument(page.title, [page.intro]);

  return renderDocument(page.title, [page.intro, links.join('\n'), ...texts]);
};

export const renderIndex = (pages: RulePage[]): string => {
  const links = pages.map(({ id, title }) => `- [${title}](${id}.md)`);

  return renderDocument('Rules', [
    'Each page lists the rules that one lint-suite preset turns on.',
    links.join('\n')
  ]);
};
