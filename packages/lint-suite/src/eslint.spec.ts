import type { Config } from 'eslint/config';
import { defineConfig } from 'eslint/config';
import { describe, expect, it } from 'vitest';

import * as presets from './eslint.ts';

const PRESETS: [string, Config[]][] = Object.entries(presets);

describe('FEATURE: exported presets', () => {
  describe('GIVEN a config object that extends one preset', () => {
    it.each(PRESETS)('WHEN %s is extended for some files THEN it resolves', (_name, preset) => {
      const resolved = defineConfig({ files: ['apps/**'], extends: [preset] });

      expect(resolved.length).toBeGreaterThanOrEqual(preset.length);
    });
  });
});
