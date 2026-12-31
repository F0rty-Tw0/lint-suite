import type { AssertionOptions } from './preset-options.type.ts';

/** Counts a call such as `cartPage.expectTotal()` as an assertion: the rules do not look inside a page object. */
export const PAGE_ASSERTIONS: AssertionOptions = { assertFunctionPatterns: ['^expect[A-Z]'] };
