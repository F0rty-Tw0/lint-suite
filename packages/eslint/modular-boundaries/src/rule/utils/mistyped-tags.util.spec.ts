import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import type { MistypedTag } from '../common/modular-boundaries.type.ts';
import { constraintStub, projectStub } from '../test/utils/check-edge.spec.util.ts';
import { isTypoOf, mistypedTags } from './mistyped-tags.util.ts';
import { compiledPatterns } from './tag-patterns.util.ts';

const mistypedTagFor = (tags: string[], patterns: string[]): MistypedTag | undefined => {
  const project = projectStub('orders', { tags });
  const match = { anyOf: patterns };
  const constraint = constraintStub({ match });
  const found = mistypedTags([project], compiledPatterns([constraint]));

  return found.get(project);
};

describe('FEATURE: isTypoOf', (): void => {
  describe('GIVEN a tag and a known tag', (): void => {
    it.each([
      ['type:libb', 'type:lib', true],
      ['type:featre', 'type:feature', true],
      ['type:Feature', 'type:feature', true],
      ['type:faeture', 'type:feature', true],
      ['typ:feature', 'type:feature', true],
      ['type:lib', 'type:lib', false],
      ['type:api', 'type:app', false],
      ['type:data', 'type:feature', false],
      ['scope:web2', 'scope:web', false],
      ['type:u', 'type:ui', false]
    ])('WHEN %s is compared with %s THEN the result is %s', (tag, known, expected) => {
      assert.equal(isTypoOf(tag, known), expected);
    });
  });
});

describe('FEATURE: mistypedTags', (): void => {
  describe('GIVEN a project with a tag no constraint names', (): void => {
    it('WHEN it looks like a named tag THEN both are returned', (): void => {
      const expected: MistypedTag = { tag: 'type:libb', known: 'type:lib' };

      assert.deepEqual(mistypedTagFor(['scope:shop', 'type:libb'], ['type:lib', '*']), expected);
    });

    it.each<[string, string[], string[]]>([
      ['is unlike every named tag', ['type:feature'], ['type:lib', '*']],
      ['matches a wildcard', ['type:libb'], ['type:lib', 'type:*']],
      ['matches a regular expression', ['type:libb'], ['type:lib', '/^type:/']],
      ['stands beside the named tag', ['type:libb', 'type:lib'], ['type:lib']],
      ['comes from the package.json', ['npm:privat'], ['npm:private']]
    ])('WHEN it %s THEN nothing is returned', (_name, tags, patterns) => {
      assert.equal(mistypedTagFor(tags, patterns), undefined);
    });
  });
});
