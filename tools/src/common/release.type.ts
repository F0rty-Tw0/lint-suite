import type { NxJsonConfiguration } from '@nx/devkit';
import type { ReleaseClient } from 'nx/release';

export type ReleaseBump = 'patch' | 'minor' | 'major';

export type ReleaseProject = {
  readonly initial: boolean;
  readonly legacyBaseline: string | undefined;
  readonly name: string;
  readonly version: string;
};

type ReleaseConfiguration = NonNullable<NxJsonConfiguration['release']>;

export type ChangelogConfiguration = NonNullable<
  ReleaseConfiguration['changelog']
>;

export type ProjectChangelogConfiguration = NonNullable<
  ChangelogConfiguration['projectChangelogs']
>;

export type VersionConfiguration = NonNullable<ReleaseConfiguration['version']>;

type VersionResult = Awaited<ReturnType<ReleaseClient['releaseVersion']>>;

export type VersionData = VersionResult['projectsVersionData'];
