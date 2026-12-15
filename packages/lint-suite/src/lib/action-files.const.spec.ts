import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import { base } from './base.ts';
import { typescript } from './typescript.ts';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [...base, ...typescript]
});

const rulesFor = async (file: string): Promise<Linter.Config['rules']> => {
  const config = (await eslint.calculateConfigForFile(file)) as Linter.Config;

  return config.rules;
};

describe('ACTION_FILES', () => {
  it('gives *.actions.ts the same rules as *.action.ts', async () => {
    const singular = await rulesFor('todo.action.ts');
    const plural = await rulesFor('todo.actions.ts');

    expect(plural).toEqual(singular);
  });

  it('keeps a plain TypeScript file out of the action rules', async () => {
    const action = await rulesFor('todo.actions.ts');
    const plain = await rulesFor('actions.ts');

    expect(plain).not.toEqual(action);
  });
});
