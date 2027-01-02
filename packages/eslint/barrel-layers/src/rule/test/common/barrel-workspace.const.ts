const TSCONFIG = `{
  "compilerOptions": {
    "module": "nodenext",
    "paths": { "@app/*": ["./libs/*/src/index.ts"] }
  }
}`;

const CORE_BARREL = `
import { importedFirst } from './domain-logic/imported-first.ts';
import importedDefault from './domain-logic/deck.default.ts';
import * as importedNamespace from './parts.ts';

export { DeckService } from './domain-logic/deck.service.ts';
export type { DeckState } from './domain-logic/deck.service.ts';
export { deckTotal as renamedTotal } from './domain-logic/deck.service.ts';
export { default } from './domain-logic/deck.default.ts';
export { default as DeckDefault } from './domain-logic/deck.default.ts';
export { importedFirst, importedDefault, importedNamespace };
export { DeckComponent } from './ui/deck.component.ts';
export { DeckPage } from './feature/deck.page.ts';
export { readDeck } from './data-access/deck.client.ts';
export { deckName } from './utils/deck-name.util.ts';
export { DECK_SIZE } from './common/deck.const.ts';
export { rootValue } from './root-value.ts';
export { serverConfig } from './config/server.config.ts';
export { deckStub } from './deck.stub.ts';
export { deckFixture } from './test/common/deck-fixture.ts';
export { useState } from 'some-package';
export * from './lib/index.ts';
export * from 'some-package/all';
export * as deckApi from './domain-logic/deck.api.ts';
export * as parts from './parts.ts';
export { missingName } from './domain-logic/deck.service.ts';
export { fromMissingFile } from './not-there.ts';
`;

/** A workspace with a library per case, as a map from path to text. */
export const BARREL_WORKSPACE: Record<string, string> = {
  'pnpm-workspace.yaml': 'packages: []\n',
  'package.json': '{}',
  'tsconfig.json': TSCONFIG,
  'libs/core/src/index.ts': CORE_BARREL,
  'libs/core/src/parts.ts':
    "export { PartService } from './domain-logic/part.service.ts';\nexport { DECK_SIZE } from './common/deck.const.ts';\n",
  'libs/core/src/root-value.ts': 'export const rootValue = 1;\n',
  'libs/core/src/deck.stub.ts': 'export const deckStub = 1;\n',
  'libs/core/src/test/common/deck-fixture.ts': 'export const deckFixture = 1;\n',
  'libs/core/src/config/server.config.ts': 'export const serverConfig = 1;\n',
  'libs/core/src/common/deck.const.ts': 'export const DECK_SIZE = 7;\n',
  'libs/core/src/utils/deck-name.util.ts': "export const deckName = (): string => 'deck';\n",
  'libs/core/src/ui/deck.component.ts': 'export class DeckComponent {}\n',
  'libs/core/src/feature/deck.page.ts': 'export class DeckPage {}\n',
  'libs/core/src/data-access/deck.client.ts': 'export const readDeck = (): number => 1;\n',
  'libs/core/src/domain-logic/part.service.ts': 'export class PartService {}\n',
  'libs/core/src/domain-logic/imported-first.ts': 'export const importedFirst = 1;\n',
  'libs/core/src/domain-logic/deck.default.ts': 'export default class {}\n',
  'libs/core/src/domain-logic/deck.api.ts': 'export const deal = 1;\n',
  'libs/core/src/domain-logic/deck.service.ts':
    'export class DeckService {}\nexport type DeckState = number;\nexport const deckTotal = 1;\n',
  'libs/core/src/domain-logic/index.ts':
    "export { readDeck } from '../data-access/deck.client.ts';\nexport { DeckService } from './deck.service.ts';\n",
  'libs/core/src/lib/index.ts': "export * from './swipe/index.ts';\n",
  'libs/core/src/lib/swipe/index.ts': "export { SwipeService } from './domain-logic/swipe.service.ts';\n",
  'libs/core/src/lib/swipe/domain-logic/swipe.service.ts': 'export class SwipeService {}\n',
  'libs/translation/src/index.ts': "export * from './lib/language/domain-logic/language.service.ts';\n",
  'libs/translation/src/lib/language/domain-logic/language.service.ts':
    'export class LanguageService {}\nexport class TextService {}\n',
  'libs/monitoring/src/index.ts': "export * from './lib/public.ts';\n",
  'libs/monitoring/src/lib/public.ts': "export { BrowserLogger } from './domain-logic/browser-logger.ts';\n",
  'libs/monitoring/src/lib/domain-logic/browser-logger.ts': 'export class BrowserLogger {}\n',
  'libs/circle/src/index.ts': "export * from './a.ts';\n",
  'libs/circle/src/a.ts': "export * from './b.ts';\nexport { looped } from './b.ts';\n",
  'libs/circle/src/b.ts':
    "export * from './a.ts';\nexport { looped } from './a.ts';\nexport { RoundService } from './domain-logic/round.service.ts';\n",
  'libs/circle/src/domain-logic/round.service.ts': 'export class RoundService {}\n',
  'libs/built/src/index.ts': "export { BuiltService, FlatService } from '../dist/index.js';\n",
  'libs/built/dist/index.js': '',
  'libs/built/dist/index.d.ts':
    "export { BuiltService } from './domain-logic/built.service.js';\nexport declare class FlatService {}\n",
  'libs/built/dist/domain-logic/built.service.js': '',
  'libs/built/dist/domain-logic/built.service.d.ts': 'export declare class BuiltService {}\n',
  'node_modules/some-package/package.json': '{ "name": "some-package", "version": "1.0.0" }',
  'node_modules/some-package/index.d.ts': "export { useState } from './domain-logic/state.js';\n",
  'node_modules/some-package/all.d.ts': "export { useAll } from './domain-logic/state.js';\n",
  'node_modules/some-package/domain-logic/state.d.ts':
    'export declare const useState: number;\nexport declare const useAll: number;\n',
  'apps/web/src/app/deck/shared.ts': "export { readDeck } from './data-access/deck.client.ts';\n",
  'apps/web/src/app/deck/data-access/deck.client.ts': 'export const readDeck = (): number => 1;\n'
};
