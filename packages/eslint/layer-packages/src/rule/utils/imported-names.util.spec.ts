import { describe, expect, it } from 'vitest';

import { namesInCode } from '../test/utils/import-probe.spec.util.ts';

describe('FEATURE: names of an import', () => {
  describe('GIVEN an import of names', () => {
    it.each([
      ["import { Store, State as AppState } from 'ngxs';", ['Store@10', 'State@17']],
      ["import { 'Store' as AppStore } from 'ngxs';", ['Store@10']],
      ["import type { Store } from 'ngxs';", ['Store@15']],
      ["import ngxs from 'ngxs';", ['default@8']],
      ["import 'ngxs';", []]
    ])('WHEN the code is %s THEN the names are %j', (code, expected) => {
      const names = namesInCode(code);

      expect(names).toStrictEqual(expected);
    });
  });

  describe('GIVEN an import of the whole package', () => {
    it.each([
      ['read(ngxs.Store);', ['Store@41']],
      ["read(ngxs['Store']);", ['Store@41']],
      ['type Box = ngxs.Store;', ['Store@47']],
      ['type Box = typeof ngxs.Store;', ['Store@54']],
      ['const { Store, State: AppState } = ngxs;', ['Store@39', 'State@46']],
      ["const { 'Store': AppStore, ...rest } = ngxs;", ['Store@39']],
      ["const { ['Store']: value } = ngxs;", ['Store@40']],
      ['const { [name]: value } = ngxs;', []],
      ['read(ngxs.Store, ngxs.Store);', ['Store@41']],
      ['read(ngxs.Store); const late = (): void => ngxs.Store;', ['Store@41']],
      ['read(ngxs[name]);', []],
      ['read(names[ngxs]);', []],
      ['const all = ngxs;', []],
      ['read(ngxs);', []],
      ['const read = (ngxs: Box): void => ngxs.Store;', []],
      ['read();', []]
    ])('WHEN the code is %s THEN the names are %j', (code, expected) => {
      const names = namesInCode(`import * as ngxs from 'ngxs'; ${code}`);

      expect(names).toStrictEqual(expected);
    });
  });
});
