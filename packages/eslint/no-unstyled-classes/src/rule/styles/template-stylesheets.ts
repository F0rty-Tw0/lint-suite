import { optionFolders } from '@lint-suite/rule-internals/file-path.ts';

import type { StylesheetClasses, StylesheetLookup, StylesheetSource } from '../common/no-unstyled-classes.type.ts';
import { componentStylesheets, stylesheetFiles } from './component-stylesheets.ts';
import { linkedStylesheets } from './linked-stylesheets.ts';
import { stylesheetClasses } from './stylesheet-classes.ts';

const globalStylesheets = (paths: string[], folders: string[]): StylesheetSource[] => {
  const firstMatch = (path: string): StylesheetSource[] => {
    const matches = folders.flatMap((folder) => stylesheetFiles([path], folder));

    return matches.slice(0, 1);
  };

  return paths.flatMap(firstMatch);
};

export const templateStylesheets = (
  templateFilename: string,
  template: string,
  cwd: string,
  globalStyles: string[]
): StylesheetLookup => {
  let known: StylesheetClasses | null = null;

  const lookup = (): StylesheetClasses => {
    if (known !== null) return known;

    const component = componentStylesheets(templateFilename);
    const linked = linkedStylesheets(template, templateFilename);
    const global = globalStylesheets(globalStyles, optionFolders(templateFilename, cwd));
    const sources: StylesheetSource[] = [...component, ...linked, ...global];

    known = stylesheetClasses(sources);

    return known;
  };

  return lookup;
};
