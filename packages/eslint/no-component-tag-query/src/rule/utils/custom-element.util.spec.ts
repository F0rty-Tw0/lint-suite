import { describe, expect, it } from 'vitest';

import { customElementsIn, isCustomElement } from './custom-element.util.ts';

describe('FEATURE: custom elements of a selector', () => {
  describe('GIVEN a tag', () => {
    it.each([
      ['app-menu', true],
      ['APP-MENU', true],
      ['ion-icon', true],
      ['button', false],
      ['-app', false],
      ['*', false],
      ['font-face', false],
      ['Annotation-XML', false]
    ])('WHEN it is %s THEN it names a custom element: %s', (tag, expected) => {
      const isElement = isCustomElement(tag);

      expect(isElement).toBe(expected);
    });
  });

  describe('GIVEN a selector', () => {
    it.each([
      ['app-menu select', ['app-menu']],
      ['app-menu > app-item, app-menu', ['app-menu', 'app-item']],
      ['app-menu.open[data-x]:focus-visible', ['app-menu']],
      ['main:has(> app-menu)', ['app-menu']],
      [':not(:is(app-menu, button))', ['app-menu']],
      [':WHERE(app-menu)', ['app-menu']],
      ['.verse-text__part #main-nav [data-x="app-menu"] :focus-visible', []],
      [':lang(da-dk) :nth-child(n-1) :state(is-open)', []],
      ['/* app-menu */ button', []],
      ['app-menu[', []],
      ['', []]
    ])('WHEN it is %s THEN its custom elements are %j', (selector, expected) => {
      const tags = customElementsIn(selector);

      expect(tags).toStrictEqual(expected);
    });
  });
});
