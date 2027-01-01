import type { ClassMatcher, TemplateClass } from '@lint-suite/rule-internals/common/class-usage.type.ts';

export type RuleOptions = {
  readonly ignoreClassPatterns: string[];
};

export type MessageIds = 'missingBase';

export type ElementClasses = {
  readonly reportable: TemplateClass[];
  readonly has: ClassMatcher;
};
