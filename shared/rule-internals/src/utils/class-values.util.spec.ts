import { TmplAstElement, parseTemplate } from '@angular/compiler';

import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import { isClassValue, staticNgClassNames } from './class-values.util.ts';

const elementOf = (template: string): TmplAstElement => {
  const parsed = parseTemplate(template, 'class-values.html');
  const [node] = parsed.nodes;

  assert.ok(node instanceof TmplAstElement);

  return node;
};

describe('FEATURE: class values of a template element', (): void => {
  describe('GIVEN a binding', (): void => {
    it.each(['[class]', '[attr.class]', '[ngClass]', '[className]', '[classList]'])(
      'WHEN it is %s THEN its value is the class list',
      (name): void => {
        const { inputs } = elementOf(`<div ${name}="x"></div>`);

        assert.deepEqual(inputs.map(isClassValue), [true]);
      }
    );

    it.each(['[class.a]', '[style.class]', '[routerLinkActive]', '[title]'])(
      'WHEN it is %s THEN its value is not the class list',
      (name): void => {
        const { inputs } = elementOf(`<div ${name}="x"></div>`);

        assert.deepEqual(inputs.map(isClassValue), [false]);
      }
    );
  });

  describe('GIVEN an ngClass attribute without brackets', (): void => {
    it('WHEN it holds names THEN each name is read', (): void => {
      const names = staticNgClassNames(elementOf('<div ngClass=" a  b "></div>'));

      assert.deepEqual(names, ['a', 'b']);
    });

    it('WHEN it is empty THEN nothing is read', (): void => {
      const names = staticNgClassNames(elementOf('<div ngClass=""></div>'));

      assert.deepEqual(names, []);
    });
  });

  describe('GIVEN no ngClass attribute', (): void => {
    it('WHEN the element has other attributes THEN nothing is read', (): void => {
      const names = staticNgClassNames(elementOf('<div class="a" title="b"></div>'));

      assert.deepEqual(names, []);
    });
  });
});
