import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { RULE_EXAMPLES } from './examples/index.ts';
import { renderRuleDocs } from './render/rule-docs.ts';

const DOCS_FOLDER = join(import.meta.dirname, '../../../docs/rules');

const readDocs = async (): Promise<Record<string, string>> => {
  const docs: Record<string, string> = {};

  for (const name of await readdir(DOCS_FOLDER)) {
    docs[name] = await readFile(join(DOCS_FOLDER, name), 'utf8');
  }

  return docs;
};

describe('FEATURE: written rule docs', () => {
  describe('GIVEN the pages in docs/rules', () => {
    it('WHEN the docs are rendered again THEN the files are the same', async () => {
      const docs = await renderRuleDocs(RULE_EXAMPLES);
      const expected = Object.fromEntries(docs);

      const written = await readDocs();

      expect(written, 'run: pnpm exec nx run rule-docs:generate').toStrictEqual(
        expected
      );
    });
  });
});
