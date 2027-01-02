import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { componentOf, fileComponent, inlineComponent } from './test/utils/component-source.spec.util.ts';
import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const VERSE = fileComponent('verse');
const VERSE_FOOT = fileComponent('verse-foot');
const VERSE_TEXT = fileComponent('verse-text');
const VERSE_LINE = fileComponent('verse-line');
const APP = fileComponent('app');
const SIDE = fileComponent('side');
const BACK = fileComponent('back');
const BUTTON = fileComponent('button');
const REQUIRE_FOLDER = [{ requireFolder: true }];
const INLINE = inlineComponent('Inline');
const SERVICE = '@Injectable()\nexport class Room {}\n';
const DIRECTIVE = "@Directive({ selector: '[appRoom]' })\nexport class Room {}\n";

const { file, dispose } = writeTempWorkspace({
  'pnpm-workspace.yaml': '',
  'apps/web/package.json': '{}',
  'libs/ui/package.json': '{}',
  'apps/web/src/app/several/ui/verse-foot.component.ts': VERSE_FOOT,
  'apps/web/src/app/several/ui/verse-text.component.ts': VERSE_TEXT,
  'apps/web/src/app/named/ui/verse-foot/verse-foot.component.ts': VERSE_FOOT,
  'apps/web/src/app/named/ui/verse-foot/verse-line.component.ts': VERSE_LINE,
  'apps/web/src/app/wrong/ui/foot/verse-foot.component.ts': VERSE_FOOT,
  'apps/web/src/app/grouped/ui/cards/verse-foot.component.ts': VERSE_FOOT,
  'apps/web/src/app/grouped/ui/cards/verse-text.component.ts': VERSE_TEXT,
  'apps/web/src/app/right/ui/cards/verse-foot/verse-foot.component.ts': VERSE_FOOT,
  'apps/web/src/app/right/ui/cards/verse-text/verse-text.component.ts': VERSE_TEXT,
  'apps/web/src/app/right/ui/cards/verse-text/verse-line/verse-line.component.ts': VERSE_LINE,
  'apps/web/src/app/alone/feature/verse.component.ts': VERSE,
  'apps/web/src/app/beside/ui/verse-foot.component.ts': VERSE_FOOT,
  'apps/web/src/app/beside/ui/card-room.service.ts': SERVICE,
  'apps/web/src/app/beside/ui/card-room.directive.ts': DIRECTIVE,
  'apps/web/src/app/beside/ui/inline.component.ts': INLINE,
  'apps/web/src/app/tests/ui/verse-foot.component.ts': VERSE_FOOT,
  'apps/web/src/app/shell/app.component.ts': APP,
  'apps/web/src/app/frame/app.component.ts': APP,
  'apps/web/src/app/frame/side.component.ts': SIDE,
  'apps/web/src/app/doubles/ui/verse-foot.component.ts': VERSE_FOOT,
  'apps/web/src/app/doubles/ui/verse-foot.component.spec.ts': VERSE_FOOT,
  'apps/web/src/app/doubles/ui/verse-foot.component.stories.ts': VERSE_FOOT,
  'apps/web/src/app/doubles/ui/verse-foot.stub.ts': VERSE_FOOT,
  'apps/web/src/app/doubles/ui/verse-foot.mock.ts': VERSE_FOOT,
  'apps/web/src/app/changed/ui/verse-foot.component.ts': INLINE,
  'apps/web/src/app/changed/ui/verse-text.component.ts': VERSE_TEXT,
  'libs/ui/src/lib/verse.component.ts': VERSE,
  'libs/ui/src/lib/parts/ui/back.component.ts': BACK,
  'libs/ui/src/lib/parts/ui/button.component.ts': BUTTON,
  'test/shop/pnpm-workspace.yaml': '',
  'test/shop/libs/ui/package.json': '{}',
  'test/shop/libs/ui/src/ui/verse-foot.component.ts': VERSE_FOOT,
  'test/shop/libs/ui/src/ui/verse-text.component.ts': VERSE_TEXT
});

afterAll(dispose);

const appFile = (path: string): string => file(`apps/web/src/app/${path}`);

const severalError = (target: string): RuleTester.TestCaseError => {
  const data = { target };
  const error: RuleTester.TestCaseError = { messageId: 'severalComponents', data };

  return error;
};

const nameError = (target: string): RuleTester.TestCaseError => {
  const data = { target };
  const error: RuleTester.TestCaseError = { messageId: 'folderName', data };

  return error;
};

const verseTextError = severalError('ui/verse-text/verse-text.component.ts');
const verseFootError = severalError('ui/verse-foot/verse-foot.component.ts');
const classNameError: RuleTester.TestCaseError = { ...verseFootError, line: 4, column: 14, endColumn: 19 };
const ownMessageError: RuleTester.TestCaseError = {
  message: "This folder holds more than one component with files of its own. Move this one to 'ui/verse-foot/verse-foot.component.ts'."
};
const nameMessageError: RuleTester.TestCaseError = {
  message: "The folder of a component has the name of its file. Move this one to 'ui/verse-foot/verse-foot.component.ts'."
};
const decoratorError: RuleTester.TestCaseError = { ...verseFootError, line: 1, column: 1, endLine: 1 };

const TEST_FILES = [
  'several/ui/verse-foot.component.spec.ts',
  'several/ui/verse-foot.component.test.ts',
  'several/ui/verse-foot.component.e2e.ts',
  'several/ui/verse-foot.component.e2e-spec.ts',
  'several/ui/verse-foot.component.stories.ts',
  'several/ui/verse-foot.component.story.ts',
  'several/ui/verse-foot.component.stub.ts',
  'several/ui/verse-foot.component.mock.ts',
  'several/ui/test/verse-foot.component.ts',
  'several/ui/tests/verse-foot.component.ts',
  'several/ui/testing/verse-foot.component.ts',
  'several/ui/e2e/verse-foot.component.ts',
  'several/ui/__tests__/verse-foot.component.ts',
  'several/ui/__mocks__/verse-foot.component.ts'
];

const testFileCase = (path: string): RuleTester.ValidTestCase => {
  const filename = appFile(path);
  const testCase: RuleTester.ValidTestCase = { name: `accepts the component in ${path}`, filename, code: VERSE_FOOT };

  return testCase;
};

const testFileCases = TEST_FILES.map(testFileCase);

const valid: RuleTester.ValidTestCase[] = [
  ...testFileCases,
  {
    name: 'accepts a component whose folder has its name although a second one lies beside it',
    filename: appFile('named/ui/verse-foot/verse-foot.component.ts'),
    code: VERSE_FOOT
  },
  {
    name: 'accepts a component in its own folder inside a grouping folder',
    filename: appFile('right/ui/cards/verse-foot/verse-foot.component.ts'),
    code: VERSE_FOOT
  },
  {
    name: 'accepts a parent whose child has a folder inside its folder',
    filename: appFile('right/ui/cards/verse-text/verse-text.component.ts'),
    code: VERSE_TEXT
  },
  {
    name: 'accepts a child in its own folder inside the folder of its parent',
    filename: appFile('right/ui/cards/verse-text/verse-line/verse-line.component.ts'),
    code: VERSE_LINE
  },
  {
    name: 'accepts a component that is alone directly in its layer folder',
    filename: appFile('alone/feature/verse.component.ts'),
    code: VERSE
  },
  {
    name: 'accepts a service, a directive and an inline component beside a component',
    filename: appFile('beside/ui/verse-foot.component.ts'),
    code: VERSE_FOOT
  },
  {
    name: 'accepts an inline component beside a component with files',
    filename: appFile('beside/ui/inline.component.ts'),
    code: INLINE
  },
  {
    name: 'accepts an inline component in a folder with another name',
    filename: appFile('wrong/ui/foot/inline.component.ts'),
    code: INLINE
  },
  {
    name: 'accepts a service beside a component with files',
    filename: appFile('beside/ui/card-room.service.ts'),
    code: SERVICE
  },
  {
    name: 'accepts an empty list of style files as an inline component',
    filename: appFile('several/ui/verse-foot.component.ts'),
    code: componentOf('Verse', "template: '', styleUrls: []")
  },
  {
    name: 'accepts a component that is alone outside a layer',
    filename: appFile('shell/app.component.ts'),
    code: APP
  },
  {
    name: 'accepts a component that is alone outside a layer although every layer needs a folder',
    filename: appFile('shell/app.component.ts'),
    code: APP,
    options: REQUIRE_FOLDER
  },
  {
    name: 'accepts a component in its own folder when every layer needs one',
    filename: appFile('right/ui/cards/verse-foot/verse-foot.component.ts'),
    code: VERSE_FOOT,
    options: REQUIRE_FOLDER
  },
  {
    name: 'does not count tests, stories, stubs and mocks beside a component',
    filename: appFile('doubles/ui/verse-foot.component.ts'),
    code: VERSE_FOOT
  },
  {
    name: 'reads the linted file from the editor and not from the disk',
    filename: appFile('several/ui/verse-foot.component.ts'),
    code: INLINE
  },
  {
    name: 'does not take the project folder ui for a layer',
    filename: file('libs/ui/src/lib/verse.component.ts'),
    code: VERSE,
    options: REQUIRE_FOLDER
  },
  {
    name: 'accepts a class without a decorator',
    filename: appFile('several/ui/verse-foot.component.ts'),
    code: 'export class Verse {}'
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports a component of a workspace below a folder named test',
    filename: file('test/shop/libs/ui/src/ui/verse-foot.component.ts'),
    code: VERSE_FOOT,
    errors: [verseFootError]
  },
  {
    name: 'reports the name of a component that shares its layer folder',
    filename: appFile('several/ui/verse-foot.component.ts'),
    code: VERSE_FOOT,
    errors: [classNameError]
  },
  {
    name: 'reports the other component of the same folder too',
    filename: appFile('several/ui/verse-text.component.ts'),
    code: VERSE_TEXT,
    errors: [verseTextError]
  },
  {
    name: 'says where a component that shares its folder belongs',
    filename: appFile('several/ui/verse-foot.component.ts'),
    code: componentOf('Verse', "templateUrl: './verse-foot.component.html'"),
    errors: [ownMessageError]
  },
  {
    name: 'reports a second component in the folder of another one',
    filename: appFile('named/ui/verse-foot/verse-line.component.ts'),
    code: VERSE_LINE,
    errors: [severalError('ui/verse-foot/verse-line/verse-line.component.ts')]
  },
  {
    name: 'reports a folder with another name although the component is alone in it',
    filename: appFile('wrong/ui/foot/verse-foot.component.ts'),
    code: VERSE_FOOT,
    errors: [nameMessageError]
  },
  {
    name: 'replaces the wrong folder inside a grouping folder',
    filename: appFile('wrong/ui/cards/foot/verse-foot.page.ts'),
    code: VERSE_FOOT,
    errors: [nameError('ui/cards/verse-foot/verse-foot.page.ts')]
  },
  {
    name: 'puts components that share a grouping folder in folders below it',
    filename: appFile('grouped/ui/cards/verse-foot.component.ts'),
    code: VERSE_FOOT,
    errors: [severalError('ui/cards/verse-foot/verse-foot.component.ts')]
  },
  {
    name: 'reports a component that is alone in its layer folder when every layer needs a folder',
    filename: appFile('alone/feature/verse.component.ts'),
    code: VERSE,
    options: REQUIRE_FOLDER,
    errors: [nameError('feature/verse/verse.component.ts')]
  },
  {
    name: 'reports two components with files in one folder outside a layer',
    filename: appFile('frame/app.component.ts'),
    code: APP,
    errors: [severalError('frame/app/app.component.ts')]
  },
  {
    name: 'reports a component that has files only in the editor',
    filename: appFile('changed/ui/verse-foot.component.ts'),
    code: VERSE_FOOT,
    errors: [verseFootError]
  },
  {
    name: 'reports both components of one file',
    filename: appFile('alone/feature/verse.component.ts'),
    code: `${VERSE}${componentOf('Side', "templateUrl: './verse.side.html'")}`,
    errors: [severalError('feature/verse/verse.component.ts'), severalError('feature/verse/verse.component.ts')]
  },
  {
    name: 'reports a class expression',
    filename: appFile('several/ui/verse-foot.component.ts'),
    code: "export const Verse = @Component({ templateUrl: './verse-foot.html' }) class Foot {};",
    errors: [verseFootError]
  },
  {
    name: 'reports the decorator of a class without a name',
    filename: appFile('several/ui/verse-foot.component.ts'),
    code: "@Component({ templateUrl: './verse-foot.html' })\nexport default class {}",
    errors: [decoratorError]
  },
  {
    name: 'finds the layer below the source folder of a library',
    filename: file('libs/ui/src/lib/parts/ui/back.component.ts'),
    code: BACK,
    errors: [severalError('ui/back/back.component.ts')]
  }
];

ruleTester.run('component-folder', rule, { valid, invalid });
