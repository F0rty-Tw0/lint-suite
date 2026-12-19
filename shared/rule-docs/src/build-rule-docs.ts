import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { RULE_EXAMPLES } from './examples/index.ts';
import { renderRuleDocs } from './render/rule-docs.ts';

const DOCS_FOLDER = join(import.meta.dirname, '../../../docs/rules');

const docs = await renderRuleDocs(RULE_EXAMPLES);

await mkdir(DOCS_FOLDER, { recursive: true });

const existing = await readdir(DOCS_FOLDER);
const stale = existing.filter(
  (name) => name.endsWith('.md') && !docs.has(name)
);

for (const name of stale) await rm(join(DOCS_FOLDER, name));

for (const [name, content] of docs) {
  await writeFile(join(DOCS_FOLDER, name), content);
}
