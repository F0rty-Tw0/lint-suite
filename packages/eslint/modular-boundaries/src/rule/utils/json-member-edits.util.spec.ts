import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import {
  memberInsertion,
  memberRemoval,
  valueReplacement
} from './json-member-edits.util.ts';
import type {
  ObjectRanges,
  TextEdit,
  TextRange
} from '../common/dependency-checks.type.ts';

const MULTI_LINE = '{\n    "a": "1",\n    "c": "3"\n}';
const CRLF = '{\r\n  "a": "1",\r\n  "b": "2",\r\n  "c": "3"\r\n}';
const INLINE = '{ "a": "1", "c": "3" }';
const NEW_MEMBER = '"b": "2"';

/** The whole `text` as one object whose members are the given member texts. */
const objectOf = (text: string, members: string[]): ObjectRanges => {
  const toRange = (member: string): TextRange => {
    const start = text.indexOf(member);

    return [start, start + member.length];
  };
  const ranges: ObjectRanges = {
    range: [0, text.length],
    members: members.map(toRange)
  };

  return ranges;
};

const applied = (text: string, edit: TextEdit | undefined): string => {
  assert.ok(edit);

  const [start, end] = edit.range;

  return text.slice(0, start) + edit.text + text.slice(end);
};

const inserted = (text: string, index: number): string => {
  const object = objectOf(text, ['"a": "1"', '"c": "3"']);
  const edit = memberInsertion(text, object, NEW_MEMBER, index);

  return applied(text, edit);
};

const removed = (text: string, index: number): string => {
  const object = objectOf(text, ['"a": "1"', '"b": "2"', '"c": "3"']);
  const edit = memberRemoval(object, index);

  return applied(text, edit);
};

describe('FEATURE: JSON member edits', (): void => {
  describe('GIVEN a multi-line object', (): void => {
    it('WHEN a member is inserted before the second THEN it takes the first entry indentation', (): void => {
      const expected = '{\n    "a": "1",\n    "b": "2",\n    "c": "3"\n}';

      assert.equal(inserted(MULTI_LINE, 1), expected);
    });

    it('WHEN a member is inserted first THEN the old first follows on its own line', (): void => {
      const expected = '{\n    "b": "2",\n    "a": "1",\n    "c": "3"\n}';

      assert.equal(inserted(MULTI_LINE, 0), expected);
    });

    it('WHEN a member is appended THEN a comma follows the old last entry', (): void => {
      const expected = '{\n    "a": "1",\n    "c": "3",\n    "b": "2"\n}';

      assert.equal(inserted(MULTI_LINE, 2), expected);
    });
  });

  describe('GIVEN a one-line object', (): void => {
    it('WHEN a member is inserted THEN it stays on the line', (): void => {
      assert.equal(inserted(INLINE, 1), '{ "a": "1", "b": "2", "c": "3" }');
    });
  });

  describe('GIVEN a CRLF object', (): void => {
    it('WHEN a member is inserted THEN CRLF is kept', (): void => {
      const text = '{\r\n  "a": "1",\r\n  "c": "3"\r\n}';

      assert.equal(
        inserted(text, 2),
        '{\r\n  "a": "1",\r\n  "c": "3",\r\n  "b": "2"\r\n}'
      );
    });

    it('WHEN the first member is removed THEN its comma and line go', (): void => {
      assert.equal(removed(CRLF, 0), '{\r\n  "b": "2",\r\n  "c": "3"\r\n}');
    });

    it('WHEN a middle member is removed THEN its comma and line go', (): void => {
      assert.equal(removed(CRLF, 1), '{\r\n  "a": "1",\r\n  "c": "3"\r\n}');
    });

    it('WHEN the last member is removed THEN the comma before it goes', (): void => {
      assert.equal(removed(CRLF, 2), '{\r\n  "a": "1",\r\n  "b": "2"\r\n}');
    });
  });

  describe('GIVEN an object with one member', (): void => {
    it('WHEN it is removed THEN the object is left empty', (): void => {
      const text = '{\n  "a": "1"\n}';
      const object = objectOf(text, ['"a": "1"']);
      const edit = memberRemoval(object, 0);

      assert.equal(applied(text, edit), '{}');
    });

    it('WHEN an index outside it is removed THEN no edit is made', (): void => {
      const object = objectOf('{ "a": "1" }', ['"a": "1"']);

      assert.equal(memberRemoval(object, -1), undefined);
    });
  });

  describe('GIVEN a member value', (): void => {
    it('WHEN it is replaced THEN the new value is written as a JSON string', (): void => {
      const text = '{ "a": "^1.0.0" }';
      const start = { line: 1, column: 8, offset: 7 };
      const end = { line: 1, column: 16, offset: 15 };
      const loc = { start, end };
      const edit = valueReplacement({ loc }, 'catalog:');

      assert.equal(applied(text, edit), '{ "a": "catalog:" }');
    });
  });
});
