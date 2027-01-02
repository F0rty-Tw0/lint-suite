import { basename, dirname } from 'node:path';

import type { FolderComponent } from '@lint-suite/rule-internals/common/class-usage.type.ts';
import { TEST_CODE_PATH } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { componentsIn } from '@lint-suite/rule-internals/folder-components.ts';

import { componentNameOf } from './utils/component-name.util.ts';

/** Whether another file in the folder of `file`, and not a test, holds a component with a template or style file that has its name. */
export const hasSiblingComponent = (file: string): boolean => {
  const ownName = basename(file);

  const isSibling = ({ path, descriptor }: FolderComponent): boolean => {
    const name = basename(path);
    const isTest = TEST_CODE_PATH.test(name);

    if (isTest || name === ownName) return false;

    const { templateUrl, styleUrls } = descriptor;
    const urls = [templateUrl, ...styleUrls];
    const componentName = componentNameOf(name);

    return urls.some((url) => url !== null && componentNameOf(url) === componentName);
  };

  return componentsIn(dirname(file)).some(isSibling);
};
