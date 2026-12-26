type Group<Item> = [Item, ...Item[]];

const OPENING = /[{([]/g;

const CLOSING = /[})\]]/g;

const countOf = (text: string, pattern: RegExp): number => {
  const matches = text.match(pattern) ?? [];

  return matches.length;
};

const isOpen = (text: string): boolean => countOf(text, OPENING) > countOf(text, CLOSING);

/**
 * Joins a group of comments whose text leaves a bracket open with the groups after it, up to the one that closes the
 * bracket. When none closes it, the groups stay apart.
 */
export const joinOpenGroups = <Item>(
  groups: Group<Item>[],
  textOf: (group: Group<Item>) => string,
  isJoinable: (previous: Group<Item>, next: Group<Item>) => boolean
): Group<Item>[] => {
  const result: Group<Item>[] = [];
  let index = 0;

  while (index < groups.length) {
    const start = groups[index];

    if (start === undefined) break;

    let joined: Group<Item> = [...start];
    let end = index + 1;

    for (let next = groups[end]; next !== undefined; next = groups[end]) {
      const hasOpenBracket = isOpen(textOf(joined));
      const isNext = isJoinable(joined, next);

      if (!hasOpenBracket || !isNext) break;

      joined = [...joined, ...next];
      end += 1;
    }

    const isUnclosed = isOpen(textOf(joined));

    if (isUnclosed) end = index + 1;

    result.push(isUnclosed ? start : joined);
    index = end;
  }

  return result;
};
