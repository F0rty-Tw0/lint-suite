import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import { chooseCatalog } from './catalog-choice.util.ts';
import type { Catalogs } from '../common/dependency-checks.type.ts';

const listing = (name: string): Map<string, string> => {
  return new Map([[name, '^1.0.0']]);
};

const catalogsOf = (
  defaultCatalog: Map<string, string> | undefined,
  named: Record<string, Map<string, string>>
): Catalogs => {
  const namedEntries = Object.entries(named);
  const catalogs: Catalogs = { named: new Map(namedEntries) };

  if (defaultCatalog !== undefined) catalogs.default = defaultCatalog;

  return catalogs;
};

describe('FEATURE: catalog choice for a package', (): void => {
  describe('GIVEN the default catalog lists it', (): void => {
    it('WHEN chosen THEN the default catalog is used', (): void => {
      const catalogs = catalogsOf(listing('x'), {});

      assert.equal(chooseCatalog(catalogs, 'x'), 'catalog:');
    });

    it('WHEN dev also lists it THEN the default catalog wins', (): void => {
      const catalogs = catalogsOf(listing('x'), { dev: listing('x') });

      assert.equal(chooseCatalog(catalogs, 'x'), 'catalog:');
    });
  });

  describe('GIVEN only named catalogs', (): void => {
    it('WHEN only dev lists it THEN dev is used', (): void => {
      const catalogs = catalogsOf(listing('y'), { dev: listing('x') });

      assert.equal(chooseCatalog(catalogs, 'x'), 'catalog:dev');
    });

    it('WHEN dev and build list it THEN none is chosen', (): void => {
      const named = { dev: listing('x'), build: listing('x') };
      const catalogs = catalogsOf(undefined, named);

      assert.equal(chooseCatalog(catalogs, 'x'), undefined);
    });

    it('WHEN no catalog lists it THEN none is chosen', (): void => {
      const catalogs = catalogsOf(listing('y'), { dev: listing('z') });

      assert.equal(chooseCatalog(catalogs, 'x'), undefined);
    });
  });
});
