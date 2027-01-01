import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import { messages } from './no-unused-classes.ts';
import { globalStylesWorkspace, initGit, lintWorkspaceFile, projectManifest } from './test/utils/global-workspace.spec.util.ts';

type NameCase = {
  readonly title: string;
  readonly selector: string;
  readonly code: string;
  readonly reported: string[];
};

const STYLES = 'apps/web/styles.scss';
const BUTTON = '.button { color: red; }';
const BUTTON_REPORT = [messages.rejectedGlobal('button')];

const nameCases: NameCase[] = [
  { title: 'a string holds the name', selector: '.button', code: `add('button');`, reported: [] },
  { title: 'a selector in code holds the name', selector: '.button', code: `query('.button');`, reported: [] },
  { title: 'a class binding holds the name', selector: '.button', code: '[class.button]', reported: [] },
  { title: 'only a longer name is there', selector: '.button', code: `add('button--big');`, reported: ['button'] },
  { title: 'only a name that ends like it is there', selector: '.button', code: `add('my-button');`, reported: ['button'] },
  { title: 'only a name with a letter beyond ASCII after it is there', selector: '.caf', code: `add('café');`, reported: ['caf'] },
  { title: 'single quotes end its start', selector: '.button--big', code: `'button--' + size`, reported: [] },
  { title: 'double quotes end its start', selector: '.button--big', code: `"button--" + size`, reported: [] },
  { title: 'a backtick ends its start', selector: '.button--big', code: '`button--` + size', reported: [] },
  { title: 'a template literal goes on after its start', selector: '.button--big', code: '`button--${size}`', reported: [] },
  { title: 'an interpolation follows its start', selector: '.button--big', code: 'class="button--{{ size }}"', reported: [] },
  { title: 'its start ends in the first of two dashes', selector: '.button--big', code: `'button-' + rest`, reported: [] },
  { title: 'its start ends in an underscore', selector: '.card__title', code: `'card__' + part`, reported: [] },
  { title: 'its start has no dash at the end', selector: '.button--big', code: `'button' + rest`, reported: ['button--big'] },
  { title: 'its start stands before a space', selector: '.button--big', code: `'button-- big'`, reported: ['button--big'] },
  {
    title: 'only the start of another name is there',
    selector: '.button--big',
    code: `'my-button--' + size`,
    reported: ['button--big']
  },
  { title: 'a name with a colon is there', selector: '.sm\\:flex', code: `add('sm:flex');`, reported: [] },
  { title: 'only a longer name with a colon is there', selector: '.sm\\:flex', code: `add('sm:flex-row');`, reported: ['sm:flex'] },
  { title: 'the dot of a name would match any character', selector: '.w-1\\.5', code: `add('w-1x5');`, reported: ['w-1.5'] },
  { title: 'the start of a name with a colon is there', selector: '.sm\\:btn--big', code: `'sm:btn--' + size`, reported: [] },
  {
    title: 'the start of a name with a colon stands in a longer word',
    selector: '.sm\\:btn--big',
    code: `'xsm:btn--' + size`,
    reported: ['sm:btn--big']
  },
  { title: 'a name with a slash and brackets is there', selector: '.w-\\[1\\/2\\]', code: `add('w-[1/2]');`, reported: [] },
  { title: 'a name with a slash and brackets is not there', selector: '.w-\\[1\\/2\\]', code: `add('w-1');`, reported: ['w-[1/2]'] }
];

describe('FEATURE: unused classes of a global stylesheet', (): void => {
  describe('GIVEN a stylesheet that the build of an app names', (): void => {
    it.for(['src/a.html', 'src/a.ts', 'src/a.tsx', 'src/a.js', 'src/a.mjs'])(
      'WHEN %s of another project names the class THEN it is not reported',
      async (path): Promise<void> => {
        const root = globalStylesWorkspace({ [STYLES]: BUTTON, [`libs/ui/${path}`]: '"button"' });

        assert.deepEqual(await lintWorkspaceFile(root, STYLES), []);
      }
    );

    it('WHEN nothing names the class THEN it is reported as unused in the workspace', async (): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: BUTTON, 'apps/web/src/a.ts': '' });
      const expected = 'Unexpected class ".button" not used anywhere in the workspace (lint-suite/no-unused-classes)';

      assert.deepEqual(await lintWorkspaceFile(root, STYLES), [expected]);
    });

    it.for([
      'apps/web/src/a.spec.ts',
      'eslint.config.ts',
      'stylelint.config.mjs',
      '.eslintrc.js',
      '.stylelintrc.js',
      'oxlint.config.ts',
      'libs/ui/eslint.config.mjs',
      'README.md'
    ])('WHEN only %s names the class THEN it is reported', async (path): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: BUTTON, [path]: '"button"' });

      assert.deepEqual(await lintWorkspaceFile(root, STYLES), BUTTON_REPORT);
    });

    it('WHEN only a file that git ignores names the class THEN it is reported', async (): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: BUTTON, '.gitignore': 'dist', 'dist/main.js': '"button"' });

      initGit(root);

      assert.deepEqual(await lintWorkspaceFile(root, STYLES), BUTTON_REPORT);
    });

    it('WHEN the stylesheet itself extends the class THEN it is not reported', async (): Promise<void> => {
      const styles = `${BUTTON} .link { @extend .button; }`;
      const root = globalStylesWorkspace({ [STYLES]: styles, 'apps/web/src/a.ts': '"link"' });

      assert.deepEqual(await lintWorkspaceFile(root, STYLES), []);
    });

    it.for(['@extend .button;', '@extend .button !optional;'])(
      'WHEN another stylesheet has %s THEN it is not reported',
      async (extend): Promise<void> => {
        const root = globalStylesWorkspace({ [STYLES]: BUTTON, 'libs/ui/link.scss': `.link { ${extend} }` });

        assert.deepEqual(await lintWorkspaceFile(root, STYLES), []);
      }
    );

    it('WHEN the class matches a default ignore pattern THEN it is not reported', async (): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: '.mat-button { color: red; }' });

      assert.deepEqual(await lintWorkspaceFile(root, STYLES), []);
    });

    it('WHEN the options have patterns of their own THEN those replace the default', async (): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: '.lib-map { color: red; } .mat-button { color: red; }' });
      const warnings = await lintWorkspaceFile(root, STYLES, { ignoreClassPatterns: ['^lib-'] });

      assert.deepEqual(warnings, [messages.rejectedGlobal('mat-button')]);
    });

    it('WHEN a class only wraps nested rules THEN it is not reported', async (): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: '.shell { &__title { color: red; } }' });

      assert.deepEqual(await lintWorkspaceFile(root, STYLES), [messages.rejectedGlobal('shell__title')]);
    });

    it.for(nameCases)('WHEN $title THEN $selector gives $reported', async ({ selector, code, reported }): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: `${selector} { color: red; }`, 'apps/web/src/a.ts': code });
      const expected = reported.map((name) => messages.rejectedGlobal(name));

      assert.deepEqual(await lintWorkspaceFile(root, STYLES), expected);
    });
  });

  describe('GIVEN a stylesheet that a global stylesheet loads', (): void => {
    it('WHEN nothing names its class THEN it is reported', async (): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: `@use './parts/base';`, 'apps/web/parts/_base.scss': BUTTON });

      assert.deepEqual(await lintWorkspaceFile(root, 'apps/web/parts/_base.scss'), BUTTON_REPORT);
    });
  });

  describe('GIVEN a stylesheet without a template', (): void => {
    it('WHEN no build names it THEN nothing is reported', async (): Promise<void> => {
      const root = globalStylesWorkspace({ 'libs/ui/_tokens.scss': BUTTON });

      assert.deepEqual(await lintWorkspaceFile(root, 'libs/ui/_tokens.scss'), []);
    });

    it('WHEN the manifest of a project is broken THEN the others still count', async (): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: BUTTON, 'apps/broken/project.json': '{ "targets": ' });

      assert.deepEqual(await lintWorkspaceFile(root, STYLES), BUTTON_REPORT);
    });

    it('WHEN its own manifest is broken THEN nothing is reported', async (): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: BUTTON, 'apps/web/project.json': '{ "targets": ' });

      assert.deepEqual(await lintWorkspaceFile(root, STYLES), []);
    });
  });

  describe('GIVEN a component stylesheet', (): void => {
    const component = `@Component({ templateUrl: './a.html', styleUrl: './a.scss' }) export class A {}`;
    const files = { 'apps/web/src/a.ts': component, 'apps/web/src/a.html': '<p class="text"></p>' };

    it('WHEN only code elsewhere names its class THEN it is reported for its template', async (): Promise<void> => {
      const root = globalStylesWorkspace({
        ...files,
        'apps/web/project.json': projectManifest(['apps/web/src/a.scss']),
        'apps/web/src/a.scss': BUTTON,
        'apps/web/src/b.ts': '"button"'
      });

      assert.deepEqual(await lintWorkspaceFile(root, 'apps/web/src/a.scss'), [messages.rejected('button')]);
    });

    it('WHEN another stylesheet extends its class THEN it is reported', async (): Promise<void> => {
      const root = globalStylesWorkspace({
        ...files,
        'apps/web/src/a.scss': BUTTON,
        'apps/web/src/b.scss': '.b { @extend .button; }'
      });

      assert.deepEqual(await lintWorkspaceFile(root, 'apps/web/src/a.scss'), [messages.rejected('button')]);
    });

    it('WHEN it extends its class with !optional THEN nothing is reported', async (): Promise<void> => {
      const root = globalStylesWorkspace({ ...files, 'apps/web/src/a.scss': `${BUTTON} .text { @extend .button !optional; }` });

      assert.deepEqual(await lintWorkspaceFile(root, 'apps/web/src/a.scss'), []);
    });
  });
});
