import { LAYER_FETCH } from '@lint-suite/rule-internals/common/layer-fetch.const.ts';
import { TYPESCRIPT_RESTRICTIONS } from '@lint-suite/rule-internals/common/restricted-syntax.const.ts';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { recommended } from '../eslint.ts';
import { boundaries } from './boundaries.ts';
import { ENVIRONMENT_IMPORTS, LAYER_IMPORTS, PROCESS_ENV } from './layer-restrictions.const.ts';
import { TYPESCRIPT_FILES } from './test/common/typescript-files.const.ts';
import { calculatedConfig } from './test/utils/calculated-config.spec.util.ts';
import { reportedRuleIds } from './test/utils/reported-rule-ids.spec.util.ts';
import { ruleIdsPerFolder } from './test/utils/rule-ids-per-folder.spec.util.ts';

const IMPORTS_ID = '@typescript-eslint/no-restricted-imports';
const FETCH_ID = 'no-restricted-globals';
const ENV_ID = 'no-restricted-properties';
const LAYER_IDS = new Set<string | null>([IMPORTS_ID, FETCH_ID, ENV_ID]);

const folderConfig = [...boundaries, TYPESCRIPT_FILES];

const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: folderConfig });

const recommendedEslint = new ESLint({ overrideConfigFile: true, overrideConfig: recommended });

const layerIds = async (code: string, filePath: string): Promise<(string | null)[]> => {
  const ruleIds = await reportedRuleIds(eslint, code, filePath);

  return ruleIds.filter((ruleId) => LAYER_IDS.has(ruleId));
};

const recommendedRule = async (filePath: string, ruleId: string): Promise<unknown> => {
  const config = await calculatedConfig(recommendedEslint, filePath);

  return config.rules?.[ruleId];
};

const OUTSIDE_IMPORTS = [
  "import { HttpClient } from '@angular/common/http';",
  "import { HttpBackend } from '@angular/common/http';",
  "import { httpResource } from '@angular/common/http';",
  "import { HttpClient, type HttpErrorResponse } from '@angular/common/http';",
  "import { readFileSync } from 'node:fs';",
  "import fs from 'fs';",
  "import { readFile } from 'node:fs/promises';",
  "import { readFile } from 'fs/promises';",
  "import { request } from 'node:http';",
  "import { request } from 'http';",
  "import { request } from 'node:https';",
  "import { request } from 'https';",
  "import { DatabaseSync } from 'node:sqlite';",
  "import { DatabaseSync } from 'sqlite';"
];

const HARMLESS_IMPORTS = [
  "import type { HttpClient } from '@angular/common/http';",
  "import { type HttpClient } from '@angular/common/http';",
  "import { HttpErrorResponse } from '@angular/common/http';",
  "import { provideHttpClient } from '@angular/common/http';",
  "import type { Stats } from 'node:fs';",
  "import { join } from 'node:path';"
];

const PURE_FILES = [
  'src/domain-logic/orders.ts',
  'src/feature/orders.ts',
  'src/ui/orders.ts',
  'src/utils/orders.ts',
  'src/common/orders.ts',
  'libs/shop/src/app/orders/domain-logic/load/orders.ts'
];

const OUTSIDE_FILES = [
  'src/data-access/orders.ts',
  'src/feature/data-access/orders.ts',
  'src/common/config/orders.ts',
  'src/common/configs/orders.ts',
  'src/utils/orders.spec.ts',
  'src/utils/orders.test.ts',
  'src/ui/orders.stories.ts',
  'src/test/utils/orders.ts',
  'src/utils/testing/orders.ts',
  'src/orders.ts',
  'libs/common/scripts/orders.ts',
  'ui/orders.ts'
];

const ENV_FILES = [
  'src/domain-logic/orders.ts',
  'src/feature/orders.ts',
  'src/ui/orders.ts',
  'src/data-access/orders.ts',
  'src/feature/utils/orders.ts',
  'src/orders/domain-logic/common/orders.ts'
];

const ENV_READERS = [
  'src/common/env.schema.ts',
  'src/feature/config/orders.ts',
  'src/feature/configs/orders.ts',
  'src/utils/orders.spec.ts',
  'src/test/utils/orders.ts',
  'src/feature/vitest.config.ts',
  'src/utils/orders.ts',
  'src/common/orders.ts',
  'src/main.ts',
  'vite.config.ts'
];

const ENV_IMPORTS = [
  "import { env } from 'node:process';",
  "import { env as settings } from 'process';",
  "import { cwd, env } from 'node:process';"
];

const ENV_FREE_IMPORTS = ["import { cwd } from 'node:process';", "import { env } from './config/env';"];

describe('boundaries, the outside world', () => {
  it.each(OUTSIDE_IMPORTS)('reports %s in a layer that only computes', async (code) => {
    const ruleIds = await layerIds(code, 'src/domain-logic/orders.ts');

    expect(ruleIds).toStrictEqual([IMPORTS_ID]);
  });

  it.each(HARMLESS_IMPORTS)('accepts %s', async (code) => {
    const ruleIds = await layerIds(code, 'src/domain-logic/orders.ts');

    expect(ruleIds).toStrictEqual([]);
  });

  it.each(PURE_FILES)('reports an import and a fetch in %s', async (filePath) => {
    const code = "import { readFileSync } from 'node:fs';\nfetch('/orders');";
    const ruleIds = await layerIds(code, filePath);

    expect(ruleIds).toStrictEqual([IMPORTS_ID, FETCH_ID]);
  });

  it.each(OUTSIDE_FILES)('accepts both in %s', async (filePath) => {
    const code = "import { readFileSync } from 'node:fs';\nfetch('/orders');";
    const ruleIds = await layerIds(code, filePath);

    expect(ruleIds).toStrictEqual([]);
  });

  it.each(["globalThis.fetch('/orders');", "window.fetch('/orders');"])('reports %s', async (code) => {
    const ruleIds = await layerIds(code, 'src/feature/orders.ts');

    expect(ruleIds).toStrictEqual([FETCH_ID]);
  });

  it.each(['const load = (fetch: () => void): void => fetch();', 'type Load = typeof fetch;', 'service.fetch();'])(
    'accepts %s, which does not call the global',
    async (code) => {
      const ruleIds = await layerIds(code, 'src/feature/orders.ts');

      expect(ruleIds).toStrictEqual([]);
    }
  );
});

describe('boundaries, process.env', () => {
  it.each(ENV_FILES)('reports process.env in %s', async (filePath) => {
    const ruleIds = await layerIds('export const key = process.env.KEY;', filePath);

    expect(ruleIds).toStrictEqual([ENV_ID]);
  });

  it('reports a destructured env', async () => {
    const ruleIds = await layerIds('const { env } = process;', 'src/feature/orders.ts');

    expect(ruleIds).toStrictEqual([ENV_ID]);
  });

  it.each(ENV_READERS)('accepts process.env in %s', async (filePath) => {
    const ruleIds = await layerIds('export const key = process.env.KEY;', filePath);

    expect(ruleIds).toStrictEqual([]);
  });

  it.each(ENV_IMPORTS)('reports %s in each layer', async (code) => {
    const fromFeature = await layerIds(code, 'src/feature/orders.ts');
    const fromDataAccess = await layerIds(code, 'src/data-access/orders.ts');

    expect([fromFeature, fromDataAccess]).toStrictEqual([[IMPORTS_ID], [IMPORTS_ID]]);
  });

  it.each(ENV_READERS)('accepts an imported env in %s', async (filePath) => {
    const ruleIds = await layerIds("import { env } from 'node:process';", filePath);

    expect(ruleIds).toStrictEqual([]);
  });

  it.each(ENV_FREE_IMPORTS)('accepts %s', async (code) => {
    const ruleIds = await layerIds(code, 'src/feature/orders.ts');

    expect(ruleIds).toStrictEqual([]);
  });

  it.each(['src/feature/env.schema.ts', 'src/feature/vite.config.ts'])('still reports node:fs in %s', async (filePath) => {
    const ruleIds = await layerIds("import { readFileSync } from 'node:fs';", filePath);

    expect(ruleIds).toStrictEqual([IMPORTS_ID]);
  });

  it('accepts another member of process', async () => {
    const ruleIds = await layerIds('export const folder = process.cwd();', 'src/feature/orders.ts');

    expect(ruleIds).toStrictEqual([]);
  });
});

describe('boundaries, folder of the config', () => {
  const code = "import 'node:fs';\nfetch('/orders');\nexport const key = process.env.KEY;";

  it.each(['testing', 'config', 'data-access'])(
    'reports the same in a project named %s from the root and from the project',
    async (project) => {
      const [fromRoot, fromProject] = await ruleIdsPerFolder(folderConfig, code, `libs/${project}`, 'src/ui/orders.ts');

      expect([fromRoot, fromProject]).toStrictEqual([
        [IMPORTS_ID, FETCH_ID, ENV_ID],
        [IMPORTS_ID, FETCH_ID, ENV_ID]
      ]);
    }
  );
});

describe('recommended, layer files', () => {
  it.each([
    [IMPORTS_ID, [{ paths: [...LAYER_IMPORTS, ...ENVIRONMENT_IMPORTS] }]],
    [FETCH_ID, [LAYER_FETCH]],
    [ENV_ID, [PROCESS_ENV]],
    ['no-restricted-syntax', TYPESCRIPT_RESTRICTIONS]
  ])('keeps every entry of %s', async (ruleId, options) => {
    const rule = await recommendedRule('src/feature/orders.ts', ruleId);

    expect(rule).toStrictEqual([2, ...options]);
  });
});
