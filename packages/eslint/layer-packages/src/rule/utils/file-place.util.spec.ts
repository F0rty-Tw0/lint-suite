import { describe, expect, it } from 'vitest';

import { isCheckedFile, layerOf } from './file-place.util.ts';

describe('FEATURE: place of a file', () => {
  describe('GIVEN a path below the workspace root', () => {
    it.each([
      ['src/main.ts', true],
      ['apps/web/src/app/order.ts', true],
      ['libs/testing-tools/src/order.ts', true],
      ['src/app/latest.ts', true],
      ['tools/build.ts', false],
      ['apps/web/mysrc/order.ts', false],
      ['src/app/order.spec.ts', false],
      ['src/app/order.stub.util.ts', false],
      ['src/testing/order.ts', false],
      ['test/src/order.ts', false]
    ])('WHEN it is %s THEN the rule checks it: %s', (path, expected) => {
      const isChecked = isCheckedFile(path);

      expect(isChecked).toBe(expected);
    });
  });

  describe('GIVEN a path below the source folder', () => {
    it.each([
      ['app/orders/ui/card.ts', 'ui'],
      ['app/orders/ui/card/utils/card.util.ts', 'utils'],
      ['app/orders/ui/config/card.ts', 'ui'],
      ['config/feature/card.ts', 'feature'],
      ['config/server.ts', null],
      ['app/orders/uikit/card.ts', null],
      ['ui.ts', null]
    ])('WHEN it is %s THEN its layer is %s', (path, expected) => {
      const layer = layerOf(path);

      expect(layer).toBe(expected);
    });
  });
});
