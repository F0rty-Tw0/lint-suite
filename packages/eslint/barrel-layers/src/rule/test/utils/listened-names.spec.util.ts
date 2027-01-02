import { LINTER_CONFIG_STUB } from '@lint-suite/rule-test-support/stubs/linter-config.stub.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';
import { Linter } from 'eslint';
import type { ESLint } from 'eslint';

import type { UsedName } from '../../common/barrel-layers.type.ts';

type SourceCode = Readonly<TSESLint.SourceCode>;
type AddNames = (names: UsedName[]) => void;
type ListenersOf = (sourceCode: SourceCode, add: AddNames) => TSESLint.RuleListener;

const probeMeta: TSESLint.RuleMetaData<never, unknown, []> = { type: 'problem', schema: [], messages: {} };

/** The paths of the names that the listeners pass to `add` while ESLint walks through `code`. */
export const listenedPaths = (code: string, listenersOf: ListenersOf): string[] => {
  const paths: string[] = [];

  const add: AddNames = (names) => {
    for (const { path } of names) paths.push(path.join('.'));
  };

  const names = ESLintUtils.RuleCreator.withoutDocs({
    meta: probeMeta,
    create: ({ sourceCode }) => listenersOf(sourceCode, add)
  });
  const rules = { names };
  const probe: ESLint.Plugin = {};

  Object.assign(probe, { rules });

  const linter = new Linter();
  const files = ['**/*.tsx'];
  const plugins = { probe };
  const ruleEntries: Linter.RulesRecord = { 'probe/names': 'error' };
  const config: Linter.Config = { ...LINTER_CONFIG_STUB, files, plugins, rules: ruleEntries };
  const [problem] = linter.verify(code, config, 'probe.tsx');

  if (problem) throw new Error(problem.message);

  return paths;
};
