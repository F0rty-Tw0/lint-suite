import { writeFiles, writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { afterAll, describe, expect, it } from 'vitest';

import { hasSiblingComponent } from './sibling-components.ts';
import { componentOf, fileComponent, inlineComponent } from './test/utils/component-source.spec.util.ts';

const { directory, file, dispose } = writeTempWorkspace({
  'alone/card.component.ts': fileComponent('Card'),
  'alone/card.component.spec.ts': fileComponent('Host'),
  'inline/card.component.ts': fileComponent('Card'),
  'inline/part.component.ts': inlineComponent('Part'),
  'shared/card.component.ts': fileComponent('Card'),
  'shared/part.component.ts': fileComponent('Part'),
  'template/card.component.ts': fileComponent('Card'),
  'template/part.component.ts': componentOf('Part', "templateUrl: './part.html'"),
  'growing/card.component.ts': fileComponent('Card')
});

afterAll(dispose);

describe('FEATURE: sibling components', () => {
  describe('GIVEN the file of a component', () => {
    it.each([
      ['alone/card.component.ts', false],
      ['inline/card.component.ts', false],
      ['inline/part.component.ts', true],
      ['shared/card.component.ts', true],
      ['template/card.component.ts', true],
      ['missing/card.component.ts', false]
    ])('WHEN the folder of %s is read THEN a sibling with files is found: %s', (path, expected) => {
      const hasSibling = hasSiblingComponent(file(path));

      expect(hasSibling).toBe(expected);
    });

    it('WHEN a sibling is added during an editor session THEN it is found', () => {
      const card = file('growing/card.component.ts');
      const before = hasSiblingComponent(card);

      writeFiles(directory, { 'growing/part.component.ts': fileComponent('Part') });

      const after = hasSiblingComponent(card);

      expect([before, after]).toStrictEqual([false, true]);
    });
  });
});
