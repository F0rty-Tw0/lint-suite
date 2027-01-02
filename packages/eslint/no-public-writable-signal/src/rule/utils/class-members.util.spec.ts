import { describe, expect, it } from 'vitest';

import { parseClass } from '../test/utils/parsed-class.spec.util.ts';
import { classMembersOf } from './class-members.util.ts';

const memberSummaries = (members: string): unknown[] => {
  const { node } = parseClass(`class Room { ${members} }`);

  return classMembersOf(node).map(({ name, isPublic, type, value }) => [name, isPublic, type?.type, value?.type]);
};

describe('FEATURE: class members', () => {
  describe('GIVEN one member of a class', () => {
    it.each([
      ['count = 0;', ['count', true, undefined, 'Literal']],
      ['public count: number;', ['count', true, 'TSNumberKeyword', undefined]],
      ['private count = 0;', ['count', false, undefined, 'Literal']],
      ['protected count = 0;', ['count', false, undefined, 'Literal']],
      ['#count = 0;', ['#count', false, undefined, 'Literal']],
      ["'count' = 0;", ['count', true, undefined, 'Literal']],
      ['[KEY] = 0;', [null, true, undefined, 'Literal']],
      ['accessor count = 0;', ['count', true, undefined, 'Literal']],
      ['get count() { return 0; }', ['count', true, undefined, 'FunctionExpression']],
      ['count() {}', ['count', true, undefined, 'FunctionExpression']],
      ['count(): number;', ['count', true, undefined, 'TSEmptyBodyFunctionExpression']],
      ['constructor(readonly count: number) {}', ['count', true, 'TSNumberKeyword', undefined]],
      ['constructor(private count = 0) {}', ['count', false, undefined, 'Literal']]
    ])('WHEN it is %s THEN its name, visibility, type and value are read', (member, expected) => {
      const summaries = memberSummaries(member);

      expect(summaries).toStrictEqual([expected]);
    });

    it.each(['set count(value: number) {}', 'constructor(count: number) {}', 'static {}', '[key: string]: number;'])(
      'WHEN it is %s THEN nothing can be read from outside',
      (member) => {
        const summaries = memberSummaries(member);

        expect(summaries).toStrictEqual([]);
      }
    );
  });
});
