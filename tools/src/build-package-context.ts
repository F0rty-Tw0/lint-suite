import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { createProjectGraphAsync, readJsonFile } from '@nx/devkit';
import type { NxJsonConfiguration, ProjectGraph } from '@nx/devkit';

import type {
  BuildPackageContext,
  PackageManifest,
  PackageRootsByName
} from './common/build-package.type.ts';

type PublicPackage = {
  readonly manifest: PackageManifest;
  readonly root: string;
};

type RequestedPackage = {
  readonly manifest: PackageManifest;
  readonly publicPackageRoots: PackageRootsByName;
  readonly root: string;
};

const releaseProjectNames = (configuration: NxJsonConfiguration): string[] => {
  const projects = configuration.release?.projects;

  if (!Array.isArray(projects)) {
    throw new Error(
      'Expected nx.json release.projects to list public projects'
    );
  }

  return projects;
};

const subpathEntryName = (subpath: string): string => {
  if (subpath === '.') return 'index';

  return subpath.slice('./'.length);
};

const isEntrySubpath = (subpath: string): boolean => {
  return subpath !== './package.json';
};

export const entryNamesFromExports = (
  exports: Readonly<Record<string, unknown>>
): string[] => {
  const keys = Object.keys(exports);
  const subpaths = keys.filter(isEntrySubpath);
  const entryNames = subpaths.map(subpathEntryName);

  return entryNames;
};

export const packageAssets = (packageRoot: string): string[] => {
  const assets = ['README.md', 'LICENSE', 'CHANGELOG.md'];
  const missingPath = resolve(packageRoot, 'MISSING.md');
  const hasMissing = existsSync(missingPath);

  if (hasMissing) {
    assets.push('MISSING.md');
  }

  return assets;
};

const publicPackage = (
  projectGraph: ProjectGraph,
  projectName: string
): PublicPackage => {
  const project = projectGraph.nodes[projectName];

  if (!project) {
    throw new Error(
      `Public release project is missing from Nx: ${projectName}`
    );
  }

  const { root } = project.data;
  const manifestPath = resolve(root, 'package.json');
  const manifest = readJsonFile<PackageManifest>(manifestPath);

  if (manifest.private) {
    throw new Error(`Public release project is private: ${projectName}`);
  }

  const found: PublicPackage = { manifest, root };

  return found;
};

const requestedPackage = async (
  requestedPath: string
): Promise<RequestedPackage> => {
  const configuration = readJsonFile<NxJsonConfiguration>('nx.json');
  const projectNames = releaseProjectNames(configuration);
  const projectGraph = await createProjectGraphAsync();
  const requestedRoot = resolve(requestedPath);
  const publicPackages = projectNames.map(
    (projectName): PublicPackage => publicPackage(projectGraph, projectName)
  );
  const publicPackageRoots: PackageRootsByName = {};

  for (const { manifest, root } of publicPackages) {
    publicPackageRoots[manifest.name] = root;
  }

  const isRequested = ({ root }: PublicPackage): boolean => {
    const absoluteRoot = resolve(root);

    return absoluteRoot === requestedRoot;
  };
  const requested = publicPackages.find(isRequested);

  if (!requested) {
    throw new Error(`Not a public package root: ${requestedPath}`);
  }

  const found: RequestedPackage = { ...requested, publicPackageRoots };

  return found;
};

export const buildPackageContext = async (
  requestedPath: string
): Promise<BuildPackageContext> => {
  const requested = await requestedPackage(requestedPath);
  const { manifest, publicPackageRoots, root: packageRoot } = requested;
  const isUmbrella = manifest.name === 'lint-suite';

  if (!manifest.exports) {
    throw new Error(`Package has no exports: ${manifest.name}`);
  }

  const entryNames = entryNamesFromExports(manifest.exports);
  const assets = packageAssets(packageRoot);
  const sourceRoot = resolve(packageRoot, 'src');
  const entryPoints = entryNames.map((entryName): string =>
    resolve(sourceRoot, `${entryName}.ts`)
  );
  const context: BuildPackageContext = {
    assets,
    entryPoints,
    isUmbrella,
    manifest,
    outputRoot: resolve('dist', packageRoot),
    packageRoot,
    privateRoot: resolve('shared/rule-internals/src'),
    publicPackageRoots,
    sourceRoot,
    workspaceRoot: process.cwd()
  };

  return context;
};
