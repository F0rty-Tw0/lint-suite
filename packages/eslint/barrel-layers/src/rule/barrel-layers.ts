import { TEST_CODE_PATH } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { workspaceFile } from '@lint-suite/rule-internals/module-resolver.ts';
import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { withoutTypeWrapper } from '@lint-suite/rule-internals/utils/type-wrapper.util.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { meta } from './common/barrel-layers.const.ts';
import type { ImportJudge, ImportSite, ImportStatement, MessageIds, Options } from './common/barrel-layers.type.ts';
import { importStatements } from './import-statements.ts';
import { layerCrossings } from './layer-crossings.ts';
import { boundarySettings, hasPolicies, importVerdict } from './layer-verdict.ts';
import { verdictText } from './utils/message-data.util.ts';

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/barrel-layers#readme'
);

export default createRule<Options, MessageIds>({
  name: 'barrel-layers',
  meta,
  create(context) {
    const { cwd, filename, options: configured, sourceCode } = context;
    // Not the second parameter of `create`: it holds only options that have a default.
    const [options] = configured;
    const settings = boundarySettings(context.settings);
    const isTestCode = TEST_CODE_PATH.test(workspacePath(filename, cwd));
    const isChecked = hasPolicies(settings, filename);
    const noListeners: TSESLint.RuleListener = {};

    if (!options || isTestCode || !isChecked) return noListeners;

    const checkedKinds = new Set(settings.dependencyNodes.map(({ name }) => name));

    const checkStatement = (statement: ImportStatement): void => {
      const { sourceNode, kind, nodeKind, specifiers, usedNames } = statement;
      const isCheckedKind = checkedKinds.has(nodeKind);
      const source = literalText(withoutTypeWrapper(sourceNode));

      if (!isCheckedKind || source === undefined) return;

      const target = workspaceFile(source, filename);

      if (target === undefined) return;

      const site: ImportSite = { from: filename, source, kind, nodeKind };
      const judge: ImportJudge = (file, names) => importVerdict(settings, options, { ...site, specifiers: names }, file);
      const { isForbidden: isReportedByPlugin } = judge(target, specifiers);

      if (isReportedByPlugin) return;

      for (const { node, origin, verdict } of layerCrossings(target, usedNames(target), judge)) {
        const text = verdictText(verdict);
        const data = { name: origin.name, file: workspacePath(origin.file, cwd), source, ...text };

        context.report({ node, messageId: 'forbiddenLayer', data });
      }
    };

    return importStatements(sourceCode, checkStatement);
  }
});
