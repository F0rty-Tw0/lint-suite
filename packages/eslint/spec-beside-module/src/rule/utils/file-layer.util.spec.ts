import { describe, expect, it } from 'vitest';

import { isInStrictLayer } from './file-layer.util.ts';

describe('FEATURE: the layer of a file', () => {
  describe('GIVEN a path below the workspace root', () => {
    it.each([
      'src/utils/order.ts',
      'src/domain-logic/order.ts',
      'libs/shared/ui/src/lib/utils/order.ts',
      'src/feature/orders/utils/order.ts',
      'src/feature-orders/domain-logic/pricing/order.ts',
      'src/utils/common/order.ts'
    ])('WHEN it is %s THEN the layer is strict', (path) => {
      const isStrict = isInStrictLayer(path);

      expect(isStrict).toBe(true);
    });

    it.each([
      'src/order.ts',
      'src/utils.ts',
      'src/orders/order.ts',
      'src/my-utils/order.ts',
      'src/utils/ui/order.ts',
      'src/utils/ui-kit/order.ts',
      'src/utils/feature/order.ts',
      'src/utils/feature-orders/order.ts',
      'src/domain-logic/data-access/order.ts',
      'libs/shared/utils/src/order.ts',
      'src/libs/utils/src/order.ts'
    ])('WHEN it is %s THEN the layer is not strict', (path) => {
      const isStrict = isInStrictLayer(path);

      expect(isStrict).toBe(false);
    });
  });
});
