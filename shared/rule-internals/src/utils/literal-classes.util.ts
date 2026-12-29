import type { ParseSourceSpan, TmplAstBoundAttribute, TmplAstElement } from '@angular/compiler';

import type { ClassAttributeHost, ClassExpressionUsage, TemplateClass } from '../common/class-usage.type.ts';
import { classExpressionUsage } from './class-expression-literals.util.ts';
import { expressionSource, isClassExpression, templateClasses } from './template-classes.util.ts';

// An inline template keeps the `${...}` of its TypeScript template literal.
const PLACEHOLDER_START = '${';
// Patterns are regular expression sources, so the placeholder is escaped there.
const PATTERN_PLACEHOLDER_START = String.raw`\$\{`;

const isNameOnly = (input: TmplAstBoundAttribute): boolean => {
  return !isClassExpression(input);
};

const namedClasses = (node: TmplAstElement): TemplateClass[] => {
  const inputs = node.inputs.filter(isNameOnly);
  const host: ClassAttributeHost = { attributes: node.attributes, inputs };

  return templateClasses(host);
};

const classesAt = (names: string[], span: ParseSourceSpan): TemplateClass[] => {
  const toTemplateClass = (name: string): TemplateClass => {
    const templateClass: TemplateClass = { name, span };

    return templateClass;
  };

  return names.map(toTemplateClass);
};

export const expressionUsage = (input: TmplAstBoundAttribute): ClassExpressionUsage => {
  const source = expressionSource(input.value) ?? '';

  return classExpressionUsage(source);
};

export const hasPlaceholder = (name: string): boolean => {
  return name.includes(PLACEHOLDER_START);
};

export const hasPatternPlaceholder = (pattern: string): boolean => {
  return pattern.includes(PATTERN_PLACEHOLDER_START);
};

export const literalClasses = (node: TmplAstElement): TemplateClass[] | null => {
  const classes = namedClasses(node);
  const expressions = node.inputs.filter(isClassExpression);

  for (const input of expressions) {
    const usage = expressionUsage(input);
    const hasUnknownPattern = usage.patterns.some(hasPatternPlaceholder);

    if (hasUnknownPattern) return null;

    const found = classesAt(usage.names, input.sourceSpan);

    classes.push(...found);
  }

  const hasUnknownName = classes.some(({ name }) => hasPlaceholder(name));

  if (hasUnknownName) return null;

  return classes;
};
