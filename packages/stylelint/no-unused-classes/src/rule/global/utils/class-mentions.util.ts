import type { ClassMatcher } from '@lint-suite/rule-internals/common/class-usage.type.ts';
import { escapeRegExp } from '@lint-suite/rule-internals/selector-classes.ts';

type MentionedWords = {
  readonly words: Set<string>;
  /** The words that end in `-` or `_` and that code puts something behind. */
  readonly starts: Set<string>;
};

const WORD_CHARACTER = '[\\p{L}\\p{N}_-]';
// One regex for both sets: one of its own for the starts would backtrack over every long word.
const WORDS = new RegExp(`${WORD_CHARACTER}+`, 'gu');
const PLAIN_NAME = new RegExp(`^${WORD_CHARACTER}+$`, 'u');
const JOINT = /[-_]/gu;
const JOINT_END = /[-_]$/u;
const START_MARKS = ["'", '"', '`', '${', '{{'];
const START_MARK = START_MARKS.map(escapeRegExp).join('|');

const isStart = (word: string, text: string, end: number): boolean => {
  const hasJoint = JOINT_END.test(word);

  if (!hasJoint) return false;

  return START_MARKS.some((mark) => text.startsWith(mark, end));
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

/** For `button--big`: `button-` and `button--`. */
const startsOf = (name: string): string[] => {
  return Array.from(name.matchAll(JOINT), ({ index }) => name.slice(0, index + 1));
};

const mentionPattern = (name: string): RegExp => {
  const whole = `${escapeRegExp(name)}(?!${WORD_CHARACTER})`;
  const starts = startsOf(name).map((start) => `${escapeRegExp(start)}(?=${START_MARK})`);
  const mentions = [whole, ...starts];
  const alternatives = mentions.join('|');

  return new RegExp(`(?<!${WORD_CHARACTER})(?:${alternatives})`, 'u');
};

/**
 * Tells whether a text holds a class as a whole word, or a start of it that code completes, such as `'button--' + size`. A name
 * with another character, such as `sm:flex`, is no single word, so the texts are searched for it.
 */
export const mentionedClasses = (texts: string[]): ClassMatcher => {
  const { words, starts } = mentionedWords(texts);

  const isMentioned = (name: string): boolean => {
    const isPlain = PLAIN_NAME.test(name);

    if (!isPlain) {
      const pattern = mentionPattern(name);

      return texts.some((text) => pattern.test(text));
    }

    const isWord = words.has(name);

    if (isWord) return true;

    return startsOf(name).some((start) => starts.has(start));
  };

  return isMentioned;
};
