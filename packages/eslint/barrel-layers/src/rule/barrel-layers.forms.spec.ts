import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { BARREL_WORKSPACE } from './test/common/barrel-workspace.const.ts';
import { options, rule, ruleTester, settingsFor } from './test/utils/rule-under-test.spec.util.ts';

const { directory, file, dispose } = writeTempWorkspace(BARREL_WORKSPACE);
const settings = settingsFor(directory);

afterAll(dispose);

type ReportedForm = {
  readonly title: string;
  readonly code: string;
  /** For each report: the code that it marks, and the file that it names. */
  readonly reports: [string, string][];
  readonly from?: string;
};

const UI_FILE = 'apps/web/src/app/deck/ui/deck-card.component.ts';
const DECK_SERVICE = 'libs/core/src/domain-logic/deck.service.ts';
const DECK_DEFAULT = 'libs/core/src/domain-logic/deck.default.ts';
const DECK_API = 'libs/core/src/domain-logic/deck.api.ts';
const PART_SERVICE = 'libs/core/src/domain-logic/part.service.ts';
const LANGUAGE_SERVICE = 'libs/translation/src/lib/language/domain-logic/language.service.ts';

const REPORTED_FORMS: ReportedForm[] = [
  {
    title: 'a name that the barrel renames',
    code: "import { renamedTotal } from '@app/core';",
    reports: [['renamedTotal', DECK_SERVICE]]
  },
  {
    title: 'a name that the import renames',
    code: "import { DeckService as Deck } from '@app/core';",
    reports: [['DeckService as Deck', DECK_SERVICE]]
  },
  { title: 'a default export', code: "import deck from '@app/core';", reports: [['deck', DECK_DEFAULT]] },
  {
    title: 'a default export with a name',
    code: "import { DeckDefault } from '@app/core';",
    reports: [['DeckDefault', DECK_DEFAULT]]
  },
  {
    title: 'names that the barrel imports first',
    code: "import { importedFirst, importedDefault } from '@app/core';",
    reports: [
      ['importedFirst', 'libs/core/src/domain-logic/imported-first.ts'],
      ['importedDefault', DECK_DEFAULT]
    ]
  },
  {
    title: 'a name behind a chain of export *',
    code: "import { SwipeService } from '@app/core';",
    reports: [['SwipeService', 'libs/core/src/lib/swipe/domain-logic/swipe.service.ts']]
  },
  {
    title: 'a name behind barrels that import each other',
    code: "import { RoundService } from '@app/circle';",
    reports: [['RoundService', 'libs/circle/src/domain-logic/round.service.ts']]
  },
  { title: 'a type import', code: "import type { DeckState } from '@app/core';", reports: [['DeckState', DECK_SERVICE]] },
  {
    title: 'a type import of one name',
    code: "import { type DeckState } from '@app/core';",
    reports: [['type DeckState', DECK_SERVICE]]
  },
  {
    title: 'only the forbidden name of an import',
    code: "import { DECK_SIZE, DeckService, deckName } from '@app/core';",
    reports: [['DeckService', DECK_SERVICE]]
  },
  {
    title: 'a name in quotes',
    code: "import { 'DeckService' as Deck } from '@app/core';",
    reports: [["'DeckService' as Deck", DECK_SERVICE]]
  },
  {
    title: 'an export with a source',
    code: "export { DeckService as Deck } from '@app/core';",
    reports: [['DeckService as Deck', DECK_SERVICE]]
  },
  {
    title: 'every file behind export *, once',
    code: "export * from '@app/translation';",
    reports: [["'@app/translation'", LANGUAGE_SERVICE]]
  },
  {
    title: 'every file behind export * as',
    code: "export * as texts from '@app/translation';",
    reports: [["'@app/translation'", LANGUAGE_SERVICE]]
  },
  {
    title: 'the members of a namespace, each name once',
    code: "import * as core from '@app/core';\ncore.DeckService;\ncore.DeckService;\ncore['DeckDefault'];\ncore.DECK_SIZE;",
    reports: [
      ['core.DeckService', DECK_SERVICE],
      ["core['DeckDefault']", DECK_DEFAULT]
    ]
  },
  {
    title: 'the member of a namespace in a type',
    code: "import type * as core from '@app/core';\nlet state: core.DeckState;",
    reports: [['core.DeckState', DECK_SERVICE]]
  },
  {
    title: 'the names that are taken out of a namespace',
    code: "import * as core from '@app/core';\nconst { DeckService, DECK_SIZE } = core;",
    reports: [['DeckService', DECK_SERVICE]]
  },
  {
    title: 'a namespace that the barrel exports from a forbidden file',
    code: "import { deckApi } from '@app/core';",
    reports: [['deckApi', DECK_API]]
  },
  {
    title: 'the member of a namespace that the barrel exports',
    code: "import { parts, importedNamespace } from '@app/core';\nparts.PartService;\nparts.DECK_SIZE;\nimportedNamespace.PartService;",
    reports: [
      ['parts.PartService', PART_SERVICE],
      ['importedNamespace.PartService', PART_SERVICE]
    ]
  },
  {
    title: 'the member of a namespace inside a namespace',
    code: "import * as core from '@app/core';\ncore.parts.PartService;",
    reports: [['core.parts', PART_SERVICE]]
  },
  {
    title: 'a dynamic import that is destructured',
    code: "const { DeckService, DECK_SIZE } = await import('@app/core');",
    reports: [['DeckService', DECK_SERVICE]]
  },
  {
    title: 'a dynamic import that is read at once',
    code: 'const deck = (await import(`@app/core`)).DeckService;',
    reports: [['(await import(`@app/core`)).DeckService', DECK_SERVICE]]
  },
  {
    title: 'a dynamic import that gets a name',
    code: "const core = await import('@app/core');\ncore.DeckService;",
    reports: [['core.DeckService', DECK_SERVICE]]
  },
  {
    title: 'a dynamic import that is read in then',
    code: "const load = () => import('@app/core').then((m) => m.DeckService);",
    reports: [['m.DeckService', DECK_SERVICE]]
  },
  {
    title: 'a dynamic import that is destructured in then',
    code: "const load = () => import('@app/core').then(function ({ DeckService }) { return DeckService; });",
    reports: [['DeckService', DECK_SERVICE]]
  },
  {
    title: 'the type of an import',
    code: "let state: import('@app/core').DeckState;",
    reports: [["import('@app/core').DeckState", DECK_SERVICE]]
  },
  {
    title: 'a barrel of the same project that lies in no layer',
    code: "import { readDeck } from '../shared.ts';",
    reports: [['readDeck', 'apps/web/src/app/deck/data-access/deck.client.ts']]
  },
  {
    title: 'a barrel in a layer that the file may import',
    from: 'apps/web/src/app/deck/feature/deck.component.ts',
    code: "import { DeckService, readDeck } from '../../../../../../libs/core/src/domain-logic/index.ts';",
    reports: [['readDeck', 'libs/core/src/data-access/deck.client.ts']]
  },
  {
    title: 'a declaration file of a build that keeps the folders',
    code: "import { BuiltService } from '@app/built';",
    reports: [['BuiltService', 'libs/built/dist/domain-logic/built.service.d.ts']]
  }
];

const reportedCase = ({ title, code, reports, from = UI_FILE }: ReportedForm): RuleTester.InvalidTestCase => {
  const errors = reports.map(([text, declaredIn]): RuleTester.TestCaseError => {
    const before = code.slice(0, code.indexOf(text));
    const lines = before.split('\n');
    const column = (lines.at(-1)?.length ?? 0) + 1;
    const error: RuleTester.TestCaseError = {
      message: new RegExp(`comes from '${declaredIn}',`),
      line: lines.length,
      column
    };

    return error;
  });
  const testCase: RuleTester.InvalidTestCase = { name: `reports ${title}`, filename: file(from), code, options, settings, errors };

  return testCase;
};

const acceptedCase = (name: string, code: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name, filename: file(UI_FILE), code, options, settings };

  return testCase;
};

const staticOnly = { ...settings, 'boundaries/dependency-nodes': ['import'] };

const valid: RuleTester.ValidTestCase[] = [
  acceptedCase(
    'accepts a namespace that is passed on whole',
    "import * as core from '@app/core';\nexport { core };\nconsole.log(core);"
  ),
  acceptedCase(
    'accepts a namespace that the barrel exports and nothing reads',
    "import { parts } from '@app/core';\nconsole.log(parts);"
  ),
  acceptedCase('accepts a member that is only known at runtime', "import * as core from '@app/core';\ncore[name];"),
  acceptedCase(
    'accepts another variable with the name of the namespace',
    "import * as core from '@app/core';\n((core) => core.DeckService)({});"
  ),
  acceptedCase('accepts an import without names', "import '@app/core';"),
  acceptedCase('accepts a dynamic import that nothing reads', "import('@app/core');\nconst later = import('@app/core');"),
  acceptedCase(
    'accepts a dynamic import that is passed on',
    "import('@app/core').then(show);\nimport('@app/core').catch((m) => m.DeckService);"
  ),
  acceptedCase('accepts a dynamic import whose source is only known at runtime', 'const { DeckService } = await import(source);'),
  acceptedCase('accepts the type of a whole module', "let core: typeof import('@app/core');"),
  acceptedCase('accepts an export without a source', 'const DeckService = 1;\nexport { DeckService };'),
  {
    name: 'accepts a kind of import that the setting boundaries/dependency-nodes leaves out',
    filename: file(UI_FILE),
    code: "const { DeckService } = await import('@app/core');\nexport { DeckState } from '@app/core';",
    options,
    settings: staticOnly
  },
  {
    name: 'accepts everything without the setting boundaries/elements',
    filename: file(UI_FILE),
    code: "import { DeckService } from '@app/core';",
    options
  }
];

const invalid = REPORTED_FORMS.map(reportedCase);

ruleTester.run('barrel-layers, forms of imports', rule, { valid, invalid });
