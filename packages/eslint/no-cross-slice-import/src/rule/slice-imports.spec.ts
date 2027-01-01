import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { importedSlicesOf } from './slice-imports.ts';

describe('FEATURE: imported slices', () => {
  let container = '';

  beforeEach(() => {
    const root = mkdtempSync(join(tmpdir(), 'lint-suite-slice-imports-'));

    container = `${root.replaceAll('\\', '/')}/`;
    mkdirSync(join(container, 'texts/data-access'), { recursive: true });
  });

  afterEach(() => {
    rmSync(container, { force: true, recursive: true });
  });

  const writeText = (name: string, text: string): void => {
    writeFileSync(join(container, 'texts/data-access', name), text);
  };

  describe('GIVEN a slice with files', () => {
    it.each([
      ['an import', "import { a } from '../../language/a.ts';"],
      ['a type import', "import type { A } from '../../language/a.ts';"],
      ['an export', "export * from '../../language/a.ts';"],
      ['a lazy import', "const a = await import('../../language/a.ts');"]
    ])('WHEN a file holds %s of another slice THEN that slice is listed', (_, text) => {
      writeText('texts.ts', text);

      const slices = importedSlicesOf(`${container}texts`);

      expect([...slices]).toStrictEqual(['language']);
    });

    it('WHEN only a spec imports the other slice THEN nothing is listed', () => {
      writeText('texts.spec.ts', "import { a } from '../../language/a.ts';");

      const slices = importedSlicesOf(`${container}texts`);

      expect(slices.size).toBe(0);
    });

    it('WHEN an import stays in the slice, leaves the container or names a package THEN nothing is listed', () => {
      writeText('texts.ts', "import '../common/a.ts'; import '../../../index.ts'; import '@app/language';");

      const slices = importedSlicesOf(`${container}texts`);

      expect(slices.size).toBe(0);
    });

    it('WHEN an import stands in a comment THEN nothing is listed', () => {
      writeText('texts.ts', "// import { a } from '../../language/a.ts';");

      const slices = importedSlicesOf(`${container}texts`);

      expect(slices.size).toBe(0);
    });
  });
});
