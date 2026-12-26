export type RestrictedModule = {
  readonly name: string;
  readonly message: string;
  readonly allowTypeImports: boolean;
};

export type RestrictedPattern = {
  readonly regex: string;
  readonly message: string;
  readonly allowTypeImports: boolean;
};
