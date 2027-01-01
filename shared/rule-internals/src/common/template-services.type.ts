import type { ParseSourceSpan } from '@angular/compiler';

import type { TSESTree } from '@typescript-eslint/utils';

export type TemplateParserServices = {
  readonly convertNodeSourceSpanToLoc: (span: ParseSourceSpan) => TSESTree.SourceLocation;
};
