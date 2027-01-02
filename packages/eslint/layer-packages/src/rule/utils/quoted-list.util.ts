/** `'a'`, `'a' or 'b'`, `'a', 'b' or 'c'`, with `word` before the last item. */
export const quotedList = (items: string[], word: string): string => {
  const quoted = items.map((item) => `'${item}'`);
  const last = quoted.pop() ?? '';

  if (quoted.length === 0) return last;

  const start = quoted.join(', ');

  return `${start} ${word} ${last}`;
};
