import type { TSESTree } from '@typescript-eslint/utils';

export type Options = [];

export type MessageIds = 'commentedOutCode';

export type CommentedText = {
  readonly text: string;
  readonly loc: TSESTree.SourceLocation;
};
