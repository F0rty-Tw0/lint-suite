import { ESLintUtils } from '@typescript-eslint/utils';
import type { ParserServicesWithTypeInformation, TSESLint } from '@typescript-eslint/utils';

import { meta } from './common/no-unused-exports.const.ts';
import type { MessageIds, Options, RuleContext } from './common/no-unused-exports.type.ts';
import { entryPointMatcher, withProjectEntries } from './entry-points.ts';
import { reportUnusedExports } from './report-unused-exports.ts';

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-unused-exports#readme'
);

const typedParserServices = (context: RuleContext): ParserServicesWithTypeInformation | undefined => {
  try {
    const services = ESLintUtils.getParserServices(context, true);

    if (!services.program) return undefined;

    return services;
  } catch {
    return undefined;
  }
};

export default createRule<Options, MessageIds>({
  name: 'no-unused-exports',
  meta,
  create(context, [{ entryPoints }]): TSESLint.RuleListener {
    const noListeners: TSESLint.RuleListener = {};
    const isOwnEntry = entryPointMatcher(entryPoints);
    const isOwnEntryFile = isOwnEntry(context.filename);

    if (isOwnEntryFile) return noListeners;

    const services = typedParserServices(context);

    if (!services) return noListeners;

    const compilerOptions = services.program.getCompilerOptions();
    const isEntry = withProjectEntries(isOwnEntry, compilerOptions);
    const isEntryFile = isEntry(context.filename);

    if (isEntryFile) return noListeners;

    const listeners: TSESLint.RuleListener = {
      Program(node): void {
        reportUnusedExports({ context, isEntry, node, services });
      }
    };

    return listeners;
  }
});
