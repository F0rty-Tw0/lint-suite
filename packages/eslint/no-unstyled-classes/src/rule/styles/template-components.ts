import { dirname, resolve } from 'node:path';

import type { FolderComponent } from '@lint-suite/rule-internals/common/class-usage.type.ts';
import { componentsIn } from '@lint-suite/rule-internals/folder-components.ts';
import { timedCache } from '@lint-suite/rule-internals/timed-cache.ts';

type ComponentsByTemplate = ReadonlyMap<string, FolderComponent[]>;

const indexByTemplate = (directory: string): ComponentsByTemplate => {
  const byTemplate = new Map<string, FolderComponent[]>();

  for (const component of componentsIn(directory)) {
    const { templateUrl } = component.descriptor;

    if (templateUrl === null) continue;

    const template = resolve(directory, templateUrl);
    const naming = byTemplate.get(template) ?? [];

    naming.push(component);
    byTemplate.set(template, naming);
  }

  return byTemplate;
};

// Without this cache every template would check each `.ts` file of its folder for a change.
const componentsByTemplate = timedCache(indexByTemplate);

/** The components in the folder of the template whose `templateUrl` names it, whatever their files are called. */
export const templateComponents = (templatePath: string): FolderComponent[] => {
  const byTemplate = componentsByTemplate(dirname(templatePath));

  return byTemplate.get(templatePath) ?? [];
};
