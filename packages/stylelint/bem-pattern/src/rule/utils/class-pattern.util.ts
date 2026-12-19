import { WORD } from '../common/bem-pattern.const.ts';

export const classPattern = (block: string, prefixes: string[]): RegExp => {
  const alternatives = prefixes.join('|');
  const prefix = prefixes.length === 0 ? '' : `(?:(?:${alternatives})-)?`;

  return new RegExp(
    `^${prefix}${block}(?:__${WORD})?(?:(?:_|--)${WORD}){0,2}$`,
    'u'
  );
};
