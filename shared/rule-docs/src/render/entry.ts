import { extname } from 'node:path';

import type {
  ActiveRule,
  ExampleFiles,
  RuleExample,
  RulePage
} from '../common/rule-docs.type.ts';
import { renderSetting } from './options.ts';

const MAX_CODE_LINES = 40;
const SHOWN_CODE_LINES = 10;
const MIN_FENCE_LENGTH = 3;

/** The anchor GitHub gives a heading. */
export const ruleAnchor = (rule: string): string => {
  const kept = rule.toLowerCase().replaceAll(/[^\p{L}\p{N} _-]/gu, '');

  return kept.replaceAll(' ', '-');
};

const escapePart = (part: string): string => {
  const isCode = part.startsWith('`');

  if (isCode) return part;

  return part.replaceAll('<', '&lt;');
};

const escapeHtml = (sentence: string): string => {
  const parts = sentence.split(/(`[^`]+`)/u);

  return parts.map(escapePart).join('');
};

const fenceFor = (code: string): string => {
  const runs = code.match(/`+/gu) ?? [];
  const lengths = runs.map((run) => run.length + 1);

  return '`'.repeat(Math.max(MIN_FENCE_LENGTH, ...lengths));
};

const renderCode = (fileName: string, content: string): string[] => {
  const language = extname(fileName).slice(1);
  const lines = content.replace(/\n$/u, '').split('\n');
  const isLong = lines.length > MAX_CODE_LINES;
  const shownCount = isLong ? SHOWN_CODE_LINES : lines.length;
  const shown = lines.slice(0, shownCount);
  const code = shown.join('\n');
  const fence = fenceFor(code);
  const block = `${fence}${language}\n${code}\n${fence}`;

  if (!isLong) return [block];

  const hiddenCount = lines.length - SHOWN_CODE_LINES;

  return [block, `… and ${hiddenCount} more lines.`];
};

const renderNamedFile = ([name, content]: [string, string]): string[] => {
  const blocks = renderCode(name, content);

  return [`\`${name}\``, ...blocks];
};

const renderFiles = (
  files: string | ExampleFiles,
  page: RulePage
): string[] => {
  if (typeof files !== 'string') {
    return Object.entries(files).flatMap(renderNamedFile);
  }

  const [sample] = page.samples;

  if (!sample) throw new Error(`${page.id} has no sample file`);

  return renderCode(sample.name, files);
};

const sentenceOf = (active: ActiveRule, example: RuleExample): string => {
  const sentence = example.summary ?? active.description;

  if (!sentence) throw new Error(`${active.rule} needs a summary`);

  return escapeHtml(sentence);
};

const noteOf = ({ note }: RuleExample): string[] => {
  if (!note) return [];

  return [escapeHtml(note)];
};

/** The entry on the page that owns the rule. */
export const renderEntry = (
  active: ActiveRule,
  example: RuleExample,
  page: RulePage
): string => {
  const parts = [
    `### \`${active.rule}\``,
    sentenceOf(active, example),
    renderSetting(active, page),
    '**Wrong**',
    renderFiles(example.wrong, page),
    '**Right**',
    renderFiles(example.right, page),
    noteOf(example),
    `[Rule documentation](${active.url})`
  ];

  return parts.flat().join('\n\n');
};

/** The entry on a later page, with a link to the page that owns the rule. */
export const renderShortEntry = (
  active: ActiveRule,
  owner: RulePage,
  page: RulePage
): string => {
  const link = `${owner.id}.md#${ruleAnchor(active.rule)}`;
  const parts = [
    `### \`${active.rule}\``,
    renderSetting(active, page),
    `[Full entry on the ${owner.title} page](${link})`
  ];

  return parts.flat().join('\n\n');
};
