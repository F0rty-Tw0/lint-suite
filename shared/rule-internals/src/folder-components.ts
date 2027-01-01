import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import type { FolderComponent } from './common/class-usage.type.ts';
import { componentMetadata } from './component-metadata.ts';

type FolderListing = {
  readonly files: string[];
  readonly version: string;
};

const MODULE_EXTENSION = /\.ts$/iu;

const listings = new Map<string, FolderListing>();

const listedModules = (directory: string): string[] => {
  const stats = statSync(directory, { bigint: true });
  const version = `${stats.mtimeNs}`;
  const cached = listings.get(directory);

  if (cached?.version === version) return cached.files;

  const files = readdirSync(directory).filter((file) => MODULE_EXTENSION.test(file));
  const fresh: FolderListing = { files, version };

  listings.set(directory, fresh);

  return files;
};

const modulesIn = (directory: string): string[] => {
  try {
    return listedModules(directory);
  } catch {
    return [];
  }
};

/** Every `@Component` of every `.ts` file directly in `directory`; nothing when it cannot be read. */
export const componentsIn = (directory: string): FolderComponent[] => {
  const components: FolderComponent[] = [];

  for (const file of modulesIn(directory)) {
    const path = join(directory, file);

    for (const descriptor of componentMetadata(path)) components.push({ path, descriptor });
  }

  return components;
};
