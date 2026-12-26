import type { CompiledPatterns, MistypedTag, Project } from '../common/modular-boundaries.type.ts';
import { tagMatcher } from './tag-patterns.util.ts';

const ANY_PROJECT = '*';

const NON_EXACT_PATTERN = /\*|^\/.*\/$/;

const IMPLICIT_TAG_PREFIX = 'npm:';

const DIGIT = /\d/;

/** Below this length, two different words are often one letter apart. */
const MIN_VALUE_LENGTH = 3;

const valueLength = (tag: string): number => {
  const start = tag.lastIndexOf(':') + 1;

  return tag.length - start;
};

const firstDifference = (left: string, right: string): number => {
  let index = 0;

  while (index < left.length && left[index] === right[index]) index += 1;

  return index;
};

const hasExtraLetter = (longer: string, shorter: string): boolean => {
  const index = firstDifference(longer, shorter);
  const extra = longer.slice(index, index + 1);
  const isDigit = DIGIT.test(extra);
  const isSameAfter = longer.slice(index + 1) === shorter.slice(index);

  return isSameAfter && !isDigit;
};

const hasSwappedLetters = (tag: string, known: string): boolean => {
  const index = firstDifference(tag, known);
  const isSwapped = tag[index] === known[index + 1] && tag[index + 1] === known[index];
  const isSameAfter = tag.slice(index + 2) === known.slice(index + 2);

  return isSwapped && isSameAfter;
};

/**
 * Whether `tag` is `known` with other letter case, one letter more or less, or two neighbours swapped. A replaced letter
 * does not count: `type:api` is another tag than `type:app`.
 */
export const isTypoOf = (tag: string, known: string): boolean => {
  if (tag === known) return false;

  const shortest = Math.min(valueLength(tag), valueLength(known));

  if (shortest < MIN_VALUE_LENGTH) return false;

  const lowerTag = tag.toLowerCase();
  const lowerKnown = known.toLowerCase();

  if (lowerTag === lowerKnown) return true;

  const hasMore = hasExtraLetter(lowerTag, lowerKnown);
  const hasLess = hasExtraLetter(lowerKnown, lowerTag);
  const hasSwap = hasSwappedLetters(lowerTag, lowerKnown);

  return hasMore || hasLess || hasSwap;
};

const mistypedTagOf = (project: Project, patterns: string[]): MistypedTag | undefined => {
  const exactTags = patterns.filter((pattern) => !NON_EXACT_PATTERN.test(pattern) && !project.tags.includes(pattern));
  const matchers = patterns.map(tagMatcher);

  for (const tag of project.tags) {
    const isImplicit = tag.startsWith(IMPLICIT_TAG_PREFIX);
    const isNamed = matchers.some((matches) => matches([tag]));
    const known = exactTags.find((exactTag) => isTypoOf(tag, exactTag));

    if (isImplicit || isNamed || known === undefined) continue;

    const mistyped: MistypedTag = { tag, known };

    return mistyped;
  }

  return undefined;
};

/** The first tag of each project that no constraint names and that looks like a typo of one that a constraint names. */
export const mistypedTags = (projects: Project[], patterns: CompiledPatterns): Map<Project, MistypedTag> => {
  const keys = patterns.tags.keys();
  const allPatterns = [...keys];
  const names = allPatterns.filter((pattern) => pattern !== ANY_PROJECT);
  const mistyped = new Map<Project, MistypedTag>();

  for (const project of projects) {
    const found = mistypedTagOf(project, names);

    if (found) mistyped.set(project, found);
  }

  return mistyped;
};
