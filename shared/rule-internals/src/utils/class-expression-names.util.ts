import {
  Binary,
  Conditional,
  Interpolation,
  LiteralArray,
  LiteralMap,
  LiteralPrimitive,
  ParenthesizedExpression
} from '@angular/compiler';
import type { AST } from '@angular/compiler';

const WHITESPACE = /\s+/u;

const addNames = (value: string, names: string[]): void => {
  for (const token of value.split(WHITESPACE)) {
    if (token) names.push(token);
  }
};

const addPrimitive = (ast: LiteralPrimitive, names: string[]): void => {
  if (typeof ast.value === 'string') addNames(ast.value, names);
};

const addMapKeys = (ast: LiteralMap, names: string[]): void => {
  for (const key of ast.keys) {
    if (key.kind !== 'spread') addNames(key.key, names);
  }
};

const addInterpolation = (ast: Interpolation, names: string[]): void => {
  for (const text of ast.strings) addNames(text, names);
};

/** The operands whose value can become a class; empty when the operation is not read. */
export const classOperands = (ast: Binary): AST[] => {
  if (ast.operation === '&&') return [ast.right];

  const isFallback = ast.operation === '||' || ast.operation === '??';

  if (!isFallback) return [];

  return [ast.left, ast.right];
};

const collectClassNames = (ast: AST, names: string[]): void => {
  if (ast instanceof LiteralPrimitive) {
    addPrimitive(ast, names);

    return;
  }

  if (ast instanceof LiteralMap) {
    addMapKeys(ast, names);

    return;
  }

  if (ast instanceof Interpolation) {
    addInterpolation(ast, names);

    return;
  }

  if (ast instanceof LiteralArray) {
    for (const expression of ast.expressions) {
      collectClassNames(expression, names);
    }

    return;
  }

  if (ast instanceof Conditional) {
    collectClassNames(ast.trueExp, names);
    collectClassNames(ast.falseExp, names);

    return;
  }

  if (ast instanceof ParenthesizedExpression) {
    collectClassNames(ast.expression, names);

    return;
  }

  if (ast instanceof Binary) {
    for (const operand of classOperands(ast)) collectClassNames(operand, names);
  }
};

/** The class names in source order, repeated names included. */
export const classNamesOf = (ast: AST): string[] => {
  const names: string[] = [];

  collectClassNames(ast, names);

  return names;
};
