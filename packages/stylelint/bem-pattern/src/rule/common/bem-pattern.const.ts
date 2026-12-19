export const WORD = '[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*';

export const HYPHENATED_WORDS = new RegExp(`^${WORD}$`, 'u');
