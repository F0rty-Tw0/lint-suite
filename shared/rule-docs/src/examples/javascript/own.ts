import type { RuleExample } from '../../common/rule-docs.type.ts';

export const JAVASCRIPT_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: 'no-unused-expressions',
    summary:
      'Do not write a statement that only computes a value. Use `if` when the second part should run only sometimes.',
    wrong: `export function saveDraft(draft, storage) {
  draft.isChanged && storage.save(draft);
}
`,
    right: `export function saveDraft(draft, storage) {
  if (draft.isChanged) storage.save(draft);
}
`
  },
  {
    rule: 'no-array-constructor',
    summary: 'Create arrays with `[]` instead of `Array()` or `new Array()`.',
    wrong: `export const sizes = new Array('small', 'medium', 'large');
`,
    right: `export const sizes = ['small', 'medium', 'large'];
`,
    note: '`new Array(5)`, with one argument that sets the length, is allowed.'
  },
  {
    rule: 'no-empty-function',
    summary:
      'Give every function a body. If it does nothing on purpose, say why in a comment inside it.',
    wrong: `export const silentLogger = {
  log() {}
};
`,
    right: `export const silentLogger = {
  log() {
    // Tests run without log output.
  }
};
`
  },
  {
    rule: 'prefer-rest-params',
    summary:
      'Collect the arguments of a function with a rest parameter such as `...prices` instead of reading `arguments`.',
    wrong: `export function cheapest() {
  return Math.min(...arguments);
}
`,
    right: `export function cheapest(...prices) {
  return Math.min(...prices);
}
`
  },
  {
    rule: 'prefer-spread',
    summary:
      'Pass the items of an array as arguments with `...` instead of `.apply()`.',
    wrong: `export function highest(prices) {
  return Math.max.apply(Math, prices);
}
`,
    right: `export function highest(prices) {
  return Math.max(...prices);
}
`
  }
];
