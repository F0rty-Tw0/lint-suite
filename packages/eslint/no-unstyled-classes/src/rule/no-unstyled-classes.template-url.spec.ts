import assert from 'node:assert/strict';

import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it } from 'vitest';

import { reportedClasses } from './test/utils/reported-classes.spec.util.ts';

const TEMPLATE = 'src/hero.component.html';
const GLOBAL_STYLES = ['src/styles.scss'];

const FILES = {
  'package.json': '{}',
  [TEMPLATE]: '<p class="landing nowhere"></p>',
  'src/styles.scss': '.global {}',
  'src/landing.component.scss': '.landing {}'
};

const componentWith = (metadata: string): string => `@Component({ ${metadata} })\nexport class Landing {}\n`;

const NAMES_TEMPLATE = "templateUrl: './hero.component.html'";
const LANDING = componentWith(`${NAMES_TEMPLATE}, styleUrl: './landing.component.scss'`);

describe('FEATURE: the component that names a template', (): void => {
  describe('GIVEN global styles', (): void => {
    const linked: [string, Record<string, string>][] = [
      ['names the template and a stylesheet', { 'src/landing.component.ts': LANDING }],
      [
        'names the template and has inline styles',
        { 'src/landing.component.ts': componentWith(`${NAMES_TEMPLATE}, styles: '.landing {}'`) }
      ],
      [
        'names the template beside another component that names it',
        { 'src/landing.component.ts': LANDING, 'src/about.component.ts': componentWith(NAMES_TEMPLATE) }
      ]
    ];

    it.each(linked)('WHEN a component %s THEN its classes are known', (_name, components): void => {
      const root = buildWorkspace({ ...FILES, ...components });

      assert.deepEqual(reportedClasses(root, TEMPLATE, GLOBAL_STYLES), ['nowhere']);
    });

    it('WHEN the component names another template THEN its classes are reported', (): void => {
      const landing = componentWith("templateUrl: './landing.component.html', styleUrl: './landing.component.scss'");
      const root = buildWorkspace({ ...FILES, 'src/landing.component.ts': landing });

      assert.deepEqual(reportedClasses(root, TEMPLATE, GLOBAL_STYLES), ['landing', 'nowhere']);
    });
  });

  describe('GIVEN no stylesheet beside that of the component', (): void => {
    it('WHEN the template is linted THEN it stays unchecked', (): void => {
      const root = buildWorkspace({ ...FILES, 'src/landing.component.ts': LANDING });

      assert.deepEqual(reportedClasses(root, TEMPLATE), []);
    });
  });

  describe('GIVEN a component with quoted keys', (): void => {
    it('WHEN its template is linted THEN the template is checked', (): void => {
      const metadata = "'templateUrl': './hero.component.html', 'styleUrl': './landing.component.scss'";
      const root = buildWorkspace({ ...FILES, 'src/hero.component.ts': componentWith(metadata) });

      assert.deepEqual(reportedClasses(root, TEMPLATE), ['nowhere']);
    });
  });
});
