import { ASTUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import type { ConstHoister, ConstantNames } from './common/hoist.type.ts';
import { enclosingStatement } from './utils/enclosing-statement.util.ts';
import { hoistConst } from './utils/hoist-const.util.ts';

/**
 * Whether a declaration that `node` can see has this name, or the file reads a global with this name. An unread global is
 * free: a config can declare hundreds, such as `status` and `name` of the browser.
 */
const isTaken = (name: string, node: TSESTree.Node, sourceCode: TSESLint.SourceCode): boolean => {
  const variable = ASTUtils.findVariable(sourceCode.getScope(node), name);
  const definitions = variable?.defs ?? [];
  const references = variable?.references ?? [];

  if (definitions.length > 0 || references.length > 0) return true;

  const undeclared = sourceCode.scopeManager?.globalScope?.through ?? [];

  return undeclared.some(({ identifier }) => identifier.name === name);
};

/** The node whose scope gets a constant above the statement of `node`. All cases of a `switch` share one scope. */
const scopeOwnerOf = (node: TSESTree.Node): TSESTree.Node => {
  const statement = enclosingStatement(node);
  const owner = statement.parent ?? statement;

  return owner.type === TSESTree.AST_NODE_TYPES.SwitchCase ? owner.parent : owner;
};

/** The names that one run of a rule gives to new constants. Two reports with the same name would declare it twice. */
export const constantNames = (sourceCode: TSESLint.SourceCode): ConstantNames => {
  const givenByOwner = new Map<TSESTree.Node, Set<string>>();
  const names: ConstantNames = {
    isFree(name, node): boolean {
      const owner = scopeOwnerOf(node);
      const isGiven = givenByOwner.get(owner)?.has(name) ?? false;

      return !isGiven && !isTaken(name, node, sourceCode);
    },
    give(name, node): void {
      const owner = scopeOwnerOf(node);
      const given = givenByOwner.get(owner) ?? new Set<string>();

      given.add(name);
      givenByOwner.set(owner, given);
    }
  };

  return names;
};

/** `hoistConst` that also returns `null` when the name is in use. Create one for each run of a rule. */
export const constHoister = (sourceCode: TSESLint.SourceCode): ConstHoister => {
  const names = constantNames(sourceCode);

  return (request) => {
    const { name, node } = request;
    const isFree = names.isFree(name, node);

    if (!isFree) return null;

    const fix = hoistConst({ ...request, sourceCode });

    if (fix !== null) names.give(name, node);

    return fix;
  };
};
