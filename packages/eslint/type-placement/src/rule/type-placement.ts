import { workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { isApiIndexSource } from '@lint-suite/rule-internals/slice-api.ts';
import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { meta } from './common/type-placement.const.ts';
import type { MessageIds, Options } from './common/type-placement.type.ts';
import { isRuntimeValue } from './utils/runtime-value.util.ts';

type RuleContext = TSESLint.RuleContext<MessageIds, Options>;

type FileShape = {
  readonly isTypeFile: boolean;
  readonly isConstFile: boolean;
  readonly inCommon: boolean;
};

const TYPE_FILE_SUFFIX = '.type.ts';
const CONST_FILE_SUFFIX = '.const.ts';
const COMMON_FOLDER = /(^|\/)common\//;
const EXEMPT_FILE = /\.(spec|stub|schema|d)\.ts$/;
const STATE_TYPE_FILE = /(^|[./])state\.type\.ts$/;
const FIXTURES_FOLDER = /(^|\/)fixtures\//;
const TYPE_SOURCE_SEGMENT = /\.(type|schema)(\.ts)?$/;
const COMMON_BARREL = /(^|\/)common(\/index(\.ts)?)?$/;

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/type-placement#readme'
);

const isExemptFile = (path: string): boolean => {
  const isExemptSuffix = EXEMPT_FILE.test(path);

  if (isExemptSuffix) return true;

  return FIXTURES_FOLDER.test(path);
};

const lastSegment = (source: string): string => {
  const segments = source.split('/');

  return segments[segments.length - 1] ?? source;
};

const isTypeOnlySource = (source: string): boolean => {
  const isCommonBarrel = COMMON_BARREL.test(source);

  if (isCommonBarrel) return true;

  return TYPE_SOURCE_SEGMENT.test(lastSegment(source));
};

const isInternalSource = (source: string, patterns: RegExp[]): boolean => {
  const isRelative = source.startsWith('.');

  if (isRelative) return true;

  return patterns.some((pattern) => pattern.test(source));
};

const isTypeDeclaration = (
  declaration: TSESTree.NamedExportDeclarations
): declaration is TSESTree.TSTypeAliasDeclaration | TSESTree.TSInterfaceDeclaration => {
  const { type } = declaration;

  if (type === TSESTree.AST_NODE_TYPES.TSTypeAliasDeclaration) return true;

  return type === TSESTree.AST_NODE_TYPES.TSInterfaceDeclaration;
};

const isConstVariableDeclaration = (declaration: TSESTree.NamedExportDeclarations): boolean => {
  if (declaration.type !== TSESTree.AST_NODE_TYPES.VariableDeclaration) return false;

  return declaration.kind === 'const';
};

const report = (
  context: Readonly<RuleContext>,
  node: TSESTree.Node,
  messageId: MessageIds,
  data: Record<string, string> | undefined
): void => {
  const base: TSESLint.ReportDescriptor<MessageIds> = { node, messageId };

  if (data === undefined) {
    context.report(base);

    return;
  }

  const withData: TSESLint.ReportDescriptor<MessageIds> = {
    node,
    messageId,
    data
  };

  context.report(withData);
};

const handleExport = (context: Readonly<RuleContext>, node: TSESTree.ExportNamedDeclaration, shape: FileShape): void => {
  if (node.declaration === null) return;

  const { declaration } = node;

  if (isTypeDeclaration(declaration)) {
    const isCommonTypeFile = shape.isTypeFile && shape.inCommon;

    if (!isCommonTypeFile) {
      const data = { name: declaration.id.name };

      report(context, node, 'typeOutsideTypeFile', data);
    }
  }

  const isConstVar = isConstVariableDeclaration(declaration);

  if (shape.isConstFile && !isConstVar) {
    report(context, node, 'nonConstInConstFile', undefined);
  }
};

const handleTypeFile = (context: Readonly<RuleContext>, program: TSESTree.Program): void => {
  const values = program.body.filter(isRuntimeValue);

  values.forEach((value) => {
    report(context, value, 'valueInTypeFile', undefined);
  });
};

const handleTypeImport = (context: Readonly<RuleContext>, node: TSESTree.ImportDeclaration, patterns: RegExp[]): void => {
  const { value: source } = node.source;
  const isInternal = isInternalSource(source, patterns);

  if (!isInternal) return;

  const isTypeSource = isTypeOnlySource(source);

  if (isTypeSource) return;

  const isSliceApi = isApiIndexSource(context.filename, source);

  if (isSliceApi) return;

  report(context, node, 'typeImportNotFromTypeFile', { source });
};

export default createRule<Options, MessageIds>({
  name: 'type-placement',
  meta,
  create(context, [{ internalPatterns }]) {
    const path = workspacePath(context.filename, context.cwd);
    const isExempt = isExemptFile(path);

    if (isExempt) {
      const noListeners: TSESLint.RuleListener = {};

      return noListeners;
    }

    const isStateTypeFile = STATE_TYPE_FILE.test(path);

    if (isStateTypeFile) {
      const valueListener: TSESLint.RuleListener = {
        Program(node): void {
          handleTypeFile(context, node);
        }
      };

      return valueListener;
    }

    const isTypeFile = path.endsWith(TYPE_FILE_SUFFIX);
    const isConstFile = path.endsWith(CONST_FILE_SUFFIX);
    const inCommon = COMMON_FOLDER.test(path);
    const shape: FileShape = { isTypeFile, isConstFile, inCommon };
    const internalPatternRegexes = internalPatterns.map(toRegExp);

    const listeners: TSESLint.RuleListener = {
      Program(node): void {
        if (isTypeFile) handleTypeFile(context, node);
      },
      ExportNamedDeclaration(node): void {
        handleExport(context, node, shape);
      },
      'ImportDeclaration[importKind="type"]'(node: TSESTree.ImportDeclaration): void {
        handleTypeImport(context, node, internalPatternRegexes);
      }
    };

    return listeners;
  }
});
