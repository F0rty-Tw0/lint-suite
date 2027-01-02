import { ESLintUtils } from '@typescript-eslint/utils';
import { describe, expect, it } from 'vitest';

import { typedTargetRead } from '../test/utils/target-read.spec.util.ts';
import { canBeSignal } from './signal-type.util.ts';

const ANGULAR = "import type { Signal, WritableSignal } from '@angular/core';";

/** The answer for the type of `value` in the code. */
const answerFor = (declaration: string): boolean => {
  const { context, member } = typedTargetRead(`${ANGULAR} ${declaration} value.target;`);
  const services = ESLintUtils.getParserServices(context);
  const checker = services.program.getTypeChecker();

  return canBeSignal(services.getTypeAtLocation(member.object), checker);
};

describe('FEATURE: type of a signal', () => {
  describe('GIVEN a type that is or can be a signal', () => {
    it.each([
      'declare const value: Signal<string>;',
      'declare const value: WritableSignal<string>;',
      'declare const value: Signal<string> | undefined;',
      'declare const value: Signal<string> | null;',
      'declare const value: Signal<string> | WritableSignal<string>;',
      'declare const value: any;',
      ''
    ])('WHEN it comes from "%s" THEN the answer is yes', (declaration) => {
      const answer = answerFor(declaration);

      expect(answer).toBe(true);
    });
  });

  describe('GIVEN a type that is no signal', () => {
    it.each([
      'declare const value: () => string;',
      'declare const value: (() => string) | undefined;',
      'declare const value: Signal<string> | (() => string);',
      'declare const value: (() => string) & { SIGNAL: string };',
      'declare const SIGNALS: unique symbol; declare const value: (() => string) & { [SIGNALS]: string };'
    ])('WHEN it comes from "%s" THEN the answer is no', (declaration) => {
      const answer = answerFor(declaration);

      expect(answer).toBe(false);
    });
  });
});
