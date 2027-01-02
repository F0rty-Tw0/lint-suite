import { DEFAULT_EXPORT } from '@lint-suite/rule-internals/common/module-exports.const.ts';
import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { moduleName } from '@lint-suite/rule-internals/utils/module-name.util.ts';
import { TSESTree } from '@typescript-eslint/utils';

import type { StatementMessageId, TakenName } from '../common/no-cross-slice-import.type.ts';

type Statement = TSESTree.ProgramStatement;

const { AST_NODE_TYPES } = TSESTree;

const requiredSource = ({ moduleReference }: TSESTree.TSImportEqualsDeclaration): TSESTree.Node | null => {
  return moduleReference.type === AST_NODE_TYPES.TSExternalModuleReference ? moduleReference.expression : null;
};

/** The node that holds the source of an import or export. `null` for a statement without one. */
export const statementSource = (statement: Statement): TSESTree.Node | null => {
  if (statement.type === AST_NODE_TYPES.TSImportEqualsDeclaration) return requiredSource(statement);

  if (statement.type === AST_NODE_TYPES.ImportDeclaration || statement.type === AST_NODE_TYPES.ExportAllDeclaration) {
    return statement.source;
  }

  if (statement.type !== AST_NODE_TYPES.ExportNamedDeclaration) return null;

  const { declaration, source } = statement;

  // `export import a = require('./a')`
  if (declaration?.type === AST_NODE_TYPES.TSImportEqualsDeclaration) return requiredSource(declaration);

  return source;
};

const listedNames = (statement: Statement): string[] => {
  if (statement.type !== AST_NODE_TYPES.ExportNamedDeclaration || statement.source) return [];

  return statement.specifiers.map(({ local }) => moduleName(local));
};

/** The names of the file that it exports with `export { … }`, as they are called in the file. */
export const listedExports = (statements: Statement[]): ReadonlySet<string> => new Set(statements.flatMap(listedNames));

const importProblem = ({ specifiers }: TSESTree.ImportDeclaration, listed: ReadonlySet<string>): StatementMessageId | undefined => {
  const isWholeModule = specifiers.some(({ type }) => type === AST_NODE_TYPES.ImportNamespaceSpecifier);

  if (isWholeModule) return 'apiExportAll';

  const isPassedOn = specifiers.length > 0 && specifiers.every(({ local }) => listed.has(local.name));

  return isPassedOn ? undefined : 'apiNotReExport';
};

const exportProblem = (statement: TSESTree.ExportNamedDeclaration): StatementMessageId | undefined => {
  const { declaration, source, specifiers } = statement;
  const isWithoutName = source !== null && specifiers.length === 0;

  return declaration !== null || isWithoutName ? 'apiNotReExport' : undefined;
};

/** What is wrong with a statement of an API index by its form. `listed` holds the names of `listedExports`. */
export const statementProblem = (statement: Statement, listed: ReadonlySet<string>): StatementMessageId | undefined => {
  if (statement.type === AST_NODE_TYPES.ExportAllDeclaration) return 'apiExportAll';

  if (statement.type === AST_NODE_TYPES.ImportDeclaration) return importProblem(statement, listed);

  if (statement.type === AST_NODE_TYPES.ExportNamedDeclaration) return exportProblem(statement);

  return 'apiNotReExport';
};

const importedName = (node: TSESTree.ImportClause): string => {
  if (node.type !== AST_NODE_TYPES.ImportSpecifier) return DEFAULT_EXPORT;

  return moduleName(node.imported);
};

const takenName = (node: TSESTree.Node, name: string, source: string): TakenName => {
  const taken: TakenName = { node, name, source };

  return taken;
};

/** The names that a statement without a problem takes from its source. */
export const takenNames = (statement: Statement): TakenName[] => {
  const source = literalText(statementSource(statement));

  if (source === undefined) return [];

  if (statement.type === AST_NODE_TYPES.ImportDeclaration) {
    return statement.specifiers.map((node) => takenName(node, importedName(node), source));
  }

  if (statement.type !== AST_NODE_TYPES.ExportNamedDeclaration) return [];

  return statement.specifiers.map((node) => takenName(node, moduleName(node.local), source));
};
