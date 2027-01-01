import { selectorTemplateClasses } from '@lint-suite/rule-internals/selector-classes.ts';
import type { AtRule, Root } from 'postcss';

const OPTIONAL_FLAG = /!optional/giu;

/** The classes that an `@extend` of the stylesheet reaches. */
export const extendedClasses = (root: Root): Set<string> => {
  const names = new Set<string>();
  const collect = (atRule: AtRule): void => {
    const selector = atRule.params.replaceAll(OPTIONAL_FLAG, '');

    for (const name of selectorTemplateClasses(selector)) names.add(name);
  };

  root.walkAtRules('extend', collect);

  return names;
};
