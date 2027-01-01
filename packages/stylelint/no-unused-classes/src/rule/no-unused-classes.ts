import type { ClassMatcher } from '@lint-suite/rule-internals/common/class-usage.type.ts';
import { selectorTemplateClasses } from '@lint-suite/rule-internals/selector-classes.ts';
import { hasListValues, isPattern } from '@lint-suite/rule-internals/utils/list-options.util.ts';
import { walkResolvedRules } from '@lint-suite/rule-internals/utils/resolved-rules.util.ts';
import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';
import type { AtRule, ChildNode, Root, Rule } from 'postcss';
import stylelint from 'stylelint';
import type { Plugin, PostcssResult, Problem, RuleMeta } from 'stylelint';

import type { RuleOptions } from './common/no-unused-classes.type.ts';
import { stylesheetTemplates } from './styles/stylesheet-components.ts';
import { templateUsage } from './template/template-usage.ts';

type StylesheetWalker = (root: Root, result: PostcssResult) => void;

type UnusedContext = {
  readonly result: PostcssResult;
  readonly ignored: RegExp[];
  readonly extended: Set<string>;
  readonly emitted: Set<string>;
  readonly isUsed: ClassMatcher;
};

const { createPlugin, utils } = stylelint;

const DEFAULT_IGNORE_PATTERNS = ['^(js|qa|mat|cdk|mdc)-'];

export const ruleName = 'lint-suite/no-unused-classes';

const rejected = (name: string): string => {
  return `Unexpected class ".${name}" not used by any template of this stylesheet`;
};

export const messages = utils.ruleMessages(ruleName, { rejected });

const meta: RuleMeta = {
  url: 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/stylelint/no-unused-classes#readme'
};

const possibleOptions = { ignoreClassPatterns: [isPattern] };
const hasLists = hasListValues(Object.keys(possibleOptions));

const validate = (result: PostcssResult, primary: true, secondary: RuleOptions | undefined): boolean => {
  const primaryOptions = { actual: primary, possible: [true] };
  const secondaryOptions = { actual: secondary, possible: possibleOptions, optional: true };
  const listOptions = { actual: secondary, possible: hasLists, optional: true };

  return utils.validateOptions(result, ruleName, primaryOptions, secondaryOptions, listOptions);
};

const addNames = (selector: string, names: Set<string>): void => {
  for (const name of selectorTemplateClasses(selector)) names.add(name);
};

const extendedClasses = (root: Root): Set<string> => {
  const names = new Set<string>();
  const collect = (atRule: AtRule): void => addNames(atRule.params, names);

  root.walkAtRules('extend', collect);

  return names;
};

const isEmittingRule = (rule: Rule): boolean => {
  const isEmittingNode = (node: ChildNode): boolean => {
    return node.type === 'decl' || node.type === 'atrule';
  };
  const children = rule.nodes;

  return children.some(isEmittingNode);
};

const emittedClasses = (root: Root): Set<string> => {
  const names = new Set<string>();
  const visit = (rule: Rule, resolved: string[]): void => {
    const isEmitting = isEmittingRule(rule);

    if (!isEmitting) return;

    for (const selector of resolved) addNames(selector, names);
  };

  walkResolvedRules(root, visit);

  return names;
};

const ruleClasses = (resolved: string[], parents: string[]): string[] => {
  const inherited = new Set<string>();

  for (const parent of parents) addNames(parent, inherited);

  const own = new Set<string>();

  for (const selector of resolved) {
    for (const name of selectorTemplateClasses(selector)) {
      const isInherited = inherited.has(name);

      if (isInherited) continue;

      own.add(name);
    }
  }

  return [...own];
};

const reportUnused = (context: UnusedContext, rule: Rule, name: string): void => {
  const isEmitted = context.emitted.has(name);

  if (!isEmitted) return;

  const matchesIgnored = (pattern: RegExp): boolean => pattern.test(name);
  const isIgnored = context.ignored.some(matchesIgnored);

  if (isIgnored) return;

  const isUsed = context.isUsed(name);

  if (isUsed) return;

  const isExtended = context.extended.has(name);

  if (isExtended) return;

  const message = messages.rejected(name);
  const word = `.${name}`;
  const problem: Problem = {
    ruleName,
    result: context.result,
    node: rule,
    message,
    word
  };

  utils.report(problem);
};

const noUnusedClasses = (primary: true, secondary: RuleOptions | undefined): StylesheetWalker => {
  const walk = (root: Root, result: PostcssResult): void => {
    const isValid = validate(result, primary, secondary);

    if (!isValid) return;

    const file = root.source?.input.file;

    if (file === undefined) return;

    const templates = stylesheetTemplates(file);

    if (templates.length === 0) return;

    const usage = templateUsage(templates);

    if (usage.isDynamic) return;

    const patterns = secondary?.ignoreClassPatterns ?? DEFAULT_IGNORE_PATTERNS;
    const ignored = patterns.map(toRegExp);
    const extended = extendedClasses(root);
    const emitted = emittedClasses(root);
    const context: UnusedContext = {
      result,
      ignored,
      extended,
      emitted,
      isUsed: usage.has
    };
    const visit = (rule: Rule, resolved: string[], parents: string[]): void => {
      for (const name of ruleClasses(resolved, parents)) {
        reportUnused(context, rule, name);
      }
    };

    walkResolvedRules(root, visit);
  };

  return walk;
};

noUnusedClasses.ruleName = ruleName;
noUnusedClasses.messages = messages;
noUnusedClasses.meta = meta;

/**
 * Stylelint plugin providing `lint-suite/no-unused-classes`: reports class selectors in CSS and SCSS
 * that no linked Angular or HTML template uses.
 *
 * Rules:
 * - `lint-suite/no-unused-classes`: disallow class selectors that no template of this stylesheet uses.
 */
const plugin: Plugin = createPlugin(ruleName, noUnusedClasses);

export default plugin;
