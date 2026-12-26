export type Layer = 'feature' | 'ui' | 'domain-logic' | 'data-access' | 'utils' | 'common';

export type FileKinds = Readonly<Record<string, Layer[]>>;

type FileKindPlacementOptions = { readonly kinds: FileKinds };

export type Options = [FileKindPlacementOptions];

export type MessageIds = 'misplacedFileKind';

export type FileKind = {
  readonly name: string;
  readonly layers: Layer[];
};
