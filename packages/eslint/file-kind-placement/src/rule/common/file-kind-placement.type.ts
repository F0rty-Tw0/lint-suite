export type Layer = 'feature' | 'ui' | 'domain-logic' | 'data-access' | 'utils' | 'common';

export type FileKinds = Readonly<Record<string, Layer[]>>;

type FileKindPlacementOptions = {
  readonly kinds: FileKinds;
  /** Globs of the places that need no layer folder. Without the list, a file in no layer is not reported. */
  readonly filesWithoutLayer?: string[];
};

export type Options = [FileKindPlacementOptions];

export type MessageIds = 'misplacedFileKind' | 'noLayer';

export type FileKind = {
  readonly name: string;
  readonly layers: Layer[];
};
