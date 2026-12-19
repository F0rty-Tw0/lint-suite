import {
  Binary,
  Conditional,
  Interpolation,
  Lexer,
  LiteralArray,
  LiteralMap,
  LiteralPrimitive,
  ParenthesizedExpression,
  ParseLocation,
  ParseSourceFile,
  ParseSourceSpan,
  Parser
} from '@angular/compiler';
import type { AST, ASTWithSource, LiteralMapKey } from '@angular/compiler';

import type { ClassExpressionUsage } from '../common/class-usage.type.ts';
import { classNamePattern } from '../selector-classes.ts';
import {
  classOperands,
  collectClassNames
} from './class-expression-names.util.ts';

const WHITESPACE = /\s+/u;
const EXPRESSION_FILE = 'class-expression';
const INTERPOLATION_TOKEN = 'zzinterpzz';

const parser = new Parser(new Lexer());

const spanOf = (source: string): ParseSourceSpan => {
  const file = new ParseSourceFile(source, EXPRESSION_FILE);
  const start = new ParseLocation(file, 0, 0, 0);
  const span = new ParseSourceSpan(start, start.moveBy(source.length));

  return span;
};

const astOf = (parsed: ASTWithSource): AST | null => {
  const hasErrors = parsed.errors.length > 0;

  if (hasErrors) return null;

  return parsed.ast;
};

const parseClassExpression = (source: string): AST | null => {
  try {
    const span = spanOf(source);
    const interpolation = parser.parseInterpolation(source, span, 0, null);

    if (interpolation) return astOf(interpolation);

    const binding = parser.parseBinding(source, span, 0);

    return astOf(binding);
  } catch {
    return null;
  }
};

export const classExpressionLiterals = (source: string): string[] => {
  const ast = parseClassExpression(source);

  if (ast === null) return [];

  const names: string[] = [];

  collectClassNames(ast, names);

  const uniqueNames = new Set(names);

  return [...uniqueNames];
};

const isSpreadKey = (key: LiteralMapKey): boolean => key.kind === 'spread';

const isDynamicAst = (ast: AST): boolean => {
  if (ast instanceof LiteralPrimitive) return false;

  if (ast instanceof LiteralMap) return ast.keys.some(isSpreadKey);

  if (ast instanceof LiteralArray) return ast.expressions.some(isDynamicAst);

  if (ast instanceof Conditional) {
    const isTrueDynamic = isDynamicAst(ast.trueExp);
    const isFalseDynamic = isDynamicAst(ast.falseExp);

    return isTrueDynamic || isFalseDynamic;
  }

  if (ast instanceof ParenthesizedExpression) {
    return isDynamicAst(ast.expression);
  }

  if (ast instanceof Binary) {
    const operands = classOperands(ast);

    return operands.length === 0 || operands.some(isDynamicAst);
  }

  return true;
};

const isNamedToken = (token: string): boolean => token !== INTERPOLATION_TOKEN;

const isPatternToken = (token: string): boolean => {
  return token.includes(INTERPOLATION_TOKEN);
};

const isPlainToken = (token: string): boolean => !isPatternToken(token);

const interpolationUsage = (ast: Interpolation): ClassExpressionUsage => {
  const joined = ast.strings.join(INTERPOLATION_TOKEN);
  const tokens = joined.split(WHITESPACE).filter(Boolean);
  const named = tokens.filter(isNamedToken);
  const patterns = named.filter(isPatternToken).map(classNamePattern);
  const names = named.filter(isPlainToken);
  const uniqueNames = new Set(names);
  const uniquePatterns = new Set(patterns);
  const usage: ClassExpressionUsage = {
    names: [...uniqueNames],
    patterns: [...uniquePatterns],
    isDynamic: named.length < tokens.length
  };

  return usage;
};

const UNKNOWN_USAGE: ClassExpressionUsage = {
  names: [],
  patterns: [],
  isDynamic: true
};

export const classExpressionUsage = (source: string): ClassExpressionUsage => {
  const ast = parseClassExpression(source);

  if (ast === null) return UNKNOWN_USAGE;

  if (ast instanceof Interpolation) return interpolationUsage(ast);

  const names: string[] = [];

  collectClassNames(ast, names);

  const isDynamic = isDynamicAst(ast);
  const uniqueNames = new Set(names);
  const usage: ClassExpressionUsage = {
    names: [...uniqueNames],
    patterns: [],
    isDynamic
  };

  return usage;
};
