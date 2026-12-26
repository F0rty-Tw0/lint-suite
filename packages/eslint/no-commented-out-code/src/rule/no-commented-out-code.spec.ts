import type { RuleTester } from 'eslint';

import { reportedAt, rule, scriptTester } from './test/utils/rule-under-test.spec.util.ts';

const PROSE = [
  '// Saves the order.',
  '// Saves the order;',
  '// Saves the order; then closes it;',
  '// See the readme (chapter 2)',
  '// Default (none)',
  '// Note: save();',
  '// Bad: save();',
  '// Wrong: `save();`',
  '// orders',
  '// orders;',
  '// order.name;',
  '// the file(s)',
  '// file(s)',
  '// O(n)',
  '// { id: 1 }',
  '// { id }',
  '// {}',
  '// new orders;',
  '// private notes;',
  '// public api: internal;',
  '// ---------- ;',
  '// ;',
  '//',
  '// "quoted";',
  '// => save();',
  '// 1. save();',
  '// Old way:\n// save the order',
  '// If the order is new\n// it is saved first;',
  '// Calls save()',
  '// save()',
  '// service.save(order)',
  '// await (the next order)',
  '// await the order (again)',
  '// save(), then close()',
  '// (none)',
  '// a, b;',
  '// e.g. save(order);',
  '// i.e. close();',
  '// E.g. save(order);',
  '// Usage\n// save(order);',
  '// Example\n// const order = load();',
  '// total = price * quantity;',
  '// total = (price + fee) * 2;',
  '// Closes (the order\n\n// save) it;',
  '/* Saves the order. */',
  '/*\n * Saves the order.\n * Closes it.\n */'
];

const NOT_CODE = [
  '// https://example.com/orders;',
  '// https://example.com/orders()',
  '// see https://example.com/{id}',
  '// eslint-disable-next-line no-console',
  '/* eslint no-console: "off" */',
  '/* global save() */',
  '// @ts-expect-error: save();',
  '// @ts-ignore',
  '// prettier-ignore',
  '/// <reference types="node" />',
  '/* v8 ignore next */',
  '//#region save()',
  '// #endregion',
  '/*!\n * Copyright (c) 2026 Books Inc.\n */',
  '/*! save(); */',
  '/**\n * @example\n * save();\n */\nconst a = 1;',
  '/** save(); */',
  '/** @type {Order} */',
  'save(/* order */);',
  'save(/* force= */ true);',
  'save(/* load() */ 1);',
  'save(); // load()',
  'save(); // the order;',
  'merge(a, b); // a.merge(b);',
  'save(/* load(); */);',
  'const url = "// save();";',
  'const text = `\n// save();\n`;'
];

const CODE = [
  '// save();',
  '// await save();',
  '// service.save(order);',
  '// await save()',
  '// const order = 1;',
  '// let order: Order;',
  '// return order;',
  '// return;',
  '// throw new Error("a");',
  '// break;',
  '// order.name = "a";',
  '// count++;',
  '// total = load();',
  '// total = 1;',
  '// order.total = price * quantity;',
  '// const total = price * quantity;',
  '// orders\n//   .save();',
  '// delete order.name;',
  '// new Order();',
  '// import { save } from "./save.ts";',
  '// export * from "./save.ts";',
  '// type Order = { id: string };',
  '// isReady && save();',
  '// isReady ? save() : load();',
  '// { save(); }',
  '// if (isReady) {',
  '// if (isReady) save();',
  '// if (isReady) {\n//   save();\n// }',
  '// const save = () => {\n//   load();\n// };',
  '// class Order {}',
  '// interface Order {\n//   id: string;\n// }',
  '// save();\n//\n// load();',
  '//save();',
  '// private readonly id = 1;',
  '// @Input() name = "a";',
  '// @Input() name: string;',
  '// public save(): void {}',
  '/* save(); */',
  '/*\nsave();\nload();\n*/',
  '/*\n * save();\n * load();\n */',
  'class Order {\n  // public save(): void {\n  //   load();\n  // }\n}'
];

const AT_LOCATION: [code: string, ...errors: Partial<RuleTester.TestCaseError>[]][] = [
  ['load();\n  // if (isReady) {\n  //   save();\n  // }\nload();', { line: 2, column: 3, endLine: 4, endColumn: 7 }],
  ['// save();\n\n// Loads the orders.\n\n// load();', { line: 1 }, { line: 5 }],
  ['// if (isReady) {\n//   save();\n\n//   load();\n// }', { line: 1, endLine: 5, endColumn: 5 }],
  ['// const save = () => {\n//   load();\n\n\n//   close();\n\n//   print();\n// };', { line: 1, endLine: 8 }],
  ['// if (isReady) {\nsave();\n\n//   load();\n// }', { line: 1, endLine: 1 }],
  ['// eslint-disable-next-line no-console\n// console.log(order);', { line: 2 }],
  ['const a = 1; // the first\n// save();', { line: 2 }]
];

const onCode = CODE.map((code) => reportedAt(code, {}));
const atLocation = AT_LOCATION.map(([code, ...errors]) => reportedAt(code, ...errors));
const jsx = reportedAt('// const row = <Row id={1} />;', {});
const inJsxFile: RuleTester.InvalidTestCase = { ...jsx, filename: 'row.tsx' };

const valid = [...PROSE, ...NOT_CODE];
const invalid = [...onCode, ...atLocation, inJsxFile];

scriptTester.run('no-commented-out-code/no-commented-out-code', rule, { valid, invalid });
