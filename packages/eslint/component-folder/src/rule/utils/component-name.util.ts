import { basename } from 'node:path';

/** The name of a component file up to its first dot: `./verse-foot.component.html` gives `verse-foot`. */
export const componentNameOf = (path: string): string => {
  const [name = ''] = basename(path).split('.');

  return name;
};
