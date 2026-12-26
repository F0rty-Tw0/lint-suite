type EntryLists = {
  readonly globals?: unknown[];
  readonly paths?: unknown[];
  readonly patterns?: unknown[];
  readonly types?: object;
};

const LIST_KEYS = ['globals', 'paths', 'patterns', 'types'];

const isEntryLists = (option: unknown): option is EntryLists => {
  if (typeof option !== 'object' || option === null) return false;

  return LIST_KEYS.some((key) => key in option);
};

const entriesOf = (option: unknown): unknown[] => {
  if (!isEntryLists(option)) return [option];

  const { globals = [], paths = [], patterns = [], types = {} } = option;
  const typeEntries = Object.entries(types);

  return [...globals, ...paths, ...patterns, ...typeEntries];
};

/** The entries of a `no-restricted-*` rule in a calculated config, whichever form its options have. */
export const restrictedEntries = (entry: unknown): unknown[] => {
  if (!Array.isArray(entry)) return [];

  const settings: unknown[] = entry;
  const [severity, ...options] = settings;

  if (severity === 0) return [];

  return options.flatMap(entriesOf);
};
