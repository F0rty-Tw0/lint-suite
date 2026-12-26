import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import { angular, angularTemplate, fastify, playwright, recommended, rxjs, storybook, vitest } from '../eslint.ts';
import { calculatedConfig } from './test/utils/calculated-config.spec.util.ts';
import { restrictedEntries } from './test/utils/restricted-entries.spec.util.ts';

type Preset = [name: string, config: Linter.Config[]];

const RULES = [
  'no-restricted-globals',
  'no-restricted-imports',
  'no-restricted-properties',
  'no-restricted-syntax',
  '@typescript-eslint/no-restricted-imports',
  '@typescript-eslint/no-restricted-types'
];

const RECOMMENDED: Preset = ['recommended', recommended];
const ANGULAR: Preset = ['angular', angular];
const FASTIFY: Preset = ['fastify', fastify];
const VITEST: Preset = ['vitest', vitest];
const OTHERS: Preset[] = [
  ['angularTemplate', angularTemplate],
  ['rxjs', rxjs],
  ['storybook', storybook],
  ['playwright', playwright]
];

const COMPOSITIONS: Preset[][] = [
  [RECOMMENDED, ANGULAR, ...OTHERS, VITEST],
  [RECOMMENDED, VITEST, ANGULAR],
  [RECOMMENDED, FASTIFY, VITEST],
  [RECOMMENDED, VITEST, FASTIFY]
];

const FILES = [
  'src/orders/domain-logic/orders.ts',
  'src/orders/feature/orders.ts',
  'src/orders/data-access/orders.ts',
  'src/orders/ui/orders.ts',
  'src/orders/feature/config/orders.ts',
  'src/orders/feature/orders.schema.ts',
  'src/orders/utils/orders.ts',
  'src/orders/utils/orders.util.ts',
  'src/orders/common/orders.const.ts',
  'src/orders/feature/orders.spec.ts',
  'src/orders/feature/orders.stories.ts',
  'src/orders/domain-logic/orders.action.ts',
  'src/orders/test/orders.stub.ts',
  'src/app/app.ts',
  'src/app/app.routes.ts',
  'src/app/app.config.ts',
  'src/app/feature/orders/orders.component.ts',
  'src/app/ui/orders/orders.component.ts',
  'src/server.ts',
  'src/orders/feature/orders.routes.ts',
  'src/orders/feature/orders.js',
  'src/orders/feature/orders.mts',
  'src/main.ts',
  'main.ts'
];

const nameOf = (composition: Preset[]): string => {
  const names = composition.map(([name]) => name);

  return names.join(', ');
};

// Without it a preset alone has no config for the files that it doesn't name.
const EVERY_FILE: Linter.Config = { files: ['**/*.{js,ts,mts}'] };

const eslintWith = (configs: Linter.Config[]): ESLint => {
  return new ESLint({ overrideConfigFile: true, overrideConfig: [EVERY_FILE, ...configs] });
};

/** Every entry as text, with the name of its rule. */
const entriesOf = async (eslint: ESLint, file: string): Promise<string[]> => {
  const { rules } = await calculatedConfig(eslint, file);

  return RULES.flatMap((rule) => {
    const entries = restrictedEntries(rules?.[rule]);

    return entries.map((entry) => `${rule}: ${JSON.stringify(entry)}`);
  });
};

const CASES = COMPOSITIONS.map((composition): [string, Preset[]] => [nameOf(composition), composition]);

// Each rule holds one list, and a later config block replaces the list of an earlier one.
describe('FEATURE: lists that several presets share', () => {
  describe.each(CASES)('GIVEN the presets %s in this order', (_names, composition) => {
    const configs = composition.map(([, config]) => config);
    const composed = eslintWith(configs.flat());
    const singles = configs.map(eslintWith);

    it.each(FILES)('WHEN the lists for %s are read THEN every entry of each preset is there', async (file) => {
      const actual = await entriesOf(composed, file);
      const expected = await Promise.all(singles.map(async (single) => entriesOf(single, file)));
      const missing = expected.flat().filter((entry) => !actual.includes(entry));

      expect(missing).toStrictEqual([]);
    });
  });

  it('GIVEN a feature file WHEN the presets are read THEN they do have entries to lose', async () => {
    const entries = await entriesOf(eslintWith(recommended), 'src/orders/feature/orders.ts');
    const rules = entries.map((entry) => entry.split(':')[0]);

    expect(new Set(rules)).toStrictEqual(
      new Set([
        'no-restricted-globals',
        'no-restricted-properties',
        'no-restricted-syntax',
        '@typescript-eslint/no-restricted-imports'
      ])
    );
  });
});
