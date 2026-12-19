import type { RuleExample } from '../../common/rule-docs.type.ts';

export const JSON_RECOMMENDED_EXAMPLES: RuleExample[] = [
  {
    rule: 'json/no-duplicate-keys',
    summary:
      'Use each key only once in an object. `JSON.parse` keeps the last value and drops the others without an error.',
    wrong: `{
  "scripts": {
    "test": "vitest",
    "build": "tsc",
    "test": "vitest run"
  }
}
`,
    right: `{
  "scripts": {
    "build": "tsc",
    "test": "vitest run"
  }
}
`
  },
  {
    rule: 'json/no-empty-keys',
    summary: 'Give every key a name. An empty key is usually a typo.',
    wrong: `{
  "name": "shop",
  "": "1.0.0"
}
`,
    right: `{
  "name": "shop",
  "version": "1.0.0"
}
`
  },
  {
    rule: 'json/no-unnormalized-keys',
    summary:
      'Write accented letters in keys as one character. Text can also store `é` as `e` plus a separate accent, and a lookup with the normal key then finds nothing.',
    wrong: `{
  "cafe\u0301": "Coffee shop"
}
`,
    right: `{
  "caf\u00E9": "Coffee shop"
}
`,
    note: 'Both keys look the same. Wrong has `e` and the accent `U+0301`, Right has the single character `é` (`U+00E9`). Typing the key again fixes it.'
  },
  {
    rule: 'json/no-unsafe-values',
    summary:
      'Do not use values that change when the file is read, such as numbers too large or too small for JavaScript, or half of an emoji. Write long numbers as text.',
    wrong: `{
  "orderId": 9007199254740993
}
`,
    right: `{
  "orderId": "9007199254740993"
}
`,
    note: '`JSON.parse` reads the number in Wrong as `9007199254740992`.'
  }
];
