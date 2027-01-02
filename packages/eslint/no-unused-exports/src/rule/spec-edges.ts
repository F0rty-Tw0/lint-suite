import { dirname } from 'node:path';

import {
  ScriptTarget,
  createModuleResolutionCache,
  createSourceFile,
  parseJsonSourceFileConfigFileContent,
  readJsonConfigFile,
  resolveModuleName,
  sys
} from 'typescript';
import type { CompilerOptions, Program, SourceFile } from 'typescript';

import type { DiskResolver, FileEdges, IsExternalFile } from './common/no-unused-exports.type.ts';
import { moduleEdges } from './utils/module-edges.util.ts';

type SpecProject = {
  readonly folder: string;
  readonly fileNames: string[];
  readonly options: CompilerOptions;
};

type SpecLookup = {
  readonly edges: FileEdges[];
  readonly checkedAt: number;
};

const SPEC_CONFIG = 'tsconfig.spec.json';

const SOURCE_FILE = /(?<!\.d)\.[cm]?[jt]sx?$/;

/** An editor keeps the rule loaded, so the specs are read again after this time. */
const STALE_AFTER_MS = 10_000;

const lookups = new Map<string, SpecLookup>();

const isSource = (fileName: string): boolean => SOURCE_FILE.test(fileName);

const specProject = (configFilePath: string): SpecProject | undefined => {
  const folder = dirname(configFilePath);
  const path = `${folder}/${SPEC_CONFIG}`;
  const hasSpecs = sys.fileExists(path);

  if (!hasSpecs || path === configFilePath) return undefined;

  const config = readJsonConfigFile(path, (file) => sys.readFile(file));
  const parsed = parseJsonSourceFileConfigFileContent(config, sys, folder, undefined, path);
  const project: SpecProject = { folder, fileNames: parsed.fileNames.filter(isSource), options: parsed.options };

  return project;
};

/** The file from `program` or `filesRead`. Any other source file below `folder` is read from disk and added to `filesRead`. */
const sourceFileOf = (
  fileName: string,
  program: Program,
  folder: string,
  filesRead: Map<string, SourceFile>
): SourceFile | undefined => {
  const known = program.getSourceFile(fileName) ?? filesRead.get(fileName);
  const isBelowFolder = fileName.startsWith(`${folder}/`);
  const isReadable = isSource(fileName);
  const isOwn = isBelowFolder && isReadable;

  if (known !== undefined || !isOwn) return known;

  const text = sys.readFile(fileName);

  if (text === undefined) return undefined;

  const sourceFile = createSourceFile(fileName, text, ScriptTarget.Latest, true);

  filesRead.set(fileName, sourceFile);

  return sourceFile;
};

/** Reads the files of `project` that `program` leaves out, and the files below its folder that they import. */
const readSpecEdges = (program: Program, project: SpecProject | undefined): FileEdges[] => {
  if (!project) return [];

  const { folder, fileNames, options } = project;
  const cache = createModuleResolutionCache(folder, (name) => name, options);
  const read = new Map<string, SourceFile>();
  const isExternal: IsExternalFile = (sourceFile) => program.isSourceFileFromExternalLibrary(sourceFile);

  const onDisk: DiskResolver = (specifier) => {
    const { fileName: containingFile } = specifier.getSourceFile();
    const { resolvedModule } = resolveModuleName(specifier.text, containingFile, options, sys, cache);
    const isPackage = resolvedModule?.isExternalLibraryImport ?? true;

    if (resolvedModule === undefined || isPackage) return undefined;

    return sourceFileOf(resolvedModule.resolvedFileName, program, folder, read);
  };

  for (const fileName of fileNames) {
    sourceFileOf(fileName, program, folder, read);
  }

  const edges: FileEdges[] = [];

  // Resolving an import adds the imported file to `read`, so this loop reaches it too.
  for (const sourceFile of read.values()) {
    edges.push(moduleEdges(sourceFile, { isExternal, onDisk }));
  }

  return edges;
};

/**
 * Edges of the specs and their stubs, which a `tsconfig.lib.json` leaves out of its program: an export that only they
 * import is in use. They are the files of the `tsconfig.spec.json` beside the tsconfig of `program`.
 */
export const specEdges = (program: Program): FileEdges[] => {
  const { configFilePath } = program.getCompilerOptions();

  if (typeof configFilePath !== 'string') return [];

  const now = Date.now();
  const cached = lookups.get(configFilePath);
  const isFresh = cached !== undefined && now - cached.checkedAt <= STALE_AFTER_MS;

  if (isFresh) return cached.edges;

  const project = specProject(configFilePath);
  const edges = readSpecEdges(program, project);

  lookups.set(configFilePath, { edges, checkedAt: now });

  return edges;
};
