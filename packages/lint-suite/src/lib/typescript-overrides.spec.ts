import { ACTION_RESTRICTIONS, TYPESCRIPT_RESTRICTIONS } from '@lint-suite/rule-internals/common/restricted-syntax.const.ts';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { javascript } from './javascript.ts';
import { calculatedConfig } from './test/utils/calculated-config.spec.util.ts';
import { ruleSeverity } from './test/utils/rule-severity.spec.util.ts';
import { typescriptOverrides } from './typescript-overrides.ts';
import { typescript } from './typescript.ts';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [...javascript, ...typescriptOverrides]
});

const TYPE_ASSERTIONS = '@typescript-eslint/consistent-type-assertions';

const typescriptEslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: typescript
});

describe('typescriptOverrides', () => {
  it('allows empty functions in JS test files', async () => {
    const config = await calculatedConfig(eslint, 'x.spec.js');

    expect(ruleSeverity(config, 'no-empty-function')).toBe(0);
  });

  it('allows NGXS action namespaces but still bans enums in action files', async () => {
    const config = await calculatedConfig(typescriptEslint, 'todo.action.ts');

    expect(config.rules?.['no-restricted-syntax']).toStrictEqual([2, ...ACTION_RESTRICTIONS]);
  });

  it('bans enums and namespaces in other TypeScript files', async () => {
    const config = await calculatedConfig(typescriptEslint, 'todo.ts');

    expect(config.rules?.['no-restricted-syntax']).toStrictEqual([2, ...TYPESCRIPT_RESTRICTIONS]);
  });

  it.each(['x.ts', 'x.spec.ts', 'x.test.ts', 'x.e2e.ts', 'x.stories.ts', 'x.stub.ts', 'x.mock.ts', 'x.spec.util.ts'])(
    'bans type assertions in %s',
    async (file) => {
      const config = await calculatedConfig(typescriptEslint, file);

      expect(ruleSeverity(config, TYPE_ASSERTIONS)).toBe(2);
    }
  );
});
