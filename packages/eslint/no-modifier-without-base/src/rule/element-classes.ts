import type {
  ParseSourceSpan,
  TmplAstBoundAttribute,
  TmplAstElement
} from '@angular/compiler';

import type {
  ClassAttributeHost,
  ClassExpressionUsage,
  TemplateClass
} from '@lint-suite/rule-internals/common/class-usage.type.ts';
import { classMatcher } from '@lint-suite/rule-internals/selector-classes.ts';
import { classExpressionUsage } from '@lint-suite/rule-internals/utils/class-expression-literals.util.ts';
import {
  expressionSource,
  isClassExpression,
  templateClasses
} from '@lint-suite/rule-internals/utils/template-classes.util.ts';
import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';

import type { ElementClasses } from './common/no-modifier-without-base.type.ts';

const WHITESPACE = /\s+/u;
const STATIC_NG_CLASS = 'ngClass';
const CLASS_VALUE_KEYS = [
  'class',
  'attr.class',
  'ngClass',
  'className',
  'classList'
];
// An inline template keeps the `${...}` of its TypeScript template literal.
const PLACEHOLDER_START = '${';
// Patterns are regular expression sources, so the placeholder is escaped there.
const PATTERN_PLACEHOLDER_START = String.raw`\$\{`;

const isClassValue = (input: TmplAstBoundAttribute): boolean => {
  const key = input.keySpan.details ?? input.name;

  return CLASS_VALUE_KEYS.includes(key);
};

const isNameOnly = (input: TmplAstBoundAttribute): boolean => {
  return !isClassExpression(input);
};

const namedClasses = (node: TmplAstElement): TemplateClass[] => {
  const inputs = node.inputs.filter(isNameOnly);
  const host: ClassAttributeHost = { attributes: node.attributes, inputs };

  return templateClasses(host);
};

const staticNgClassNames = (node: TmplAstElement): string[] => {
  const names: string[] = [];

  for (const { name, value } of node.attributes) {
    const isNgClass = name === STATIC_NG_CLASS;

    if (!isNgClass) continue;

    const words = value.split(WHITESPACE);

    names.push(...words);
  }

  return names;
};

const expressionUsage = (
  input: TmplAstBoundAttribute
): ClassExpressionUsage => {
  const source = expressionSource(input.value) ?? '';

  return classExpressionUsage(source);
};

const classesAt = (names: string[], span: ParseSourceSpan): TemplateClass[] => {
  return names.map((name): TemplateClass => {
    const templateClass: TemplateClass = { name, span };

    return templateClass;
  });
};

const hasPlaceholder = (name: string): boolean => {
  return name.includes(PLACEHOLDER_START);
};

const hasPatternPlaceholder = (pattern: string): boolean => {
  return pattern.includes(PATTERN_PLACEHOLDER_START);
};

export const elementClasses = (node: TmplAstElement): ElementClasses | null => {
  const reportable = namedClasses(node);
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

    if (isReportable) {
      const found = classesAt(usage.names, input.sourceSpan);

      reportable.push(...found);
    }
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
