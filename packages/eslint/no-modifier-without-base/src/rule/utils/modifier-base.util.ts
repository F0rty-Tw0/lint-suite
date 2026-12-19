const WORD = '[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*';
const MODIFIER = new RegExp(`^(${WORD}(?:__${WORD})*)(?:--${WORD})+$`, 'u');

export const modifierBase = (name: string): string | null => {
  const match = MODIFIER.exec(name);

  return match?.[1] ?? null;
};
