import { join } from 'node:path';

import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';

type UtilWorkspace = {
  readonly root: string;
  readonly dispose: () => void;
};

/** A workspace in a folder named `test`, with one project in `libs/utils`. */
export const utilWorkspace = (): UtilWorkspace => {
  const { directory, dispose } = writeTempWorkspace({
    'test/nx.json': '{}',
    'test/libs/utils/project.json': '{}'
  });
  const root = join(directory, 'test');
  const workspace: UtilWorkspace = { root, dispose };

  return workspace;
};
