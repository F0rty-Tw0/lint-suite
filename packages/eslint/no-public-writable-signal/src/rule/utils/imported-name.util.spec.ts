import assert from 'node:assert/strict';

import { describe, expect, it } from 'vitest';

import { WRITABLE_CALLS } from '../common/no-public-writable-signal.const.ts';
import { parseClass } from '../test/utils/parsed-class.spec.util.ts';
import { classMembersOf } from './class-members.util.ts';
import { isImportedFrom } from './imported-name.util.ts';

const isWritableCallee = (imports: string, callee: string): boolean => {
  const { node, sourceCode } = parseClass(`${imports} class Room { callee = ${callee}; }`);
  const value = classMembersOf(node)[0]?.value;

  assert.ok(value);

  return isImportedFrom(WRITABLE_CALLS, value, sourceCode);
};

describe('FEATURE: imported name', () => {
  describe('GIVEN an import of Angular', () => {
    it.each([
      ["import { signal } from '@angular/core';", 'signal'],
      ["import { signal as state } from '@angular/core';", 'state'],
      ["import { 'signal' as state } from '@angular/core';", 'state'],
      ["import * as ng from '@angular/core';", 'ng.signal'],
      ["import { httpResource } from '@angular/common/http';", 'httpResource.text'],
      ["import * as http from '@angular/common/http';", 'http.httpResource.blob']
    ])('WHEN it is %s THEN %s is a name of Angular', (imports, callee) => {
      const isWritable = isWritableCallee(imports, callee);

      expect(isWritable).toBe(true);
    });
  });

  describe('GIVEN a name that is not from the right package', () => {
    it.each([
      ['', 'signal'],
      ['const signal = create;', 'signal'],
      ["import { signal } from '@preact/signals';", 'signal'],
      ["import { httpResource } from '@angular/core';", 'httpResource'],
      ["import { computed } from '@angular/core';", 'computed'],
      ["import signal from '@angular/core';", 'signal'],
      ["import * as ng from '@angular/core';", 'ng'],
      ["import * as ng from '@angular/core';", "ng['signal']"],
      ["import { signal } from '@angular/core';", 'signal()']
    ])('WHEN the import is %s THEN %s is no name of Angular', (imports, callee) => {
      const isWritable = isWritableCallee(imports, callee);

      expect(isWritable).toBe(false);
    });
  });
});
