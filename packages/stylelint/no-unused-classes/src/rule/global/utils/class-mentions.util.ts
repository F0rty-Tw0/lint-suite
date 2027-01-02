import type { ClassMatcher } from '@lint-suite/rule-internals/common/class-usage.type.ts';

type MentionedWords = {
  readonly words: Set<string>;
  /** The words that end in `-` or `_` and that code puts something behind. */
  readonly starts: Set<string>;
};

type NameMatch = {
  readonly name: string;
  readonly ends: number[];
  /** How many characters of the name the text has at this place. */
  readonly shared: number;
};

const WORD_CHARACTER = '[\\p{L}\\p{N}_-]';
// A word of some megabytes overflows the stack of a regex without a limit, so a longer one is cut.
const WORD = `${WORD_CHARACTER}{1,1000}`;
// One regex for both sets: one of its own for the starts would backtrack over every long word.
const WORDS = new RegExp(WORD, 'gu');
const PLAIN_NAME = new RegExp(`^${WORD}$`, 'u');
const WORD_START = new RegExp(`^${WORD_CHARACTER}`, 'u');
// `[…]$` alone misses a last letter of two code units in Node 26.15.
const WORD_END = new RegExp(`(?<=${WORD_CHARACTER})$`, 'u');
const JOINT = /[-_]/gu;
const JOINT_END = /[-_]$/u;
const START_MARKS = ["'", '"', '`', '${', '{{'];
/** A character beyond the basic plane takes two code units. */
const CHARACTER_UNITS = 2;

const isMarked = (text: string, end: number): boolean => START_MARKS.some((mark) => text.startsWith(mark, end));

const isStart = (word: string, text: string, end: number): boolean => {
  const hasJoint = JOINT_END.test(word);

  if (!hasJoint) return false;

  return isMarked(text, end);
};

const mentionedWords = (texts: string[]): MentionedWords => {
  const words = new Set<string>();
  const starts = new Set<string>();

  for (const text of texts) {
    for (const { 0: word, index } of text.matchAll(WORDS)) {
      words.add(word);

      const isNameStart = isStart(word, text, index + word.length);

      if (isNameStart) starts.add(word);
    }
  }

  const mentioned: MentionedWords = { words, starts };

  return mentioned;
};

/** For `button--big`: 7 and 8, where `button-` and `button--` end. */
const startEnds = (name: string): number[] => Array.from(name.matchAll(JOINT), ({ index }) => index + 1);

const sharedLength = (text: string, at: number, name: string): number => {
  let length = 0;

  while (length < name.length && text[at + length] === name[length]) length += 1;

  return length;
};

const isInWord = (text: string, at: number): boolean => {
  const before = text.slice(Math.max(0, at - CHARACTER_UNITS), at);

  return WORD_END.test(before);
};

const isMentionedAt = (text: string, at: number, { name, ends, shared }: NameMatch): boolean => {
  const after = text.slice(at + shared, at + shared + CHARACTER_UNITS);
  const goesOn = WORD_START.test(after);
  const isWhole = shared === name.length && !goesOn;

  if (isWhole) return true;

  for (const end of ends) {
    if (end > shared) return false;

    const isCompleted = isMarked(text, at + end);

    if (isCompleted) return true;
  }

  return false;
};

/**
 * Looks only where the shortest start of the name stands, because the name and each longer start begin with it. Gives up, and
 * counts the name as mentioned, after as many comparisons as the text is long: only a text made for it needs more.
 */
const isMentionedIn = (text: string, name: string, ends: number[]): boolean => {
  const shortest = name.slice(0, ends[0]);
  let comparisons = 0;

  for (let at = text.indexOf(shortest); at !== -1; at = text.indexOf(shortest, at + 1)) {
    const isPart = isInWord(text, at);

    if (isPart) continue;

    const shared = sharedLength(text, at, name);
    const isMentioned = isMentionedAt(text, at, { name, ends, shared });

    comparisons += shared;

    if (isMentioned || comparisons > text.length) return true;
  }

  return false;
};

const isFound = (name: string, texts: string[], searched: Map<string, boolean>): boolean => {
  const known = searched.get(name);

  if (known !== undefined) return known;

  const ends = startEnds(name);
  const isInText = texts.some((text) => isMentionedIn(text, name, ends));

  searched.set(name, isInText);

  return isInText;
};

/**
 * Tells whether a text holds a class as a whole word, or a start of it that code completes, such as `'button--' + size`. A name
 * with another character, such as `sm:flex`, is no single word, so the texts are searched for it, once.
 */
export const mentionedClasses = (texts: string[]): ClassMatcher => {
  const { words, starts } = mentionedWords(texts);
  const searched = new Map<string, boolean>();

  const isMentioned = (name: string): boolean => {
    const isPlain = PLAIN_NAME.test(name);

    if (!isPlain) return isFound(name, texts, searched);

    const isWord = words.has(name);

    if (isWord) return true;

    return startEnds(name).some((end) => starts.has(name.slice(0, end)));
  };

  return isMentioned;
};
