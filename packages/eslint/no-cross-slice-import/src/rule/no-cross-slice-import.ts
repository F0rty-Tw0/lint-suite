import { TEST_CODE_PATH } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { apiFileKindOf } from '@lint-suite/rule-internals/slice-api.ts';
import { slicePlaceIn } from '@lint-suite/rule-internals/slice-folders.ts';
import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { importedPath } from '@lint-suite/rule-internals/utils/slice-paths.util.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

import { apiProblems } from './api-problems.ts';
import { meta } from './common/no-cross-slice-import.const.ts';
import type { ApiIndexFile, MessageIds, Options } from './common/no-cross-slice-import.type.ts';
import { importProblem } from './import-problem.ts';

type SourceNode = TSESTree.Node | null;

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-cross-slice-import#readme'
);

const relativeSourceOf = (node: SourceNode): string | undefined => {
  const text = literalText(node);
  const isRelative = text?.startsWith('.');

  return isRelative ? text : undefined;
};

const sourceListeners = (visit: (node: SourceNode) => void): TSESLint.RuleListener => {
  const listeners: TSESLint.RuleListener = {
    ImportDeclaration(node): void {
      visit(node.source);
    },
    ExportNamedDeclaration(node): void {
      visit(node.source);
    },
    ExportAllDeclaration(node): void {
      visit(node.source);
    },
    ImportExpression(node): void {
      visit(node.source);
    },
    TSImportType(node): void {
      visit(node.source);
    },
    TSExternalModuleReference(node): void {
      visit(node.expression);
    }
  };

  return listeners;
};

export default createRule<Options, MessageIds>({
  name: 'no-cross-slice-import',
  meta,
  create(context) {
    const { cwd, filename } = context;
    const place = slicePlaceIn(filename);
    const noListeners: TSESLint.RuleListener = {};

    if (!place) return noListeners;

    const { container, name: slice } = place;
    const apiFileKind = apiFileKindOf(filename);

    if (apiFileKind === 'extra') {
      const start = { line: 1, column: 0 };
      const data = { slice };

      context.report({ loc: start, messageId: 'apiExtraFile', data });

      return noListeners;
    }

    const isTest = TEST_CODE_PATH.test(place.rest);

    if (isTest) return noListeners;

    const reported = new Set<TSESTree.Node>();

    const checkSource = (node: SourceNode): void => {
      const source = relativeSourceOf(node);

      if (!node || source === undefined) return;

      const problem = importProblem(place, importedPath(filename, source));

      if (!problem) return;

      reported.add(node);
      context.report({ node, ...problem });
    };

    const listeners = sourceListeners(checkSource);

    if (apiFileKind === 'index') {
      const apiIndex: ApiIndexFile = { filename, cwd, slice, folder: `${container}${slice}` };

      listeners['Program:exit'] = (program: TSESTree.Program): void => {
        for (const problem of apiProblems(apiIndex, program.body, reported)) context.report(problem);
      };
    }

    return listeners;
  }
});
