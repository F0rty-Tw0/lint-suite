import { join } from 'node:path';

import bemClassPlugin from '@lint-suite/eslint-bem-class-pattern';
import commentedCodePlugin from '@lint-suite/eslint-no-commented-out-code';
import modifierPlugin from '@lint-suite/eslint-no-modifier-without-base';
import unstyledPlugin from '@lint-suite/eslint-no-unstyled-classes';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { angularTemplate } from './angular-template.ts';
import { reportedRuleIds } from './test/utils/reported-rule-ids.spec.util.ts';

const BEM_CLASS_RULE = 'lint-suite-angular-template/bem-class-pattern';
const COMMENTED_CODE_RULE = 'lint-suite-angular-template/no-commented-out-code';
const MODIFIER_RULE = 'lint-suite-angular-template/no-modifier-without-base';
const NG_SRC_RULE = '@angular-eslint/template/prefer-ngsrc';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: angularTemplate
});

describe('angularTemplate', () => {
  it('reports ngStyle in favor of a [style] binding', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const code = '<p [ngStyle]="styles">x</p>';
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).toContain('@angular-eslint/template/prefer-style-binding');
  });

  it('reports a @switch without a default', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const code = "@switch (status()) { @case ('open') { <p>Open</p> } }";
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).toStrictEqual(['@angular-eslint/template/require-switch-default']);
  });

  it('accepts a @switch that ends with @default never', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const code = "@let current = status(); @switch (current) { @case ('open') { <p>Open</p> } @default never; }";
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).toStrictEqual([]);
  });

  it('accepts a @default that holds only a comment', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const code = "@switch (status()) { @case ('open') { <p>Open</p> } @default { <!-- nothing to show --> } }";
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).toStrictEqual([]);
  });

  it('reports a modifier class without its base class', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const code = '<p class="table__row--active">x</p>';
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).toContain(MODIFIER_RULE);
  });

  it('accepts a modifier class beside its base class', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const code = '<p class="table__row table__row--active">x</p>';
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).not.toContain(MODIFIER_RULE);
  });

  it('reports a class with two BEM elements', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const code = '<p class="table__row__cell">x</p>';
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).toContain(BEM_CLASS_RULE);
  });

  it('accepts a class with one BEM element', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const code = '<p class="table__row">x</p>';
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).not.toContain(BEM_CLASS_RULE);
  });

  it('reports a comment that holds markup', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const code = '<!-- <app-order /> --><p>x</p>';
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).toContain(COMMENTED_CODE_RULE);
  });

  it('accepts a comment that names a tag', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const code = '<!-- The <main> of the page --><p>x</p>';
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).not.toContain(COMMENTED_CODE_RULE);
  });

  it('reports an image with src in a template', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const code = '<img alt="Red shoe" src="/red-shoe.jpg" />';
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).toContain(NG_SRC_RULE);
  });

  it('accepts an image with src in index.html, which Angular does not compile', async () => {
    const filePath = join(import.meta.dirname, 'index.html');
    const code = '<img alt="Red shoe" src="/red-shoe.jpg" />';
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).not.toContain(NG_SRC_RULE);
  });

  it('carries the version of all four rule packages, so the ESLint cache sees an upgrade', async () => {
    const filePath = join(import.meta.dirname, 'x.component.html');
    const config: unknown = await eslint.calculateConfigForFile(filePath);
    const plugins = [bemClassPlugin, commentedCodePlugin, modifierPlugin, unstyledPlugin];
    const versions = plugins.map((plugin) => plugin.meta?.version);
    const version = versions.join('+');

    expect(config).toHaveProperty(['plugins', 'lint-suite-angular-template', 'meta', 'version'], version);
  });
});
