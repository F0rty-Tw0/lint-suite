import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join } from 'node:path';

import type { LayerCase } from '../common/layer-imports.type.ts';

const BARREL_FOLDERS = ['src', 'stubs'];

const importLine = (target: string): string => {
  return `import '${target}';\n`;
};

const writeText = (file: string, text: string): void => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};

const targetFile = ({ file, target }: LayerCase): string => {
  const path = join(dirname(file), target);
  const extension = extname(path);
  const lastFolder = basename(path);
  const isFolder = BARREL_FOLDERS.includes(lastFolder);

  if (isFolder) return join(path, 'index.ts');

  return extension === '.ts' ? path : `${path}.ts`;
};

/** Writes every file and import target of the cases below one workspace root. */
export const writeLayerWorkspace = (cases: LayerCase[]): string => {
  const root = mkdtempSync(join(tmpdir(), 'lint-suite-layers-'));
  const importers = Map.groupBy(cases, (layerCase) => layerCase.file);

  writeText(join(root, 'pnpm-workspace.yaml'), "packages:\n  - 'libs/**'\n");

  for (const layerCase of cases) {
    writeText(join(root, targetFile(layerCase)), 'export {};\n');
  }

  for (const [file, fileCases] of importers) {
    const lines = fileCases.map((layerCase) => importLine(layerCase.target));

    writeText(join(root, file), lines.join(''));
  }

  return root;
};
