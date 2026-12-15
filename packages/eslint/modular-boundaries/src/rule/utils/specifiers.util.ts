import {
  ScriptTarget,
  SyntaxKind,
  createSourceFile,
  forEachChild,
  isCallExpression,
  isIdentifier,
  isMetaProperty,
  isPropertyAccessExpression,
  isStringLiteralLike,
  preProcessFile
} from 'typescript';
import type {
  CallExpression,
  Expression,
  FileReference,
  Node
} from 'typescript';

/**
 * A `require.resolve` or `import.meta.resolve` mention in the text, whitespace
 * and an optional-chaining `?.` allowed at each dot. Wider than the parser on
 * purpose: a miss here hides a real call, a false hit only costs a parse.
 */
const RESOLVE_CALL = /\b(?:require|import\s*\.\s*meta)\s*\??\.\s*resolve\b/;

const nameOf = (reference: FileReference): string => reference.fileName;

const isResolveReceiver = (receiver: Expression): boolean => {
  const isName = isIdentifier(receiver);

  if (isName) return receiver.text === 'require';

  const isMeta = isMetaProperty(receiver);

  if (!isMeta) return false;

  const isImport = receiver.keywordToken === SyntaxKind.ImportKeyword;

  return isImport && receiver.name.text === 'meta';
};

const isResolveCallee = (callee: Expression): boolean => {
  const isAccess = isPropertyAccessExpression(callee);

  if (!isAccess) return false;

  if (callee.name.text !== 'resolve') return false;

  return isResolveReceiver(callee.expression);
};

const addResolvedLiteral = (call: CallExpression, found: string[]): void => {
  const isResolve = isResolveCallee(call.expression);

  if (!isResolve) return;

  const [first] = call.arguments;

  if (first === undefined) return;

  const isLiteral = isStringLiteralLike(first);

  if (isLiteral) found.push(first.text);
};

/**
 * Import specifiers of a source text (static, type, re-export, `require`,
 * dynamic `import`), read by the TypeScript scanner without building an AST.
 */
export const extractSpecifiers = (text: string): string[] => {
  const { importedFiles } = preProcessFile(text, true, true);

  return importedFiles.map(nameOf);
};

/**
 * String-literal first arguments of `import.meta.resolve(...)` and
 * `require.resolve(...)`, which `extractSpecifiers` does not see. Only real
 * calls count: text inside strings and comments is not code. Variable and
 * substituted template arguments are skipped. `path` picks the script kind.
 */
export const extractResolvedSpecifiers = (
  text: string,
  path = 'source.ts'
): string[] => {
  const mentionsResolve = RESOLVE_CALL.test(text);

  if (!mentionsResolve) return [];

  const sourceFile = createSourceFile(path, text, ScriptTarget.Latest, false);
  const found: string[] = [];

  const visit = (node: Node): void => {
    const isCall = isCallExpression(node);

    if (isCall) addResolvedLiteral(node, found);

    forEachChild(node, visit);
  };

  visit(sourceFile);

  return found;
};
