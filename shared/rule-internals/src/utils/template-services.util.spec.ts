import assert from 'node:assert/strict';

import { programOf } from '@lint-suite/rule-test-support/utils/parsed-program.spec.util.ts';
import { TSESLint } from '@typescript-eslint/utils';
import { describe, it } from 'vitest';

import { templateServices } from './template-services.util.ts';

const PARSER_REQUIRED = /^Error: some-rule requires '@angular-eslint\/template-parser'\.$/;

/** What a rule gets for a file when its parser returns `services`. */
const sourceCodeWith = (services: object): Readonly<TSESLint.SourceCode> => {
  const linter = new TSESLint.Linter({ configType: 'flat' });
  const parsed = { ast: programOf(''), services };
  const parser: TSESLint.Parser.LooseParserModule = { parseForESLint: () => parsed };
  const languageOptions: TSESLint.FlatConfig.LanguageOptions = { parser };

  linter.verify('', { languageOptions });

  return linter.getSourceCode();
};

describe('FEATURE: services of the template parser', (): void => {
  describe('GIVEN a file that the template parser read', (): void => {
    it('WHEN a rule asks for the services THEN it gets them', (): void => {
      const services = { convertNodeSourceSpanToLoc: (): null => null };
      const sourceCode = sourceCodeWith(services);

      assert.equal(templateServices(sourceCode, 'some-rule'), services);
    });
  });

  describe('GIVEN a file that another parser read', (): void => {
    it.each([[{}], [{ convertNodeSourceSpanToLoc: true }]])(
      'WHEN its services are %j THEN the error names the rule and the parser',
      (services): void => {
        const sourceCode = sourceCodeWith(services);

        assert.throws(() => templateServices(sourceCode, 'some-rule'), PARSER_REQUIRED);
      }
    );
  });
});
