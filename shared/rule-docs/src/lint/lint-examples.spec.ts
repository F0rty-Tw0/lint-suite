import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { Linter } from 'eslint';
import type { Config } from 'stylelint';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  ExampleReport,
  PageId,
  PagePreset,
  RuleExample,
  RulePage
} from '../common/rule-docs.type.ts';
import { PAGES } from '../pages/pages.const.ts';
import { RULE_EXAMPLE_STUB } from '../test/stubs/rule-docs.stub.ts';
import { lintExamples } from './lint-examples.ts';

type Reported = {
  readonly isReported: boolean;
};

type SideOutcome = Omit<ExampleReport, 'ownReports' | 'messages'> & Reported;

const pageOf = (id: PageId): RulePage => {
  const page = PAGES.find((candidate) => candidate.id === id);

  if (!page) throw new Error(`No page ${id}`);

  return page;
};

const pageWith = (id: PageId, preset: PagePreset): RulePage => {
  const page = pageOf(id);
  const changed: RulePage = { ...page, preset };

  return changed;
};

const outcomeOf = (report: ExampleReport): SideOutcome => {
  const { rule, side, hasParseError, ownReports } = report;
  const isReported = ownReports > 0;
  const outcome: SideOutcome = { rule, side, hasParseError, isReported };

  return outcome;
};

const onlyWrongReported = (example: RuleExample): SideOutcome[] => {
  const { rule } = example;

  return [
    { rule, side: 'wrong', hasParseError: false, isReported: true },
    { rule, side: 'right', hasParseError: false, isReported: false }
  ];
};

const exampleOf = (
  rule: string,
  wrong: RuleExample['wrong'],
  right: RuleExample['right']
): RuleExample => {
  const example: RuleExample = { rule, wrong, right };

  return example;
};

const floatingPromise = exampleOf(
  '@typescript-eslint/no-floating-promises',
  'const save = async (): Promise<void> => {};\n\nsave();\n',
  'const save = async (): Promise<void> => {};\n\nawait save();\n'
);

// Its folder sorts before that of `floatingPromise`, so in a shared global scope this `save` would win.
const sameNameInAnotherEntry = exampleOf(
  '@typescript-eslint/no-explicit-any',
  'const save: any = 1;\n\nconsole.warn(save);\n',
  'const save: unknown = 1;\n\nconsole.warn(save);\n'
);

const toPromise = exampleOf(
  '@smarttools/rxjs/no-topromise',
  "import { of } from 'rxjs';\n\nexport const value = of(1).toPromise();\n",
  "import { firstValueFrom, of } from 'rxjs';\n\nexport const value = firstValueFrom(of(1));\n"
);

const uninstalledAddon = exampleOf(
  'storybook/no-uninstalled-addons',
  {
    '.storybook/main.ts':
      "export default { addons: ['@storybook/addon-dosc'] };\n"
  },
  {
    '.storybook/main.ts':
      "export default { addons: ['@storybook/addon-docs'] };\n"
  }
);

const layerImport = exampleOf(
  'boundaries/dependencies',
  {
    'common/a.ts': "import { b } from '../feature/b';\n\nexport const a = b;\n",
    'feature/b.ts': 'export const b = 1;\n'
  },
  {
    'feature/a.ts': "import { b } from '../common/b';\n\nexport const a = b;\n",
    'common/b.ts': 'export const b = 1;\n'
  }
);

const workspace = {
  'pnpm-workspace.yaml': "packages:\n  - 'libs/*'\n  - 'apps/*'\n",
  'apps/web/package.json': '{ "name": "web", "tags": ["type:app"] }\n',
  'libs/ui/package.json':
    '{ "name": "ui", "tags": ["type:lib"], "dependencies": { "web": "workspace:*" } }\n'
};

const projectImport = exampleOf(
  'modular-boundaries/modular-boundaries',
  {
    ...workspace,
    'apps/web/title.ts': "export const title = 'Shop';\n",
    'libs/ui/header.ts':
      "import { title } from 'web';\n\nexport const header = title;\n"
  },
  {
    ...workspace,
    'libs/ui/title.ts': "export const title = 'Shop';\n",
    'libs/ui/header.ts':
      "import { title } from './title';\n\nexport const header = title;\n"
  }
);

const unusedClass = exampleOf(
  'lint-suite/no-unused-classes',
  {
    'card.component.html': '<p class="card">Hi</p>\n',
    'card.component.scss':
      '.card {\n  color: red;\n}\n\n.ghost {\n  color: red;\n}\n'
  },
  {
    'card.component.html': '<p class="card">Hi</p>\n',
    'card.component.scss': '.card {\n  color: red;\n}\n'
  }
);

const emptyExample = exampleOf('no-var', '', '');

const eslintPresetWith = (rules: Linter.RulesRecord): PagePreset => {
  const config: Linter.Config[] = [{ files: ['**/*.ts'], rules }];
  const preset: PagePreset = { linter: 'eslint', config };

  return preset;
};

const stylelintPresetWith = (
  rules: NonNullable<Config['rules']>
): PagePreset => {
  const config: Config = { rules };
  const preset: PagePreset = { linter: 'stylelint', config };

  return preset;
};

const unknownEslintRule = eslintPresetWith({ 'missing/rule': 'error' });

const unknownStylelintRule = stylelintPresetWith({ 'missing-rule': true });

const wrongStylelintOption = stylelintPresetWith({ 'color-named': 'maybe' });

describe('FEATURE: lint examples', () => {
  describe('GIVEN examples with a Wrong and a Right side', () => {
    it.each<[string, PageId, RuleExample[]]>([
      [
        'two typed entries with the same name',
        'typescript',
        [floatingPromise, sameNameInAnotherEntry]
      ],
      ['a typed rule on a package import', 'rxjs', [toPromise]],
      ['a file in a dot folder', 'storybook', [uninstalledAddon]],
      ['files in two layers', 'boundaries', [layerImport]],
      ['projects of a workspace', 'boundaries', [projectImport]],
      ['a stylesheet with a template', 'stylelint', [unusedClass]],
      ['a JSON file', 'json', [RULE_EXAMPLE_STUB]]
    ])(
      'WHEN %s are linted THEN only Wrong reports its own rule',
      async (_title, id, examples) => {
        const page = pageOf(id);

        const reports = await lintExamples(page, examples);

        const outcomes = reports.map(outcomeOf);

        expect(outcomes).toEqual(examples.flatMap(onlyWrongReported));
      }
    );

    it('WHEN a rule reports THEN the message starts with the rule', async () => {
      const page = pageOf('json');

      const [wrong] = await lintExamples(page, [RULE_EXAMPLE_STUB]);

      expect(wrong?.messages).toEqual([
        'json/no-duplicate-keys: Duplicate key "a" found.'
      ]);
    });
  });

  describe('GIVEN a page that was linted before', () => {
    it('WHEN it is linted again THEN only Wrong reports its own rule', async () => {
      const page = pageOf('boundaries');

      await lintExamples(page, [layerImport]);

      const reports = await lintExamples(page, [layerImport]);

      const outcomes = reports.map(outcomeOf);

      expect(outcomes).toEqual(onlyWrongReported(layerImport));
    });
  });

  describe('GIVEN a page without examples', () => {
    it('WHEN it is linted THEN there is no report', async () => {
      const page = pageOf('json');

      const reports = await lintExamples(page, []);

      expect(reports).toEqual([]);
    });
  });

  describe('GIVEN an example the linter cannot parse', () => {
    it.each<[PageId, string, string]>([
      ['typescript', 'const = 1;\n', 'const one = 1;\n'],
      ['stylelint', 'a {', 'a {}\n'],
      ['stylelint', 'a[ {}\n', 'a {}\n']
    ])(
      'WHEN the %s page has %j THEN only that side has a parse error',
      async (id, wrong, right) => {
        const page = pageOf(id);
        const example: RuleExample = { ...RULE_EXAMPLE_STUB, wrong, right };

        const reports = await lintExamples(page, [example]);

        const parseErrors = reports.map(({ hasParseError }) => hasParseError);

        expect(parseErrors).toEqual([true, false]);
      }
    );
  });

  describe('GIVEN a preset with a broken rule setting', () => {
    let temporaryRoot = '';

    beforeEach(async () => {
      temporaryRoot = await mkdtemp(join(tmpdir(), 'lint-suite-examples-'));
      vi.stubEnv('TMPDIR', temporaryRoot);
      vi.stubEnv('TEMP', temporaryRoot);
    });

    afterEach(async () => {
      vi.unstubAllEnvs();
      await rm(temporaryRoot, { recursive: true });
    });

    it.each<[string, PageId, PagePreset, string]>([
      ['an unknown ESLint rule', 'typescript', unknownEslintRule, 'missing'],
      [
        'an unknown Stylelint rule',
        'stylelint',
        unknownStylelintRule,
        'missing-rule'
      ],
      [
        'a wrong Stylelint option',
        'stylelint',
        wrongStylelintOption,
        'color-named'
      ]
    ])(
      'WHEN it sets %s THEN linting rejects',
      async (_title, id, preset, name) => {
        const page = pageWith(id, preset);

        const linting = lintExamples(page, [emptyExample]);

        await expect(linting).rejects.toThrow(name);
      }
    );

    it('WHEN linting rejects THEN the working directory is the old one', async () => {
      const page = pageWith('typescript', unknownEslintRule);
      const previous = process.cwd();

      await Promise.allSettled([lintExamples(page, [RULE_EXAMPLE_STUB])]);

      expect(process.cwd()).toBe(previous);
    });

    it('WHEN linting rejects THEN the temporary folder is gone', async () => {
      const page = pageWith('typescript', unknownEslintRule);

      await Promise.allSettled([lintExamples(page, [RULE_EXAMPLE_STUB])]);

      const leftovers = await readdir(temporaryRoot);

      expect(leftovers).toEqual([]);
    });
  });
});
