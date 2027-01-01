import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { BARREL_WORKSPACE } from './test/common/barrel-workspace.const.ts';
import { options, rule, ruleTester, settingsFor } from './test/utils/rule-under-test.spec.util.ts';

const { directory, file, dispose } = writeTempWorkspace(BARREL_WORKSPACE);
const settings = settingsFor(directory);

afterAll(dispose);

type Crossing = {
  readonly from: string;
  readonly name: string;
  readonly source?: string;
  readonly declaredIn: string;
  readonly place: string;
  readonly importer: string;
  readonly advice: string;
};

const INPUT_ADVICE = 'Pass the value in as an input, or inject the service in `feature`.';
const TEST_ADVICE = 'Import it only in test code, and keep it out of the barrel.';
const DOMAIN_LOGIC_ADVICE =
  'Let `feature` connect the two. Only a pure function may move to `utils`, and only a type or constant to `common`.';
const PARAMETER_ADVICE = 'Pass the value in as a parameter, or move this function to a layer that may import it.';
const IN_DOMAIN_LOGIC = "in the layer 'domain-logic'";
const UI_FILE = 'apps/web/src/app/deck/ui/deck-card.component.ts';
const UI_LAYER = "The layer 'ui'";
const DOMAIN_LOGIC_FILE = 'apps/web/src/app/deck/domain-logic/deck.ts';

const CROSSINGS: Crossing[] = [
  {
    from: UI_FILE,
    name: 'DeckService',
    declaredIn: 'libs/core/src/domain-logic/deck.service.ts',
    place: IN_DOMAIN_LOGIC,
    importer: UI_LAYER,
    advice: INPUT_ADVICE
  },
  {
    from: UI_FILE,
    name: 'LanguageService',
    source: '@app/translation',
    declaredIn: 'libs/translation/src/lib/language/domain-logic/language.service.ts',
    place: IN_DOMAIN_LOGIC,
    importer: UI_LAYER,
    advice: INPUT_ADVICE
  },
  {
    from: UI_FILE,
    name: 'BrowserLogger',
    source: '@app/monitoring',
    declaredIn: 'libs/monitoring/src/lib/domain-logic/browser-logger.ts',
    place: IN_DOMAIN_LOGIC,
    importer: UI_LAYER,
    advice: INPUT_ADVICE
  },
  {
    from: UI_FILE,
    name: 'DeckPage',
    declaredIn: 'libs/core/src/feature/deck.page.ts',
    place: "in the layer 'feature'",
    importer: UI_LAYER,
    advice: INPUT_ADVICE
  },
  {
    from: UI_FILE,
    name: 'readDeck',
    declaredIn: 'libs/core/src/data-access/deck.client.ts',
    place: "in the layer 'data-access'",
    importer: UI_LAYER,
    advice: INPUT_ADVICE
  },
  {
    from: UI_FILE,
    name: 'serverConfig',
    declaredIn: 'libs/core/src/config/server.config.ts',
    place: "in the layer 'config'",
    importer: UI_LAYER,
    advice: INPUT_ADVICE
  },
  {
    from: 'apps/web/src/app/deck/feature/deck.component.ts',
    name: 'readDeck',
    declaredIn: 'libs/core/src/data-access/deck.client.ts',
    place: "in the layer 'data-access'",
    importer: "The layer 'feature'",
    advice: 'Go through a service in `domain-logic`.'
  },
  {
    from: DOMAIN_LOGIC_FILE,
    name: 'DeckPage',
    declaredIn: 'libs/core/src/feature/deck.page.ts',
    place: "in the layer 'feature'",
    importer: "The layer 'domain-logic'",
    advice: DOMAIN_LOGIC_ADVICE
  },
  {
    from: DOMAIN_LOGIC_FILE,
    name: 'DeckComponent',
    declaredIn: 'libs/core/src/ui/deck.component.ts',
    place: "in the layer 'ui'",
    importer: "The layer 'domain-logic'",
    advice: DOMAIN_LOGIC_ADVICE
  },
  {
    from: 'apps/web/src/app/deck/data-access/deck.loader.ts',
    name: 'DeckService',
    declaredIn: 'libs/core/src/domain-logic/deck.service.ts',
    place: IN_DOMAIN_LOGIC,
    importer: "The layer 'data-access'",
    advice:
      'Let `domain-logic` call it and pass the value in. Only a pure function may move to `utils`, and only a type or constant to `common`.'
  },
  {
    from: 'apps/web/src/app/deck/utils/deck.util.ts',
    name: 'DeckService',
    declaredIn: 'libs/core/src/domain-logic/deck.service.ts',
    place: IN_DOMAIN_LOGIC,
    importer: "The layer 'utils'",
    advice: PARAMETER_ADVICE
  },
  {
    from: 'apps/web/src/app/deck/common/deck.const.ts',
    name: 'deckName',
    declaredIn: 'libs/core/src/utils/deck-name.util.ts',
    place: "in the layer 'utils'",
    importer: "The layer 'common'",
    advice: 'Move the code that needs it to another layer: `common` holds only what every layer may use.'
  },
  {
    from: 'apps/web/src/config/web.config.ts',
    name: 'deckFixture',
    declaredIn: 'libs/core/src/test/common/deck-fixture.ts',
    place: "in the layer 'test'",
    importer: "The layer 'config'",
    advice: TEST_ADVICE
  },
  {
    from: 'apps/web/src/main.ts',
    name: 'deckFixture',
    declaredIn: 'libs/core/src/test/common/deck-fixture.ts',
    place: "in the layer 'test'",
    importer: 'This file',
    advice: TEST_ADVICE
  },
  {
    from: 'apps/web/src/index.ts',
    name: 'deckStub',
    declaredIn: 'libs/core/src/deck.stub.ts',
    place: "a file of the category 'stub'",
    importer: 'This file',
    advice: TEST_ADVICE
  }
];

const crossingCase = (crossing: Crossing): RuleTester.InvalidTestCase => {
  const { from, name, source = '@app/core', declaredIn, place, importer, advice } = crossing;
  const data = { name, file: declaredIn, place, importer, source, advice };
  const error: RuleTester.TestCaseError = { messageId: 'forbiddenLayer', data };
  const testCase: RuleTester.InvalidTestCase = {
    name: `reports ${name} in ${from}`,
    filename: file(from),
    code: `import { ${name} } from '${source}';`,
    options,
    settings,
    errors: [error]
  };

  return testCase;
};

const allowedCase = (from: string, code: string, name: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name, filename: file(from), code, options, settings };

  return testCase;
};

const TEST_FILES = [
  'apps/web/src/app/deck/ui/deck-card.component.spec.ts',
  'apps/web/src/app/deck/ui/deck-card.test.ts',
  'apps/web/src/app/deck/ui/deck-card.e2e.ts',
  'apps/web/src/app/deck/ui/deck-card.e2e-spec.ts',
  'apps/web/src/app/deck/ui/deck-card.stories.ts',
  'apps/web/src/app/deck/ui/deck-card.story.ts',
  'apps/web/src/app/deck/ui/deck-card.stub.ts',
  'apps/web/src/app/deck/ui/deck-card.mock.ts',
  'apps/web/src/app/deck/ui/test/deck-card.ts',
  'apps/web/src/app/deck/ui/tests/deck-card.ts',
  'apps/web/src/app/deck/ui/testing/deck-card.ts',
  'apps/web/e2e/src/ui/deck-card.ts',
  'apps/web/src/app/deck/ui/__tests__/deck-card.ts',
  'apps/web/src/app/deck/ui/__mocks__/deck-card.ts'
];

const testFileCases = TEST_FILES.map((from) =>
  allowedCase(from, "import { DeckService } from '@app/core';", `accepts a service in ${from}`)
);

const valid: RuleTester.ValidTestCase[] = [
  ...testFileCases,
  allowedCase(UI_FILE, "import { DeckComponent, deckName, DECK_SIZE, rootValue } from '@app/core';", 'accepts what ui may import'),
  allowedCase(
    'apps/web/src/app/deck/feature/deck.component.ts',
    "import { DeckService, DeckComponent, DeckPage, serverConfig } from '@app/core';",
    'accepts what feature may import'
  ),
  allowedCase(
    DOMAIN_LOGIC_FILE,
    "import { DeckService, readDeck, serverConfig } from '@app/core';",
    'accepts what domain-logic may import'
  ),
  allowedCase(
    'apps/web/src/main.ts',
    "import { DeckService, readDeck } from '@app/core';",
    'accepts every layer in a file without one'
  ),
  allowedCase(
    UI_FILE,
    "import { DeckService } from '../../../../../../libs/core/src/domain-logic/index.ts';",
    'leaves a forbidden direct target to boundaries/dependencies'
  ),
  allowedCase(UI_FILE, "import { useState, useAll } from '@app/core';", 'accepts an npm package behind a barrel'),
  allowedCase(UI_FILE, "import { useState } from 'some-package';", 'accepts an npm package'),
  allowedCase(UI_FILE, "import { readFile } from 'node:fs';", 'accepts a module of Node'),
  allowedCase(UI_FILE, "import { FlatService } from '@app/built';", 'accepts a name that one flattened declaration file holds'),
  allowedCase(
    UI_FILE,
    "import { missingName, fromMissingFile, unknownName } from '@app/core';",
    'accepts a name that nothing exports'
  ),
  allowedCase(UI_FILE, "import { looped } from '@app/circle';", 'ends in barrels that import each other'),
  allowedCase(UI_FILE, "import { DeckService } from '@app/not-there';", 'accepts a source that is not found')
];

const invalid = CROSSINGS.map(crossingCase);

ruleTester.run('barrel-layers', rule, { valid, invalid });
