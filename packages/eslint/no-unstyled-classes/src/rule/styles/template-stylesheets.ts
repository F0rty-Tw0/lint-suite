import { resolve } from 'node:path';

import { buildStyles } from '@lint-suite/rule-internals/build-styles/build-styles.ts';
import { optionFolders } from '@lint-suite/rule-internals/file-path.ts';

import type { StylesheetClasses, StylesheetLookup, StylesheetSource } from '../common/no-unstyled-classes.type.ts';
import { componentStylesheets, namingComponentStylesheets, stylesheetFiles } from './component-stylesheets.ts';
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

/**
 * The classes of `templateStylesheets`, of every component that names the template, and of the styles that the build names, with
 * its include paths for every import. Those of the build are looked up apart, so all templates of a library share one set for it.
 * `size` counts a class of both twice.
 */
export const buildStylesheets = (
  templateFilename: string,
  template: string,
  cwd: string,
  globalStyles: string[]
): StylesheetLookup => {
  const read = (): StylesheetClasses => {
    const templatePath = resolve(cwd, templateFilename);
    const { styles, includePaths } = buildStyles(templatePath);
    const sources = templateSources(templateFilename, template, cwd, globalStyles);
    const naming = namingComponentStylesheets(templatePath);
    const own = stylesheetClasses([...sources, ...naming], includePaths);
    const built = stylesheetClasses(stylesheetFiles(styles, cwd), includePaths);
    const has = (name: string): boolean => own.has(name) || built.has(name);
    const size = own.size + built.size;
    const classes: StylesheetClasses = { has, size };

    return classes;
  };

  return lookupOnce(read);
};
