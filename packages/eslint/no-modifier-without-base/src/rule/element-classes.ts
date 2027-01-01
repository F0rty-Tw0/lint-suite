import type { TmplAstElement } from '@angular/compiler';

import { classMatcher } from '@lint-suite/rule-internals/selector-classes.ts';
import { isClassValue, staticNgClassNames } from '@lint-suite/rule-internals/utils/class-values.util.ts';
import {
  expressionUsage,
  hasPatternPlaceholder,
  hasPlaceholder,
  literalClasses
} from '@lint-suite/rule-internals/utils/literal-classes.util.ts';
import { isClassExpression } from '@lint-suite/rule-internals/utils/template-classes.util.ts';
import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';

import type { ElementClasses } from './common/no-modifier-without-base.type.ts';

export const elementClasses = (node: TmplAstElement): ElementClasses | null => {
  const reportable = literalClasses(node);

  if (reportable === null) return null;

  const names = staticNgClassNames(node);
  const patterns: string[] = [];

  for (const input of node.inputs) {
    const isValue = isClassValue(input);
    const isReportable = isClassExpression(input);
    const isRead = isValue || isReportable;

    if (!isRead) continue;

    const usage = expressionUsage(input);
    const isUnreadable = isValue && usage.isDynamic;

    if (isUnreadable) return null;

    names.push(...usage.names);
    patterns.push(...usage.patterns);
  }

  for (const { name } of reportable) names.push(name);

  const hasUnknownName = names.some(hasPlaceholder);

  if (hasUnknownName) return null;

  const hasUnknownPattern = patterns.some(hasPatternPlaceholder);

  if (hasUnknownPattern) return null;

  const has = classMatcher(new Set(names), patterns.map(toRegExp));
  const classes: ElementClasses = { reportable, has };

  return classes;
};
