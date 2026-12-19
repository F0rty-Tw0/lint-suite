const CHECKED_CHARACTERS = /^[a-zA-Z0-9_-]+$/u;
const BEM_SEPARATOR = /_|--/u;
const WORD = '[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*';
const BEM_CLASS = new RegExp(
  `^(?:_-)?${WORD}(?:__${WORD})?(?:--${WORD})?$`,
  'u'
);

export const isMisshapenClass = (name: string): boolean => {
  const hasCheckedCharacters = CHECKED_CHARACTERS.test(name);

  if (!hasCheckedCharacters) return false;

  const hasSeparator = BEM_SEPARATOR.test(name);

  if (!hasSeparator) return false;

  return !BEM_CLASS.test(name);
};
