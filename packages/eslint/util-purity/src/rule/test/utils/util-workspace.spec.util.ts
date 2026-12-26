import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

type UtilWorkspace = {
  readonly root: string;
  readonly dispose: () => void;
};

/** A workspace in a folder named `test`, with one project in `libs/utils`. */
export const utilWorkspace = (): UtilWorkspace => {
  const temporary = mkdtempSync(join(tmpdir(), 'lint-suite-util-files-'));
  const root = join(temporary, 'test');
  const project = join(root, 'libs/utils');

  mkdirSync(project, { recursive: true });
  writeFileSync(join(root, 'nx.json'), '{}');
  writeFileSync(join(project, 'project.json'), '{}');

  const dispose = (): void => {
    rmSync(temporary, { force: true, recursive: true });
  };
  const workspace: UtilWorkspace = { root, dispose };

  return workspace;
};
