import assert from 'node:assert/strict';

import { programOf } from '@lint-suite/rule-test-support/utils/parsed-program.spec.util.ts';
import { TSESTree } from '@typescript-eslint/utils';
import { describe, expect, it } from 'vitest';

import { fileComponentDecorator } from './component-files.util.ts';

const decoratorOf = (decorator: string): TSESTree.Decorator | undefined => {
  const [node] = programOf(`${decorator} class Card {}`).body;

  assert.ok(node?.type === TSESTree.AST_NODE_TYPES.ClassDeclaration);

  return fileComponentDecorator(node);
};

describe('FEATURE: files of a component', () => {
  describe('GIVEN a component', () => {
    it.each([
      "@Component({ templateUrl: './card.html' })",
      '@Component({ templateUrl: `./card.html` })',
      "@Component({ 'templateUrl': './card.html' })",
      "@Component({ styleUrl: './card.scss' })",
      "@Component({ styleUrls: ['./card.scss'] })",
      "@Injectable() @Component({ ...shared, templateUrl: './card.html' })"
    ])('WHEN it is declared as %s THEN it has files of its own', (decorator) => {
      const found = decoratorOf(decorator);

      expect(found).toBeDefined();
    });

    it.each([
      "@Component({ template: '', styles: '' })",
      '@Component({ styleUrls: [] })',
      '@Component({ templateUrl: TEMPLATE })',
      "@Component({ [templateUrl]: './card.html' })",
      '@Component({ ...shared })',
      '@Component(metadata)',
      '@Component()',
      '@Component',
      "@Directive({ templateUrl: './card.html' })",
      "@ng.Component({ templateUrl: './card.html' })"
    ])('WHEN it is declared as %s THEN no file of its own is known', (decorator) => {
      const found = decoratorOf(decorator);

      expect(found).toBeUndefined();
    });
  });
});
