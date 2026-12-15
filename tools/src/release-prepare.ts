import { ReleaseClient } from 'nx/release';

import type {
  ReleaseBump,
  ReleaseProject,
  VersionConfiguration,
  VersionData
} from './common/release.type.ts';
import { readReleaseProjects } from './release-projects.ts';

type VersionOptions = {
  readonly deleteVersionPlans: boolean;
  readonly dryRun: boolean;
  readonly gitCommit: boolean;
  readonly gitPush: boolean;
  readonly gitTag: boolean;
  readonly stageChanges: boolean;
};

const NO_VERSION_DATA: VersionData = {};

const sharedInitialVersion = (
  initialProjects: ReleaseProject[]
): string | undefined => {
  const initialVersion = initialProjects[0]?.version;
  const mismatchedInitialProject = initialProjects.find(
    ({ version }) => version !== initialVersion
  );

  if (mismatchedInitialProject) {
    throw new Error(
      'Initial release projects must share their on-disk version.'
    );
  }

  return initialVersion;
};

const sharedLegacyBaseline = (
  releaseProjects: ReleaseProject[]
): string | undefined => {
  const baselines = releaseProjects.map(({ legacyBaseline }) => legacyBaseline);
  const legacyBaselines = baselines.filter(
    (baseline): baseline is string => baseline !== undefined
  );
  const legacyBaseline = legacyBaselines[0];
  const differingLegacyBaseline = legacyBaselines.find(
    (baseline) => baseline !== legacyBaseline
  );

  if (differingLegacyBaseline) {
    throw new Error(
      'Selected projects have incompatible legacy tag baselines.'
    );
  }

  return legacyBaseline;
};

const initialVersionData = async (
  initialProjects: ReleaseProject[],
  initialVersion: string | undefined,
  versionOptions: VersionOptions
): Promise<VersionData> => {
  if (initialVersion === undefined) return NO_VERSION_DATA;

  const version: VersionConfiguration = { updateDependents: 'never' };
  const initialClient = new ReleaseClient({ version });
  const initialResult = await initialClient.releaseVersion({
    ...versionOptions,
    firstRelease: true,
    projects: initialProjects.map(({ name }) => name),
    specifier: initialVersion
  });

  return initialResult.projectsVersionData;
};

const releasedVersionData = async (
  releaseClient: ReleaseClient,
  releasedProjects: ReleaseProject[],
  bump: ReleaseBump,
  versionOptions: VersionOptions
): Promise<VersionData> => {
  if (releasedProjects.length === 0) return NO_VERSION_DATA;

  const releasedResult = await releaseClient.releaseVersion({
    ...versionOptions,
    firstRelease: false,
    projects: releasedProjects.map(({ name }) => name),
    specifier: bump
  });

  return releasedResult.projectsVersionData;
};

export const prepareRelease = async (
  projects: string[],
  bump: ReleaseBump,
  dryRun: boolean
): Promise<void> => {
  if (projects.length === 0) return;

  const releaseProjects = await readReleaseProjects(projects);
  const initialProjects = releaseProjects.filter(({ initial }) => initial);
  const releasedProjects = releaseProjects.filter(({ initial }) => !initial);

  const initialVersion = sharedInitialVersion(initialProjects);
  const legacyBaseline = sharedLegacyBaseline(releaseProjects);
  const versionOptions: VersionOptions = {
    deleteVersionPlans: false,
    dryRun,
    gitCommit: false,
    gitPush: false,
    gitTag: false,
    stageChanges: true
  };
  const changelogOptions = {
    createRelease: false as const,
    dryRun,
    firstRelease: false,
    from: legacyBaseline ?? '',
    gitCommit: true,
    gitPush: false,
    gitTag: true,
    projects,
    stageChanges: false
  };
  const releaseClient = new ReleaseClient({});
  const initialData = await initialVersionData(
    initialProjects,
    initialVersion,
    versionOptions
  );
  const releasedData = await releasedVersionData(
    releaseClient,
    releasedProjects,
    bump,
    versionOptions
  );
  const versionData = { ...initialData, ...releasedData };

  await releaseClient.releaseChangelog({ ...changelogOptions, versionData });
};
