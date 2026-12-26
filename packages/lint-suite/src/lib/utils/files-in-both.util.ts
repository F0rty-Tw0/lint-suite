/** `files` entries for the files that match a pattern of each list. ESLint joins the patterns of an inner array with "and". */
export const filesInBoth = (patterns: string[], folders: string[]): string[][] => {
  return patterns.flatMap((pattern) => folders.map((folder) => [pattern, folder]));
};
