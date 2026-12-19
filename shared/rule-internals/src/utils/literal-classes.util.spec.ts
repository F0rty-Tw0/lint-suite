import { TmplAstElement, parseTemplate } from '@angular/compiler';

import assert from 'node:assert/strict';

import { test } from 'vitest';

import type { TemplateClass } from '../common/class-usage.type.ts';
import { literalClasses } from './literal-classes.util.ts';

const classesOf = (template: string): TemplateClass[] | null => {
  const parsed = parseTemplate(template, 'literal-classes.html');
  const [node] = parsed.nodes;

  assert.ok(node instanceof TmplAstElement);

  return literalClasses(node);
};

const namesOf = (template: string): string[] | undefined => {
  const nameOf = (entry: TemplateClass): string => entry.name;

  return classesOf(template)?.map(nameOf);
};

const spansOf = (template: string): number[][] | undefined => {
  const columnsOf = (entry: TemplateClass): number[] => {
    return [entry.span.start.col, entry.span.end.col];
  };

  return classesOf(template)?.map(columnsOf);
};

test('reads static tokens and class bindings', () => {
  const template = '<div class="ab cd" [class.ef]="on"></div>';

  assert.deepEqual(namesOf(template), ['ab', 'cd', 'ef']);
});

test('spans a static token at its own columns and a class binding at its key', () => {
  const template = '<div class="ab cd" [class.ef]="on"></div>';

  assert.deepEqual(spansOf(template), [
    [12, 14],
    [15, 17],
    [20, 28]
  ]);
});

test('reads both branches of a ternary', () => {
  const template = `<div [class]="on ? 'a' : 'b'"></div>`;

  assert.deepEqual(namesOf(template), ['a', 'b']);
});

test('spans every name of a class expression at the binding', () => {
  const template = `<div [class]="on ? 'a' : 'b'"></div>`;

  assert.deepEqual(spansOf(template), [
    [5, 29],
    [5, 29]
  ]);
});

test('reads no name from a word that is partly interpolated', () => {
  const template = '<div class="x{{ n }}a__b__c"></div>';

  assert.deepEqual(namesOf(template), []);
});

test('reads a whole word beside an interpolation', () => {
  const template = '<div class="a__b__c {{ x }}"></div>';

  assert.deepEqual(namesOf(template), ['a__b__c']);
});

test('keeps the static classes beside an unreadable class binding', () => {
  const template = '<div class="a" [class]="cls()"></div>';

  assert.deepEqual(namesOf(template), ['a']);
});

test.for([
  '<div ngClass="a"></div>',
  `<div [ngClass]="'a'"></div>`,
  `<div [className]="'a'"></div>`,
  `<div [attr.class]="'a'"></div>`,
  `<div [classList]="'a'"></div>`
])('reads no name from %s', (template) => {
  assert.deepEqual(namesOf(template), []);
});

test.for(['<div class="${ B } a"></div>', '<div class="{{ s }}${ B }"></div>', `<div [class]="'\${ B }'"></div>`])(
  'returns null for the TypeScript placeholder in %s',
  (template) => {
    const classes = classesOf(template);

    assert.equal(classes, null);
  }
);

test('does not read an Angular template literal as a TypeScript placeholder', () => {
  const template = '<div class="a" [class]="`x-${n}`"></div>';

  assert.deepEqual(namesOf(template), ['a']);
});
