import type { Document, Root } from 'postcss';
import stylelint from 'stylelint';
import type { Plugin, PostcssResult, RuleMeta } from 'stylelint';

import { commentGroups, textOf } from './utils/comment-group.util.ts';
import { isStylesheetCode } from './utils/stylesheet-code.util.ts';

type StylesheetWalker = (root: Root, result: PostcssResult) => void;

const { createPlugin, utils } = stylelint;

export const ruleName = 'lint-suite/no-commented-out-code';

export const messages = utils.ruleMessages(ruleName, {
  rejected: 'Unexpected commented-out code, version control keeps it',
  rejectedStylesheet: 'Unexpected stylesheet with only comments, remove the file or the empty style block'
});

const meta: RuleMeta = {
  url: 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/stylelint/no-commented-out-code#readme'
};

/** Inline styles come as one document with a root for each string, and only for the strings that hold styles. */
const rootsOf = (parsed: Root | Document): Root[] => {
  if (parsed.type === 'document') return parsed.nodes;

  return [parsed];
};

const holdsOnlyComments = (root: Root): boolean => root.nodes.every(({ type }) => type === 'comment');

const checkRoot = (root: Root, result: PostcssResult): void => {
  const [node] = root.nodes;

  if (node === undefined) return;

  const hasNoStyles = holdsOnlyComments(root);

  if (hasNoStyles) {
    utils.report({ ruleName, result, node, message: messages.rejectedStylesheet });

    return;
  }

  for (const group of commentGroups(root)) {
    const isCode = isStylesheetCode(textOf(group));

    if (!isCode) continue;

    const [first] = group;
    const last = group.at(-1) ?? first;
    const { start } = first.rangeBy({});
    const { end } = last.rangeBy({});

    utils.report({ ruleName, result, node: first, message: messages.rejected, start, end });
  }
};

const noCommentedOutCode = (primary: true): StylesheetWalker => {
  const walk = (root: Root, result: PostcssResult): void => {
    const isValid = utils.validateOptions(result, ruleName, { actual: primary, possible: [true] });

    if (!isValid) return;

    for (const each of rootsOf(root)) checkRoot(each, result);
  };

  return walk;
};

noCommentedOutCode.ruleName = ruleName;
noCommentedOutCode.messages = messages;
noCommentedOutCode.meta = meta;

/**
 * Stylelint plugin providing `lint-suite/no-commented-out-code`: reports comments in CSS and SCSS that hold code, and
 * stylesheets that hold nothing but comments.
 *
 * Rules:
 * - `lint-suite/no-commented-out-code`: no comment that holds a declaration, a rule or an at-rule.
 */
const plugin: Plugin = createPlugin(ruleName, noCommentedOutCode);

export default plugin;
