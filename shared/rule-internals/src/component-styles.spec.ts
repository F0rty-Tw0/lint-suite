import { describe, expect, it } from 'vitest';

import { componentStyleLiterals } from './component-styles.ts';

const component = (metadata: string, name = 'Table'): string => {
  const decorator = `@Component({ selector: 'app-x', ${metadata} })`;

  return `${decorator}\nexport class ${name} {}\n`;
};

const slicesOf = (text: string): string[] => {
  const literals = componentStyleLiterals(text, 'table.component.ts');

  return literals.map(({ start, end }) => text.slice(start, end));
};

describe('FEATURE: component style literals', () => {
  describe('GIVEN a component with styles', () => {
    it('WHEN styles is a template literal THEN its text is found', () => {
      const text = component('styles: `.a {}`');

      const slices = slicesOf(text);

      expect(slices).toStrictEqual(['.a {}']);
    });

    it('WHEN the key is quoted THEN its text is found', () => {
      const text = component(`'styles': '.a {}'`);

      const slices = slicesOf(text);

      expect(slices).toStrictEqual(['.a {}']);
    });

    it('WHEN styles is an array THEN the text of each element is found', () => {
      const text = component(`styles: ['.a {}', ".b {}"]`);

      const slices = slicesOf(text);

      expect(slices).toStrictEqual(['.a {}', '.b {}']);
    });

    it('WHEN styles is an empty string THEN one empty text is found', () => {
      const text = component(`styles: ''`);

      const slices = slicesOf(text);

      expect(slices).toStrictEqual(['']);
    });

    it('WHEN a string has an escape THEN its source text is found', () => {
      const text = component(String.raw`styles: '.a {\n}'`);

      const slices = slicesOf(text);

      expect(slices).toStrictEqual([String.raw`.a {\n}`]);
    });

    it.each(['`.a { color: ${red}; }`', 'SHARED', '[SHARED]'])('WHEN styles is %s THEN nothing is found', (value) => {
      const text = component(`styles: ${value}`);

      const slices = slicesOf(text);

      expect(slices).toStrictEqual([]);
    });
  });

  describe('GIVEN a file without component styles', () => {
    it('WHEN the component has no styles THEN nothing is found', () => {
      const text = component(`template: ''`);

      const slices = slicesOf(text);

      expect(slices).toStrictEqual([]);
    });

    it('WHEN there is no component THEN nothing is found', () => {
      const text = 'export class Table {}\n';

      const slices = slicesOf(text);

      expect(slices).toStrictEqual([]);
    });

    it('WHEN a plain object has styles THEN nothing is found', () => {
      const plainObject = 'const theme = { styles: `.a {}` };\n';
      const text = `${plainObject}${component(`template: ''`)}`;

      const slices = slicesOf(text);

      expect(slices).toStrictEqual([]);
    });
  });

  describe('GIVEN a file with two classes', () => {
    it('WHEN both are components THEN both texts are found in order', () => {
      const first = component('styles: `.a {}`', 'First');
      const second = component('styles: `.b {}`', 'Second');

      const slices = slicesOf(`${first}${second}`);

      expect(slices).toStrictEqual(['.a {}', '.b {}']);
    });

    it('WHEN the second has a syntax error THEN the first is still found', () => {
      const valid = component('styles: `.a {}`');
      const text = `${valid}export class Broken { public run( {\n`;

      const slices = slicesOf(text);

      expect(slices).toStrictEqual(['.a {}']);
    });
  });
});
