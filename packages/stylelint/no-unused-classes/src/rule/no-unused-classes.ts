import type { ClassMatcher } from '@lint-suite/rule-internals/common/class-usage.type.ts';
import { hasListValues, isPattern } from '@lint-suite/rule-internals/utils/list-options.util.ts';
import { walkResolvedRules } from '@lint-suite/rule-internals/utils/resolved-rules.util.ts';
import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';
import type { Root, Rule } from 'postcss';
import stylelint from 'stylelint';
import type { Plugin, PostcssResult, Problem, RuleMeta } from 'stylelint';

import type { RuleOptions } from './common/no-unused-classes.type.ts';
import { globalWorkspace } from './global/global-workspace.ts';
import { namedClasses } from './global/named-classes.ts';
import { workspaceExtends } from './global/workspace-extends.ts';
import { stylesheetTemplates } from './styles/stylesheet-components.ts';
import { templateUsage } from './template/template-usage.ts';
import { extendedClasses } from './utils/extended-classes.util.ts';
import { emittedClasses, ruleClasses } from './utils/rule-classes.util.ts';

type StylesheetWalker = (root: Root, result: PostcssResult) => void;

type StylesheetUsage = {
  readonly isUsed: ClassMatcher;
  readonly rejected: (name: string) => string;
};

type UnusedContext = {
  readonly result: PostcssResult;
  readonly ignored: RegExp[];
  readonly extended: Set<string>;
  readonly emitted: Set<string>;
  readonly usage: StylesheetUsage;
};

const { createPlugin, utils } = stylelint;

const DEFAULT_IGNORE_PATTERNS = ['^(js|qa|mat|cdk|mdc)-'];

export const ruleName = 'lint-suite/no-unused-classes';

const rejected = (name: string): string => {
  return `Unexpected class ".${name}" not used by any template of this stylesheet`;
};

const rejectedGlobal = (name: string): string => `Unexpected class ".${name}" not used anywhere in the workspace`;

export const messages = utils.ruleMessages(ruleName, { rejected, rejectedGlobal });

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

const reportUnused = (context: UnusedContext, rule: Rule, name: string): void => {
  const isEmitted = context.emitted.has(name);

  if (!isEmitted) return;

  const matchesIgnored = (pattern: RegExp): boolean => pattern.test(name);
  const isIgnored = context.ignored.some(matchesIgnored);

  if (isIgnored) return;

  const isExtended = context.extended.has(name);

  if (isExtended) return;

  const isUsed = context.usage.isUsed(name);

  if (isUsed) return;

  const message = context.usage.rejected(name);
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

/** Reads the workspace only when it is asked for a class, and its stylesheets only when no template or code file names that. */
const globalUsage = (file: string): StylesheetUsage | undefined => {
  const workspace = globalWorkspace(file);

  if (workspace === undefined) return undefined;

  const isUsed = (name: string): boolean => {
    const isNamed = namedClasses(workspace)(name);

    if (isNamed) return true;

    return workspaceExtends(workspace).has(name);
  };
  const usage: StylesheetUsage = { isUsed, rejected: messages.rejectedGlobal };

  return usage;
};

/** `undefined` when nothing tells which classes of the stylesheet are used. */
const stylesheetUsage = (file: string): StylesheetUsage | undefined => {
  const templates = stylesheetTemplates(file);

  if (templates.length === 0) return globalUsage(file);

  const { has, isDynamic } = templateUsage(templates);

  if (isDynamic) return undefined;

  const usage: StylesheetUsage = { isUsed: has, rejected: messages.rejected };

  return usage;
};

const noUnusedClasses = (primary: true, secondary: RuleOptions | undefined): StylesheetWalker => {
  const walk = (root: Root, result: PostcssResult): void => {
    const isValid = validate(result, primary, secondary);

    if (!isValid) return;

    const file = root.source?.input.file;

    if (file === undefined) return;

    const usage = stylesheetUsage(file);

    if (usage === undefined) return;

    const patterns = secondary?.ignoreClassPatterns ?? DEFAULT_IGNORE_PATTERNS;
    const ignored = patterns.map(toRegExp);
    const extended = extendedClasses(root);
    const emitted = emittedClasses(root);
    const context: UnusedContext = {
      result,
      ignored,
      extended,
      emitted,
      usage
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
 * that no linked Angular or HTML template uses. In a global stylesheet of a build, it reports those that nothing in the workspace uses.
 *
 * Rules:
 * - `lint-suite/no-unused-classes`: disallow class selectors that no template of this stylesheet uses.
 */
const plugin: Plugin = createPlugin(ruleName, noUnusedClasses);

export default plugin;
