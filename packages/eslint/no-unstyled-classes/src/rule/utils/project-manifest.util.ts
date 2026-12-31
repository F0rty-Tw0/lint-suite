import type { BuildTarget, ProjectManifest } from '../common/no-unstyled-classes.type.ts';
import { isRecord, recordEntries } from './record.util.ts';

const NO_PROJECT: ProjectManifest = { isLibrary: false, targets: [] };

const targetsOf = (value: unknown): BuildTarget[] => {
  const targets: BuildTarget[] = [];

  for (const [name, settings] of recordEntries(value)) targets.push({ name, settings });

  return targets;
};

/**
 * What a `project.json`, the `nx` field of a `package.json` or an entry of an `angular.json` says about its project.
 * `targetFields` names the fields that hold its targets.
 */
export const projectManifest = (project: unknown, targetFields: string[]): ProjectManifest => {
  if (!isRecord(project)) return NO_PROJECT;

  const isLibrary = project['projectType'] === 'library';
  const targets = targetFields.flatMap((field) => targetsOf(project[field]));
  const manifest: ProjectManifest = { isLibrary, targets };

  return manifest;
};
