import { describe, expect, it } from 'vitest';

import { isInFolder } from './folder-path.util.ts';

describe('FEATURE: folder path', () => {
  describe('GIVEN a folder and a file', () => {
    it.each([
      ['/shop/src/users', '/shop/src/users/common/user.ts', true],
      ['C:\\shop\\src\\users', 'C:/shop/src/users/common/user.ts', true],
      ['C:/shop/src/users', 'C:\\shop\\src\\users\\common\\user.ts', true],
      ['\\\\server\\shop\\src\\users', '//server/shop/src/users/user.ts', true],
      ['/shop/src/users', '/shop/src/users-old/user.ts', false],
      ['/shop/src/users', '/shop/src/users.ts', false],
      ['C:\\shop\\src\\users', 'C:\\shop\\src\\orders\\order.ts', false]
    ])('WHEN they are %s and %s THEN the answer is %s', (folder, file, expected) => {
      const isInside = isInFolder(folder, file);

      expect(isInside).toBe(expected);
    });
  });
});
