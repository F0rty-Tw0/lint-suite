import type { RuleTester } from 'eslint';

import { resultCase, resultError, validCase } from './test/utils/call-read-case.spec.util.ts';
import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const noCallRead: RuleTester.ValidTestCase[] = [
  validCase('accepts a read from a name', 'const found = find(id); use(found.title);'),
  validCase('accepts destructuring', 'const { name } = getData(id);'),
  validCase('accepts a call without a read', 'use(getData(id));'),
  validCase('accepts a call as the key of a read', 'use(rows[find(id)]);'),
  validCase('accepts a read from a new object', 'use(new Order(id).id);'),
  validCase('accepts a read from an import', "use(import('./page.ts').then);"),
  validCase('accepts a read from an awaited call', 'const run = async () => use((await load(id)).name);'),
  validCase('accepts a read from a call in a logical expression', 'use((find(id) ?? fallback).title);')
];

// Row 1: a name before the loop would read the value only once.
const loopTest: RuleTester.ValidTestCase[] = [
  validCase('accepts the test of a `while` loop', 'while (read(file).done) next();'),
  validCase('accepts the test of a `do` loop', 'do { next(); } while (read(file).done);'),
  validCase('accepts the test of a `for` loop', 'for (let i = 0; i < read(file).length; i++) next();'),
  validCase('accepts the update of a `for` loop', 'for (let i = 0; i < 9; i += read(file).step) next();'),
  validCase('accepts a part of a loop test', 'while (ready && !(read(file).size > 3)) next();')
];

const outsideLoopTest: RuleTester.InvalidTestCase[] = [
  resultCase('reports the body of a `while` loop', 'while (ready) use(read(file).name);', 'read(file)', 'name'),
  resultCase('reports the body of a `do` loop', 'do { use(read(file).name); } while (ready);', 'read(file)', 'name'),
  resultCase('reports the body of a `for` loop', 'for (;;) use(read(file).name);', 'read(file)', 'name'),
  resultCase('reports the start of a `for` loop', 'for (let i = read(file).size; i; i--) next();', 'read(file)', 'size'),
  resultCase('reports the list of a `for...of` loop', 'for (const i of read(file).items) use(i);', 'read(file)', 'items'),
  resultCase('reports the object of a `for...in` loop', 'for (const i in read(file).items) use(i);', 'read(file)', 'items'),
  resultCase('reports the test of an `if`', 'if (read(file).done) next();', 'read(file)', 'done'),
  resultCase('reports an arrow in a loop test', 'while (rows.some((row) => parse(row).id)) next();', 'parse(row)', 'id'),
  resultCase(
    'reports a function expression in a loop test',
    'while (rows.some(function (row) { return parse(row).id; })) next();',
    'parse(row)',
    'id'
  ),
  resultCase(
    'reports a function in the update of a loop',
    'for (;; rows.forEach((row) => use(parse(row).id))) next();',
    'parse(row)',
    'id'
  )
];

// Row 3.
const methodCall: RuleTester.ValidTestCase[] = [
  validCase('accepts a method call', 'getItems(id).map(draw);'),
  validCase('accepts a method call on a call without arguments', 'load$().pipe(tap(draw));'),
  validCase('accepts a method call behind `?.`', 'find(id)?.run();'),
  validCase('accepts an optional method call', 'find(id).run?.();'),
  validCase('accepts a method call in brackets', "find(id)['run']();"),
  validCase('accepts a method in parentheses', '(find(id).run)();'),
  validCase('accepts an optional method in parentheses', '(find(id)?.run)();'),
  validCase('accepts a method with `!`', 'find(id).run!();'),
  validCase('accepts a method with `as`', '(find(id).run as Run)();'),
  validCase('accepts the tag of a template', 'find(id).html`<p></p>`;'),
  validCase('accepts a method call on a call with `!`', 'find(id)!.run();')
];

// Row 4: reading a signal takes no argument.
const withArgument: RuleTester.InvalidTestCase[] = [
  resultCase('reports a dot', 'use(find(id).title);', 'find(id)', 'title'),
  resultCase('reports `?.`', 'use(find(id)?.title);', 'find(id)', 'title'),
  resultCase('reports an index', "use(text.split(',')[0]);", "text.split(',')", '0'),
  resultCase('reports an optional index', 'use(pattern.exec(text)?.[1]);', 'pattern.exec(text)', '1'),
  resultCase('reports a key in brackets', "use(find(id)['full name']);", 'find(id)', "'full name'"),
  resultCase('reports an expression in brackets', 'use(find(id)[row.key + 1]);', 'find(id)', 'row.key + 1'),
  resultCase('reports a spread argument', 'use(find(...ids).title);', 'find(...ids)', 'title'),
  resultCase('reports an optional call', 'use(find?.(id).title);', 'find?.(id)', 'title'),
  resultCase('reports `require()`', "use(require('x').y);", "require('x')", 'y'),
  resultCase('reports a private field', 'class Cart { #sum = 1; same(id) { return find(id).#sum; } }', 'find(id)', '#sum'),
  resultCase('reports a class in `new`', 'new (find(id).Type)();', 'find(id)', 'Type'),
  resultCase('reports a method that is passed on', 'use(find(id).run);', 'find(id)', 'run'),
  resultCase('reports a method that is not called itself', 'find(id).run.call(owner);', 'find(id)', 'run'),
  resultCase('reports a part of a template', 'use(`${find(id).title}`);', 'find(id)', 'title')
];

const wrapped: RuleTester.InvalidTestCase[] = [
  resultCase('reports parentheses', 'use((find(id)).title);', 'find(id)', 'title'),
  resultCase('reports `!`', 'use(find(id)!.title);', 'find(id)', 'title'),
  resultCase('reports `as`', 'use((find(id) as Order).title);', 'find(id)', 'title'),
  resultCase('reports `satisfies`', 'use((find(id) satisfies Order).title);', 'find(id)', 'title'),
  resultCase('reports angle brackets', 'use((<Order>find(id)).title);', 'find(id)', 'title'),
  resultCase('reports a chain in parentheses', 'use((list?.find(id)).title);', 'list?.find(id)', 'title'),
  resultCase('reports a chain with `!`', 'use(list?.find(id)!.title);', 'list?.find(id)', 'title'),
  resultCase('reports two wrappers', 'use((list?.find(id)! as Order).title);', 'list?.find(id)', 'title')
];

const changed: RuleTester.InvalidTestCase[] = [
  resultCase('reports a write', "find(id).title = 'new';", 'find(id)', 'title'),
  resultCase('reports a count', 'find(id).count++;', 'find(id)', 'count'),
  resultCase('reports a delete', 'delete find(id).title;', 'find(id)', 'title')
];

const TWO_READS = 'use(find(id).owner.load(key).name);';
const twoReads: RuleTester.InvalidTestCase = {
  name: 'reports two calls in one chain',
  code: TWO_READS,
  errors: [resultError(TWO_READS, 'find(id)', 'owner'), resultError(TWO_READS, 'find(id).owner.load(key)', 'name')]
};

const chains: RuleTester.InvalidTestCase[] = [
  resultCase('reports only the first read', 'use(getState(id).notes.length);', 'getState(id)', 'notes'),
  resultCase('reports only the read after a method call', 'use(a(x).b(y).c);', 'a(x).b(y)', 'c'),
  resultCase('reports a read in an argument', 'use(a(b(x).c).d());', 'b(x)', 'c'),
  twoReads
];

const longCallErrors: RuleTester.TestCaseError[] = [
  { message: "Give the result of '…' a name, then read 'title' from it.", line: 3, column: 3 }
];

const longCall: RuleTester.InvalidTestCase = {
  name: 'shortens a call over two lines',
  code: 'use(find(\n  id\n).title);',
  errors: longCallErrors
};

const longKeyErrors: RuleTester.TestCaseError[] = [
  { message: "Give the result of 'find(id)' a name, then read '…' from it.", line: 2, column: 3 }
];

const longKey: RuleTester.InvalidTestCase = {
  name: 'shortens a key over two lines',
  code: "use(find(id)[\n  first +\n  'Name'\n]);",
  errors: longKeyErrors
};

// Row 5: without types each of these can be a signal.
const withoutArgument: RuleTester.ValidTestCase[] = [
  validCase('accepts a dot without types', 'use(getData().name);'),
  validCase('accepts `?.` without types', 'use(getData()?.name);'),
  validCase('accepts an index without types', 'use(getData()[0]);'),
  validCase('accepts a member without types', 'use(this.store.user().name);'),
  validCase('accepts a write without types', "getData().name = 'new';")
];

const valid = [...noCallRead, ...loopTest, ...methodCall, ...withoutArgument];
const invalid = [...outsideLoopTest, ...withArgument, ...wrapped, ...changed, ...chains, longCall, longKey];

ruleTester.run('call-result-name', rule, { valid, invalid });
