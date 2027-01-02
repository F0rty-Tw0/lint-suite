import { describe, expect, it } from 'vitest';

import { componentNameOf } from './component-name.util.ts';

describe('FEATURE: component name', () => {
  describe('GIVEN the path of a component file', () => {
    it.each([
      'verse-foot.component.ts',
      'verse-foot.page.ts',
      'verse-foot.ts',
      './verse-foot.component.html',
      '../styles/verse-foot.scss'
    ])('WHEN %s is read THEN the name ends before the first dot', (path) => {
      expect(componentNameOf(path)).toBe('verse-foot');
    });
  });
});
