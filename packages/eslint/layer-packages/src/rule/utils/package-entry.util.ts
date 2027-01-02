import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';

import type { FilePlace, PackageEntry } from '../common/layer-packages.type.ts';
import { quotedList } from './quoted-list.util.ts';

/** A file must satisfy `layers` and `files`. A file in no layer folder satisfies every `layers`. */
export const isAllowedIn = (entry: PackageEntry, place: FilePlace): boolean => {
  const { files, layers } = entry;
  const { layer, path } = place;

  if (layers !== undefined && layer !== null) {
    const isInLayer = layers.includes(layer);

    if (!isInLayer) return false;
  }

  if (files === undefined) return true;

  const matchesFile = compileGlobs(files);

  return matchesFile(path);
};

const layerPlaces = (layers: string[]): string => {
  if (layers.length === 0) return 'outside the layer folders';

  const folders = layers.map((layer) => `${layer}/`);
  const list = quotedList(folders, 'or');

  return `in ${list}`;
};

/** Where the names of the entry are allowed, for a sentence such as `'Router' is allowed only in 'feature/'.` */
export const allowedPlaces = (entry: PackageEntry): string => {
  const { files, layers } = entry;
  const places: string[] = [];

  if (layers) {
    const layerText = layerPlaces(layers);

    places.push(layerText);
  }

  if (files) {
    const globs = quotedList(files, 'or');

    places.push(`in files that match ${globs}`);
  }

  return places.join(' and there ');
};
