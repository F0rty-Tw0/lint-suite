const withSlashes = (path: string): string => path.replaceAll('\\', '/');

/** Whether `file` lies in `folder`, at any depth. Both can have the slashes of Windows. */
export const isInFolder = (folder: string, file: string): boolean => withSlashes(file).startsWith(`${withSlashes(folder)}/`);
