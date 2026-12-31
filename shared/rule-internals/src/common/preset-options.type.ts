export type SyntaxRestriction = {
  readonly selector: string;
  readonly message: string;
};

export type GlobalRestriction = {
  readonly name: string;
  readonly message: string;
};

export type TypeRestriction = {
  readonly message: string;
};

export type LayerSelector = {
  readonly type?: string;
  readonly isUnknown?: boolean;
};

export type CategorySelector = {
  readonly categories: string;
};

export type BoundarySelector = {
  readonly element?: LayerSelector;
  readonly file?: CategorySelector;
};

export type BoundaryTarget = {
  readonly to: BoundarySelector;
};

export type BoundaryPolicy = {
  readonly from: BoundarySelector;
  readonly allow?: BoundaryTarget[];
  readonly disallow?: BoundaryTarget[];
};

export type AssertionOptions = {
  assertFunctionPatterns: string[];
};
