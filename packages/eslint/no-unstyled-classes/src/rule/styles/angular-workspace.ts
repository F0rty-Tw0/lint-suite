import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import type { AngularProject, AngularWorkspace } from '../common/no-unstyled-classes.type.ts';
import { projectManifest } from '../utils/project-manifest.util.ts';
import { isRecord, recordEntries } from '../utils/record.util.ts';
import { readJson } from './json-file.ts';

const ANGULAR_FILE = 'angular.json';
const TARGET_FIELDS = ['architect', 'targets'];

const projectsIn = (root: string): AngularProject[] => {
  const content = readJson(join(root, ANGULAR_FILE));

  if (!isRecord(content)) return [];

  const projects: AngularProject[] = [];

  for (const [, entry] of recordEntries(content['projects'])) {
    const { root: folder } = entry;

    if (typeof folder !== 'string') continue;

    projects.push({ root: resolve(root, folder), manifest: projectManifest(entry, TARGET_FIELDS) });
  }

  return projects;
};

/** The projects of the nearest `angular.json` at or above `directory`. */
export const angularWorkspace = (directory: string): AngularWorkspace | undefined => {
  const isRoot = existsSync(join(directory, ANGULAR_FILE));

  if (isRoot) {
    const workspace: AngularWorkspace = { root: directory, projects: projectsIn(directory) };

    return workspace;
  }

  const parent = dirname(directory);

  if (parent === directory) return undefined;

  return angularWorkspace(parent);
};
