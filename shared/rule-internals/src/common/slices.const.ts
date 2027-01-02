/** A folder that holds one of these is a slice. */
export const LAYER_FOLDERS: string[] = ['feature', 'domain-logic', 'data-access', 'ui'];

export const SHELL_FOLDER = 'shell';

export const LIBRARY_CONTAINER = '/src/lib/';

export const SCRIPT_FILE = /\.[cm]?[jt]sx?$/;

/** Never slices: the layers of an app without slices, its `app` folder, and folders that exist to be used by every slice. */
export const SHARED_FOLDERS: string[] = [
  ...LAYER_FOLDERS,
  SHELL_FOLDER,
  'app',
  'common',
  'config',
  'configs',
  'core',
  'e2e',
  'shared',
  'test',
  'testing',
  'tests',
  'utils'
];
