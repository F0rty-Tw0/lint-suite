import { ScriptTarget, createSourceFile } from 'typescript';
import { describe, expect, it } from 'vitest';

import { importedBindings } from './imported-bindings.util.ts';

const BINDINGS: [string, string, string | null][] = [
  ["import { a } from './a';", 'a', 'a'],
  ["import { a as b } from './a';", 'b', 'a'],
  ["import type { a } from './a';", 'a', 'a'],
  ["import a from './a';", 'a', 'default'],
  ["import a, { b } from './a';", 'b', 'b'],
  ["import * as ns from './a';", 'ns', null]
];

describe('FEATURE: imported bindings', () => {
  describe('GIVEN a file with imports', () => {
    it.each(BINDINGS)('WHEN it has "%s" THEN "%s" stands for "%s"', (text, local, name) => {
      const { statements } = createSourceFile('/workspace/a.ts', text, ScriptTarget.Latest);

      const origin = importedBindings([...statements]).get(local);

      expect(origin).toStrictEqual({ source: './a', name });
    });

    it('WHEN it only loads a file THEN there are no bindings', () => {
      const { statements } = createSourceFile('/workspace/a.ts', "import './a';\nconst a = 1;", ScriptTarget.Latest);

      const { size } = importedBindings([...statements]);

      expect(size).toBe(0);
    });
  });
});
