import type { StyleLiteral } from '@lint-suite/rule-internals/common/component-styles.type.ts';
import { componentStyleLiterals } from '@lint-suite/rule-internals/component-styles.ts';
import { Input, document } from 'postcss';
import type {
  Document,
  Parser,
  ProcessOptions,
  Root,
  Stringifier,
  Syntax
} from 'postcss';
import { parse as parseScss, stringify as stringifyScss } from 'postcss-scss';

const TEMPLATE_QUOTE = '`';
const LINE_TEXT = /[^\r\n]+/gu;
const LINE_BREAK = /[\r\n]/u;
const ESCAPE_SEQUENCE = /\\[^]/gu;
const SAFE_ESCAPE = /\\(?:\\[\da-f]|[`$])/giu;

// Stylelint reads the source text, where most escapes mean something else than in the string.
const hasUnsafeEscape = (styles: string, quote: string): boolean => {
  if (quote !== TEMPLATE_QUOTE) return styles.includes('\\');

  return styles.replace(SAFE_ESCAPE, '').includes('\\');
};

const isCheckable = (text: string, literal: StyleLiteral): boolean => {
  const { start, end } = literal;
  const quote = text.charAt(start - 1);
  const styles = text.slice(start, end);
  const trimmed = styles.trim();
  const isUnterminated = text[end] !== quote;

  if (isUnterminated || trimmed === '') return false;

  return !hasUnsafeEscape(styles, quote);
};

const cutPadding = (root: Root, length: number): void => {
  const { first } = root;

  if (first === undefined) {
    root.raws.after = root.raws.after?.slice(length) ?? '';

    return;
  }

  first.raws.before = first.raws.before?.slice(length) ?? '';
};

const blank = (text: string): string => ' '.repeat(text.length);

// Blank text in front of the literal keeps every position the one in the file.
const parseLiteral = (
  text: string,
  literal: StyleLiteral,
  options: ProcessOptions
): Root => {
  const padding = text.slice(0, literal.start).replace(LINE_TEXT, blank);
  const styles = text.slice(literal.start, literal.end);
  const root = parseScss(`${padding}${styles}`, options);

  cutPadding(root, padding.length);
  root.raws['literal'] = styles;

  return root;
};

const parse: Parser<Document> = (css, options) => {
  const source = css.toString();
  // PostCSS would decode a source map comment anywhere in the file, and throw when it is broken.
  const inputOptions: ProcessOptions = { ...options, map: false };
  const input = new Input(source, inputOptions);
  const text = input.css;
  const path = inputOptions.from ?? '';
  const literals = componentStyleLiterals(text, path);
  const roots: Root[] = [];
  let cursor = 0;

  for (const literal of literals) {
    const isChecked = isCheckable(text, literal);

    if (!isChecked) continue;

    const root = parseLiteral(text, literal, inputOptions);

    root.raws.codeBefore = text.slice(cursor, literal.start);
    roots.push(root);
    cursor = literal.end;
  }

  // Input drops a leading byte order mark.
  const codeBefore = source.slice(0, source.length - text.length);
  const codeAfter = text.slice(cursor);
  const raws = { codeBefore, codeAfter };
  const start = { line: 1, column: 1, offset: 0 };
  const styles = document({ raws, source: { input, start } });

  return styles.append(...roots);
};

const breaksLiteral = (styles: string, quote: string): boolean => {
  const unescaped = styles.replace(ESCAPE_SEQUENCE, '_');
  const closesLiteral = unescaped.includes(quote);

  if (closesLiteral) return true;

  if (quote === TEMPLATE_QUOTE) return unescaped.includes('${');

  return LINE_BREAK.test(unescaped);
};

const rootSource = (root: Root): string => {
  const codeBefore = root.raw('codeBefore');
  const quote = codeBefore.slice(-1);
  const styles = root.toString(stringifyScss);
  const isBroken = breaksLiteral(styles, quote);
  const literal = root.raw('literal');
  const written = isBroken ? literal : styles;

  return `${codeBefore}${written}`;
};

const stringify: Stringifier = (node, builder) => {
  if (node.type !== 'document') {
    stringifyScss(node, builder);

    return;
  }

  const codeBefore = node.raw('codeBefore');
  const codeAfter = node.raw('codeAfter');
  const roots = node.nodes.map(rootSource).join('');

  builder(`${codeBefore}${roots}${codeAfter}`);
};

/**
 * PostCSS syntax for Angular `.ts` files: each string in `@Component({ styles })` is read as SCSS, at its position in
 * the file, and fixes are written back into that string.
 *
 * Not read: blank strings, quoted strings with a backslash, and template literals with `${}` or an escape such as `\\"`
 * that CSS source text would read differently.
 * A fix that would break its string is not written.
 */
export const inlineStylesSyntax: Syntax = { parse, stringify };
