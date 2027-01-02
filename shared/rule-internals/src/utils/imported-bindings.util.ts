import { isImportDeclaration, isNamespaceImport, isStringLiteral } from 'typescript';
import type { ImportClause, NamedImportBindings, Statement } from 'typescript';

import { DEFAULT_EXPORT } from '../common/module-exports.const.ts';
import type { ReExport } from '../common/module-exports.type.ts';

type Binding = [string, ReExport];

const binding = (local: string, source: string, name: string | null): Binding => {
  const origin: ReExport = { source, name };

  return [local, origin];
};

const bracedBindings = (bindings: NamedImportBindings | undefined, source: string): Binding[] => {
  if (!bindings) return [];

  if (isNamespaceImport(bindings)) return [binding(bindings.name.text, source, null)];

  return bindings.elements.map(({ name, propertyName = name }) => binding(name.text, source, propertyName.text));
};

const clauseBindings = ({ name, namedBindings }: ImportClause, source: string): Binding[] => {
  const braced = bracedBindings(namedBindings, source);

  if (!name) return braced;

  return [binding(name.text, source, DEFAULT_EXPORT), ...braced];
};

const statementBindings = (statement: Statement): Binding[] => {
  if (!isImportDeclaration(statement) || !statement.importClause) return [];

  const { importClause, moduleSpecifier } = statement;

  if (!isStringLiteral(moduleSpecifier)) return [];

  return clauseBindings(importClause, moduleSpecifier.text);
};

/** The local names that the statements import, with their source. */
export const importedBindings = (statements: Statement[]): ReadonlyMap<string, ReExport> => {
  return new Map(statements.flatMap(statementBindings));
};
