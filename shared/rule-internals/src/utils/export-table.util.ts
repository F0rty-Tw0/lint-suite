import {
  ScriptTarget,
  createSourceFile,
  isExportAssignment,
  isExportDeclaration,
  isIdentifier,
  isNamedExports,
  isStringLiteral
} from 'typescript';
import type { ExportAssignment, ExportDeclaration, ExportSpecifier, Statement } from 'typescript';

import { DEFAULT_EXPORT } from '../common/module-exports.const.ts';
import type { ExportTable, ExportedName, ReExport } from '../common/module-exports.type.ts';
import { declaredExports } from './declared-names.util.ts';
import { importedBindings } from './imported-bindings.util.ts';

type Bindings = ReadonlyMap<string, ReExport>;

const exportedName = (name: string, from: ReExport | null): ExportedName => {
  const exported: ExportedName = { name, from };

  return exported;
};

const sourceOf = ({ moduleSpecifier }: ExportDeclaration): string | undefined => {
  if (!moduleSpecifier || !isStringLiteral(moduleSpecifier)) return undefined;

  return moduleSpecifier.text;
};

/** `original` as another file exports it, or as this file imports it. `null` when this file declares it. */
const originOf = (original: string, source: string | undefined, bindings: Bindings): ReExport | null => {
  if (source === undefined) return bindings.get(original) ?? null;

  const origin: ReExport = { source, name: original };

  return origin;
};

const listedExports = (statement: ExportDeclaration, bindings: Bindings): ExportedName[] => {
  const { exportClause } = statement;
  const source = sourceOf(statement);

  if (!exportClause) return [];

  const toExported = ({ name, propertyName = name }: ExportSpecifier): ExportedName => {
    return exportedName(name.text, originOf(propertyName.text, source, bindings));
  };

  if (isNamedExports(exportClause)) return exportClause.elements.map(toExported);

  if (source === undefined) return [];

  const wholeModule: ReExport = { source, name: null };

  return [exportedName(exportClause.name.text, wholeModule)];
};

const assignedExport = ({ expression }: ExportAssignment, bindings: Bindings): ExportedName => {
  if (!isIdentifier(expression)) return exportedName(DEFAULT_EXPORT, null);

  return exportedName(DEFAULT_EXPORT, bindings.get(expression.text) ?? null);
};

const statementExports = (statement: Statement, bindings: Bindings): ExportedName[] => {
  if (isExportDeclaration(statement)) return listedExports(statement, bindings);

  if (isExportAssignment(statement)) return [assignedExport(statement, bindings)];

  return declaredExports(statement).map((name) => exportedName(name, null));
};

const starSources = (statement: Statement): string[] => {
  if (!isExportDeclaration(statement) || statement.exportClause) return [];

  const source = sourceOf(statement);

  if (source === undefined) return [];

  return [source];
};

/** What the file exports, by its syntax alone. */
export const exportTableOf = (text: string, path: string): ExportTable => {
  const { statements } = createSourceFile(path, text, ScriptTarget.Latest);
  const bindings = importedBindings([...statements]);
  const names = statements.flatMap((statement) => statementExports(statement, bindings));
  const stars = statements.flatMap(starSources);
  const table: ExportTable = { names, stars };

  return table;
};
