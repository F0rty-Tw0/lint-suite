import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import { specKindOf } from './spec-kind.util.ts';
import type { SpecKind } from '../common/dependency-checks.type.ts';

const CASES: [string, SpecKind][] = [
  ['catalog:', 'catalog'],
  ['catalog:dev', 'catalog'],
  ['workspace:*', 'workspace'],
  ['workspace:^', 'workspace'],
  ['workspace:^1.0.0', 'workspace'],
  ['npm:x@1', 'other'],
  ['file:../x', 'other'],
  ['link:x', 'other'],
  ['portal:x', 'other'],
  ['patch:x', 'other'],
  ['git+https://x', 'other'],
  ['github:a/b', 'other'],
  ['https://x.tgz', 'other'],
  ['a/b', 'other'],
  ['latest', 'other'],
  ['next', 'other'],
  ['^1.2.0', 'raw'],
  ['>=6', 'raw'],
  ['*', 'raw'],
  ['1.x', 'raw']
];

describe('FEATURE: dependency spec kinds', (): void => {
  describe('GIVEN a package.json dependency spec', (): void => {
    it.each(CASES)(
      'WHEN %s is read THEN its kind is %s',
      (spec: string, kind: SpecKind): void => {
        assert.equal(specKindOf(spec), kind);
      }
    );
  });
});
