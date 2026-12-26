import { relative, sep } from 'node:path';

const FEATURE_FOLDER = /^feature(-|$)/;

/** Whether `directory` lies in a `feature` or `feature-*` folder of the workspace at `root`. */
export const isBelowFeature = (root: string, directory: string): boolean => {
  const path = relative(root, directory);
  const segments = path.split(sep);

  return segments.some((segment) => FEATURE_FOLDER.test(segment));
};
