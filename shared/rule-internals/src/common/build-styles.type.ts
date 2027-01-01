export type BuildTarget = {
  readonly name: string;
  readonly settings: Record<string, unknown>;
};

export type ProjectManifest = {
  readonly isLibrary: boolean;
  readonly targets: BuildTarget[];
};

export type BuildStyles = {
  readonly styles: string[];
  readonly includePaths: string[];
};

export type AngularProject = {
  readonly root: string;
  readonly manifest: ProjectManifest;
};

export type AngularWorkspace = {
  readonly root: string;
  readonly projects: AngularProject[];
};

/** The styles and include paths that the build of one project names, as absolute paths that exist. */
export type BuildSettings = {
  readonly isLibrary: boolean;
  readonly styles: string[];
  readonly includePaths: string[];
};

/** The folder of a workspace and the settings of every project in it. */
export type WorkspaceBuild = {
  readonly root: string;
  readonly projects: BuildSettings[];
};
