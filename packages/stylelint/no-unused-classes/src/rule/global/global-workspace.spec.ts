import assert from 'node:assert/strict';
import { mkdirSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';

import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it } from 'vitest';

import { globalStylesWorkspace, projectManifest } from '../test/utils/global-workspace.spec.util.ts';
import { globalWorkspace } from './global-workspace.ts';

const STYLES = 'apps/web/styles.scss';

describe('FEATURE: the workspace of a global stylesheet', (): void => {
  describe('GIVEN an app whose build names a stylesheet', (): void => {
    it.for(['styles.scss', 'styles.css'])('WHEN %s is the one THEN it is global', (name): void => {
      const path = `apps/web/${name}`;
      const root = globalStylesWorkspace({ 'apps/web/project.json': projectManifest([path]), [path]: '' });

      assert.equal(globalWorkspace(join(root, path)), root);
    });

    it('WHEN the stylesheet is in the app but only another app names it THEN it is global', (): void => {
      const root = globalStylesWorkspace({
        'apps/admin/project.json': projectManifest(['apps/web/theme.scss']),
        'apps/web/theme.scss': ''
      });

      assert.equal(globalWorkspace(join(root, 'apps/web/theme.scss')), root);
    });

    it('WHEN it loads a stylesheet through another THEN that one is global', (): void => {
      const root = globalStylesWorkspace({
        [STYLES]: `@use './a';`,
        'apps/web/_a.scss': `@forward './b';`,
        'apps/web/_b.scss': `@import './c';`,
        'apps/web/_c.scss': ''
      });

      assert.equal(globalWorkspace(join(root, 'apps/web/_c.scss')), root);
    });

    it('WHEN two stylesheets load each other THEN both are global', (): void => {
      const root = globalStylesWorkspace({ [STYLES]: `@use './a';`, 'apps/web/_a.scss': `@use './styles';` });

      assert.equal(globalWorkspace(join(root, 'apps/web/_a.scss')), root);
    });

    it('WHEN links make the paths of a stylesheet endless THEN it is followed once', (): void => {
      const root = globalStylesWorkspace({
        [STYLES]: `@use './a/x';`,
        'apps/web/_x.scss': `@use './a/x'; @use './b/x'; @use './y';`,
        'apps/web/_y.scss': ''
      });

      symlinkSync(join(root, 'apps/web'), join(root, 'apps/web/a'), 'junction');
      symlinkSync(join(root, 'apps/web'), join(root, 'apps/web/b'), 'junction');

      assert.equal(globalWorkspace(join(root, 'apps/web/_y.scss')), root);
    });

    it('WHEN two links name one stylesheet THEN its imports are looked up beside each of them', (): void => {
      const root = globalStylesWorkspace({
        [STYLES]: `@use './x/a'; @use './y/a';`,
        'shared/_a.scss': `@use './b';`,
        'apps/web/x/_b.scss': '',
        'apps/web/y/_b.scss': ''
      });

      symlinkSync(join(root, 'shared/_a.scss'), join(root, 'apps/web/x/_a.scss'));
      symlinkSync(join(root, 'shared/_a.scss'), join(root, 'apps/web/y/_a.scss'));

      assert.equal(globalWorkspace(join(root, 'apps/web/x/_b.scss')), root);
      assert.equal(globalWorkspace(join(root, 'apps/web/y/_b.scss')), root);
    });

    it('WHEN the build names a .less file THEN that one is not global', (): void => {
      const path = 'apps/web/styles.less';
      const root = globalStylesWorkspace({ 'apps/web/project.json': projectManifest([path]), [path]: '' });

      assert.equal(globalWorkspace(join(root, path)), undefined);
    });

    it('WHEN nothing loads a stylesheet THEN that one is not global', (): void => {
      const root = globalStylesWorkspace({ 'apps/web/_a.scss': '' });

      assert.equal(globalWorkspace(join(root, 'apps/web/_a.scss')), undefined);
    });

    it('WHEN the stylesheet cannot be parsed THEN it loads nothing', (): void => {
      const root = globalStylesWorkspace({ [STYLES]: `@use './a'; .b {`, 'apps/web/_a.scss': '' });

      assert.equal(globalWorkspace(join(root, 'apps/web/_a.scss')), undefined);
      assert.equal(globalWorkspace(join(root, STYLES)), root);
    });
  });

  describe('GIVEN two apps with include paths of their own', (): void => {
    const files = {
      'apps/web/project.json': projectManifest([STYLES], ['libs/web']),
      'apps/admin/project.json': projectManifest(['apps/admin/styles.scss'], ['libs/admin']),
      'apps/admin/styles.scss': '',
      'libs/web/_web.scss': '',
      'libs/admin/_admin.scss': ''
    };

    it('WHEN an app loads a stylesheet by its include path THEN that one is global', (): void => {
      const root = globalStylesWorkspace({ ...files, [STYLES]: `@use 'web';` });

      assert.equal(globalWorkspace(join(root, 'libs/web/_web.scss')), root);
    });

    it('WHEN only the other app has the include path THEN the stylesheet is not global', (): void => {
      const root = globalStylesWorkspace({ ...files, [STYLES]: `@use 'admin';` });

      assert.equal(globalWorkspace(join(root, 'libs/admin/_admin.scss')), undefined);
    });
  });

  describe('GIVEN a library that is linked into node_modules', (): void => {
    it('WHEN the build reaches its stylesheet only through the link THEN it is global', (): void => {
      const root = globalStylesWorkspace({
        'apps/web/project.json': projectManifest([STYLES], ['node_modules']),
        [STYLES]: `@use '@x/styles/base';`,
        'libs/styles/package.json': '{}',
        'libs/styles/_base.scss': ''
      });

      mkdirSync(join(root, 'node_modules/@x'), { recursive: true });
      symlinkSync(join(root, 'libs/styles'), join(root, 'node_modules/@x/styles'), 'junction');

      assert.equal(globalWorkspace(join(root, 'libs/styles/_base.scss')), root);
    });
  });

  describe('GIVEN a workspace that is opened through a link', (): void => {
    it('WHEN its global stylesheet is looked up by the path of the link THEN it is global', (): void => {
      const root = globalStylesWorkspace({});
      const link = join(buildWorkspace({}), 'link');

      symlinkSync(root, link, 'junction');

      assert.equal(globalWorkspace(join(link, STYLES)), link);
    });
  });

  describe('GIVEN a file outside every project', (): void => {
    it('WHEN it is looked up THEN it is not global', (): void => {
      const root = buildWorkspace({ 'a.scss': '' });

      assert.equal(globalWorkspace(join(root, 'a.scss')), undefined);
    });
  });

  describe('GIVEN a stylesheet that is not on the disk', (): void => {
    it('WHEN it is looked up THEN it is not global', (): void => {
      const root = globalStylesWorkspace({});

      assert.equal(globalWorkspace(join(root, 'apps/web/new.scss')), undefined);
    });
  });
});
