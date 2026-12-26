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
  }
];
