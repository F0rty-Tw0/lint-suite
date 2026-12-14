import type { Catalogs } from '../common/dependency-checks.type.ts';

/**
 * The catalog reference to use for `name`: `catalog:` when the default catalog
 * lists it, else `catalog:<n>` for the single named catalog that does, else none.
 */
export const chooseCatalog = (
  catalogs: Catalogs,
  name: string
): string | undefined => {
  if (catalogs.default?.has(name) === true) return 'catalog:';

  const named = [...catalogs.named];
  const listing = named.filter(([, entries]) => entries.has(name));
  const [only] = listing;

  if (listing.length !== 1 || only === undefined) return undefined;

  return `catalog:${only[0]}`;
};
