import { AST_NODE_TYPES } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';

import type { ReExport } from '../common/meaningful-barrel.type.ts';

type Statement = TSESTree.ProgramStatement;

type LocalNames = {
  readonly imported: ReadonlySet<string>;
  readonly exported: ReadonlySet<string>;
};

const importedNames = (statement: Statement): string[] => {
  if (statement.type !== AST_NODE_TYPES.ImportDeclaration) return [];

  return statement.specifiers.map(({ local }) => local.name);
};

const locallyExportedNames = (statement: Statement): string[] => {
  if (statement.type !== AST_NODE_TYPES.ExportNamedDeclaration || statement.source) return [];

  return statement.specifiers.map(({ local }) => local.name);
};

const isEveryNameIn = (names: string[], known: ReadonlySet<string>): boolean => names.every((name) => known.has(name));

const isReExportingImport = (statement: TSESTree.ImportDeclaration, { exported }: LocalNames): boolean => {
  const names = importedNames(statement);

  return names.length > 0 && isEveryNameIn(names, exported);
};

const isReExportingExport = (statement: TSESTree.ExportNamedDeclaration, { imported }: LocalNames): boolean => {
  if (statement.declaration) return false;

  if (statement.source) return statement.specifiers.length > 0;

  return isEveryNameIn(locallyExportedNames(statement), imported);
};

const isBarrelStatement = (statement: Statement, names: LocalNames): boolean => {
  if (statement.type === AST_NODE_TYPES.ExportAllDeclaration) return true;

  if (statement.type === AST_NODE_TYPES.ImportDeclaration) return isReExportingImport(statement, names);

  if (statement.type === AST_NODE_TYPES.ExportNamedDeclaration) return isReExportingExport(statement, names);

  return false;
};

const sourceOf = (statement: Statement): string | undefined => {
  if (statement.type === AST_NODE_TYPES.ExportAllDeclaration) return statement.source.value;

  if (statement.type === AST_NODE_TYPES.ImportDeclaration) return statement.source.value;

  if (statement.type === AST_NODE_TYPES.ExportNamedDeclaration) return statement.source?.value;

  return undefined;
};

const passesOnAll = (statement: Statement): boolean => {
  if (statement.type === AST_NODE_TYPES.ExportAllDeclaration) return true;

  if (statement.type !== AST_NODE_TYPES.ImportDeclaration) return false;

  return statement.specifiers.some(({ type }) => type === AST_NODE_TYPES.ImportNamespaceSpecifier);
};

const toReExports = (statement: Statement): ReExport[] => {
  const source = sourceOf(statement);

  if (source === undefined) return [];

  const isAll = passesOnAll(statement);

  return [{ node: statement, source, isAll }];
};

/** The re-exports of a file in source order; empty when a statement of the file does anything else. */
export const reExportsOf = (body: Statement[]): ReExport[] => {
  const imported = new Set(body.flatMap(importedNames));
  const exported = new Set(body.flatMap(locallyExportedNames));
  const names: LocalNames = { imported, exported };
  const isBarrel = body.every((statement) => isBarrelStatement(statement, names));

  if (!isBarrel) return [];

  return body.flatMap(toReExports);
};
