import { describe, expect, it } from 'vitest';

import { joinOpenGroups } from './open-groups.util.ts';

const joinedTexts = (texts: string[]): string[] => {
  const groups = texts.map((text): [string] => [text]);
  const joined = joinOpenGroups(
    groups,
    (group) => group.join(' '),
    (_previous, [next]) => next !== 'far away'
  );

  return joined.map((group) => group.join(' '));
};

describe('FEATURE: joinOpenGroups', () => {
  describe('GIVEN groups of comments', () => {
    it.each<[string, string[], string[]]>([
      ['every bracket is closed', ['save();', 'load();'], ['save();', 'load();']],
      ['a bracket closes in the next group', ['if (a) {', 'save(); }', 'load();'], ['if (a) { save(); }', 'load();']],
      ['a bracket closes two groups later', ['{', 'save();', '}'], ['{ save(); }']],
      ['a bracket never closes', ['if (a) {', 'save();'], ['if (a) {', 'save();']],
      ['the closing group cannot be joined', ['{', 'far away', '}'], ['{', 'far away', '}']],
      ['there is none', [], []]
    ])('WHEN %s THEN the groups are joined up to the closing bracket', (_name, texts, expected) => {
      expect(joinedTexts(texts)).toStrictEqual(expected);
    });
  });
});
