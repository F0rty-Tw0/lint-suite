import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './common/no-commented-out-code.type.ts';
import { commentedTexts } from './utils/comment-group.util.ts';
import { isScriptCode } from './utils/script-code.util.ts';
import { commentedMarkup, isMarkup } from './utils/template-code.util.ts';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow comments that hold code'
};

const messages: Record<MessageIds, string> = {
  commentedOutCode: 'Remove this commented-out code, version control keeps it. Say in words what a reader should know.'
};

const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  schema: [],
  messages
};

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-commented-out-code#readme'
);

export default createRule<Options, MessageIds>({
  name: 'no-commented-out-code',
  meta,
  create(context) {
    const { sourceCode, filename } = context;
    const isTemplate = sourceCode.parserServices !== undefined && 'convertNodeSourceSpanToLoc' in sourceCode.parserServices;

    const listeners: TSESLint.RuleListener = {
      'Program:exit'(): void {
        const textsOf = isTemplate ? commentedMarkup : commentedTexts;
        const isCode = isTemplate ? isMarkup : isScriptCode;
        const texts = textsOf(sourceCode);
        const found = texts.filter(({ text }) => isCode(text, filename));

        for (const { loc } of found) context.report({ loc, messageId: 'commentedOutCode' });
      }
    };

    return listeners;
  }
});
