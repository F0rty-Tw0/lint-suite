import assert from 'node:assert/strict';

import { describe, expect, it } from 'vitest';

import { targetRead } from '../test/utils/target-read.spec.util.ts';
import { callBehind } from './call-member.util.ts';
import { isInjectCall } from './inject-call.util.ts';

const isInjected = (code: string): boolean => {
  const { context, member } = targetRead(code);
  const call = callBehind(member.object);

  assert.ok(call);

  return isInjectCall(call, context.sourceCode);
};

describe('FEATURE: inject() call', () => {
  describe('GIVEN an import of `inject` from Angular', () => {
    it.each([
      ["import { inject } from '@angular/core';", 'inject(Device).target;'],
      ["import { inject as use } from '@angular/core';", 'use(Device).target;'],
      ["import { 'inject' as use } from '@angular/core';", 'use(Device).target;'],
      ["import { inject } from '@angular/core';", 'const run = () => { inject(Device).target; };']
    ])('WHEN %s comes before %s THEN the call is an `inject()` call', (imports, code) => {
      const isInject = isInjected(`${imports} ${code}`);

      expect(isInject).toBe(true);
    });
  });

  describe('GIVEN a call of another function', () => {
    it.each([
      ['', 'inject(Device).target;'],
      ['const inject = get;', 'inject(Device).target;'],
      ["import { inject } from 'vue';", 'inject(Device).target;'],
      ["import inject from '@angular/core';", 'inject(Device).target;'],
      ["import * as inject from '@angular/core';", 'inject(Device).target;'],
      ["import { signal } from '@angular/core';", 'signal(Device).target;'],
      ["import { 'signal' as inject } from '@angular/core';", 'inject(Device).target;'],
      ["import { inject } from '@angular/core';", 'this.inject(Device).target;'],
      ["import { inject } from '@angular/core';", 'const run = (inject) => { inject(Device).target; };']
    ])('WHEN %s comes before %s THEN the call is no `inject()` call', (imports, code) => {
      const isInject = isInjected(`${imports} ${code}`);

      expect(isInject).toBe(false);
    });
  });
});
