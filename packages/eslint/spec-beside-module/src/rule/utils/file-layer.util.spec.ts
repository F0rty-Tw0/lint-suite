import { describe, expect, it } from 'vitest';

import { isInStrictLayer } from './file-layer.util.ts';

describe('FEATURE: the layer of a file', () => {
  describe('GIVEN a path below `src/`', () => {
    it.each([
      'utils/order.ts',
      'domain-logic/order.ts',
      'lib/utils/order.ts',
      'feature/orders/utils/order.ts',
      'feature-orders/domain-logic/pricing/order.ts',
      'utils/common/order.ts'
    ])('WHEN it is %s THEN the layer is strict', (path) => {
      const isStrict = isInStrictLayer(path);

      expect(isStrict).toBe(true);
    });

    it.each([
      'order.ts',
      'utils.ts',
      'orders/order.ts',
      'my-utils/order.ts',
      'utils/ui/order.ts',
      'utils/ui-kit/order.ts',
      'utils/feature/order.ts',
      'utils/feature-orders/order.ts',
      'domain-logic/data-access/order.ts'
    ])('WHEN it is %s THEN the layer is not strict', (path) => {
      const isStrict = isInStrictLayer(path);

      expect(isStrict).toBe(false);
    });
  });
});
