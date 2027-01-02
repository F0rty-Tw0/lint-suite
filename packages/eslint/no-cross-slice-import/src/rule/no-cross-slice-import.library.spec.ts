import type { RuleTester } from 'eslint';

import { fixtureFile, rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const LANGUAGE = fixtureFile('library/src/lib/language/domain-logic/language.ts');
const TEXTS = fixtureFile('library/src/lib/texts/data-access/load-texts.ts');
const DECK = fixtureFile('library/src/lib/deck/domain-logic/deck.ts');

const mutualError = (source: string, target: string): RuleTester.TestCaseError => {
  const data = { source, target };
  const error: RuleTester.TestCaseError = { messageId: 'mutualSliceImport', data };

  return error;
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'accepts an import in one direction',
    filename: DECK,
    code: "import { toDecision } from '../../swipe/common/decision.ts';"
  },
  {
    name: 'accepts an import that the other slice answers only in its test code',
    filename: fixtureFile('library/src/lib/notes/ui/note.ts'),
    code: "import { loadTexts } from '../../texts/data-access/load-texts.ts';"
  },
  {
    name: 'accepts an import inside the same slice',
    filename: LANGUAGE,
    code: "import { LANGUAGES } from '../common/language.const.ts';"
  },
  {
    name: 'accepts the import of the other slice in a spec',
    filename: fixtureFile('library/src/lib/language/domain-logic/language.spec.ts'),
    code: "import { loadTexts } from '../../texts/data-access/load-texts.ts';"
  },
  {
    name: 'accepts the import of a file that stands beside a slice of the same name',
    filename: fixtureFile('library/src/lib/orders/ui/order.ts'),
    code: "import { BOOKS } from '../../books';"
  },
  {
    name: 'accepts an import of a slice that imports only the file with the name of this one',
    filename: fixtureFile('library/src/lib/books/domain-logic/shelf.ts'),
    code: "import { orderTitle } from '../../orders/ui/order.ts';"
  },
  {
    name: 'does not take a layer folder of the library for a slice',
    filename: LANGUAGE,
    code: "import { page } from '../../ui/feature/page.ts';"
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports an import of a slice that imports this one',
    filename: LANGUAGE,
    code: "import { loadTexts } from '../../texts/data-access/load-texts.ts';",
    errors: [mutualError('language', 'texts')]
  },
  {
    name: 'reports the other direction too',
    filename: TEXTS,
    code: "import { language } from '../../language/domain-logic/language.ts';",
    errors: [mutualError('texts', 'language')]
  },
  {
    name: 'reports a type import',
    filename: LANGUAGE,
    code: "import type { Texts } from '../../texts/common/texts.type.ts';",
    errors: [mutualError('language', 'texts')]
  },
  {
    name: 'reports every import between the two slices',
    filename: LANGUAGE,
    code: "export { loadTexts } from '../../texts/data-access/load-texts.ts';\nexport * from '../../texts/index.ts';",
    errors: [mutualError('language', 'texts'), mutualError('language', 'texts')]
  }
];

ruleTester.run('no-cross-slice-import/no-cross-slice-import in a library', rule, { valid, invalid });
