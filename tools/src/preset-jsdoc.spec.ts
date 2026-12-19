import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

type DocumentedExport = {
  readonly entry: string;
  readonly name: string;
  readonly doc: string;
  readonly rules: string[];
};

type NamedDeclaration = {
  readonly name: string;
  readonly declaration: ts.Declaration;
};

type WrapperExpression =
  ts.ParenthesizedExpression | ts.AsExpression | ts.SatisfiesExpression;

const REPO_ROOT = join(import.meta.dirname, '../..');
const ENTRIES = [
  'packages/lint-suite/src/eslint.ts',
  'packages/lint-suite/src/stylelint.ts',
  'packages/oxlint/config/src/index.ts'
];
const BLOB_URL = 'https://github.com/F0rty-Tw0/lint-suite/blob/master';
// A new preset needs a page in docs/rules or an entry here.
const EXPORTS_WITHOUT_PAGE = [
  'packages/lint-suite/src/eslint.ts#prettier',
  'packages/lint-suite/src/eslint.ts#recommended',
  'packages/oxlint/config/src/index.ts#defineLintSuiteConfig'
];
// Every other page has the name of its export in kebab-case.
const PAGE_NAMES = new Map([
  ['packages/oxlint/config/src/index.ts#recommended', 'README'],
  ['packages/oxlint/config/src/index.ts#typescriptTypeAware', 'typescript']
]);
const COMPILER_OPTIONS: ts.CompilerOptions = {
  allowImportingTsExtensions: true,
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
  noEmit: true,
  skipLibCheck: true,
  types: []
};

const entryPaths = ENTRIES.map((entry) => join(REPO_ROOT, entry));
const program = ts.createProgram(entryPaths, COMPILER_OPTIONS);
const checker = program.getTypeChecker();

const resolveAlias = (symbol: ts.Symbol): ts.Symbol => {
  const isAlias = (symbol.flags & ts.SymbolFlags.Alias) !== 0;

  if (!isAlias) return symbol;

  return checker.getAliasedSymbol(symbol);
};

const declarationOf = (
  symbol: ts.Symbol | undefined
): ts.Declaration | undefined => {
  if (symbol === undefined) return undefined;

  const resolved = resolveAlias(symbol);

  return resolved.declarations?.[0];
};

const jsDocOf = (declaration: ts.Declaration): string => {
  const docs = ts.getJSDocCommentsAndTags(declaration).filter(ts.isJSDoc);
  const texts = docs.map((doc) => doc.getText());

  return texts.join('\n');
};

const literalTextOf = (node: ts.Node | undefined): string[] => {
  const isLiteral = node !== undefined && ts.isStringLiteral(node);

  if (!isLiteral) return [];

  return [node.text];
};

const specifiersOf = (statement: ts.Statement): string[] => {
  const isModuleStatement =
    ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement);

  if (!isModuleStatement) return [];

  return literalTextOf(statement.moduleSpecifier);
};

const relativeImports = (sourceFile: ts.SourceFile): string[] => {
  const directory = dirname(sourceFile.fileName);
  const specifiers = sourceFile.statements.flatMap((statement) =>
    specifiersOf(statement)
  );
  const local = specifiers.filter((specifier) => specifier.startsWith('.'));

  return local.map((specifier) => resolve(directory, specifier));
};

const sourceFileAt = (path: string): ts.SourceFile[] => {
  const sourceFile = program.getSourceFile(path);

  if (sourceFile === undefined) return [];

  return [sourceFile];
};

const unseenImports = (
  sourceFile: ts.SourceFile,
  seen: ReadonlySet<string>
): ts.SourceFile[] => {
  const imports = relativeImports(sourceFile);
  const unique = new Set(imports);
  const paths = Array.from(unique);
  const unseen = paths.filter((path) => !seen.has(path));

  return unseen.flatMap((path) => sourceFileAt(path));
};

// Walks relative imports from the preset's own file, stopping at the files of the entry's other exports.
const ownFiles = (
  start: ts.SourceFile,
  presetFiles: ReadonlySet<string>
): ts.SourceFile[] => {
  const seen = new Set(presetFiles);
  const files = [start];

  seen.add(start.fileName);

  for (const current of files) {
    const next = unseenImports(current, seen);

    for (const file of next) {
      seen.add(file.fileName);
      files.push(file);
    }
  }

  return files;
};

const initializerOf = (
  symbol: ts.Symbol | undefined
): ts.Expression | undefined => {
  const declaration = declarationOf(symbol);
  const isVariable =
    declaration !== undefined && ts.isVariableDeclaration(declaration);

  if (!isVariable) return undefined;

  return declaration.initializer;
};

// `({ ... })`, `{ ... } as const` and `{ ... } satisfies T` wrap the literal.
// Not followed: `cond ? A : B`, `Object.freeze({ ... })` and computed keys; no preset sets rules that way.
const isWrapper = (
  expression: ts.Expression
): expression is WrapperExpression => {
  return (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isSatisfiesExpression(expression)
  );
};

const unwrapped = (expression: ts.Expression): ts.Expression => {
  if (!isWrapper(expression)) return expression;

  return unwrapped(expression.expression);
};

const asObjectLiteral = (
  expression: ts.Expression | undefined
): ts.ObjectLiteralExpression | undefined => {
  if (expression === undefined) return undefined;

  const literal = unwrapped(expression);

  if (!ts.isObjectLiteralExpression(literal)) return undefined;

  return literal;
};

const objectLiteralFrom = (
  expression: ts.Expression
): ts.ObjectLiteralExpression | undefined => {
  const literal = asObjectLiteral(expression);

  if (literal !== undefined) return literal;

  const symbol = checker.getSymbolAtLocation(expression);
  const initializer = initializerOf(symbol);

  return asObjectLiteral(initializer);
};

const rulesObjectOf = (
  property: ts.ObjectLiteralElementLike
): ts.ObjectLiteralExpression | undefined => {
  if (ts.isShorthandPropertyAssignment(property)) {
    const symbol = checker.getShorthandAssignmentValueSymbol(property);
    const initializer = initializerOf(symbol);

    return asObjectLiteral(initializer);
  }

  if (!ts.isPropertyAssignment(property)) return undefined;

  return objectLiteralFrom(property.initializer);
};

const literalNameOf = (name: ts.PropertyName): string[] => {
  const isLiteral = ts.isStringLiteral(name) || ts.isIdentifier(name);

  if (!isLiteral) return [];

  return [name.text];
};

const ruleNamesOf = (
  rulesObject: ts.ObjectLiteralExpression | undefined
): string[] => {
  if (rulesObject === undefined) return [];

  return rulesObject.properties.flatMap((property) => {
    if (ts.isPropertyAssignment(property)) return literalNameOf(property.name);

    if (!ts.isSpreadAssignment(property)) return [];

    // An upstream config has no local object literal, so its rules stay out.
    const spreadObject = objectLiteralFrom(property.expression);

    return ruleNamesOf(spreadObject);
  });
};

const propertyNamed = (
  objectLiteral: ts.ObjectLiteralExpression,
  name: string
): ts.ObjectLiteralElementLike | undefined => {
  return objectLiteral.properties.find(
    (property) => property.name?.getText() === name
  );
};

const rulesSetBy = (objectLiteral: ts.ObjectLiteralExpression): string[] => {
  const rulesProperty = propertyNamed(objectLiteral, 'rules');
  // An ESLint plugin object (`{ meta, rules }`) maps rule names to implementations, not severities.
  const metaProperty = propertyNamed(objectLiteral, 'meta');
  const isPlugin = metaProperty !== undefined;

  if (rulesProperty === undefined || isPlugin) return [];

  const rulesObject = rulesObjectOf(rulesProperty);

  return ruleNamesOf(rulesObject);
};

const rulesAt = (node: ts.Node): string[] => {
  if (!ts.isObjectLiteralExpression(node)) return [];

  return rulesSetBy(node);
};

const rulesIn = (sourceFile: ts.SourceFile): string[] => {
  const names: string[] = [];
  const visit = (node: ts.Node): void => {
    const found = rulesAt(node);

    names.push(...found);
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);

  return names;
};

const moduleSymbolOf = (entry: string): ts.Symbol => {
  const entryPath = join(REPO_ROOT, entry);
  const entryFile = program.getSourceFile(entryPath);

  if (entryFile === undefined) throw new Error(`Cannot load ${entry}`);

  const moduleSymbol = checker.getSymbolAtLocation(entryFile);

  if (moduleSymbol === undefined) throw new Error(`No exports in ${entry}`);

  return moduleSymbol;
};

const namedDeclarationOf = (symbol: ts.Symbol): NamedDeclaration[] => {
  const declaration = declarationOf(symbol);

  if (declaration === undefined) return [];

  const named = { name: symbol.name, declaration };

  return [named];
};

const fileNameOf = ({ declaration }: NamedDeclaration): string => {
  const sourceFile = declaration.getSourceFile();

  return sourceFile.fileName;
};

const documentedExportOf = (
  entry: string,
  { name, declaration }: NamedDeclaration,
  presetFiles: ReadonlySet<string>
): DocumentedExport => {
  const sourceFile = declaration.getSourceFile();
  const files = ownFiles(sourceFile, presetFiles);
  const names = files.flatMap((file) => rulesIn(file));
  const unique = new Set(names);
  const rules = [...unique];
  const doc = jsDocOf(declaration);
  const documented = { entry, name, doc, rules };

  return documented;
};

const documentedExportsOf = (entry: string): DocumentedExport[] => {
  const moduleSymbol = moduleSymbolOf(entry);
  const symbols = checker.getExportsOfModule(moduleSymbol);
  const declared = symbols.flatMap((symbol) => namedDeclarationOf(symbol));
  const fileNames = declared.map((named) => fileNameOf(named));
  const presetFiles = new Set(fileNames);

  return declared.map((named) => documentedExportOf(entry, named, presetFiles));
};

const kebabCase = (name: string): string => {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
};

const keyOf = ({ entry, name }: DocumentedExport): string => `${entry}#${name}`;

const pageOf = (documented: DocumentedExport): string => {
  const key = keyOf(documented);
  const pageName = PAGE_NAMES.get(key) ?? kebabCase(documented.name);

  return `docs/rules/${pageName}.md`;
};

const DOCUMENTED_EXPORTS = ENTRIES.flatMap((entry) =>
  documentedExportsOf(entry)
);
const PRESETS_WITH_RULES = DOCUMENTED_EXPORTS.filter(
  ({ rules }) => rules.length > 0
);
const EXPORTS_WITH_PAGE = DOCUMENTED_EXPORTS.filter((documented) => {
  const key = keyOf(documented);

  return !EXPORTS_WITHOUT_PAGE.includes(key);
});

describe('FEATURE: JSDoc of the exported lint presets', (): void => {
  describe('GIVEN every named export of a preset entry file', (): void => {
    it.each(DOCUMENTED_EXPORTS)(
      'WHEN $name from $entry is read THEN its JSDoc is not empty',
      ({ doc }): void => {
        const text = doc.replace(/[/*\s]/g, '');

        expect(text, 'missing JSDoc').not.toBe('');
      }
    );
  });

  describe('GIVEN a preset that sets rules in its own source', (): void => {
    it.each(PRESETS_WITH_RULES)(
      'WHEN $name from $entry is read THEN its JSDoc names each rule in backticks',
      ({ doc, rules }): void => {
        const missing = rules.filter((rule) => !doc.includes(`\`${rule}\``));

        expect(missing, 'rules missing from the JSDoc').toStrictEqual([]);
      }
    );
  });

  describe('GIVEN a preset that has a rule page', (): void => {
    it.each(EXPORTS_WITH_PAGE)(
      'WHEN $name from $entry is read THEN its JSDoc links to its rule page',
      (documented): void => {
        const page = pageOf(documented);
        const pagePath = join(REPO_ROOT, page);

        expect(existsSync(pagePath), `${page} does not exist`).toBe(true);
        expect(documented.doc, 'missing link').toContain(`${BLOB_URL}/${page}`);
      }
    );
  });
});
