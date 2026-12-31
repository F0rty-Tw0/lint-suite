import { basename, dirname, resolve } from 'node:path';

import { gitFiles, walkFiles } from '@lint-suite/rule-internals/workspace-files.ts';

import { STALE_AFTER_MS } from '../common/no-unstyled-classes.const.ts';
import type { AngularWorkspace, BuildSettings } from '../common/no-unstyled-classes.type.ts';
import { buildSettings } from './build-settings.ts';

type CachedWorkspace = {
  readonly folders: string[];
  /** By the folder of the `angular.json`, because one workspace can hold several. */
  readonly projects: Map<string | undefined, BuildSettings[]>;
  readonly readAt: number;
};

const MANIFEST_NAMES = ['project.json', 'package.json'];

const workspaces = new Map<string, CachedWorkspace>();

const projectFolders = (workspace: string): string[] => {
  const files = gitFiles(workspace) ?? walkFiles(workspace);
  const manifests = files.filter((file) => MANIFEST_NAMES.includes(basename(file)));

  return manifests.map((file) => dirname(resolve(workspace, file)));
};

const cachedWorkspace = (workspace: string): CachedWorkspace => {
  const now = Date.now();
  const cached = workspaces.get(workspace);
  const isFresh = cached !== undefined && now - cached.readAt <= STALE_AFTER_MS;

  if (isFresh) return cached;

  const fresh: CachedWorkspace = { folders: projectFolders(workspace), projects: new Map(), readAt: now };

  workspaces.set(workspace, fresh);

  return fresh;
};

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
  const settings = sorted.map((folder) => buildSettings(folder, workspace, angular));

  projects.set(angular?.root, settings);

  return settings;
};
