import { dirname } from 'node:path';

import { linkedStylesheetHrefs } from '@lint-suite/rule-internals/utils/template-links.util.ts';

import type { StylesheetSource } from '../common/no-unstyled-classes.type.ts';
import { stylesheetFiles } from './component-stylesheets.ts';

export const linkedStylesheets = (
  template: string,
  templateFilename: string
): StylesheetSource[] => {
  const hrefs = linkedStylesheetHrefs(template);

  return stylesheetFiles(hrefs, dirname(templateFilename));
};
