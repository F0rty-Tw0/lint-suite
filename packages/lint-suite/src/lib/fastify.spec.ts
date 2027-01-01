import { NAMESPACE_RESTRICTION } from '@lint-suite/rule-internals/common/restricted-syntax.const.ts';
import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import { parser } from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

import { recommended } from '../eslint.ts';
import { base } from './base.ts';
import { fastify } from './fastify.ts';
import { calculatedConfig } from './test/utils/calculated-config.spec.util.ts';
import { vitest } from './vitest.ts';

type RestrictedEntry = [rule: string, options: unknown[]];

const SHARED_RULES = [
  'no-restricted-globals',
  'no-restricted-imports',
  'no-restricted-properties',
  'no-restricted-syntax',
  '@typescript-eslint/no-restricted-imports'
];
const FASTIFY_RULES = ['local/fetch-needs-signal', 'no-console', 'no-restricted-properties', 'no-restricted-syntax'];

const FILE_KINDS = [
  'src/order.ts',
  'src/feature/order.ts',
  'src/domain-logic/order.ts',
  'src/data-access/order.ts',
  'src/order.action.ts',
  'src/feature/order.actions.ts',
  'src/order.state.ts',
  'src/order.spec.ts',
  'src/feature/order.spec.ts',
  'src/order.test.ts',
  'src/test/order.stub.ts',
  'src/order.stories.ts',
  'src/order.config.ts',
  'src/order.js',
  'src/order.mts'
];

const OTHER_FILES = [
  'src/order.spec.ts',
  'src/order.test.ts',
  'src/order.e2e.ts',
  'src/order.stories.ts',
  'src/order.story.ts',
  'src/order.e2e-spec.ts',
  'src/order.stub.ts',
  'src/order.mock.ts',
  'src/__mocks__/order.ts',
  'src/test/order.ts',
  'src/testing/order.ts',
  'src/tests/order.ts',
  'src/__tests__/order.ts',
  'e2e/order.ts',
  'src/test-setup.ts',
  'vitest.setup.ts',
  'vitest.config.ts'
];

const eslintWith = (...presets: Linter.Config[][]): ESLint => {
  return new ESLint({ overrideConfigFile: true, overrideConfig: presets.flat() });
};

const optionsOf = async (eslint: ESLint, file: string, rule: string): Promise<unknown[]> => {
  const config = await calculatedConfig(eslint, file);
  const entry: unknown = config.rules?.[rule];

  if (!Array.isArray(entry)) return [];

  const settings: unknown[] = entry;

  return settings.slice(1);
};

const sharedOptionsOf = async (eslint: ESLint, file: string): Promise<RestrictedEntry[]> => {
  const entries = SHARED_RULES.map(async (rule): Promise<RestrictedEntry> => [rule, await optionsOf(eslint, file, rule)]);

  return Promise.all(entries);
};

/** Severity and options of each rule that the preset sets. */
const fastifyOptionsOf = async (eslint: ESLint, file: string): Promise<unknown[]> => {
  const config = await calculatedConfig(eslint, file);

  return FASTIFY_RULES.map((rule): unknown => config.rules?.[rule]);
};

const languageOptions: Linter.LanguageOptions = { parser };
const PARSED: Linter.Config = { files: ['**/*.ts'], languageOptions };

const includingEach = (entries: RestrictedEntry[]): RestrictedEntry[] => {
  return entries.map(([rule, options]) => [rule, expect.arrayContaining(options)]);
};

// `base` allows console.warn and console.error, so it also shows that `fastify` takes that permission back.
const linter = eslintWith([PARSED], base, fastify);

const reportsOf = async (code: string, filePath: string): Promise<string[]> => {
  const [result] = await linter.lintText(code, { filePath });
  const messages = result?.messages ?? [];
  const own = messages.filter(({ ruleId }) => ruleId === null || FASTIFY_RULES.includes(ruleId));

  return own.map(({ ruleId, message }) => `${ruleId}: ${message}`);
};

const ORDER_FILE = 'src/data-access/order.ts';
const FEATURE_FILE = 'src/feature/order.ts';
const FEATURE_ACTION_FILE = 'src/feature/order.actions.ts';

const FETCH = 'local/fetch-needs-signal: Pass a `signal`';
const CONSOLE = 'no-console: Unexpected console statement';
const STATUS = 'no-restricted-syntax: Choose your own status';
const ERROR_KEY = 'no-restricted-syntax: Log the error as `{ err: error }`';
const REQUEST_LOG = 'Use `request.log`';
const PINO = 'Log with Pino';
const ENVIRONMENT = 'Use the environment only in';

const REPORTED: [code: string, file: string, message: string][] = [
  ['fetch(url);', ORDER_FILE, FETCH],
  ['throw new HttpError(response.status);', ORDER_FILE, STATUS],
  ['throw new HttpException(text, response.status);', ORDER_FILE, STATUS],
  ['throw new RestError(response.status);', ORDER_FILE, STATUS],
  ['throw new ApiException(response.status);', ORDER_FILE, STATUS],
  ['throw new HttpError(response!.status);', ORDER_FILE, STATUS],
  ['throw new HttpError(response?.status);', ORDER_FILE, STATUS],
  ['throw new HttpError(response.status as number);', ORDER_FILE, STATUS],
  ["request.log.error({ error }, 'failed');", ORDER_FILE, ERROR_KEY],
  ["request.log.warn({ orderId, e }, 'failed');", ORDER_FILE, ERROR_KEY],
  ["logger.fatal({ exception }, 'failed');", ORDER_FILE, ERROR_KEY],
  ["log.info({ error: err }, 'failed');", ORDER_FILE, ERROR_KEY],
  ["this.logger.error({ error: lastError }, 'failed');", ORDER_FILE, ERROR_KEY],
  ["log.error({ error: connectionError }, 'failed');", ORDER_FILE, ERROR_KEY],
  ["log.error({ error: error as Error }, 'failed');", ORDER_FILE, ERROR_KEY],
  ["logger.error({ error }, 'failed');", 'src/order.action.ts', ERROR_KEY],
  ["console.log('started');", ORDER_FILE, CONSOLE],
  ["console.warn('slow');", ORDER_FILE, CONSOLE],
  ["console.error('failed');", ORDER_FILE, CONSOLE],
  ["process.stdout.write('started');", ORDER_FILE, PINO],
  ["process.stderr.write('failed');", ORDER_FILE, PINO],
  ["process.stdout.write('started');", FEATURE_FILE, PINO],
  ["app.log.info('sent');", FEATURE_FILE, REQUEST_LOG],
  ["server.log.info('sent');", FEATURE_FILE, REQUEST_LOG],
  ["fastify.log.info('sent');", 'src/domain-logic/order.ts', REQUEST_LOG],
  ['const { log } = app;', FEATURE_FILE, REQUEST_LOG],
  ['app.log.child({ orderId });', FEATURE_FILE, REQUEST_LOG],
  ["app.log?.info('sent');", FEATURE_FILE, REQUEST_LOG],
  ['const log = app.log;', FEATURE_FILE, REQUEST_LOG],
  ['run(app.log.info);', FEATURE_FILE, REQUEST_LOG],
  ['run({ log: app.log });', FEATURE_FILE, REQUEST_LOG],
  ["app.log.info('sent');", FEATURE_ACTION_FILE, REQUEST_LOG],
  ["process.stderr.write('failed');", FEATURE_FILE, PINO],
  ["process.stdout.write('started');", 'feature/order.ts', PINO],
  ['const port = process.env.PORT;', FEATURE_FILE, ENVIRONMENT],
  ['const port = process.env.PORT;', 'src/domain-logic/order.ts', ENVIRONMENT]
];

const PASSING: [code: string, file: string][] = [
  ['fetch(url, { signal: AbortSignal.timeout(5000) });', ORDER_FILE],
  ['throw new UpstreamException(response.status);', ORDER_FILE],
  ['throw new HttpError(502);', ORDER_FILE],
  ['throw new HttpError(502, `Orders answered ${response.status}`);', ORDER_FILE],
  ['throw new HttpError(response.status === 404 ? 404 : 502);', ORDER_FILE],
  ['throw new HttpError(502, { upstream: response.status });', ORDER_FILE],
  ['throw new HttpError(response[status]);', ORDER_FILE],
  ["request.log.error({ err }, 'failed');", ORDER_FILE],
  ["request.log.error({ err: error }, 'failed');", ORDER_FILE],
  ['request.log.error(error);', ORDER_FILE],
  ["logger.error({ error: error.message }, 'failed');", ORDER_FILE],
  ["logger.error({ error: reason }, 'failed');", ORDER_FILE],
  ["logger.info({ error: hasError }, 'done');", ORDER_FILE],
  ["logger.info({ error: shouldError }, 'done');", ORDER_FILE],
  ["logger.info({ error: wasError }, 'done');", ORDER_FILE],
  ["logger.info({ error: canError }, 'done');", ORDER_FILE],
  ["logger.info({ error: showError }, 'done');", ORDER_FILE],
  ["logger.info({ error: noError }, 'done');", ORDER_FILE],
  ["logger.info({ error: onError }, 'done');", ORDER_FILE],
  ["logger.info({ error: exitOnError }, 'done');", ORDER_FILE],
  ["logger.error({ [error]: error }, 'failed');", ORDER_FILE],
  ["logger.error({ error: error as string }, 'failed');", ORDER_FILE],
  ["logger.error({ err, details: { error } }, 'failed');", ORDER_FILE],
  ["logger.info('%o', { error });", ORDER_FILE],
  ['log.push({ error });', ORDER_FILE],
  ['report.error({ error });', ORDER_FILE],
  ["app.log.info('started');", 'src/main.ts'],
  ["server.log.info('stopped');", 'src/shell/server.ts'],
  ["request.log.info('sent');", FEATURE_FILE],
  ["request.server.log.info('sent');", FEATURE_FILE],
  ['useAppLogger(app.log);', FEATURE_FILE],
  ['useAppLogger(app.log);', 'src/domain-logic/order.ts'],
  ['useAppLogger(app.log);', FEATURE_ACTION_FILE],
  ['new Job(app.log);', FEATURE_FILE],
  ['const port = process.env.PORT;', 'src/order.ts']
];

describe('FEATURE: fastify preset', () => {
  describe('GIVEN production code of a server', () => {
    it.each(REPORTED)('WHEN %s is in %s THEN it is reported once', async (code, file, message) => {
      const reports = await reportsOf(code, file);

      expect(reports).toStrictEqual([expect.stringContaining(message)]);
    });

    it.each(PASSING)('WHEN %s is in %s THEN nothing is reported', async (code, file) => {
      const reports = await reportsOf(code, file);

      expect(reports).toStrictEqual([]);
    });
  });

  describe('GIVEN a file that is no production code', () => {
    it.each(OTHER_FILES)('WHEN %s calls fetch without a signal and process.stdout THEN nothing is reported', async (file) => {
      const reports = await reportsOf("fetch(url); process.stdout.write('x');", file);

      expect(reports).toStrictEqual([]);
    });
  });

  // These rules hold one list, and a later config block replaces the list of an earlier one.
  describe('GIVEN the entries of the shared rules in recommended and vitest', () => {
    const before = eslintWith(recommended, vitest);

    it.each(FILE_KINDS)('WHEN fastify stands between the two THEN none is lost for %s', async (file) => {
      const expected = await sharedOptionsOf(before, file);
      const composed = eslintWith(recommended, fastify, vitest);

      const actual = await sharedOptionsOf(composed, file);

      expect(actual).toStrictEqual(includingEach(expected));
    });

    it.each(FILE_KINDS)('WHEN fastify comes last THEN none is lost for %s', async (file) => {
      const expected = await sharedOptionsOf(before, file);
      const composed = eslintWith(recommended, vitest, fastify);

      const actual = await sharedOptionsOf(composed, file);

      expect(actual).toStrictEqual(includingEach(expected));
    });
  });

  describe('GIVEN an action file, where namespaces are allowed', () => {
    it('WHEN fastify comes after recommended THEN the namespace ban stays off', async () => {
      const composed = eslintWith(recommended, fastify);

      const options = await optionsOf(composed, 'src/order.action.ts', 'no-restricted-syntax');

      expect(options).not.toContainEqual(NAMESPACE_RESTRICTION);
    });

    it('WHEN the action file is in feature/ THEN the namespace ban stays off too', async () => {
      const composed = eslintWith(recommended, fastify);

      const options = await optionsOf(composed, FEATURE_ACTION_FILE, 'no-restricted-syntax');

      expect(options).not.toContainEqual(NAMESPACE_RESTRICTION);
    });
  });

  describe('GIVEN a config that limits the preset to the folder of the server', () => {
    const limited: Linter.Config[] = defineConfig(...recommended, { files: ['apps/api/**/*.ts'], extends: [fastify] });
    const composed = eslintWith(limited);
    const plain = eslintWith(recommended);

    it.each(['apps/api/src/order.ts', 'apps/api/src/feature/order.ts', 'apps/api/src/order.action.ts'])(
      'WHEN %s is in that folder THEN it gets the options of the preset',
      async (file) => {
        const expected = await fastifyOptionsOf(eslintWith(recommended, fastify), file);

        const actual = await fastifyOptionsOf(composed, file);

        expect(actual).toStrictEqual(expected);
      }
    );

    it.each(['apps/web/src/order.ts', 'apps/web/src/feature/order.ts', 'apps/api/src/order.spec.ts'])(
      'WHEN %s is outside that folder or a test THEN nothing changes for it',
      async (file) => {
        const expected = await fastifyOptionsOf(plain, file);

        const actual = await fastifyOptionsOf(composed, file);

        expect(actual).toStrictEqual(expected);
      }
    );
  });

  describe('GIVEN the recommended preset', () => {
    it('WHEN it is read THEN the server rules are not part of it', async () => {
      const plain = eslintWith(recommended);
      const config = await calculatedConfig(plain, 'src/order.ts');

      expect(config.rules).not.toHaveProperty(['local/fetch-needs-signal']);
    });
  });
});
