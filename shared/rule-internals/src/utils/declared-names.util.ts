import {
  SyntaxKind,
  canHaveModifiers,
  getModifiers,
  isBindingElement,
  isClassDeclaration,
  isEnumDeclaration,
  isFunctionDeclaration,
  isIdentifier,
  isImportEqualsDeclaration,
  isInterfaceDeclaration,
  isModuleDeclaration,
  isTypeAliasDeclaration,
  isVariableStatement
} from 'typescript';
import type { ArrayBindingElement, BindingName, Statement } from 'typescript';

import { DEFAULT_EXPORT } from '../common/module-exports.const.ts';

const boundNames = (name: BindingName): string[] => {
  if (isIdentifier(name)) return [name.text];

  const elements: ArrayBindingElement[] = [...name.elements];
  // A hole in `[a, , b]` binds nothing.
  const bound = elements.filter(isBindingElement);

  return bound.flatMap((element) => boundNames(element.name));
};

const namesOf = (statement: Statement): string[] => {
  if (isVariableStatement(statement)) return statement.declarationList.declarations.flatMap(({ name }) => boundNames(name));

  const isNamed =
    isClassDeclaration(statement) ||
    isEnumDeclaration(statement) ||
    isFunctionDeclaration(statement) ||
    isImportEqualsDeclaration(statement) ||
    isInterfaceDeclaration(statement) ||
    isModuleDeclaration(statement) ||
    isTypeAliasDeclaration(statement);

  if (!isNamed || !statement.name) return [];

  return [statement.name.text];
};

const keywordsOf = (statement: Statement): SyntaxKind[] => {
  if (!canHaveModifiers(statement)) return [];

  const modifiers = getModifiers(statement) ?? [];

  return modifiers.map(({ kind }) => kind);
};

/** The names that the statement declares behind the keyword `export`. */
export const declaredExports = (statement: Statement): string[] => {
  const keywords = keywordsOf(statement);
  const isExported = keywords.includes(SyntaxKind.ExportKeyword);
  const isDefault = keywords.includes(SyntaxKind.DefaultKeyword);

  if (!isExported) return [];

  if (isDefault) return [DEFAULT_EXPORT];

  return namesOf(statement);
};
