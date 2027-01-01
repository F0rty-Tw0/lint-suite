import type { TSESLint } from '@typescript-eslint/utils';

import type { ClassNode } from '../../common/no-public-writable-signal.type.ts';

export type ParsedClass = {
  readonly node: ClassNode;
  readonly sourceCode: TSESLint.SourceCode;
};
