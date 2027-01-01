import { join } from 'node:path';

import { parseSource } from '@lint-suite/rule-test-support/utils/parsed-source.spec.util.ts';
import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, expect, it } from 'vitest';

import type { ImportJudge, ImportVerdict, UsedName } from './common/barrel-layers.type.ts';
import { layerCrossings } from './layer-crossings.ts';

const { ast: node } = parseSource('');

const usedName = (name: string): UsedName => {
  const used: UsedName = { node, path: [name] };

  return used;
};

/** Forbids every file whose name has `bad` in it. */
const judge: ImportJudge = (file) => {
  const isForbidden = file.includes('bad');

  const verdict: ImportVerdict = { isForbidden, importerLayer: 'ui', layer: 'domain-logic', categories: [] };

  return verdict;
};

describe('FEATURE: layer crossings', () => {
  describe('GIVEN a barrel in front of a forbidden and an allowed file', () => {
    const files = {
      'index.ts': "export * from './bad.ts';\nexport * from './good.ts';\nexport * as ns from './parts.ts';\nexport const own = 1;",
      'parts.ts': "export * from './bad.ts';",
      'bad.ts': 'export const first = 1;\nexport const last = 1;',
      'good.ts': 'export const fine = 1;'
    };

    it('WHEN one node takes every name THEN the forbidden file is there once', () => {
      const root = buildWorkspace(files);
      const names = ['first', 'last', 'fine', 'own', 'unknown'];
      const usedNames = names.map(usedName);

      const crossings = layerCrossings(join(root, 'index.ts'), usedNames, judge);

      expect(crossings.map(({ origin }) => origin.name)).toStrictEqual(['first']);
    });

    it('WHEN a namespace is taken THEN the members that are read from it are judged', () => {
      const root = buildWorkspace(files);
      const members = (): UsedName[] => [usedName('first')];

      const crossings = layerCrossings(join(root, 'index.ts'), [{ node, path: ['ns'], members }], judge);

      expect(crossings.map(({ origin }) => origin.name)).toStrictEqual(['ns.first']);
    });
  });
});
