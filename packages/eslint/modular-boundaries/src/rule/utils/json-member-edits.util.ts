import type {
  DependencyChecksFix,
  DependencyChecksFixer,
  ObjectNode,
  ObjectRanges,
  TextEdit,
  TextRange
} from '../common/dependency-checks.type.ts';

type Located = Pick<ObjectNode, 'loc'>;

const rangeOf = (node: Located): TextRange => {
  const { start, end } = node.loc;

  return [start.offset, end.offset];
};

const removalOf = (start: number, end: number): TextEdit => {
  const removal: TextEdit = { range: [start, end], text: '' };

  return removal;
};

const insertionAt = (offset: number, text: string): TextEdit => {
  const insertion: TextEdit = { range: [offset, offset], text };

  return insertion;
};

/** Replaces `node` with `value` as a JSON string. */
export const valueReplacement = (node: Located, value: string): TextEdit => {
  const text = JSON.stringify(value);
  const replacement: TextEdit = { range: rangeOf(node), text };

  return replacement;
};

/** The ranges of `object` and of its members, from the parser's offsets. */
export const objectRanges = (object: ObjectNode): ObjectRanges => {
  const members = object.members.map(rangeOf);
  const ranges: ObjectRanges = { range: rangeOf(object), members };

  return ranges;
};

/** The text between `{` and the first member: the separator copied for every new member. */
const leadingGap = (text: string, object: ObjectRanges): string => {
  const start = object.range[0] + 1;
  const [first] = object.members;
  const end = first?.[0] ?? start;

  return text.slice(start, end);
};

/**
 * Inserts `member` before the member at `index`, or after the last member when
 * `index` is past the end. The text after `{` separates it from its neighbour,
 * so indentation and the newline style carry over.
 */
export const memberInsertion = (
  text: string,
  object: ObjectRanges,
  member: string,
  index: number
): TextEdit => {
  const gap = leadingGap(text, object);
  const next = object.members[index];
  const last = object.members.at(-1);

  if (next !== undefined) return insertionAt(next[0], `${member},${gap}`);

  if (last === undefined) return insertionAt(object.range[0] + 1, member);

  return insertionAt(last[1], `,${gap}${member}`);
};

/**
 * Removes the member at `index` with one separating comma: up to the next
 * member, else back from the previous one; a sole member empties the object.
 */
export const memberRemoval = (
  object: ObjectRanges,
  index: number
): TextEdit | undefined => {
  const { members, range } = object;
  const current = members[index];
  const next = members[index + 1];
  const previous = members[index - 1];

  if (current === undefined) return undefined;

  if (next !== undefined) return removalOf(current[0], next[0]);

  if (previous !== undefined) return removalOf(previous[1], current[1]);

  return removalOf(range[0] + 1, range[1] - 1);
};

/** A fixer applying `edit`. */
export const editFixer = (edit: TextEdit): DependencyChecksFixer => {
  const apply: DependencyChecksFixer = (fixer) => {
    return fixer.replaceTextRange(edit.range, edit.text);
  };

  return apply;
};

/** A fix applying `edit`; none without an edit. */
export const editFix = (edit: TextEdit | undefined): DependencyChecksFix => {
  if (edit === undefined) return null;

  return editFixer(edit);
};
