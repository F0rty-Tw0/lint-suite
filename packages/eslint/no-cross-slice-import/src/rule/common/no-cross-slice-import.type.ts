import type { TSESTree } from '@typescript-eslint/utils';

export type Options = [];

/** What is wrong with a statement of an API index, by its form alone. */
export type StatementMessageId = 'apiExportAll' | 'apiNotReExport';

export type MessageIds =
  | 'apiExtraFile'
  | 'apiForeignName'
  | 'circularSliceImport'
  | 'crossSliceImport'
  | 'mutualSliceImport'
  | 'shellImport'
  | StatementMessageId;

export type Problem = {
  readonly messageId: MessageIds;
  readonly data: Readonly<Record<string, string>>;
};

type ProblemNode = {
  readonly node: TSESTree.Node;
};

export type ApiProblem = Problem & ProblemNode;

/** A name that an API index takes from `source`, as the source exports it. */
export type TakenName = {
  readonly node: TSESTree.Node;
  readonly name: string;
  readonly source: string;
};

export type ApiIndexFile = {
  readonly filename: string;
  readonly cwd: string;
  /** The name of the slice that holds the API. */
  readonly slice: string;
  /** The path of the folder of that slice, without a slash at its end. */
  readonly folder: string;
};
