import { rmSync } from 'node:fs';
import { join, relative } from 'node:path';

import { ESLint } from 'eslint';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { LAYER_CASES } from './test/common/layer-imports.const.ts';
import type { LayerCase } from './test/common/layer-imports.type.ts';
import { writeLayerWorkspace } from './test/utils/layer-workspace.spec.util.ts';

const LAYER_RULE = 'boundaries/dependencies';
const PROJECTS = ['libs/orders', 'libs/common', 'libs/config', 'libs/testing'];

const workspace = writeLayerWorkspace(LAYER_CASES);

const caseTitle = ({ file, target }: LayerCase): string => {
  return `${file} -> ${target}`;
};

/** Lints `folder` with `folder` as the working directory, as `eslint .` does there. */
const reportedImports = async (folder: string): Promise<string[]> => {
  const cwd = join(workspace, folder);

  vi.resetModules();
  vi.spyOn(process, 'cwd').mockReturnValue(cwd);

  const { boundaries } = await import('./boundaries.ts');
  const eslint = new ESLint({
    cwd,
    overrideConfigFile: true,
    overrideConfig: boundaries
  });
  const results = await eslint.lintFiles(['.']);

  vi.restoreAllMocks();

  return results.flatMap(({ filePath, messages, source }) => {
    const lines = source?.split('\n') ?? [];
    const layerMessages = messages.filter((message) => message.ruleId === LAYER_RULE);
    const file = relative(workspace, filePath);

    return layerMessages.map(({ line }) => {
      const target = lines[line - 1]?.slice("import '".length, -"';".length) ?? '';

      return caseTitle({ file, target, isReported: true });
    });
  });
};

afterAll(() => {
  rmSync(workspace, { force: true, recursive: true });
});

describe('FEATURE: boundaries between layers', () => {
  let fromRoot: string[] = [];
  const fromProjects: string[] = [];

  beforeAll(async () => {
    fromRoot = await reportedImports('.');

    for (const project of PROJECTS) {
      const reported = await reportedImports(project);

      fromProjects.push(...reported);
    }
  });

  describe('GIVEN a run in the workspace root', () => {
    it.each(LAYER_CASES)('WHEN $file imports $target THEN reported is $isReported', (layerCase) => {
      const isReported = fromRoot.includes(caseTitle(layerCase));

      expect(isReported).toBe(layerCase.isReported);
    });
  });

  describe('GIVEN one run in the folder of each project', () => {
    it('WHEN the reports are put together THEN they equal the ones of the root run', () => {
      expect(fromProjects.toSorted()).toStrictEqual(fromRoot.toSorted());
    });
  });
});
