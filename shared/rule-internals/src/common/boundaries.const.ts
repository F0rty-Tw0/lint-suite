import type { BoundaryPolicy, BoundarySelector, BoundaryTarget, CategorySelector, LayerSelector } from './preset-options.type.ts';

type BoundaryElement = {
  readonly type: string;
  readonly pattern: string;
  readonly partialMatch?: boolean;
  readonly exclusive?: boolean;
};

type BoundaryFile = {
  readonly category: string;
  readonly pattern: string | string[];
};

export const LAYERS: string[] = ['feature', 'data-access', 'domain-logic', 'ui', 'common', 'utils'];

const layerElement = (type: string): BoundaryElement => {
  const element: BoundaryElement = { type, pattern: `**/${type}/**` };

  return element;
};

const LAYER_ELEMENTS = LAYERS.map(layerElement);

/**
 * `test` stands first and matches the whole path, so `test/common/` is still test code. `library` is a project that sits
 * below a folder named `common`: its own files are no layer until a layer folder starts. Only a `config` folder below `src`
 * counts; one inside a layer stays that layer.
 */
export const BOUNDARY_ELEMENTS: BoundaryElement[] = [
  { type: 'test', pattern: '**/test', partialMatch: false },
  { type: 'library', pattern: '**/common/**/src', exclusive: true },
  ...LAYER_ELEMENTS,
  { type: 'config', pattern: '**/src/**/{config,configs}' }
];

export const BOUNDARY_FILES: BoundaryFile[] = [
  { category: 'source', pattern: '**/src/**' },
  { category: 'barrel', pattern: '**/index.{ts,tsx,js,jsx}' },
  { category: 'stub', pattern: ['**/*.{stub,mock}.*', '**/{stubs,mocks}/**'] },
  {
    category: 'test-file',
    pattern: ['**/*.{spec,test,e2e}.*', '**/{testing,*-testing,e2e,*-e2e}/**', '**/{testing,test-*,setup-*,*-setup,*.setup}.*']
  }
];

const layer = (type: string): BoundarySelector => {
  const element: LayerSelector = { type };
  const selector: BoundarySelector = { element };

  return selector;
};

const category = (categories: string): BoundarySelector => {
  const file: CategorySelector = { categories };
  const selector: BoundarySelector = { file };

  return selector;
};

const toLayer = (type: string): BoundaryTarget => {
  const target: BoundaryTarget = { to: layer(type) };

  return target;
};

const layerPolicy = (type: string, targets: string[]): BoundaryPolicy => {
  const allowedLayers = [...targets, 'library'];
  const allow = allowedLayers.map(toLayer);
  const policy: BoundaryPolicy = { from: layer(type), allow };

  return policy;
};

const UNKNOWN: LayerSelector = { isUnknown: true };
const KNOWN: LayerSelector = { isUnknown: false };
const NO_LAYER: BoundarySelector = { element: UNKNOWN };
const ANY_LAYER: BoundarySelector = { element: KNOWN };
const TO_NO_LAYER: BoundaryTarget = { to: NO_LAYER };
const TO_ANY_LAYER: BoundaryTarget = { to: ANY_LAYER };
const TO_TEST = toLayer('test');
const TO_STUB: BoundaryTarget = { to: category('stub') };

/** The last policy that matches an import decides. */
export const BOUNDARY_POLICIES: BoundaryPolicy[] = [
  { from: NO_LAYER, allow: [TO_ANY_LAYER, TO_NO_LAYER] },
  { from: ANY_LAYER, allow: [TO_NO_LAYER] },
  layerPolicy('feature', ['feature', 'ui', 'domain-logic', 'utils', 'common', 'config']),
  layerPolicy('domain-logic', ['domain-logic', 'data-access', 'utils', 'common', 'config']),
  layerPolicy('data-access', ['data-access', 'utils', 'common', 'config']),
  layerPolicy('ui', ['ui', 'utils', 'common']),
  layerPolicy('utils', ['utils', 'common']),
  layerPolicy('common', ['common']),
  { from: layer('{config,library,test}'), allow: [TO_ANY_LAYER] },
  { from: layer('!test'), disallow: [TO_TEST] },
  { from: NO_LAYER, disallow: [TO_TEST] },
  { from: category('barrel'), disallow: [TO_TEST, TO_STUB] },
  { from: category('{test-file,stub}'), allow: [TO_TEST, TO_STUB] },
  { from: layer('test'), allow: [TO_ANY_LAYER, TO_NO_LAYER] }
];
