import type { GlobMatcher } from '@lint-suite/rule-internals/common/glob-matcher.type.ts';
import { enclosingStatement } from '@lint-suite/rule-internals/utils/enclosing-statement.util.ts';
import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';
import { indentOf } from '@lint-suite/rule-internals/utils/indent-of.util.ts';
import { lineBreakOf } from '@lint-suite/rule-internals/utils/line-break.util.ts';
import { isReservedWord } from '@lint-suite/rule-internals/utils/reserved-word.util.ts';
import { shortCode } from '@lint-suite/rule-internals/utils/short-code.util.ts';
import { ASTUtils, ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { meta } from './common/no-nested-object-value.const.ts';
import type { MessageIds, Options } from './common/no-nested-object-value.type.ts';
import { isInsideDecoratorConfig } from './utils/decorator-config.util.ts';

type MessageData = {
  readonly key: string;
  readonly name: string;
  readonly code: string;
};

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-nested-object-value#readme'
);

const isChainedCall = (node: TSESTree.CallExpression): boolean => {
  const { callee } = node;

  if (callee.type !== TSESTree.AST_NODE_TYPES.MemberExpression) return false;

  return callee.object.type === TSESTree.AST_NODE_TYPES.CallExpression;
};

const isObjectElement = (element: TSESTree.ArrayExpression['elements'][number]): boolean => {
  return element?.type === TSESTree.AST_NODE_TYPES.ObjectExpression;
};

const hasNestedObjectElement = (node: TSESTree.ArrayExpression): boolean => {
  return node.elements.some(isObjectElement);
};

const isNestedValue = (value: TSESTree.Property['value']): boolean => {
  if (value.type === TSESTree.AST_NODE_TYPES.ObjectExpression) return value.properties.length > 0;

  if (value.type === TSESTree.AST_NODE_TYPES.ArrayExpression) return hasNestedObjectElement(value);

  if (value.type === TSESTree.AST_NODE_TYPES.ConditionalExpression) return true;

  if (value.type === TSESTree.AST_NODE_TYPES.CallExpression) return isChainedCall(value);

  return false;
};

const CONFIG_FILE_MATCHERS = new WeakMap<string[], GlobMatcher>();

const configFileMatcher = (configFiles: string[]): GlobMatcher => {
  const cached = CONFIG_FILE_MATCHERS.get(configFiles);

  if (cached) return cached;

  const matcher = compileGlobs(configFiles);

  CONFIG_FILE_MATCHERS.set(configFiles, matcher);

  return matcher;
};

const isConfigFile = (filename: string, configFiles: string[]): boolean => {
  const matchesConfig = configFileMatcher(configFiles);

  return matchesConfig(filename);
};

const UNKNOWN_NAME = '<name>';

/**
 * Whether a declaration that `property` can see has this name, or the file reads a global with this name. An unread global is
 * free: a config can declare hundreds, such as `status` and `name` of the browser.
 */
const isTaken = (name: string, property: TSESTree.Property, sourceCode: TSESLint.SourceCode): boolean => {
  const variable = ASTUtils.findVariable(sourceCode.getScope(property), name);
  const definitions = variable?.defs ?? [];
  const references = variable?.references ?? [];

  if (definitions.length > 0 || references.length > 0) return true;

  const undeclared = sourceCode.scopeManager?.globalScope?.through ?? [];

  return undeclared.some(({ identifier }) => identifier.name === name);
};

const constantName = (property: TSESTree.Property, sourceCode: TSESLint.SourceCode, givenNames: Set<string>): string => {
  const { key, computed } = property;

  if (computed || key.type !== TSESTree.AST_NODE_TYPES.Identifier) return UNKNOWN_NAME;

  const { name } = key;
  const isUnusable = isReservedWord(name) || givenNames.has(name) || isTaken(name, property, sourceCode);

  return isUnusable ? UNKNOWN_NAME : name;
};

const suggestionsFor = (
  property: TSESTree.Property,
  data: MessageData,
  sourceCode: TSESLint.SourceCode
): TSESLint.SuggestionReportDescriptor<MessageIds>[] => {
  const empty: TSESLint.SuggestionReportDescriptor<MessageIds>[] = [];
  const { name } = data;

  if (name === UNKNOWN_NAME) return empty;

  const statement = enclosingStatement(property);
  const indent = indentOf(statement, sourceCode);
  const valueText = sourceCode.getText(property.value);
  const lineBreak = lineBreakOf(sourceCode.text);
  const fix: TSESLint.ReportFixFunction = (fixer) => {
    const declaration = fixer.insertTextBefore(statement, `const ${name} = ${valueText};${lineBreak}${indent}`);
    const replaced = fixer.replaceText(property.value, name);
    const fixes = [declaration, replaced];

    return fixes;
  };
  const suggestion: TSESLint.SuggestionReportDescriptor<MessageIds> = {
    messageId: 'nestedValue',
    data,
    fix
  };

  const suggestions: TSESLint.SuggestionReportDescriptor<MessageIds>[] = [suggestion];

  return suggestions;
};

export default createRule<Options, MessageIds>({
  name: 'no-nested-object-value',
  meta,
  create(context, [{ configFiles }]) {
    const isExemptFile = isConfigFile(context.filename, configFiles);

    if (isExemptFile) {
      const noListeners: TSESLint.RuleListener = {};

      return noListeners;
    }

    const { sourceCode } = context;
    // Two reports in one block with the same name would declare that constant twice.
    const givenNamesByBlock = new Map<TSESTree.Node | undefined, Set<string>>();

    const listeners: TSESLint.RuleListener = {
      Property(node): void {
        if (node.parent.type !== TSESTree.AST_NODE_TYPES.ObjectExpression) return;

        const isNested = isNestedValue(node.value);

        if (!isNested) return;

        const ancestors = sourceCode.getAncestors(node.parent);
        const isDecoratorConfig = isInsideDecoratorConfig(node.parent, ancestors);

        if (isDecoratorConfig) return;

        const key = sourceCode.getText(node.key);
        const block = enclosingStatement(node).parent;
        const givenNames = givenNamesByBlock.get(block) ?? new Set<string>();
        const name = constantName(node, sourceCode, givenNames);

        givenNames.add(name);
        givenNamesByBlock.set(block, givenNames);

        const code = shortCode(node.value, sourceCode);
        const data: MessageData = { key, name, code };
        const suggest = suggestionsFor(node, data, sourceCode);
        const report: TSESLint.ReportDescriptor<MessageIds> = {
          node,
          messageId: 'nestedValue',
          data,
          suggest
        };

        context.report(report);
      }
    };

    return listeners;
  }
});
