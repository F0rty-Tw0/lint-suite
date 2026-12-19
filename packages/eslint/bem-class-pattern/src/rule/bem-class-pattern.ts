import type { TmplAstElement } from '@angular/compiler';

import { literalClasses } from '@lint-suite/rule-internals/utils/literal-classes.util.ts';
import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type {
  MessageIds,
  RuleOptions,
  TemplateParserServices
} from './common/bem-class-pattern.type.ts';
import { isMisshapenClass } from './utils/misshapen-class.util.ts';

type Options = [RuleOptions];

const PARSER_REQUIRED =
  "bem-class-pattern requires '@angular-eslint/template-parser'.";

const docs: TSESLint.RuleMetaDataDocs = {
  description:
    "Enforce the BEM pattern 'block__element--modifier' for class names"
};

const messages: Record<MessageIds, string> = {
  unexpectedClass:
    "Class '{{name}}' does not match the BEM pattern 'block__element--modifier'."
};

const stringItems: JSONSchema.JSONSchema4 = { type: 'string' };

const ignoreClassPatternsSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: stringItems,
  description: 'Regular expressions for classes that are never reported.'
};

const properties: Record<string, JSONSchema.JSONSchema4> = {
  ignoreClassPatterns: ignoreClassPatternsSchema
};

const optionsSchema: JSONSchema.JSONSchema4 = {
  type: 'object',
  properties,
  additionalProperties: false
};

const schema: JSONSchema.JSONSchema4[] = [optionsSchema];

const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema,
  messages
};

const ruleDefaults: RuleOptions = {
  ignoreClassPatterns: ['^(js|qa|mat|cdk|mdc)-']
};

const defaultOptions: Options = [ruleDefaults];

const createRule = ESLintUtils.RuleCreator(
  () =>
    'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/bem-class-pattern#readme'
);

const isTemplateServices = (
  services: object
): services is TemplateParserServices => {
  if (!('convertNodeSourceSpanToLoc' in services)) return false;

  return typeof services.convertNodeSourceSpanToLoc === 'function';
};

export default createRule<Options, MessageIds>({
  name: 'bem-class-pattern',
  meta,
  defaultOptions,
  create(context, [options]): TSESLint.RuleListener {
    const { parserServices } = context.sourceCode;

    if (parserServices === undefined) throw new Error(PARSER_REQUIRED);

    if (!isTemplateServices(parserServices)) throw new Error(PARSER_REQUIRED);

    const ignored = options.ignoreClassPatterns.map(toRegExp);
    const listeners: TSESLint.RuleListener = {
      Element(node: TmplAstElement): void {
        const classes = literalClasses(node);

        if (classes === null) return;

        for (const { name, span } of classes) {
          const isMisshapen = isMisshapenClass(name);

          if (!isMisshapen) continue;

          const isIgnored = ignored.some((pattern) => pattern.test(name));

          if (isIgnored) continue;

          const loc = parserServices.convertNodeSourceSpanToLoc(span);
          const data = { name };
          const report: TSESLint.ReportDescriptor<MessageIds> = {
            loc,
            messageId: 'unexpectedClass',
            data
          };

          context.report(report);
        }
      }
    };

    return listeners;
  }
});
