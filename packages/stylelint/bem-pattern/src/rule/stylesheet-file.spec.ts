import { describe, expect, it } from 'vitest';

import { blockName, isCheckedFile } from './stylesheet-file.ts';
import {
  fixtureFile,
  useFixtureWorkingDirectory
} from './test/utils/fixture-stylesheet.spec.util.ts';

describe('FEATURE: stylesheet file', () => {
  describe('GIVEN no include or exclude globs', () => {
    it.each([
      'component/table.component.scss',
      'component/table.component.css',
      'component/index.component.scss',
      'component/main.component.scss',
      'sibling-ts/table.scss',
      'sibling-html/_table.scss',
      'inline/table.ts'
    ])('WHEN the file is %s THEN it is checked', (path) => {
      const file = fixtureFile(path);

      const isChecked = isCheckedFile(file, [], []);

      expect(isChecked).toBe(true);
    });

    it.each([
      'inline/index.ts',
      'inline/main.ts',
      'index/index.scss',
      'global/styles.scss',
      'global/_button.scss'
    ])('WHEN the file is %s THEN it is not checked', (path) => {
      const file = fixtureFile(path);

      const isChecked = isCheckedFile(file, [], []);

      expect(isChecked).toBe(false);
    });
  });

  describe('GIVEN an include glob', () => {
    it.each([
      ['global/_button.scss', '**/global/*.scss'],
      ['index/index.scss', '**/index.scss']
    ])('WHEN %s matches %s THEN it is checked', (path, glob) => {
      const file = fixtureFile(path);

      const isChecked = isCheckedFile(file, [glob], []);

      expect(isChecked).toBe(true);
    });

    it('WHEN a global file does not match THEN it is not checked', () => {
      const file = fixtureFile('global/styles.scss');

      const isChecked = isCheckedFile(file, ['**/index.scss'], []);

      expect(isChecked).toBe(false);
    });
  });

  describe('GIVEN the fixtures folder as working directory', () => {
    useFixtureWorkingDirectory();

    it.each(['global/*.scss', './global/*.scss'])(
      'WHEN the include glob is %s THEN the file is checked',
      (glob) => {
        const file = fixtureFile('global/_button.scss');

        const isChecked = isCheckedFile(file, [glob], []);

        expect(isChecked).toBe(true);
      }
    );

    it.each(['component/**', './component/**'])(
      'WHEN the exclude glob is %s THEN the file is not checked',
      (glob) => {
        const file = fixtureFile('component/table.component.scss');

        const isChecked = isCheckedFile(file, [], [glob]);

        expect(isChecked).toBe(false);
      }
    );
  });

  describe('GIVEN an exclude glob and an include glob', () => {
    it('WHEN both match a component file THEN it is not checked', () => {
      const file = fixtureFile('component/table.component.scss');

      const isChecked = isCheckedFile(file, ['**/*.scss'], ['**/component/**']);

      expect(isChecked).toBe(false);
    });
  });

  describe('GIVEN a stylesheet path', () => {
    it.each([
      ['a/table.component.scss', 'table'],
      ['a/_table.scss', 'table'],
      ['a/table.ts', 'table'],
      ['a/table.spec.ts', 'table'],
      ['a/Table.component.scss', 'Table'],
      ['panel/index.scss', 'panel'],
      ['panel/_index.scss', 'panel'],
      ['panel/index.component.scss', 'panel'],
      ['a/foo_bar.component.scss', 'foo_bar']
    ])('WHEN the file is %s THEN the block is %s', (file, expected) => {
      const block = blockName(file);

      expect(block).toBe(expected);
    });
  });
});
