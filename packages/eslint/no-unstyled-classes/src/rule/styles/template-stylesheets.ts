import { optionFolders } from '@lint-suite/rule-internals/file-path.ts';

import type { StylesheetClasses, StylesheetLookup, StylesheetSource } from '../common/no-unstyled-classes.type.ts';
import { componentStylesheets, stylesheetFiles } from './component-stylesheets.ts';
import { linkedStylesheets } from './linked-stylesheets.ts';
import { stylesheetClasses } from './stylesheet-classes.ts';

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
    const folders = optionFolders(templateFilename, cwd);
    const global = folders.flatMap((folder) => stylesheetFiles(globalStyles, folder));
    const sources: StylesheetSource[] = [...component, ...linked, ...global];

    known = stylesheetClasses(sources);

    return known;
  };

  return lookup;
};
