import type { ParseSourceSpan } from '@angular/compiler';

import type {
  ClassMatcher,
  TemplateClass
} from '@lint-suite/rule-internals/common/class-usage.type.ts';
import type { TSESTree } from '@typescript-eslint/utils';

export type RuleOptions = {
  readonly ignoreClassPatterns: string[];
};

export type MessageIds = 'missingBase';

export type ElementClasses = {
  readonly reportable: TemplateClass[];
  readonly has: ClassMatcher;
};

export type TemplateParserServices = {
  readonly convertNodeSourceSpanToLoc: (
    span: ParseSourceSpan
  ) => TSESTree.SourceLocation;
};
