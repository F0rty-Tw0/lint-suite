import { describe, expect, it } from 'vitest';

import { hasOwnSpec, isCheckedModule } from './module-name.util.ts';

describe('FEATURE: module names', () => {
  describe('GIVEN the file names of a folder', () => {
    it.each<[string, string[]]>([
      ['order', ['order.spec.ts']],
      ['order', ['order.test.ts']],
      ['order', ['order.pricing.spec.ts']],
      ['order', ['order.pricing.rounding.spec.ts']],
      ['order', ['order.service.ts', 'order.service.spec.ts', 'order.spec.ts']],
      ['order.service', ['order.service.ts', 'order.service.spec.ts']]
    ])('WHEN %s stands beside %j THEN it has its own spec', (module, siblings) => {
      const hasSpec = hasOwnSpec(module, siblings);

      expect(hasSpec).toBe(true);
    });

    it.each<[string, string[]]>([
      ['order', []],
      ['order', ['order.ts']],
      ['order', ['order.service.ts', 'order.service.spec.ts']],
      ['order', ['order.service.ts', 'order.service.errors.spec.ts']],
      ['order', ['orders.spec.ts']],
      ['order.service', ['order.spec.ts']]
    ])('WHEN %s stands beside %j THEN it has no spec of its own', (module, siblings) => {
      const hasSpec = hasOwnSpec(module, siblings);

      expect(hasSpec).toBe(false);
    });
  });

  describe('GIVEN a path below the workspace root', () => {
    it.each(['libs/a/src/order.ts', 'src/config.ts', 'src/order.service.ts', 'src/orders/order-main.ts'])(
      'WHEN it is %s THEN it is checked',
      (path) => {
        const isChecked = isCheckedModule(path);

        expect(isChecked).toBe(true);
      }
    );

    const suffixes = 'spec test e2e e2e-spec bench suite stories story stub mock d'.split(' ');
    const kinds = 'type const token schema routes exception provider action actions config'.split(' ');
    const names = ['index', 'main', 'main.server', 'server', 'test-setup'];
    const exempt = [...suffixes, ...kinds];
    const suffixed = exempt.map((suffix) => `src/order.${suffix}.ts`);
    const named = names.map((name) => `src/${name}.ts`);

    it.each(['tools/order.ts', 'src/test/order.ts', 'apps/shop-e2e/src/order.ts', 'src/order.tsx', ...suffixed, ...named])(
      'WHEN it is %s THEN it is not checked',
      (path) => {
        const isChecked = isCheckedModule(path);

        expect(isChecked).toBe(false);
      }
    );
  });
});
