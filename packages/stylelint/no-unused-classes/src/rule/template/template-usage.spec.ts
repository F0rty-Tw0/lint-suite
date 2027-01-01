import assert from 'node:assert/strict';

import { test } from 'vitest';

import type { TemplateSource } from '../common/no-unused-classes.type.ts';
import { fixtureFile } from '../test/utils/fixture-stylesheet.spec.util.ts';
import { templateUsage } from './template-usage.ts';

const inlineSource = (template: string): TemplateSource => {
  const path = fixtureFile('inline-template', 'banner.component.ts');
  const source: TemplateSource = { kind: 'inline', source: template, path };

  return source;
};

const fileSource = (name: string, file: string): TemplateSource => {
  const source: TemplateSource = {
    kind: 'file',
    path: fixtureFile(name, file)
  };

  return source;
};

test('collects the static classes of a template file', () => {
  const usage = templateUsage([fileSource('flat', 'card.component.html')]);

  assert.equal(usage.isDynamic, false);
  assert.equal(usage.size, 2);
  assert.equal(usage.has('card'), true);
  assert.equal(usage.has('card__title'), true);
  assert.equal(usage.has('unused'), false);
});

test('collects the classes of every template of the stylesheet', () => {
  const usage = templateUsage([fileSource('shared', 'left.component.html'), fileSource('shared', 'right.component.html')]);

  assert.equal(usage.has('left'), true);
  assert.equal(usage.has('right'), true);
  assert.equal(usage.has('nope'), false);
});

test('collects the classes of an inline template', () => {
  const path = fixtureFile('inline-template', 'banner.component.ts');
  const source: TemplateSource = {
    kind: 'inline',
    source: '<div class="a"></div>',
    path
  };
  const usage = templateUsage([source]);

  assert.equal(usage.has('a'), true);
  assert.equal(usage.has('b'), false);
});

test('matches an interpolated class token as a pattern', () => {
  const usage = templateUsage([fileSource('interpolation', 'badge.component.html')]);

  assert.equal(usage.isDynamic, false);
  assert.equal(usage.has('badge'), true);
  assert.equal(usage.has('badge--lg'), true);
  assert.equal(usage.has('other'), false);
});

test('reads a class binding whose expression cannot be resolved', () => {
  const usage = templateUsage([fileSource('dynamic', 'grid.component.html')]);

  assert.equal(usage.isDynamic, true);
  assert.equal(usage.has('nope'), false);
});

test('reads a component whose template is unknown as dynamic', () => {
  const source: TemplateSource = { kind: 'unknown' };

  assert.equal(templateUsage([source]).isDynamic, true);
});

test('reads a template file that cannot be read as dynamic', () => {
  const usage = templateUsage([fileSource('flat', 'absent.component.html')]);

  assert.equal(usage.isDynamic, true);
});

test.each([
  '<div ngClass="other card"></div>',
  '<div *ngIf="isOpen" ngClass="card"></div>',
  '<ng-template ngClass="card"></ng-template>',
  '<div [ngClass]="\'card\'"></div>',
  '<div [className]="\'card\'"></div>',
  '<div [attr.class]="\'card\'"></div>',
  '<div [classList]="\'card\'"></div>',
  '<div className="card {{ size }}-wide"></div>',
  '<div routerLinkActive="card"></div>',
  '<div [animate.enter]="\'card\'"></div>'
])('reads the class of %s', (template) => {
  const usage = templateUsage([inlineSource(template)]);

  assert.equal(usage.isDynamic, false);
  assert.equal(usage.has('card'), true);
  assert.equal(usage.has('unused'), false);
});

test.each([
  '<div [class]="x()"></div>',
  '<div [ngClass]="x()"></div>',
  '<div [className]="x()"></div>',
  '<div [attr.class]="x()"></div>',
  '<div [classList]="x()"></div>',
  '<div [routerLinkActive]="x()"></div>'
])('reads %s as dynamic', (template) => {
  const usage = templateUsage([inlineSource(template)]);

  assert.equal(usage.isDynamic, true);
});

test.each(['<div [style.class]="x()"></div>', '<div [title]="x()"></div>'])('does not read %s as dynamic', (template) => {
  const usage = templateUsage([inlineSource(template)]);

  assert.equal(usage.isDynamic, false);
});
