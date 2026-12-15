import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import ts from 'typescript';

import {
  declarationPath,
  rewrittenDeclaration
} from './build-package-declaration-path.ts';
import { ownPrivateSources } from './build-package-private-sources.ts';
import type {
  BuildPackageContext,
  PackageDependencyMap
} from './common/build-package.type.ts';

const umbrellaPaths = (context: BuildPackageContext): ts.MapLike<string[]> => {
  const runtimeDependencies = context.manifest.dependencies ?? {};
  const peerDependencies = context.manifest.peerDependencies ?? {};
  const dependencies: PackageDependencyMap = {
    ...runtimeDependencies,
    ...peerDependencies
  };
  const paths: ts.MapLike<string[]> = {};

  for (const name of Object.keys(dependencies)) {
    const isWorkspacePackage = name.startsWith('@lint-suite/');

    if (!isWorkspacePackage) continue;

    const dependencyRoot = context.publicPackageRoots[name];

    if (!dependencyRoot) throw new Error(`Private dependency leaked: ${name}`);

    paths[name] = [resolve('dist', dependencyRoot, 'index.d.ts')];
  }

  return paths;
};

const declarationCompilerOptions = (
  context: BuildPackageContext,
  parsed: ts.ParsedCommandLine
): ts.CompilerOptions => {
  const packageOptions: ts.CompilerOptions = {
    ...parsed.options,
    composite: false,
    customConditions: ['development'],
    declaration: true,
    declarationMap: false,
    emitDeclarationOnly: true,
    incremental: false,
    noEmit: false,
    outDir: context.outputRoot,
    rootDir: context.workspaceRoot
  };

  if (!context.isUmbrella) return packageOptions;

  const paths = umbrellaPaths(context);
  const umbrellaOptions: ts.CompilerOptions = {
    ...packageOptions,
    customConditions: [],
    paths
  };

  return umbrellaOptions;
};

const parsedPackageConfig = (
  context: BuildPackageContext
): ts.ParsedCommandLine => {
  const configPath = resolve(context.packageRoot, 'tsconfig.lib.json');
  const readSource = (path: string): string | undefined =>
    ts.sys.readFile(path);
  const config = ts.readConfigFile(configPath, readSource);

  if (config.error) {
    const message = ts.flattenDiagnosticMessageText(
      config.error.messageText,
      '\n'
    );

    throw new Error(message);
  }

  const configDirectory = dirname(configPath);
  const parsed = ts.parseJsonConfigFileContent(
    config.config,
    ts.sys,
    configDirectory
  );

  return parsed;
};

const declarationProgram = (context: BuildPackageContext): ts.Program => {
  const parsed = parsedPackageConfig(context);
  const options = declarationCompilerOptions(context, parsed);
  const ambientDeclarations = parsed.fileNames.filter((file): boolean =>
    file.endsWith('.d.ts')
  );
  const roots = [...context.entryPoints, ...ambientDeclarations];
  const resolvedProgram = ts.createProgram(roots, options);
  const sources = ownPrivateSources(
    resolvedProgram,
    context.sourceRoot,
    context.privateRoot
  );

  if (sources.length === 0) return resolvedProgram;

  const program = ts.createProgram(
    [...roots, ...sources],
    options,
    undefined,
    resolvedProgram
  );

  return program;
};

const reportedPreEmitErrors = (
  context: BuildPackageContext,
  program: ts.Program
): boolean => {
  const diagnostics = ts.getPreEmitDiagnostics(program);

  if (diagnostics.length === 0) return false;

  const host: ts.FormatDiagnosticsHost = {
    getCanonicalFileName: (file): string => file,
    getCurrentDirectory: (): string => context.workspaceRoot,
    getNewLine: (): string => '\n'
  };
  const formatted = ts.formatDiagnosticsWithColorAndContext(diagnostics, host);

  console.error(formatted);
  process.exitCode = 1;

  return true;
};

const writeDeclarationFile = async (
  destination: string,
  text: string
): Promise<void> => {
  const directory = dirname(destination);

  await mkdir(directory, { recursive: true });
  await writeFile(destination, text);
};

export const emitPackageDeclarations = async (
  context: BuildPackageContext
): Promise<boolean> => {
  const program = declarationProgram(context);
  const hasPreEmitErrors = reportedPreEmitErrors(context, program);

  if (hasPreEmitErrors) return false;

  const pending: Promise<void>[] = [];
  const writeDeclaration: ts.WriteFileCallback = (...emitted): void => {
    const [fileName, text, , , sourceFiles] = emitted;
    const source = sourceFiles?.[0];
    const isDeclaration = fileName.endsWith('.d.ts');

    if (!source || !isDeclaration) return;

    const destination = declarationPath(context, source.fileName);
    const rewritten = rewrittenDeclaration(
      context,
      destination,
      fileName,
      text
    );
    const write = writeDeclarationFile(destination, rewritten);

    pending.push(write);
  };

  program.emit(undefined, writeDeclaration);
  await Promise.all(pending);

  return true;
};
