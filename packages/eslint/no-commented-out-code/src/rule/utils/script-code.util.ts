import {
  ScriptTarget,
  SyntaxKind,
  canHaveDecorators,
  createSourceFile,
  getDecorators,
  isAwaitExpression,
  isBinaryExpression,
  isBlock,
  isCallExpression,
  isClassDeclaration,
  isConditionalExpression,
  isDeleteExpression,
  isEmptyStatement,
  isExpressionStatement,
  isIdentifier,
  isLabeledStatement,
  isMethodDeclaration,
  isNewExpression,
  isNumericLiteral,
  isParenthesizedExpression,
  isPostfixUnaryExpression,
  isPrefixUnaryExpression,
  isPropertyDeclaration,
  transpileModule
} from 'typescript';
import type { ClassElement, Expression, Statement } from 'typescript';

const CODE_END = /[;{}]$/;
const AWAITED_CALL = /^await\s.*\)$/s;
const CLASS_MEMBER = /^(@[A-Z]\w*\(|(public|private|protected|readonly|static|override|abstract)\s)/;
/** `e.g. save(order);` parses as a call of `e.g.save`. */
const EXAMPLE_START = /^(e\.g|i\.e)\.\s/i;
const JSX_FILE = /\.[jt]sx$/;
const SHORT_CIRCUITS = [SyntaxKind.AmpersandAmpersandToken, SyntaxKind.BarBarToken, SyntaxKind.QuestionQuestionToken];
const ARITHMETIC = [SyntaxKind.PlusToken, SyntaxKind.MinusToken, SyntaxKind.AsteriskToken, SyntaxKind.SlashToken];
const UPDATES = [SyntaxKind.PlusPlusToken, SyntaxKind.MinusMinusToken];

const statementsOf = (code: string, fileName: string): Statement[] => {
  const { diagnostics = [] } = transpileModule(code, { fileName, reportDiagnostics: true });

  if (diagnostics.length > 0) return [];

  const sourceFile = createSourceFile(fileName, code, ScriptTarget.Latest, true);

  return [...sourceFile.statements];
};

const isAssignment = (kind: SyntaxKind): boolean => {
  return kind >= SyntaxKind.FirstAssignment && kind <= SyntaxKind.LastAssignment;
};

const isBinaryEffect = (node: Expression, isRightEffect: (right: Expression) => boolean): boolean => {
  if (!isBinaryExpression(node)) return false;

  const { kind } = node.operatorToken;
  const isShortCircuit = SHORT_CIRCUITS.some((each) => each === kind);

  if (isShortCircuit) return isRightEffect(node.right);

  return isAssignment(kind);
};

const isUpdate = (node: Expression): boolean => {
  if (isPostfixUnaryExpression(node)) return true;

  return isPrefixUnaryExpression(node) && UPDATES.some((each) => each === node.operator);
};

/** Names, numbers and arithmetic: the right side of a formula such as `total = price * quantity;`. */
const isArithmetic = (node: Expression): boolean => {
  if (isParenthesizedExpression(node)) return isArithmetic(node.expression);

  if (!isBinaryExpression(node)) return isIdentifier(node) || isNumericLiteral(node);

  const { kind } = node.operatorToken;
  const isOperator = ARITHMETIC.some((each) => each === kind);

  return isOperator && isArithmetic(node.left) && isArithmetic(node.right);
};

const isFormula = (node: Expression): boolean => {
  if (!isBinaryExpression(node) || !isBinaryExpression(node.right)) return false;

  const isPlainAssignment = node.operatorToken.kind === SyntaxKind.EqualsToken;

  return isPlainAssignment && isIdentifier(node.left) && isArithmetic(node.right);
};

/** An expression that does something. `order;` and `a, b;` do nothing, so they are words. */
const isEffect = (node: Expression): boolean => {
  const isWords = isFormula(node);

  if (isWords) return false;

  if (isCallExpression(node)) return true;

  if (isAwaitExpression(node) || isDeleteExpression(node)) return !isIdentifier(node.expression);

  if (isNewExpression(node)) return node.arguments !== undefined;

  if (isConditionalExpression(node)) return isEffect(node.whenTrue) || isEffect(node.whenFalse);

  return isUpdate(node) || isBinaryEffect(node, isEffect);
};

/** `Note: save();` is a label and `{ id: 1 }` a block of one, so both are words. */
const isCodeStatement = (statement: Statement): boolean => {
  if (isLabeledStatement(statement) || isEmptyStatement(statement)) return false;

  if (isBlock(statement)) return statement.statements.some(isCodeStatement);

  if (isExpressionStatement(statement)) return isEffect(statement.expression);

  return true;
};

const hasDecorators = (member: ClassElement): boolean => {
  if (!canHaveDecorators(member)) return false;

  return getDecorators(member) !== undefined;
};

const isCodeMember = (member: ClassElement): boolean => {
  const isDecorated = hasDecorators(member);

  if (isDecorated) return true;

  if (isPropertyDeclaration(member)) return member.initializer !== undefined;

  return isMethodDeclaration(member) && member.body !== undefined;
};

const holdsMembers = (code: string, fileName: string): boolean => {
  const isMember = CLASS_MEMBER.test(code);

  if (!isMember) return false;

  const [statement] = statementsOf(`class Commented {\n${code}\n}`, fileName);

  return statement !== undefined && isClassDeclaration(statement) && statement.members.some(isCodeMember);
};

/** A call without a semicolon is mostly a label, as in `// save(order)` above an overload. `await` makes it code. */
const isAwaitedCall = (code: string, fileName: string): boolean => {
  const [statement, ...others] = statementsOf(code, fileName);

  if (statement === undefined || others.length > 0 || !isExpressionStatement(statement)) return false;

  const { expression } = statement;

  return isAwaitExpression(expression) && isCallExpression(expression.expression);
};

/** A word on a line of its own above the rest, such as `Usage`, introduces an example. */
const hasTitle = ([first, ...others]: Statement[]): boolean => {
  if (first === undefined || others.length === 0 || !isExpressionStatement(first)) return false;

  return isIdentifier(first.expression);
};

export const isScriptCode = (text: string, filename: string): boolean => {
  const isExample = EXAMPLE_START.test(text);

  if (isExample) return false;

  const fileName = JSX_FILE.test(filename) ? 'comment.tsx' : 'comment.ts';
  const isAwaited = AWAITED_CALL.test(text);

  if (isAwaited) return isAwaitedCall(text, fileName);

  const hasCodeEnd = CODE_END.test(text);

  if (!hasCodeEnd) return false;

  const code = text.endsWith('{') ? `${text}}` : text;

  const statements = statementsOf(code, fileName);

  const isTitled = hasTitle(statements);

  if (isTitled) return false;

  return statements.some(isCodeStatement) || holdsMembers(code, fileName);
};
