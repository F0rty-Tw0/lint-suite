import { describe, expect, it } from 'vitest';

import { folderBelow, importedPath, slicePlaceOf } from './slice-paths.util.ts';

describe('FEATURE: slice paths', () => {
  describe('GIVEN a file path', () => {
    it.each([
      ['/shop/src/orders/feature/list.ts', '/shop/src/', 'orders'],
      ['/shop/src/app/orders/feature/list.ts', '/shop/src/app/', 'orders'],
      ['/shop/src/lib/orders/feature/list.ts', '/shop/src/lib/', 'orders'],
      ['/src/shop/src/orders/feature/list.ts', '/src/shop/src/', 'orders'],
      ['C:\\shop\\src\\orders\\feature\\list.ts', 'C:/shop/src/', 'orders'],
      ['\\\\server\\shop\\src\\orders\\feature\\list.ts', '//server/shop/src/', 'orders']
    ])('WHEN %s is read THEN its folder below %s is %s', (filename, container, name) => {
      const place = slicePlaceOf(filename);

      expect(place).toMatchObject({ container, name });
    });

    it.each(['/shop/src/main.ts', '/shop/lib/orders/feature/list.ts'])(
      'WHEN %s is read THEN it is in no folder that can be a slice',
      (filename) => {
        const place = slicePlaceOf(filename);

        expect(place).toBeUndefined();
      }
    );
  });

  describe('GIVEN a file path of Windows', () => {
    it('WHEN an import is joined THEN the path keeps its drive', () => {
      const path = importedPath('C:\\shop\\src\\orders\\feature\\list.ts', '../../users/index.ts');

      expect(path).toBe('C:/shop/src/users/index.ts');
    });

    it('WHEN the file is on a network share THEN the path keeps both slashes', () => {
      const path = importedPath('\\\\server\\shop\\src\\orders\\feature\\list.ts', '../../users/index.ts');

      expect(path).toBe('//server/shop/src/users/index.ts');
    });
  });

  describe('GIVEN a path and a container', () => {
    it('WHEN the path is below the container THEN the first folder is the name', () => {
      const target = folderBelow('/shop/src/', '/shop/src/users/index.ts');

      expect(target).toStrictEqual({ name: 'users', isFolderItself: false });
    });

    it('WHEN the path ends at the folder THEN it is the folder itself', () => {
      const target = folderBelow('/shop/src/', '/shop/src/users');

      expect(target).toStrictEqual({ name: 'users', isFolderItself: true });
    });

    it.each(['/shop/package.json', '/shop/src'])('WHEN %s is not below it THEN there is no folder', (path) => {
      const target = folderBelow('/shop/src/', path);

      expect(target).toBeUndefined();
    });
  });
});
