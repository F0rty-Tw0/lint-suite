import { ASTUtils, TSESLint, TSESTree } from '@typescript-eslint/utils';

type Definition = TSESLint.Scope.Definition;

/** Calls that are impure when they come from one of these modules, under any local name. */
const IMPURE_IMPORTS: ReadonlyMap<string, string[]> = new Map([
  ['@angular/core', ['inject']],
  ['rxjs', ['animationFrames', 'interval', 'timer']],
  ['node:timers', ['setImmediate', 'setInterval', 'setTimeout']],
  ['timers', ['setImmediate', 'setInterval', 'setTimeout']]
]);

const definitionsOf = (name: string, scope: TSESLint.Scope.Scope): Definition[] => {
  const variable = ASTUtils.findVariable(scope, name);

  return variable?.defs ?? [];
};

const isImport = (definition: Definition): boolean => definition.type === TSESLint.Scope.DefinitionType.ImportBinding;

const isImpureImport = ({ node, parent }: Definition): boolean => {
  if (node.type !== TSESTree.AST_NODE_TYPES.ImportSpecifier) return false;

  if (parent?.type !== TSESTree.AST_NODE_TYPES.ImportDeclaration) return false;

  const { imported } = node;
  const importedName = imported.type === TSESTree.AST_NODE_TYPES.Identifier ? imported.name : imported.value;
  const names = IMPURE_IMPORTS.get(parent.source.value) ?? [];

  return names.includes(importedName);
};

/** Whether the file itself declares `name`, as a parameter, a variable or a function. An import does not count. */
export const isDeclaredHere = (name: string, scope: TSESLint.Scope.Scope): boolean => {
  const definitions = definitionsOf(name, scope);

  return definitions.some((definition) => !isImport(definition));
};

/** Whether a call of `name` is a call of one of the global `impureNames` or of an impure import. */
export const isImpureCallee = (name: string, scope: TSESLint.Scope.Scope, impureNames: ReadonlySet<string>): boolean => {
  const definitions = definitionsOf(name, scope);

  if (definitions.length === 0) return impureNames.has(name);

  return definitions.some(isImpureImport);
};
