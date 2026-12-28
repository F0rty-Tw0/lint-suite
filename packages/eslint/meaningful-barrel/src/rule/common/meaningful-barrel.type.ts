import type { TSESTree } from '@typescript-eslint/utils';

export type Options = [];

export type MessageIds = 'exportAll' | 'singleFile';

export type ReExport = {
  /** The statement to report: the import when a file imports a name first and exports it later. */
  readonly node: TSESTree.ProgramStatement;
  readonly source: string;
  /** Whether it passes on everything the source exports: `export *`, `export * as a` or an exported `import * as a`. */
  readonly isAll: boolean;
};
