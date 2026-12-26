# @lint-suite/stylelint-no-commented-out-code

A Stylelint rule that reports a comment that holds CSS or SCSS code, and a stylesheet that holds nothing but comments. Version control keeps old code, and a comment should say something to the reader.

## Requirements

- Stylelint 18

The package is ESM-only. It is a Stylelint plugin and does not require ESLint.

## Installation

```sh
pnpm add -D @lint-suite/stylelint-no-commented-out-code stylelint postcss-scss
```

`postcss-scss` is only needed for SCSS files.

## Configuration

```js
// stylelint.config.mjs
import noCommentedOutCode from '@lint-suite/stylelint-no-commented-out-code';

export default {
  customSyntax: 'postcss-scss',
  plugins: [noCommentedOutCode],
  rules: {
    'lint-suite/no-commented-out-code': true
  }
};
```

## Options

This rule has no secondary options.

## What it reports

`//` comments on neighbouring lines are read as one text. An empty line ends a text, unless a bracket is still open there. The text is code when it ends in `;` or `}`, parses as SCSS, and holds one of these:

- A declaration with a property that CSS knows, a vendor prefix, a custom property or a `$variable`: `gap: 1px;`, `--card-gap: 1px;`, `$gap: 1px;`.
- A rule with code in it: `.card { gap: 1px; }`.
- A CSS or Sass at-rule: `@include card;`, `@media (width > 40rem) { … }`.

A stylesheet with nothing but comments is reported once. `no-empty-source` from Stylelint accepts such a file.

These pass:

- Words, also when they end in `;` or look like a declaration: `// order: (id, price, count)`, `// note: keep this;`, `// follow-up: remove this;`.
- A property with a sentence after it: `// top: see the header;`, `// z-index: must be above the dialog;`.
- An empty rule, such as `// use .card {}`.
- SassDoc comments (`///`), `/** */` comments and license headers that start with `/*!`.
- Stylelint and Prettier directives, and `#region`.
- Links.

## Why not `comment-pattern`

Stylelint's own `comment-pattern` tests each comment against one regular expression. It cannot join the lines of a rule, and it cannot tell `// gap: 1px;` from `// note: keep this;`. This rule parses the text and looks the property up.

## Known limits

These are not reported:

- A comment behind code on the same line, such as `gap: 1px; // margin: 1px;`.
- A declaration without a semicolon, or with a property that `known-css-properties` does not list.
- Code and words on neighbouring lines that do not parse together. An empty line between them helps.
- A rule whose selector has three element names in a row, such as `nav ul li { … }`, because it reads like words.

There is no autofix, because the comment can hold the only note about unfinished work.

## Examples

Each snippet below is checked by this rule alone, not by an entire Stylelint configuration.

### Valid examples

#### 1. Say why in words

```scss
.card {
  // The list around the card sets the padding.
  gap: 8px;
}
```

#### 2. List the parts of a value

```scss
// order: (id, price, count)
$orders: (
  first: (
    1,
    2px,
    3
  )
);
```

### Invalid examples

#### 1. An old declaration

```scss
.card {
  // padding: 8px;
  gap: 8px;
}
```

#### 2. An old rule

```scss
.card {
  gap: 8px;
}

// .card__title {
//   font-weight: bold;
// }
```

#### 3. A stylesheet with only comments

```scss
// The styles of the card
```

Delete the file and its `styleUrl`.
