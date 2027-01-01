import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { base } from './base.ts';
import { calculatedConfig } from './test/utils/calculated-config.spec.util.ts';
import { typescript } from './typescript.ts';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [...base, ...typescript]
});

const rulesFor = async (file: string): Promise<ESLint.CalculatedConfig['rules']> => {
  const config = await calculatedConfig(eslint, file);

  return config.rules;
};

describe('ACTION_FILES', () => {
  it('gives *.actions.ts the same rules as *.action.ts', async () => {
    const singular = await rulesFor('todo.action.ts');
    const plural = await rulesFor('todo.actions.ts');

    expect(plural).toStrictEqual(singular);
  });

  it('keeps a plain TypeScript file out of the action rules', async () => {
    const action = await rulesFor('todo.actions.ts');
    const plain = await rulesFor('actions.ts');

    expect(plain).not.toStrictEqual(action);
  });
});
