import { describe, expect, it } from 'vitest';

import { parseClass } from '../test/utils/parsed-class.spec.util.ts';
import { classMembersOf } from './class-members.util.ts';
import { publicWritableMembers } from './writable-member.util.ts';

const writableNames = (members: string): (string | null)[] => {
  const { node, sourceCode } = parseClass(
    `import { signal, type Signal, type WritableSignal } from '@angular/core'; class Room { ${members} }`
  );
  const found = publicWritableMembers(classMembersOf(node), sourceCode);

  return found.map(({ name }) => name);
};

describe('FEATURE: writable members', () => {
  describe('GIVEN the members of a class', () => {
    it.each([
      ['first = signal(0); second = signal(0);', ['first', 'second']],
      ['private first = signal(0); get second() { return this.first; }', ['second']],
      ['private get first(): WritableSignal<number> { return read(); } second() { return this.first; }', ['second']],
      ['first(): WritableSignal<number>; first() { return signal(0); }', ['first']],
      ['[FIRST] = signal(0); [SECOND] = signal(0);', [null, null]],
      ['private first = signal(0); second: Signal<number> = this.first;', []],
      ['private first = signal(0); second = other.first;', []],
      ["private first = signal(0); second = this['first'];", []],
      ['private first = signal(0); second = this[first];', []],
      ['first = signal(0) as Signal<number>; second = signal(0) as const;', ['second']]
    ])('WHEN they are %s THEN the writable ones are %s', (members, expected) => {
      const names = writableNames(members);

      expect(names).toStrictEqual(expected);
    });
  });
});
