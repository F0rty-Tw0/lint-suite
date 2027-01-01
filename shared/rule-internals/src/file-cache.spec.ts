import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Worker } from 'node:worker_threads';

import { afterEach, beforeEach, test } from 'vitest';

import type { FileCache, FileCacheIdentity } from './common/file-cache.type.ts';
import { createFileCache, flushFileCaches, readCached } from './file-cache.ts';
import { PACKAGE_IDENTITY } from './package-version.ts';

const FIRST_IDENTITY: FileCacheIdentity = {
  packageName: '@lint-suite/first-plugin',
  packageVersion: '1.0.0'
};
const SECOND_IDENTITY: FileCacheIdentity = {
  packageName: '@lint-suite/second-plugin',
  packageVersion: '1.0.0'
};
const NEXT_FIRST_IDENTITY: FileCacheIdentity = {
  packageName: FIRST_IDENTITY.packageName,
  packageVersion: '2.0.0'
};

let directory = '';
let file = '';
let parsed = 0;
let cacheName = 0;

const parse = (text: string): string => {
  parsed += 1;

  return text.toUpperCase();
};

const freshCache = (): FileCache<string> => {
  return createFileCache<string>(`spec-${process.pid}-${cacheName}`);
};

const storedFiles = (): string[] => {
  const cacheDirectory = join(directory, 'cache');
  const hasCacheDirectory = existsSync(cacheDirectory);

  if (!hasCacheDirectory) return [];

  return readdirSync(cacheDirectory).filter((entry) => entry.endsWith('.json'));
};

const storedKeys = (text: string): string[] => {
  const stored: unknown = JSON.parse(text);
  const isRecord = typeof stored === 'object' && stored !== null;

  if (!isRecord) return [];

  return Object.keys(stored).sort();
};

const storedPaths = (): string[] => {
  const [name] = storedFiles();

  if (name === undefined) return [];

  const text = readFileSync(join(directory, 'cache', name), 'utf8');

  return storedKeys(text);
};

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'lint-suite-file-cache-'));
  file = join(directory, 'sample.txt');
  parsed = 0;
  cacheName += 1;
  process.env['LINT_SUITE_CACHE_DIR'] = join(directory, 'cache');
  delete process.env['LINT_SUITE_CACHE'];
  writeFileSync(file, 'one');
});

afterEach(() => {
  flushFileCaches();
  delete process.env['LINT_SUITE_CACHE_DIR'];
  rmSync(directory, { recursive: true, force: true });
});

test('parses a file once while it is unchanged', () => {
  const cache = freshCache();

  assert.equal(readCached(cache, file, parse), 'ONE');
  assert.equal(readCached(cache, file, parse), 'ONE');
  assert.equal(parsed, 1);
});

test('parses again when the file changes', () => {
  const cache = freshCache();

  readCached(cache, file, parse);
  writeFileSync(file, 'two');
  utimesSync(file, new Date(), new Date(Date.now() + 5000));

  assert.equal(readCached(cache, file, parse), 'TWO');
  assert.equal(parsed, 2);
});

test('parses again when a stored entry has another cache identity', () => {
  const cache = freshCache();
  const stale = { value: 'STALE', version: 'another-identity' };

  cache.entries.set(file, stale);

  assert.equal(readCached(cache, file, parse), 'ONE');
  assert.equal(parsed, 1);
});

test('reads null for a file that cannot be opened', () => {
  const cache = freshCache();

  assert.equal(readCached(cache, join(directory, 'absent.txt'), parse), null);
  assert.equal(parsed, 0);
});

test('reads null for a path that exists but is not a readable file', () => {
  const cache = freshCache();

  assert.equal(readCached(cache, directory, parse), null);
  assert.equal(parsed, 0);
});

test('propagates an error the parser throws instead of reading null', () => {
  const cache = freshCache();
  const failingParse = (): string => {
    throw new Error('parser failed');
  };
  const read = (): string | null => readCached(cache, file, failingParse);

  assert.throws(read, /parser failed/);
});

test('survives a flush into a new cache of the same identity and name', () => {
  const first = freshCache();

  readCached(first, file, parse);
  flushFileCaches();

  assert.equal(storedFiles().length, 1);

  const second = createFileCache<string>(first.name, first.identity);

  assert.equal(readCached(second, file, parse), 'ONE');
  assert.equal(parsed, 1);
});

test('drops the entry of a file deleted before the flush', () => {
  const cache = freshCache();
  const deleted = join(directory, 'deleted.txt');

  writeFileSync(deleted, 'gone');
  readCached(cache, file, parse);
  readCached(cache, deleted, parse);
  rmSync(deleted);
  flushFileCaches();

  assert.deepEqual(storedPaths(), [file]);
});

test('keeps stored entries of existing files that were not read this run', () => {
  const first = freshCache();
  const other = join(directory, 'other.txt');

  writeFileSync(other, 'two');
  readCached(first, file, parse);
  flushFileCaches();

  const second = createFileCache<string>(first.name, first.identity);

  readCached(second, other, parse);
  flushFileCaches();

  const writtenPaths = [other, file];
  const expectedPaths = writtenPaths.toSorted();

  assert.deepEqual(storedPaths(), expectedPaths);
});

test('isolates two package identities using the same cache directory and name', () => {
  const name = `identity-${process.pid}-${cacheName}`;
  const first = createFileCache<string>(name, FIRST_IDENTITY);
  const second = createFileCache<string>(name, SECOND_IDENTITY);

  assert.equal(
    readCached(first, file, (): string => 'FIRST'),
    'FIRST'
  );
  assert.equal(
    readCached(second, file, (): string => 'SECOND'),
    'SECOND'
  );

  flushFileCaches();

  const reloadedFirst = createFileCache<string>(name, FIRST_IDENTITY);
  const reloadedSecond = createFileCache<string>(name, SECOND_IDENTITY);

  assert.equal(
    readCached(reloadedFirst, file, (): string => 'WRONG'),
    'FIRST'
  );
  assert.equal(
    readCached(reloadedSecond, file, (): string => 'WRONG'),
    'SECOND'
  );
  assert.equal(storedFiles().length, 2);
});

test('invalidates persisted entries when the package version changes', () => {
  const name = `version-${process.pid}-${cacheName}`;
  const first = createFileCache<string>(name, FIRST_IDENTITY);
  const second = createFileCache<string>(name, NEXT_FIRST_IDENTITY);

  assert.equal(
    readCached(first, file, (): string => 'FIRST'),
    'FIRST'
  );
  flushFileCaches();
  assert.equal(
    readCached(second, file, (): string => 'SECOND'),
    'SECOND'
  );
  flushFileCaches();

  assert.equal(storedFiles().length, 2);
});

test('uses filesystem-safe cache filenames for scoped package identities', () => {
  const cache = createFileCache<string>('unsafe/name', FIRST_IDENTITY);

  readCached(cache, file, parse);
  flushFileCaches();

  const [stored] = storedFiles();

  assert.ok(stored);
  assert.match(stored, /^[\w.-]+$/u);
});

test('writes nothing to disk when the cache is disabled', () => {
  process.env['LINT_SUITE_CACHE'] = '0';

  const cache = freshCache();

  readCached(cache, file, parse);
  flushFileCaches();

  assert.equal(existsSync(join(directory, 'cache')), false);
});

test('uses a deterministic source identity independent of the consumer cwd', () => {
  assert.deepEqual(PACKAGE_IDENTITY, {
    packageName: '@lint-suite/rule-internals',
    packageVersion: 'source'
  });
});

test('temporaryFileName includes the process id and the worker thread id', async () => {
  const moduleUrl = new URL('./file-cache.ts', import.meta.url).href;
  const source =
    `import(${JSON.stringify(moduleUrl)}).then(({ temporaryFileName }) => ` +
    `require('node:worker_threads').parentPort.postMessage(temporaryFileName('/cache/a.json')));`;
  const worker = new Worker(source, { eval: true });
  const { threadId } = worker;
  const name = await new Promise<unknown>((resolve, reject) => {
    worker.once('message', resolve);
    worker.once('error', reject);
  });

  assert.ok(threadId > 0);
  assert.equal(name, `/cache/a.json.${process.pid}.${threadId}.tmp`);
});

test('flushes through the per-thread temp file, not the shared process temp path', () => {
  const cache = freshCache();

  readCached(cache, file, parse);
  flushFileCaches();

  const [stored = ''] = storedFiles();
  const storedPath = join(directory, 'cache', stored);

  mkdirSync(`${storedPath}.${process.pid}.tmp`);
  writeFileSync(file, 'two');
  utimesSync(file, new Date(), new Date(Date.now() + 5000));
  readCached(cache, file, parse);
  flushFileCaches();

  assert.match(readFileSync(storedPath, 'utf8'), /TWO/);
});

test('a link to a device that never ends is not read', () => {
  const link = join(directory, 'link.scss');

  symlinkSync('/dev/zero', link);

  assert.equal(readCached(freshCache(), link, parse), null);
  assert.equal(parsed, 0);
});

test('a link to a file of the system that says it is empty is not read', () => {
  const link = join(directory, 'link.scss');

  symlinkSync('/proc/version', link);

  // Only Linux has the file.
  assert.equal(readCached(freshCache(), link, parse) ?? '', '');
});
