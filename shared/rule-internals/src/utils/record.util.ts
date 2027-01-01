type RecordEntry = [string, Record<string, unknown>];

export const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

/** The entries of `value` that hold an object. Anything else, `value` itself included, is left out. */
export const recordEntries = (value: unknown): RecordEntry[] => {
  if (!isRecord(value)) return [];

  const entries: RecordEntry[] = [];

  for (const [key, field] of Object.entries(value)) {
    if (isRecord(field)) entries.push([key, field]);
  }

  return entries;
};
