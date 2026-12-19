/** `undefined` for a function, and for a value that held nothing but functions. */
const printableValue = (value: unknown): unknown => {
  if (typeof value === 'function') return undefined;

  if (value instanceof RegExp) return String(value);

  if (typeof value !== 'object' || value === null) return value;

  const entries = Object.entries(value);
  const printed = entries.map(([key, item]): [string, unknown] => {
    return [key, printableValue(item)];
  });
  const kept = printed.filter(([, item]) => item !== undefined);

  if (entries.length > 0 && kept.length === 0) return undefined;

  if (Array.isArray(value)) return kept.map(([, item]) => item);

  return Object.fromEntries(kept);
};

/** Options as JSON can show them; what the preset itself set empty stays. */
export const printableOptions = (options: unknown[]): unknown[] => {
  const printed = options.map(printableValue);

  return printed.filter((option) => option !== undefined);
};
