type NestedObjectValueOptions = { readonly configFiles: string[] };

export type Options = [NestedObjectValueOptions];

export type MessageIds = 'nestedValue';

export type MessageData = {
  readonly key: string;
  readonly name: string;
  readonly code: string;
};
