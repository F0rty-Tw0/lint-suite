import { posix } from 'node:path';

import { TEST_FOLDER } from '@lint-suite/rule-internals/common/test-folder.const.ts';

import { DECLARATION_KINDS, ENTRY_FILES, TEST_SUFFIXES } from '../common/spec-beside-module.const.ts';

const SOURCE_FOLDER = /(^|\/)src\//;

const LAST_SUFFIX = /\.([^.]+)\.ts$/;

const SPEC_FILE = /\.(spec|test)\.ts$/;

const isExemptName = (name: string): boolean => {
  const suffixMatch = LAST_SUFFIX.exec(name);
  const suffix = suffixMatch?.[1] ?? '';

  return ENTRY_FILES.has(name) || TEST_SUFFIXES.has(suffix) || DECLARATION_KINDS.has(suffix);
};

/** Whether the folder and the name of a file allow the rule to ask for a spec. `path` is the path below the workspace root. */
export const isCheckedModule = (path: string): boolean => {
  const isSource = SOURCE_FOLDER.test(path);
  const isTypeScript = path.endsWith('.ts');

  if (!isSource || !isTypeScript) return false;

  const isTest = TEST_FOLDER.test(path);
  const isExempt = isExemptName(posix.basename(path));

  return !isTest && !isExempt;
};

const belongsTo = (module: string, specName: string, siblings: string[]): boolean => {
  if (specName === module) return true;

  const hasOwnModule = siblings.includes(`${specName}.ts`);
  const lastDot = specName.lastIndexOf('.');

  if (hasOwnModule || lastDot === -1) return false;

  return belongsTo(module, specName.slice(0, lastDot), siblings);
};

/**
 * Whether one of the file names in `siblings` is a spec of `module`, a file name without `.ts`. A spec belongs to the longest
 * module name that exists: `order.service.spec.ts` covers `order` only when there is no `order.service.ts`.
 */
export const hasOwnSpec = (module: string, siblings: string[]): boolean => {
  const specs = siblings.filter((name) => SPEC_FILE.test(name));
  const specNames = specs.map((name) => name.replace(SPEC_FILE, ''));

  return specNames.some((specName) => belongsTo(module, specName, siblings));
};
