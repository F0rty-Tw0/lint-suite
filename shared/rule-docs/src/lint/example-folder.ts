import {
  mkdir,
  mkdtemp,
  realpath,
  rm,
  symlink,
  writeFile
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import type {
  ExampleFiles,
  ExampleReport,
  ExampleSide,
  RuleExample,
  RulePage
} from '../common/rule-docs.type.ts';

type ExampleLinting = (folder: string) => Promise<ExampleReport[]>;

const NODE_MODULES = resolve(import.meta.dirname, '../../node_modules');

const compilerOptions = {
  strict: true,
  module: 'ESNext',
  moduleResolution: 'bundler',
  target: 'ESNext',
  types: [],
  noEmit: true,
  allowJs: true,
  experimentalDecorators: true,
  // Files without imports would otherwise share one global scope, and typed rules miss reports.
  moduleDetection: 'force'
};

// `**/*` skips dot folders.
const TSCONFIG = { compilerOptions, include: ['**/*', '**/.storybook/*'] };

const devDependencies = { '@storybook/addon-docs': '*' };

// storybook/no-uninstalled-addons reads this file from the working directory and throws without it.
const PACKAGE_JSON = { name: 'examples', private: true, devDependencies };

/** Folder of one side of an example, relative to the temporary folder. */
export const sideFolderOf = (
  page: RulePage,
  rule: string,
  side: ExampleSide
): string => {
  const ruleFolder = rule.replaceAll('/', '_');

  return join(page.id, ruleFolder, side);
};

const filesOf = (
  page: RulePage,
  content: RuleExample[ExampleSide]
): ExampleFiles => {
  if (typeof content !== 'string') return content;

  const [sample] = page.samples;

  if (!sample) throw new Error(`The page ${page.id} has no sample file`);

  const files: ExampleFiles = { [sample.name]: content };

  return files;
};

const writeFiles = async (
  folder: string,
  files: ExampleFiles
): Promise<void> => {
  for (const [name, text] of Object.entries(files)) {
    const path = join(folder, name);

    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, text);
  }
};

const writeExamples = async (
  folder: string,
  page: RulePage,
  examples: RuleExample[]
): Promise<void> => {
  const setupFiles: ExampleFiles = {
    'tsconfig.json': JSON.stringify(TSCONFIG),
    'package.json': JSON.stringify(PACKAGE_JSON)
  };

  await symlink(NODE_MODULES, join(folder, 'node_modules'), 'junction');
  await writeFiles(folder, setupFiles);

  for (const { rule, wrong, right } of examples) {
    const wrongFolder = join(folder, sideFolderOf(page, rule, 'wrong'));
    const rightFolder = join(folder, sideFolderOf(page, rule, 'right'));

    await writeFiles(wrongFolder, filesOf(page, wrong));
    await writeFiles(rightFolder, filesOf(page, right));
  }
};

/**
 * Writes the examples to a temporary folder, lints them with that folder as working directory, and deletes it.
 * The working directory belongs to the whole process, so only one call may run at a time.
 */
export const inExampleFolder = async (
  page: RulePage,
  examples: RuleExample[],
  lint: ExampleLinting
): Promise<ExampleReport[]> => {
  const previous = process.cwd();
  const temporaryRoot = await realpath(tmpdir());
  const folder = await mkdtemp(join(temporaryRoot, 'rule-docs-'));

  try {
    await writeExamples(folder, page, examples);
    process.chdir(folder);

    return await lint(folder);
  } finally {
    process.chdir(previous);
    await rm(folder, { recursive: true, force: true });
  }
};
