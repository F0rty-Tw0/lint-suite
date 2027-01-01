import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { RESERVED_TAGS } from './common/no-component-tag-query.const.ts';
import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const PAGE = 'src/app/deck/feature/deck.component.ts';

const workspace = writeTempWorkspace({
  'test/shop/pnpm-workspace.yaml': '',
  'test/shop/libs/ui/package.json': '{}'
});

afterAll(workspace.dispose);

const DECK_COMPONENT = `
const LANGUAGE_LIST = 'app-language-menu select';

export class DeckComponent {
  protected answer(action: DeckMessageAction): void {
    if (action === 'choose-language') {
      this.page.querySelector<HTMLSelectElement>(LANGUAGE_LIST)?.focus();
    }
  }
}
`;

const VERSE_COMPONENT = "const focusedList = this.page.activeElement?.closest('app-language-menu');";

const accepted = (name: string, code: string, filename: string = PAGE): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name: `accepts ${name}`, filename, code };

  return testCase;
};

const tagError = (tag: string): RuleTester.TestCaseError => {
  const data = { tag };
  const error: RuleTester.TestCaseError = { messageId: 'componentTagQuery', data };

  return error;
};

const reported = (
  name: string,
  code: string,
  errors: RuleTester.TestCaseError[] = [tagError('app-menu')]
): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = { name: `reports ${name}`, filename: PAGE, code, errors };

  return testCase;
};

const languageMenuError = tagError('app-language-menu');
const plainCase = reported('a file of a workspace below a folder named test', "page.querySelector('app-menu');");

const TEST_CODE = [
  'src/app/menu.component.spec.ts',
  'src/app/menu.component.test.ts',
  'src/app/menu.e2e.ts',
  'src/app/menu.e2e-spec.ts',
  'src/app/menu.stories.ts',
  'src/app/menu.story.ts',
  'src/app/menu.stub.ts',
  'src/app/menu.mock.ts',
  'src/app/menu.spec.util.ts',
  'src/app/menu.po.ts',
  'src/app/menu.page-object.ts',
  'src/test/menu.ts',
  'src/tests/menu.ts',
  'src/testing/menu.ts',
  'e2e/menu.ts',
  'src/__tests__/menu.ts',
  'src/__mocks__/menu.ts'
];

const testCodeCases = TEST_CODE.map((filename) => accepted(`test code in ${filename}`, "page.querySelector('app-menu');", filename));
const reservedCases = RESERVED_TAGS.map((tag) => accepted(`the reserved tag ${tag}`, `page.querySelector('${tag}');`));

const valid: RuleTester.ValidTestCase[] = [
  ...testCodeCases,
  ...reservedCases,
  accepted('a tag without a hyphen', "place.closest('button');"),
  accepted('a hyphen in a class', "page.querySelector('.verse-text__part');"),
  accepted('a hyphen in an id', "page.querySelector('#main-nav');"),
  accepted('a hyphen in an attribute', `page.querySelector('[data-x] [aria-controls="app-menu"]');`),
  accepted('a hyphen in a pseudo-class', "element.matches(':focus-visible');"),
  accepted('a word with a hyphen in another pseudo-class', "element.matches(':lang(da-dk)');"),
  accepted('a class inside :not()', "page.querySelectorAll('li:not(.is-open)');"),
  accepted('a selector that cannot be parsed', "page.querySelector('app-menu[');"),
  accepted('a template with a value', 'page.querySelector(`app-menu ${part}`);'),
  accepted('two strings that are joined', "page.querySelector('app-menu ' + part);"),
  accepted('an imported constant', "import { MENU } from './menu.const'; page.querySelector(MENU);"),
  accepted('a variable that can change', "let menu = 'app-menu'; page.querySelector(menu);"),
  accepted('a name from a pattern', "const { menu } = 'app-menu'; page.querySelector(menu);"),
  accepted('a name of a loop', 'for (const menu of menus) page.querySelector(menu);'),
  accepted('a name that the file does not declare', 'page.querySelector(MENU);'),
  accepted('a property of an object', "const TAGS = { menu: 'app-menu' }; page.querySelector(TAGS.menu);"),
  accepted(
    'a parameter that hides the constant',
    "const menu = 'app-menu'; export const find = (menu: string): Element | null => page.querySelector(menu);"
  ),
  accepted('constants that name each other', 'const first = second; const second = first; page.querySelector(first);'),
  accepted('a query without an argument', 'page.querySelector();'),
  accepted('a spread argument', "page.querySelector(...['app-menu']);"),
  accepted('another method', "page.createElement('app-menu'); page.getElementById('app-menu');"),
  accepted('a function that is no method', "querySelector('app-menu');"),
  accepted('a method with a computed name', "page[querySelector]('app-menu');"),
  accepted('a private method', "class Menu { #closest() {} read() { this.#closest('app-menu'); } }"),
  accepted('a plain tag for getElementsByTagName', "page.getElementsByTagName('button');"),
  accepted('a reserved tag for getElementsByTagName', "page.getElementsByTagName('font-face');"),
  accepted('text that is no tag for getElementsByTagName', "page.getElementsByTagName('*');")
];

const invalid: RuleTester.InvalidTestCase[] = [
  reported('a constant selector that a handler uses', DECK_COMPONENT, [
    { ...languageMenuError, line: 7, column: 50, endLine: 7, endColumn: 63 }
  ]),
  reported('closest() on the focused element', VERSE_COMPONENT, [
    { ...languageMenuError, line: 1, column: 54, endLine: 1, endColumn: 73 }
  ]),
  reported('querySelector', "page.querySelector('app-menu');"),
  reported('querySelectorAll', "page.querySelectorAll('app-menu');"),
  reported('closest', "element.closest('app-menu');"),
  reported('matches', "element.matches('app-menu');"),
  reported('getElementsByTagName', "page.getElementsByTagName('app-menu');"),
  reported('getElementsByTagName with a constant', "const MENU = 'app-menu'; page.getElementsByTagName(MENU);"),
  reported('an optional object', "element?.matches('app-menu');"),
  reported('an optional call', "element.closest?.('app-menu');"),
  reported('a method in brackets', "element['closest']('app-menu');"),
  reported('a template without values', 'page.querySelector(`app-menu`);'),
  reported('a type wrapper', "page.querySelector('app-menu' as string);"),
  reported('a constant with a type wrapper', "const MENU = 'app-menu' as const; page.querySelector(MENU);"),
  reported('a second constant', "const MENU = 'app-menu'; const LIST = MENU; page.querySelector(LIST);"),
  reported('a constant below its use', "export const find = (): void => page.querySelector(MENU); const MENU = 'app-menu';"),
  reported(
    'a constant that hides a plain one',
    "const menu = 'button'; export const find = (): void => { const menu = 'app-menu'; page.querySelector(menu); };"
  ),
  reported('a tag inside :has()', "page.querySelector('main:has(app-menu)');"),
  reported('a tag inside :not()', "page.querySelector('main:not(app-menu)');"),
  reported('a tag inside :is()', "page.querySelector(':is(app-menu, button)');"),
  reported('a tag inside :where()', "page.querySelector(':where(app-menu)');"),
  reported('a tag in the second selector of a list', "page.querySelector('button, .open > app-menu');"),
  reported('a tag in capitals', "page.querySelector('APP-MENU');", [tagError('APP-MENU')]),
  reported('a tag twice in one selector once', "page.querySelector('app-menu app-menu');"),
  reported('each tag of a selector', "page.querySelector('app-menu app-item');", [tagError('app-menu'), tagError('app-item')]),
  { ...plainCase, filename: workspace.file('test/shop/libs/ui/src/menu.ts') }
];

ruleTester.run('no-component-tag-query/no-component-tag-query', rule, { valid, invalid });
