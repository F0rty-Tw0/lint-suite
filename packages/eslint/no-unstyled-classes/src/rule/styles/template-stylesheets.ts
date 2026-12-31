import { resolve } from 'node:path';

import { optionFolders } from '@lint-suite/rule-internals/file-path.ts';

import type { StylesheetClasses, StylesheetLookup, StylesheetSource } from '../common/no-unstyled-classes.type.ts';
import { buildStyles } from './build-styles.ts';
import { componentStylesheets, stylesheetFiles } from './component-stylesheets.ts';
import { linkedStylesheets } from './linked-stylesheets.ts';
import { stylesheetClasses } from './stylesheet-classes.ts';

const lookupOnce = (read: StylesheetLookup): StylesheetLookup => {
  let known: StylesheetClasses | null = null;

  const lookup = (): StylesheetClasses => {
    known ??= read();

    return known;
  };

  return lookup;
};

const templateSources = (templateFilename: string, template: string, cwd: string, globalStyles: string[]): StylesheetSource[] => {
  const component = componentStylesheets(templateFilename);
  const linked = linkedStylesheets(template, templateFilename);
  const folders = optionFolders(templateFilename, cwd);
  const global = folders.flatMap((folder) => stylesheetFiles(globalStyles, folder));

  return [...component, ...linked, ...global];
};

export const templateStylesheets = (
  templateFilename: string,
  template: string,
  cwd: string,
  globalStyles: string[]
): StylesheetLookup => {
  const read = (): StylesheetClasses => {
    const sources = templateSources(templateFilename, template, cwd, globalStyles);

    return stylesheetClasses(sources);
  };

  return lookupOnce(read);
};

/** The classes of `templateStylesheets` and of the styles that the build names, with its include paths for every import. */
export const buildStylesheets = (
  templateFilename: string,
  template: string,
  cwd: string,
  globalStyles: string[]
): StylesheetLookup => {
  const read = (): StylesheetClasses => {
    const { styles, includePaths } = buildStyles(resolve(cwd, templateFilename));
    const sources = templateSources(templateFilename, template, cwd, globalStyles);
    const built = stylesheetFiles(styles, cwd);

    return stylesheetClasses([...sources, ...built], includePaths);
  };

  return lookupOnce(read);
};
