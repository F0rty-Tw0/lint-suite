import { selectorTemplateClasses } from '@lint-suite/rule-internals/selector-classes.ts';
import { walkResolvedRules } from '@lint-suite/rule-internals/utils/resolved-rules.util.ts';
import type { ChildNode, Root, Rule } from 'postcss';

const addNames = (selector: string, names: Set<string>): void => {
  for (const name of selectorTemplateClasses(selector)) names.add(name);
};

const isEmittingRule = (rule: Rule): boolean => {
  const isEmittingNode = (node: ChildNode): boolean => {
    return node.type === 'decl' || node.type === 'atrule';
  };
  const children = rule.nodes;

  return children.some(isEmittingNode);
};

/** The classes of every rule that emits a selector of its own; a rule that only wraps nested ones does not. */
export const emittedClasses = (root: Root): Set<string> => {
  const names = new Set<string>();
  const visit = (rule: Rule, resolved: string[]): void => {
    const isEmitting = isEmittingRule(rule);

    if (!isEmitting) return;

    for (const selector of resolved) addNames(selector, names);
  };

  walkResolvedRules(root, visit);

  return names;
};

/** The classes that a rule adds to those of the rules around it. */
export const ruleClasses = (resolved: string[], parents: string[]): string[] => {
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
