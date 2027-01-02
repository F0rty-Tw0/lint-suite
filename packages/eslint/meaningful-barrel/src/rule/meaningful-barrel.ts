import { basename } from 'node:path';

import { apiFileKindOf } from '@lint-suite/rule-internals/slice-api.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

import { INDEX_FILE, meta } from './common/meaningful-barrel.const.ts';
import type { MessageIds, Options, ReExport } from './common/meaningful-barrel.type.ts';
import { isRootBarrel } from './root-barrel.ts';
import { reExportsOf } from './utils/barrel-statements.util.ts';

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/meaningful-barrel#readme'
);

const toReport = ({ node, source }: ReExport, messageId: MessageIds): TSESLint.ReportDescriptor<MessageIds> => {
  const data = { source };
  const report: TSESLint.ReportDescriptor<MessageIds> = { node, messageId, data };

  return report;
};

const reportsFor = (reExports: ReExport[]): TSESLint.ReportDescriptor<MessageIds>[] => {
  const [first] = reExports;

  if (!first) return [];

  const sources = new Set(reExports.map(({ source }) => source));

  if (sources.size === 1) return [toReport(first, 'singleFile')];

  const exportAlls = reExports.filter(({ isAll }) => isAll);

  return exportAlls.map((reExport) => toReport(reExport, 'exportAll'));
};

export default createRule<Options, MessageIds>({
  name: 'meaningful-barrel',
  meta,
  create(context) {
    const { filename } = context;
    const isIndexFile = INDEX_FILE.test(basename(filename));
    const noListeners: TSESLint.RuleListener = {};

    if (!isIndexFile) return noListeners;

    const listeners: TSESLint.RuleListener = {
      Program({ body }: TSESTree.Program): void {
        const reports = reportsFor(reExportsOf(body));

        if (reports.length === 0) return;

        const isRoot = isRootBarrel(filename);

        if (isRoot) return;

        const apiFileKind = apiFileKindOf(filename);

        if (apiFileKind === 'index') return;

        for (const report of reports) context.report(report);
      }
    };

    return listeners;
  }
});
