import { TmplAstRecursiveVisitor, parseTemplate, tmplAstVisitAll } from '@angular/compiler';
import type { TmplAstBoundAttribute, TmplAstElement, TmplAstTemplate } from '@angular/compiler';

import type { ClassAttributeHost, ClassMatcher } from '@lint-suite/rule-internals/common/class-usage.type.ts';
import { createFileCache, readCached } from '@lint-suite/rule-internals/file-cache.ts';
import { classMatcher } from '@lint-suite/rule-internals/selector-classes.ts';
import { isClassValue, staticNgClassNames } from '@lint-suite/rule-internals/utils/class-values.util.ts';
import { expressionUsage } from '@lint-suite/rule-internals/utils/literal-classes.util.ts';
import { isClassExpression, templateClasses } from '@lint-suite/rule-internals/utils/template-classes.util.ts';
import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';

import type { TemplateSource, TemplateUsage } from '../common/no-unused-classes.type.ts';

type UsageEntry = {
  readonly names: string[];
  readonly patterns: string[];
  readonly isDynamic: boolean;
};

const matchesNone: ClassMatcher = () => false;

const UNKNOWN_USAGE: TemplateUsage = {
  has: matchesNone,
  isDynamic: true,
  size: 0
};

const templates = createFileCache<UsageEntry | null>('template-usage');

const isClassInput = (input: TmplAstBoundAttribute): boolean => {
  const isValue = isClassValue(input);

  if (isValue) return true;

  return isClassExpression(input);
};

class ClassUsageVisitor extends TmplAstRecursiveVisitor {
  public readonly names = new Set<string>();

  public readonly patterns = new Set<string>();

  public isDynamic = false;

  public override visitElement(element: TmplAstElement): void {
    this.collect(element);
    super.visitElement(element);
  }

  public override visitTemplate(template: TmplAstTemplate): void {
    this.collect(template);
    super.visitTemplate(template);
  }

  private collect(node: ClassAttributeHost): void {
    for (const { name } of templateClasses(node)) this.names.add(name);

    for (const name of staticNgClassNames(node)) this.names.add(name);

    for (const input of node.inputs) this.collectInput(input);
  }

  private collectInput(input: TmplAstBoundAttribute): void {
    const isClass = isClassInput(input);

    if (!isClass) return;

    const usage = expressionUsage(input);

    for (const name of usage.names) this.names.add(name);

    for (const pattern of usage.patterns) this.patterns.add(pattern);

    if (usage.isDynamic) this.isDynamic = true;
  }
}

const parseUsage = (text: string, path: string): UsageEntry | null => {
  const parsed = parseTemplate(text, path);

  if (parsed.errors !== null) return null;

  const visitor = new ClassUsageVisitor();

  tmplAstVisitAll(visitor, parsed.nodes);

  const names = [...visitor.names];
  const patterns = [...visitor.patterns];
  const entry: UsageEntry = { names, patterns, isDynamic: visitor.isDynamic };

  return entry;
};

const sourceUsage = (source: TemplateSource): UsageEntry | null => {
  if (source.kind === 'unknown') return null;

  if (source.kind === 'inline') return parseUsage(source.source, source.path);

  return readCached(templates, source.path, parseUsage) ?? null;
};

export const templateUsage = (sources: TemplateSource[]): TemplateUsage => {
  const names = new Set<string>();
  const patterns = new Set<string>();

  for (const source of sources) {
    const entry = sourceUsage(source);

    if (entry === null) return UNKNOWN_USAGE;

    if (entry.isDynamic) return UNKNOWN_USAGE;

    for (const name of entry.names) names.add(name);

    for (const pattern of entry.patterns) patterns.add(pattern);
  }

  const patternList = [...patterns];
  const compiled = patternList.map(toRegExp);
  const has = classMatcher(names, compiled);
  const size = names.size;
  const usage: TemplateUsage = { has, isDynamic: false, size };

  return usage;
};
