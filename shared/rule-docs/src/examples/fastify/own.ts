import type { RuleExample } from '../../common/rule-docs.type.ts';

export const FASTIFY_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: 'local/fetch-needs-signal',
    summary: 'Pass a `signal` to every `fetch()`. Without one, a server that does not answer keeps your request waiting.',
    wrong: `export const loadOrders = async (url: string): Promise<Response> => {
  return fetch(url, { method: 'POST' });
};
`,
    right: `export const loadOrders = async (url: string): Promise<Response> => {
  return fetch(url, { method: 'POST', signal: AbortSignal.timeout(5000) });
};
`,
    note: 'The rule follows a `const` in the same file. Options that come from somewhere else, such as a parameter or an import, are not reported.'
  },
  {
    rule: 'no-restricted-properties',
    summary:
      'Log with Pino instead of `process.stdout` and `process.stderr`. In `feature/` and `domain-logic/`, use `request.log` instead of `app.log`, `server.log` and `fastify.log`, so that each line carries the id of its request.',
    wrong: {
      'feature/send-order.ts': `import type { FastifyInstance } from 'fastify';

export const addOrderRoute = (app: FastifyInstance): void => {
  app.post('/orders', async (_request, reply) => {
    app.log.info('Order sent');

    return reply.code(204).send();
  });
};
`
    },
    right: {
      'feature/send-order.ts': `import type { FastifyInstance } from 'fastify';

export const addOrderRoute = (app: FastifyInstance): void => {
  app.post('/orders', async (request, reply) => {
    request.log.info('Order sent');

    return reply.code(204).send();
  });
};
`
    },
    note: 'Outside these two folders, `app.log` is fine, for example to log that the server started.'
  }
];
