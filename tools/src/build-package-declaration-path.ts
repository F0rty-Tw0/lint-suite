import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';

import ts from 'typescript';

import type { BuildPackageContext } from './common/build-package.type.ts';

type DeclarationEdit = {
  readonly end: number;
  readonly replacement: string;
  readonly start: number;
};

const privateImportPrefix = '@lint-suite/rule-internals/';

const staysInside = (relativePath: string): boolean => {
  const leavesRoot = relativePath.startsWith('..');
  const isOtherRoot = isAbsolute(relativePath);

  return !leavesRoot && !isOtherRoot;
};

export const declarationPath = (
  context: BuildPackageContext,
  sourcePath: string
): string => {
  const ownPath = relative(context.sourceRoot, sourcePath);
  const isOwnSource = staysInside(ownPath);

  if (isOwnSource) {
    return resolve(context.outputRoot, ownPath.replace(/\.ts$/, '.d.ts'));
  }

  const privatePath = relative(context.privateRoot, sourcePath);
  const isPrivateSource = staysInside(privatePath);

  if (isPrivateSource) {
    return resolve(
      context.outputRoot,
      'internal',
      privatePath.replace(/\.ts$/, '.d.ts')
    );
  }

  throw new Error(`Declaration escapes owning package: ${sourcePath}`);
};

const declarationImportSpecifier = (
  context: BuildPackageContext,
  destination: string,
  importPath: string
): string => {
  const sourcePath = resolve(
    context.privateRoot,
    importPath.slice(privateImportPrefix.length)
  );
  const targetPath = declarationPath(context, sourcePath);
  const relativePath = relative(dirname(destination), targetPath);
  const segments = relativePath.split(sep);
  const declarationSpecifier = segments.join('/');
  const specifier = declarationSpecifier.replace(/\.d\.ts$/, '.js');
  const isRelative = specifier.startsWith('.');

  if (isRelative) return specifier;

  return `./${specifier}`;
};

export const rewrittenDeclaration = (
  context: BuildPackageContext,
  destination: string,
  fileName: string,
  text: string
): string => {
  const declaration = ts.createSourceFile(
    fileName,
    text,
    ts.ScriptTarget.Latest,
    true
  );
  const edits: DeclarationEdit[] = [];
  const recordPrivateImport = (literal: ts.StringLiteral): void => {
    const isPrivateImport = literal.text.startsWith(privateImportPrefix);

    if (!isPrivateImport) return;

    const specifier = declarationImportSpecifier(
      context,
      destination,
      literal.text
    );
    const edit: DeclarationEdit = {
      end: literal.end,
      replacement: JSON.stringify(specifier),
      start: literal.getStart(declaration)
    };

    edits.push(edit);
  };
  const visit = (node: ts.Node): void => {
    if (ts.isStringLiteral(node)) {
      recordPrivateImport(node);
    }

    ts.forEachChild(node, visit);
  };

  visit(declaration);

  let rewritten = text;
  const reverseEdits = edits.toReversed();

  for (const edit of reverseEdits) {
    rewritten =
      rewritten.slice(0, edit.start) +
      edit.replacement +
      rewritten.slice(edit.end);
  }

  return rewritten;
};
