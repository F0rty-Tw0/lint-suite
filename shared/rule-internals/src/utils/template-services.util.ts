import type { TSESLint } from '@typescript-eslint/utils';

import type { TemplateParserServices } from '../common/template-services.type.ts';

const isTemplateServices = (services: object): services is TemplateParserServices => {
  if (!('convertNodeSourceSpanToLoc' in services)) return false;

  return typeof services.convertNodeSourceSpanToLoc === 'function';
};

/** The services of the Angular template parser. Throws when another parser read the file. */
export const templateServices = (sourceCode: Readonly<TSESLint.SourceCode>, ruleName: string): TemplateParserServices => {
  const { parserServices } = sourceCode;
  const hasServices = parserServices !== undefined && isTemplateServices(parserServices);

  if (!hasServices) throw new Error(`${ruleName} requires '@angular-eslint/template-parser'.`);

  return parserServices;
};
