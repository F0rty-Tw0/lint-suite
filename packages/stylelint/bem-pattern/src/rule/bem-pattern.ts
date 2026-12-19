import { walkResolvedRules } from '@lint-suite/rule-internals/utils/resolved-rules.util.ts';
import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';
import type { AtRule, Declaration, Root, Rule } from 'postcss';
import stylelint from 'stylelint';
import type { Plugin, PostcssResult, Problem, RuleMeta } from 'stylelint';

import { optionDescriptions, withDefaults } from './bem-options.ts';
import { HYPHENATED_WORDS } from './common/bem-pattern.const.ts';
import type { RuleOptions } from './common/bem-pattern.type.ts';
import { blockName, isCheckedFile } from './stylesheet-file.ts';
import { classPattern } from './utils/class-pattern.util.ts';
import { compoundRange } from './utils/compound-range.util.ts';
import { failingCompounds } from './utils/selector-compounds.util.ts';

type StylesheetWalker = (root: Root, result: PostcssResult) => void;

type CheckContext = {
  readonly result: PostcssResult;
  readonly block: string;
  readonly options: Required<RuleOptions>;
};

const { createPlugin, utils } = stylelint;

const KEYFRAMES = /^(?:-[a-z]+-)?keyframes$/iu;
const KEYFRAME_STEP = /^(?:from|to|(?:\d*\.)?\d+%)$/iu;
const CUSTOM_PROPERTY = /^--/u;
const INTERPOLATION_START = '#{';

export const ruleName = 'lint-suite/bem-pattern';

const rejectedSelector = (compound: string, block: string): string => {
  return `Unexpected selector "${compound}" in block "${block}"`;
};

const rejectedProperty = (name: string, starts: string[]): string => {
  const quoted = starts.map((start) => `"${start}"`);
  const expected = quoted.join(' or ');

  return `Unexpected custom property "${name}", expected it to start with ${expected}`;
};

const rejectedFileName = (name: string): string => {
  return `Unexpected file name "${name}" for a BEM block`;
};

export const messages = utils.ruleMessages(ruleName, {
  rejectedSelector,
  rejectedProperty,
  rejectedFileName
});

const meta: RuleMeta = {
  url: 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/stylelint/bem-pattern#readme'
};

const acceptedStarts = (block: string, prefixes: string[]): string[] => {
  const prefixed = prefixes.map((prefix) => `--${prefix}-${block}-`);

  return [`--${block}-`, ...prefixed];
};

const keyframeRules = (root: Root): Set<Rule> => {
  const rules = new Set<Rule>();
  const add = (rule: Rule): void => {
    rules.add(rule);
  };
  const collect = (atRule: AtRule): void => {
    atRule.walkRules(add);
  };

  root.walkAtRules(KEYFRAMES, collect);

  return rules;
};

const reportFileName = (
  root: Root,
  result: PostcssResult,
  name: string
): void => {
  const node = root.first;

  if (node === undefined) return;

  const message = messages.rejectedFileName(name);
  const problem: Problem = { ruleName, result, node, message };

  utils.report(problem);
};

const checkSelectors = (root: Root, context: CheckContext): void => {
  const { result, block, options } = context;
  const pattern = classPattern(block, options.prefixes);
  const ignored = options.ignoreClassPatterns.map(toRegExp);
  const allowed = [pattern, ...ignored];
  const isAllowed = (name: string): boolean => {
    return allowed.some((each) => each.test(name));
  };
  const failing = (selectors: string[]): Set<string> => {
    const compounds = selectors.flatMap((selector) => {
      return failingCompounds(selector, isAllowed);
    });

    return new Set(compounds);
  };
  const skipped = keyframeRules(root);
  const visit = (rule: Rule, resolved: string[], parents: string[]): void => {
    const isInKeyframes = skipped.has(rule);
    const isOnlySteps = rule.selectors.every((each) =>
      KEYFRAME_STEP.test(each)
    );

    if (isInKeyframes || isOnlySteps) return;

    const inherited = failing(parents);

    for (const compound of failing(resolved)) {
      const isInherited = inherited.has(compound);

      if (isInherited) continue;

      const message = messages.rejectedSelector(compound, block);
      const range = compoundRange(rule, compound);

      utils.report({ ruleName, result, node: rule, message, ...range });
    }
  };

  walkResolvedRules(root, visit);
};

const checkProperties = (root: Root, context: CheckContext): void => {
  const { result, block, options } = context;
  const starts = acceptedStarts(block, options.prefixes);
  const ignored = options.ignoreCustomProperties.map(toRegExp);
  const check = (node: Declaration): void => {
    const name = node.prop;
    const isInterpolated = name.includes(INTERPOLATION_START);
    const isAccepted = starts.some((start) => name.startsWith(start));
    const isIgnored = ignored.some((pattern) => pattern.test(name));

    if (isInterpolated || isAccepted || isIgnored) return;

    const message = messages.rejectedProperty(name, starts);

    utils.report({ ruleName, result, node, message });
  };

  root.walkDecls(CUSTOM_PROPERTY, check);
};

const bemPattern = (
  primary: true,
  secondary: RuleOptions | undefined
): StylesheetWalker => {
  const walk = (root: Root, result: PostcssResult): void => {
    const descriptions = optionDescriptions(primary, secondary);
    const isValid = utils.validateOptions(result, ruleName, ...descriptions);

    if (!isValid) return;

    const file = root.source?.input.file;

    if (file === undefined) return;

    const options = withDefaults(secondary);
    const isChecked = isCheckedFile(file, options.include, options.exclude);

    if (!isChecked) return;

    const block = blockName(file);
    const isBlock = HYPHENATED_WORDS.test(block);

    if (!isBlock) {
      reportFileName(root, result, block);

      return;
    }

    const context: CheckContext = { result, block, options };

    checkSelectors(root, context);
    checkProperties(root, context);
  };

  return walk;
};

bemPattern.ruleName = ruleName;
bemPattern.messages = messages;
bemPattern.meta = meta;

/**
 * Stylelint plugin providing `lint-suite/bem-pattern`: reports component stylesheets in CSS and SCSS
 * that do not follow the BEM block named by their file.
 *
 * Rules:
 * - `lint-suite/bem-pattern`: require the names of a component stylesheet to belong to its BEM block.
 */
const plugin: Plugin = createPlugin(ruleName, bemPattern);

export default plugin;
