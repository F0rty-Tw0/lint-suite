type CachedValue<T> = {
  readonly value: T;
  readonly readAt: number;
};

/** An editor keeps a rule loaded, so what it read from the disk is read again after this time. */
export const STALE_AFTER_MS = 10_000;

/**
 * `read`, called at most once per key in `STALE_AFTER_MS`. When it throws, nothing is kept. The time counts from the end of the
 * reading: a slower one would be stale at once and run again for every file.
 */
export const timedCache = <T>(read: (key: string) => T): ((key: string) => T) => {
  const cache = new Map<string, CachedValue<T>>();

  return (key: string): T => {
    const now = Date.now();
    const cached = cache.get(key);
    const isFresh = cached !== undefined && now - cached.readAt <= STALE_AFTER_MS;

    if (isFresh) return cached.value;

    const value = read(key);

    cache.set(key, { value, readAt: Date.now() });

    return value;
  };
};
