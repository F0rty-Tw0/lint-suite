import assert from 'node:assert/strict';

import { LINTER_CONFIG_STUB } from '@lint-suite/rule-test-support/stubs/linter-config.stub.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint, TSESTree } from '@typescript-eslint/utils';
import { Linter } from 'eslint';
import type { ESLint } from 'eslint';

import type { FunctionNode } from '../../common/no-inner-function.type.ts';
import { isFunctionNode, namedFunctionOf } from '../../utils/named-function.util.ts';
import type { InspectedCode } from '../common/inspected-code.type.ts';

/** The nodes and the scopes of the code. ESLint reads it, since only a lint run gives the nodes their parents. */
export const inspectCode = (code: string): InspectedCode => {
  const inspected: InspectedCode[] = [];
  const probeMeta: TSESLint.RuleMetaData<never, unknown, []> = { type: 'problem', schema: [], messages: {} };

  const probeRule = ESLintUtils.RuleCreator.withoutDocs({
    meta: probeMeta,
    create({ sourceCode }) {
      const nodes: TSESTree.Node[] = [];
      const listeners: TSESLint.RuleListener = {
        '*'(node: TSESTree.Node): void {
          nodes.push(node);
        }
      };

      inspected.push({ nodes, sourceCode });

      return listeners;
    }
  });

  const rules = { inspect: probeRule };
  const probe: ESLint.Plugin = {};

  Object.assign(probe, { rules });

  const plugins = { probe };
  const ruleEntries: Linter.RulesRecord = { 'probe/inspect': 'error' };
  const config: Linter.Config = { ...LINTER_CONFIG_STUB, plugins, rules: ruleEntries };
  const messages = new Linter().verify(code, config, 'probe.ts');
  const [result] = inspected;

  assert.deepEqual(messages, []);
  assert.ok(result);

  return result;
};

/** The function with this name in the code. */
export const functionNamed = ({ nodes }: InspectedCode, name: string): FunctionNode => {
  const functions = nodes.filter(isFunctionNode);
  const named = functions.find((node) => namedFunctionOf(node)?.id.name === name);

  assert.ok(named, `the code has no function ${name}`);

  return named;
};

/** The variables with these names in the scope of the function `run`. */
export const variablesOfRun = (code: string, names: string[]): TSESLint.Scope.Variable[] => {
  const inspected = inspectCode(code);
  const scope = inspected.sourceCode.getScope(functionNamed(inspected, 'run'));
  const variables = names.flatMap((name) => scope.set.get(name) ?? []);

  assert.equal(variables.length, names.length);

  return variables;
};

/** The variable with this name in the scope of the function `run`. */
export const variableOfRun = (code: string, name: string): TSESLint.Scope.Variable => {
  const [variable] = variablesOfRun(code, [name]);

  assert.ok(variable);

  return variable;
};
