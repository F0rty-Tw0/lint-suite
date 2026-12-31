import type { BuildStyles, BuildTarget } from '../common/no-unstyled-classes.type.ts';
import { isRecord, recordEntries } from './record.util.ts';

const stringsIn = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  const items: unknown[] = value;

  return items.filter((item) => typeof item === 'string');
};

const inputOf = (style: unknown): unknown => {
  if (!isRecord(style)) return style;

  return style['input'];
};

const stylesIn = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  const inputs = value.map(inputOf);

  return stringsIn(inputs);
};

const includePathsIn = (options: unknown): string[] => {
  if (!isRecord(options)) return [];

  return stringsIn(options['includePaths']);
};

/** The lists of `parts` as one, without duplicates. */
export const mergedStyles = (parts: BuildStyles[]): BuildStyles => {
  const styles = new Set(parts.flatMap((part) => part.styles));
  const includePaths = new Set(parts.flatMap((part) => part.includePaths));
  const merged: BuildStyles = { styles: [...styles], includePaths: [...includePaths] };

  return merged;
};

/** The `styles` and `includePaths` that a target names in its `options` and `configurations`, as written there. */
export const declaredStyles = ({ settings }: BuildTarget): BuildStyles => {
  const { options, configurations } = settings;
  const configured = recordEntries(configurations).map(([, configuration]) => configuration);
  const candidates = [options, ...configured];
  const blocks = candidates.filter(isRecord);
  const styles = blocks.flatMap((block) => stylesIn(block['styles']));
  const includePaths = blocks.flatMap((block) => includePathsIn(block['stylePreprocessorOptions']));
  const declared: BuildStyles = { styles, includePaths };

  return declared;
};
