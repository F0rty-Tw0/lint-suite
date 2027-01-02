import { sourcePath, workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { apiFileKindOf } from '@lint-suite/rule-internals/slice-api.ts';
import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { meta } from './common/file-kind-placement.const.ts';
import type { Layer, MessageIds, Options } from './common/file-kind-placement.type.ts';
import { fileKindOf, isOutsideLayers, isTestFile, layerOf } from './utils/file-kind.util.ts';

const FILE_START = { line: 1, column: 0 };

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/file-kind-placement#readme'
);

const folderList = (layers: Layer[]): string => {
  const quoted = layers.map((layer) => `'${layer}/'`);

  return quoted.join(' or ');
};

const needsLayer = (path: string, filesWithoutLayer: string[] | undefined): boolean => {
  if (filesWithoutLayer === undefined) return false;

  const isOutside = isOutsideLayers(path);

  if (!isOutside || filesWithoutLayer.length === 0) return isOutside;

  const isAllowedPlace = compileGlobs(filesWithoutLayer);

  return !isAllowedPlace(path);
};

export default createRule<Options, MessageIds>({
  name: 'file-kind-placement',
  meta,
  create(context, [{ kinds, filesWithoutLayer }]) {
    const { cwd, filename } = context;

    const listeners: TSESLint.RuleListener = {
      Program(): void {
        const isMissingLayer = needsLayer(workspacePath(filename, cwd), filesWithoutLayer);

        if (isMissingLayer) {
          const apiFileKind = apiFileKindOf(filename);

          if (apiFileKind !== 'index') context.report({ loc: FILE_START, messageId: 'noLayer' });

          return;
        }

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
