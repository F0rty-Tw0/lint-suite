import { basename, dirname } from 'node:path';

import type { FolderComponent } from '@lint-suite/rule-internals/common/class-usage.type.ts';
import { TEST_CODE_PATH } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { componentsIn } from '@lint-suite/rule-internals/folder-components.ts';

/** Whether another file in the folder of `file`, and not a test, holds a component with a template or style file of its own. */
export const hasSiblingComponent = (file: string): boolean => {
  const ownName = basename(file);

  const isSibling = ({ path, descriptor }: FolderComponent): boolean => {
    const name = basename(path);
    const isTest = TEST_CODE_PATH.test(name);

    if (isTest || name === ownName) return false;

    return descriptor.templateUrl !== null || descriptor.styleUrls.length > 0;
  };

  return componentsIn(dirname(file)).some(isSibling);
};
