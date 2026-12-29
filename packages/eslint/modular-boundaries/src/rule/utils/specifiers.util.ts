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
import type { CallExpression, Expression, FileReference, Node, SourceFile } from 'typescript';

/**
 * A `require.resolve` or `import.meta.resolve` mention in the text, whitespace
 * and an optional-chaining `?.` allowed at each dot. Wider than the parser on
 * purpose: a miss here hides a real call, a false hit only costs a parse.
 */
const RESOLVE_CALL = /\b(?:require|import\s*\.\s*meta)\s*\??\.\s*resolve\b/;

/**
 * A `.require` mention in the text. A false hit, such as a comment that ends
 * in a period above a `require` call, only costs a parse.
 */
const MEMBER_REQUIRE = /\.\s*require\b/;

/**
 * A name in the receiver whose `require` loads a module, as in `module`,
 * `(window as any)`, `freeModule`, `require.main` or `import.meta`. It may sit anywhere in
 * the receiver: a false hit keeps a method argument as an import, a miss hides
 * a real one.
 */
const MODULE_LOADER =
  /\b(?:\w*module|\w*window|main|parent|top|self|global|globalThis|defaultView|opener|remote|nw|import\s*\.\s*meta)\b/i;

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

const childrenOf = (node: Node): Node[] => {
  const children: Node[] = [];

  forEachChild(node, (child): void => {
    children.push(child);
  });

  return children;
};

/** Visits every call in source order. Uses a stack, since recursion overflows on a long `a + b + …` chain. */
const visitCalls = (sourceFile: SourceFile, visitCall: (call: CallExpression) => void): void => {
  const pending: Node[] = [sourceFile];

  while (pending.length > 0) {
    const node = pending.pop();

    if (node === undefined) return;

    const isCall = isCallExpression(node);

    if (isCall) visitCall(node);

    for (const child of childrenOf(node).reverse()) pending.push(child);
  }
};

/** Whether `callee` is a method that only shares its name with `require`, such as `cache.require`. */
const isMethodNamedRequire = (callee: Expression, sourceFile: SourceFile): boolean => {
  const isAccess = isPropertyAccessExpression(callee);

  if (!isAccess) return false;

  if (callee.name.text !== 'require') return false;

  const receiver = callee.expression.getText(sourceFile);

  return !MODULE_LOADER.test(receiver);
};

/** Start of every first argument passed to a method named `require`. */
const methodArgumentStarts = (text: string, path: string): Set<number> => {
  const starts = new Set<number>();
  const mentionsMember = MEMBER_REQUIRE.test(text);

  if (!mentionsMember) return starts;

  const sourceFile = createSourceFile(path, text, ScriptTarget.Latest, false);
  const addMethodArgument = ({ expression, arguments: [first] }: CallExpression): void => {
    if (first === undefined) return;

    const isMethod = isMethodNamedRequire(expression, sourceFile);

    if (isMethod) starts.add(first.getStart(sourceFile));
  };

  visitCalls(sourceFile, addMethodArgument);

  return starts;
};

/**
 * Import specifiers of a source text (static, type, re-export, `require`,
 * dynamic `import`), read by the TypeScript scanner. The scanner also reports
 * the argument of any method named `require`; a file that mentions one is
 * parsed to drop it. `path` picks the script kind.
 */
export const extractSpecifiers = (text: string, path = 'source.ts'): string[] => {
  const { importedFiles } = preProcessFile(text, true, true);
  const methodArguments = methodArgumentStarts(text, path);

  return importedFiles.filter(({ pos }) => !methodArguments.has(pos)).map(nameOf);
};

/**
 * String-literal first arguments of `import.meta.resolve(...)` and
 * `require.resolve(...)`, which `extractSpecifiers` does not see. Only real
 * calls count: text inside strings and comments is not code. Variable and
 * substituted template arguments are skipped. `path` picks the script kind.
 */
export const extractResolvedSpecifiers = (text: string, path = 'source.ts'): string[] => {
  const mentionsResolve = RESOLVE_CALL.test(text);

  if (!mentionsResolve) return [];

  const sourceFile = createSourceFile(path, text, ScriptTarget.Latest, false);
  const found: string[] = [];

  visitCalls(sourceFile, (call): void => addResolvedLiteral(call, found));

  return found;
};
