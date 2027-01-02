import { describe, expect, it } from 'vitest';

import { parseClass } from '../test/utils/parsed-class.spec.util.ts';
import { isServiceClass } from './service-class.util.ts';

const isService = (decorators: string): boolean => {
  const { node, sourceCode } = parseClass(
    `import { Component, Injectable, Pipe, Service } from '@angular/core'; ${decorators} class Room {}`
  );

  return isServiceClass(node, sourceCode);
};

describe('FEATURE: service class', () => {
  describe('GIVEN a class', () => {
    it.each([
      ['@Service()', true],
      ["@Injectable({ providedIn: 'root' })", true],
      ['@Logged() @Service()', true],
      ['', false],
      ['@Service', false],
      ['@Component({})', false],
      ["@Injectable() @Pipe({ name: 'room' })", false]
    ])('WHEN its decorators are "%s" THEN it is a service: %s', (decorators, expected) => {
      const result = isService(decorators);

      expect(result).toBe(expected);
    });
  });
});
