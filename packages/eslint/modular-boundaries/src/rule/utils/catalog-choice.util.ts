import type { Catalogs } from '../common/dependency-checks.type.ts';

/** The references of every catalog that lists `name`, the default (`catalog:`) first. */
export const listingCatalogs = (catalogs: Catalogs, name: string): string[] => {
  const named = [...catalogs.named];
  const listing = named.filter(([, entries]) => entries.has(name));
  const specs = listing.map(([catalog]) => `catalog:${catalog}`);
  const isInDefault = catalogs.default?.has(name) === true;

  if (isInDefault) specs.unshift('catalog:');

  return specs;
};

/**
 * The catalog reference to use for `name`: `catalog:` when the default catalog
 * lists it, else `catalog:<n>` for the single named catalog that does, else none.
 */
export const chooseCatalog = (
  catalogs: Catalogs,
  name: string
): string | undefined => {
  const listing = listingCatalogs(catalogs, name);
  const [first] = listing;
  const isDefault = first === 'catalog:';
  const isSingle = listing.length === 1;

  if (isDefault || isSingle) return first;

  return undefined;
};

/** The catalog a `catalog:` spec names (`catalog:` and `catalog:default` are the default one), and its entries when it exists. */
export const referencedCatalog = (
  catalogs: Catalogs,
  spec: string
): [string, Map<string, string> | undefined] => {
  const reference = spec.slice('catalog:'.length);
  const name = reference === '' ? 'default' : reference;
  const namedEntries = catalogs.named.get(name);
  const entries = name === 'default' ? catalogs.default : namedEntries;

  return [name, entries];
};
