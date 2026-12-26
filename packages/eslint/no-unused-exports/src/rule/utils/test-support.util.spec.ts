import { describe, expect, it } from 'vitest';

import { testSupportMatcher } from './test-support.util.ts';

describe('FEATURE: test support files', () => {
  describe('GIVEN a tsconfig below a folder named test', () => {
    const options = { configFilePath: '/test/shop/orders/tsconfig.lib.json' };

    it.each([
      ['src/test/render.ts', true],
      ['src/lib/test/stubs/index.ts', true],
      ['src/lib/stubs/order.ts', true],
      ['src/lib/mocks/index.ts', true],
      ['src/lib/latest/index.ts', false],
      ['src/lib/order.ts', false]
    ])('WHEN the file is %s THEN the match is %s', (file, expected) => {
      const isTestSupport = testSupportMatcher(options);

      expect(isTestSupport(`/test/shop/orders/${file}`)).toBe(expected);
    });
  });

  describe('GIVEN a program without a tsconfig', () => {
    it('WHEN the file is below test THEN it does not match', () => {
      const isTestSupport = testSupportMatcher({});

      expect(isTestSupport('/shop/test/a.ts')).toBe(false);
    });
  });
});
