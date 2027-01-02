import { isBuiltin } from 'node:module';
import { dirname } from 'node:path';

import { timedCache } from '@lint-suite/rule-internals/timed-cache.ts';
import {
  ModuleResolutionKind,
  createModuleResolutionCache,
  findConfigFile,
  parseJsonConfigFileContent,
  readConfigFile,
  resolveModuleName,
  resolveProjectReferencePath,
  sys
} from 'typescript';
import type { CompilerOptions, ModuleResolutionCache, ParseConfigHost } from 'typescript';

type TypeScriptProject = {
  readonly options: CompilerOptions;
  readonly resolutions: ModuleResolutionCache;
  /** The paths of the configs that a solution file names. */
  readonly references: string[];
};

const PACKAGE_FOLDER = /[/\\]node_modules[/\\]/;

const NO_CONFIG = '';

const readText = (path: string): string | undefined => sys.readFile(path);

const fileExists = (path: string): boolean => sys.fileExists(path);

/** Only the options of a config are needed, so its files are not searched. */
const HOST: ParseConfigHost = {
  useCaseSensitiveFileNames: sys.useCaseSensitiveFileNames,
  fileExists,
  readFile: readText,
  readDirectory: () => []
};

const toProject = (folder: string, configured: CompilerOptions, references: string[]): TypeScriptProject => {
  // The way that bundlers and the import resolver of ESLint read a path: with or without an extension.
  const options: CompilerOptions = {
    ...configured,
    allowImportingTsExtensions: true,
    moduleResolution: ModuleResolutionKind.Bundler
  };
  const resolutions = createModuleResolutionCache(folder, (path) => path, options);
  const project: TypeScriptProject = { options, resolutions, references };

  return project;
};

const readProject = (configFile: string): TypeScriptProject => {
  if (configFile === NO_CONFIG) return toProject(sys.getCurrentDirectory(), {}, []);

  const folder = dirname(configFile);
  const configRead = readConfigFile(configFile, readText);
  const json: unknown = configRead.config;
  const { options, projectReferences = [] } = parseJsonConfigFileContent(json, HOST, folder, undefined, configFile);

  return toProject(folder, options, projectReferences.map(resolveProjectReferencePath));
};

/** Read again after 10 seconds, so an editor sees a new file and a changed config. */
const projectOf = timedCache(readProject);

const configFileOf = timedCache((folder) => findConfigFile(folder, fileExists) ?? NO_CONFIG);

/** A barrel with many `export *` asks for the same files again for each imported name. */
const realPathOf = timedCache((file) => sys.realpath?.(file) ?? file);

const resolveWith = (configFile: string, source: string, importer: string): string | undefined => {
  const { options, resolutions } = projectOf(configFile);
  const { resolvedModule } = resolveModuleName(source, importer, options, sys, resolutions);

  return resolvedModule?.resolvedFileName;
};

const resolveFile = (source: string, importer: string): string | undefined => {
  const configFile = configFileOf(dirname(importer));
  const file = resolveWith(configFile, source, importer);

  if (file !== undefined) return file;

  // A solution file has no `paths` of its own: the configs that it names have them.
  const { references } = projectOf(configFile);

  for (const reference of references) {
    const referenced = resolveWith(reference, source, importer);

    if (referenced !== undefined) return referenced;
  }

  return undefined;
};

/**
 * The real path of the workspace file that `source` means in `importer`. `undefined` for a module of Node, a file in
 * `node_modules`, and a source that is not found. A workspace package is linked into `node_modules`, and its real path is not.
 */
export const workspaceFile = (source: string, importer: string): string | undefined => {
  const isNodeModule = isBuiltin(source);

  if (isNodeModule) return undefined;

  const file = resolveFile(source, importer);

  if (file === undefined) return undefined;

  const realFile = realPathOf(file);
  const isInPackage = PACKAGE_FOLDER.test(realFile);

  return isInPackage ? undefined : realFile;
};
