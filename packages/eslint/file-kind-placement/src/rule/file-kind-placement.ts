import { sourcePath, workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { meta } from './common/file-kind-placement.const.ts';
import type { Layer, MessageIds, Options } from './common/file-kind-placement.type.ts';
import { fileKindOf, isTestFile, layerOf } from './utils/file-kind.util.ts';

const FILE_START = { line: 1, column: 0 };

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/file-kind-placement#readme'
);

const folderList = (layers: Layer[]): string => {
  const quoted = layers.map((layer) => `'${layer}/'`);

  return quoted.join(' or ');
};

export default createRule<Options, MessageIds>({
  name: 'file-kind-placement',
  meta,
  create(context, [{ kinds }]) {
    const { cwd, filename } = context;

    const listeners: TSESLint.RuleListener = {
      Program(): void {
        const path = sourcePath(filename, cwd);
        const actual = layerOf(path);
        const kind = fileKindOf(path, kinds);

        if (actual === null || kind === null) return;

        const isTurnedOff = kind.layers.length === 0;
        const isPlaced = kind.layers.includes(actual);

        if (isTurnedOff || isPlaced) return;

        const isTest = isTestFile(workspacePath(filename, cwd));

        if (isTest) return;

        const data = { kind: kind.name, expected: folderList(kind.layers), actual };

        context.report({ loc: FILE_START, messageId: 'misplacedFileKind', data });
      }
    };

    return listeners;
  }
});
