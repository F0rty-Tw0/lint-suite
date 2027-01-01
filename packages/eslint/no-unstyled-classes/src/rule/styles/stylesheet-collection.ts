import { selectorClasses } from '@lint-suite/rule-internals/selector-classes.ts';
import { stylesheetImports } from '@lint-suite/rule-internals/stylesheet-imports.ts';
import { walkResolvedRules } from '@lint-suite/rule-internals/utils/resolved-rules.util.ts';
import type { Root, Rule } from 'postcss';

import type { StylesheetEntry } from '../common/no-unstyled-classes.type.ts';

const addSelectors = (selectors: string[], entry: StylesheetEntry): void => {
  for (const selector of selectors) {
    const { exact, patterns } = selectorClasses(selector);

    entry.classes.push(...exact);
    entry.patterns.push(...patterns);
  }
};

export const collectStylesheet = (root: Root): StylesheetEntry => {
  const entry: StylesheetEntry = { classes: [], patterns: [], imports: stylesheetImports(root) };
  const onRule = (_rule: Rule, resolved: string[]): void => {
    addSelectors(resolved, entry);
  };

  walkResolvedRules(root, onRule);

  return entry;
};
