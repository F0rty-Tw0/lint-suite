import { TEST_FOLDER } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { MAX_PARAMETERS, meta } from './common/no-inner-function.const.ts';
import type { FunctionNode, MessageIds, NamedFunction, Options, OuterNames } from './common/no-inner-function.type.ts';
import { hasOwnProperty, isOnlyCalled, isUsedBefore } from './utils/function-uses.util.ts';
import { isInsideFunction, namedFunctionOf } from './utils/named-function.util.ts';
import { isArgumentsObject, isLocalFunctionOrClass, isReassigned, outerNamesOf } from './utils/outer-names.util.ts';
import { bindsThis, declaresPrivateName, unboundFunctions } from './utils/unbound-functions.util.ts';

type Report = TSESLint.ReportDescriptor<MessageIds>;
type SourceCode = Readonly<TSESLint.SourceCode>;
type Variable = TSESLint.Scope.Variable;

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-inner-function#readme'
);

/** The variables that hold the function: first its name, then the own name of a function expression. */
const variablesOf = ({ id, node }: NamedFunction, sourceCode: SourceCode): Variable[] => {
  const byHolder = sourceCode.getDeclaredVariables(id.parent);
  const byFunction = sourceCode.getDeclaredVariables(node);
  const declared = new Set([...byHolder, ...byFunction]);
  const variables = [...declared];
  const ids = [id, node.id];

  return variables.filter(({ identifiers }) => identifiers.some((identifier) => ids.includes(identifier)));
};

/** A `this` parameter only gives `this` a type. */
const isArgument = (parameter: TSESTree.Parameter): boolean => {
  return parameter.type !== TSESTree.AST_NODE_TYPES.Identifier || parameter.name !== 'this';
};

const quotedName = ({ name }: Variable): string => `'${name}'`;

/** Whether the function needs something from around it that no argument can replace. */
const hasToStay = (node: FunctionNode, { names, typed }: OuterNames): boolean => {
  if (typed.length > 0) return true;

  return names.some((name) => isArgumentsObject(name) || isReassigned(name) || isLocalFunctionOrClass(name, node));
};

/** Whether every place that uses the function can pass it the values. */
const canPass = (ownNames: Variable[], values: Variable[]): boolean => {
  const isCalled = isOnlyCalled(ownNames);

  return isCalled && !values.some((value) => isUsedBefore(ownNames, value));
};

/** The report for a function that can stand outside; `undefined` when it has to stay. */
const reportOf = (inner: NamedFunction, sourceCode: SourceCode): Report | undefined => {
  const { id, node } = inner;
  const { name } = id;
  const ownNames = variablesOf(inner, sourceCode);
  const [self] = ownNames;

  if (!self) return undefined;

  const isReplaced = isReassigned(self);
  const hasState = hasOwnProperty(ownNames);

  if (isReplaced || hasState) return undefined;

  const outerNames = outerNamesOf(inner, sourceCode, self);
  const { names, values } = outerNames;
  const nameData = { name };
  const movable: Report = { node: id, messageId: 'movable', data: nameData };

  if (names.length === 0) return movable;

  const isBlocked = hasToStay(node, outerNames);
  const isPassable = canPass(ownNames, values);

  if (isBlocked || !isPassable) return undefined;

  const parameters = node.params.filter(isArgument);

  if (parameters.length + values.length > MAX_PARAMETERS) return undefined;

  const withTypes: Report = { node: id, messageId: 'movableWithTypes', data: nameData };

  if (values.length === 0) return withTypes;

  const quoted = values.map(quotedName);
  const data = { name, values: quoted.join(', ') };
  const withArguments: Report = { node: id, messageId: 'movableWithArguments', data };

  return withArguments;
};

export default createRule<Options, MessageIds>({
  name: 'no-inner-function',
  meta,
  create(context) {
    const { cwd, filename, sourceCode } = context;
    const inners: NamedFunction[] = [];
    const unbound = new Set<FunctionNode>();

    const collect = (node: FunctionNode): void => {
      const isInner = isInsideFunction(node);
      const inner = namedFunctionOf(node);

      if (isInner && inner) inners.push(inner);
    };

    const markThisUsers = (node: TSESTree.Node): void => {
      for (const user of unboundFunctions(node, bindsThis)) unbound.add(user);
    };

    const listeners: TSESLint.RuleListener = {
      ArrowFunctionExpression: collect,
      FunctionDeclaration: collect,
      FunctionExpression: collect,
      ThisExpression: markThisUsers,
      TSThisType: markThisUsers,
      Super: markThisUsers,
      MetaProperty(node): void {
        if (node.meta.name === 'new') markThisUsers(node);
      },
      PrivateIdentifier(node): void {
        const users = unboundFunctions(node, (parent) => declaresPrivateName(parent, node.name));

        for (const user of users) unbound.add(user);
      },
      'Program:exit'(): void {
        const movable = inners.filter(({ node }) => !unbound.has(node));
        const reports = movable.flatMap((inner) => reportOf(inner, sourceCode) ?? []);

        if (reports.length === 0) return;

        // The globs of a config start at its own folder, so a config inside `apps/shop-e2e/` cannot exempt that folder.
        // The lookup reads the disk, so it waits for the first report.
        const isTestCode = TEST_FOLDER.test(workspacePath(filename, cwd));

        if (isTestCode) return;

        for (const report of reports) context.report(report);
      }
    };

    return listeners;
  }
});
