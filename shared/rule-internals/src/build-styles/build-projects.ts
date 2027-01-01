import { basename, dirname, join, resolve } from 'node:path';

import type { AngularWorkspace, BuildSettings } from '../common/build-styles.type.ts';
import { PROJECT_FILES } from '../file-path.ts';
import { readJsonc } from '../json-file.ts';
import { timedCache } from '../timed-cache.ts';
import { gitFiles, walkFiles } from '../workspace-files.ts';
import { buildSettings } from './build-settings.ts';

type CachedWorkspace = {
  readonly folders: string[];
  /** By the folder of the `angular.json`, because one workspace can hold several. */
  readonly projects: Map<string | undefined, BuildSettings[]>;
};

const projectFolders = (workspace: string): string[] => {
  const files = gitFiles(workspace) ?? walkFiles(workspace);
  const manifests = files.filter((file) => PROJECT_FILES.includes(basename(file)));

  return manifests.map((file) => dirname(resolve(workspace, file)));
};

const readWorkspace = (workspace: string): CachedWorkspace => {
  const fresh: CachedWorkspace = { folders: projectFolders(workspace), projects: new Map() };

  return fresh;
};

const cachedWorkspace = timedCache(readWorkspace);

/**
 * The settings of every project below `workspace` and in `angular`, sorted by folder. Lists the files and reads the settings at
 * most once in `STALE_AFTER_MS`.
 */
export const buildProjects = (workspace: string, angular?: AngularWorkspace): BuildSettings[] => {
  const { folders, projects } = cachedWorkspace(workspace);
  const known = projects.get(angular?.root);

  if (known !== undefined) return known;

  const angularFolders = angular?.projects.map(({ root }) => root) ?? [];
  const unique = new Set([...folders, ...angularFolders]);
  const sorted = Array.from(unique).toSorted();
  const nxJson = readJsonc(join(workspace, 'nx.json'));
  const settings = sorted.map((folder) => buildSettings(folder, workspace, nxJson, angular));

  projects.set(angular?.root, settings);

  return settings;
};
