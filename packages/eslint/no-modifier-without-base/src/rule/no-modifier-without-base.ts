import type { TmplAstElement } from '@angular/compiler';

import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type {
  MessageIds,
  RuleOptions,
  TemplateParserServices
} from './common/no-modifier-without-base.type.ts';
import { elementClasses } from './element-classes.ts';
import { modifierBase } from './utils/modifier-base.util.ts';

type Options = [RuleOptions];

const PARSER_REQUIRED =
  "no-modifier-without-base requires '@angular-eslint/template-parser'.";

const docs: TSESLint.RuleMetaDataDocs = {
  description:
    'Disallow a BEM modifier class on an element without its base class'
};

const messages: Record<MessageIds, string> = {
  missingBase:
    "Class '{{name}}' is a modifier, but its base class '{{base}}' is missing on this element."
};

const stringItems: JSONSchema.JSONSchema4 = { type: 'string' };

const ignoreClassPatternsSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: stringItems,
  description: 'Regular expressions for modifiers that are never reported.'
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
    'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-modifier-without-base#readme'
);

const isTemplateServices = (
  services: object
): services is TemplateParserServices => {
  if (!('convertNodeSourceSpanToLoc' in services)) return false;

  return typeof services.convertNodeSourceSpanToLoc === 'function';
};

export default createRule<Options, MessageIds>({
  name: 'no-modifier-without-base',
  meta,
  defaultOptions,
  create(context, [options]): TSESLint.RuleListener {
    const { parserServices } = context.sourceCode;

    if (parserServices === undefined) throw new Error(PARSER_REQUIRED);

    if (!isTemplateServices(parserServices)) throw new Error(PARSER_REQUIRED);

    const ignored = options.ignoreClassPatterns.map(toRegExp);
    const listeners: TSESLint.RuleListener = {
      Element(node: TmplAstElement): void {
        const isCustomElement = node.name.includes('-');

        if (isCustomElement) return;

        const classes = elementClasses(node);

        if (classes === null) return;

        for (const { name, span } of classes.reportable) {
          const base = modifierBase(name);

          if (base === null) continue;

          const isIgnored = ignored.some((pattern) => pattern.test(name));

          if (isIgnored) continue;

          const hasBase = classes.has(base);

          if (hasBase) continue;

          const loc = parserServices.convertNodeSourceSpanToLoc(span);
          const data = { name, base };
          const report: TSESLint.ReportDescriptor<MessageIds> = {
            loc,
            messageId: 'missingBase',
            data
          };

          context.report(report);
        }
      }
    };

    return listeners;
  }
});
