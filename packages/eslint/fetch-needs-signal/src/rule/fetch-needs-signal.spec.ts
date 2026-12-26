import assert from 'node:assert/strict';

import { RuleTester } from 'eslint';
import type { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, test } from 'vitest';

import plugin from '../index.ts';

const rule = plugin.rules?.['fetch-needs-signal'];

assert.ok(rule);

RuleTester.describe = describe;
RuleTester.it = test;
RuleTester.itOnly = test.only;

const languageOptions: Linter.LanguageOptions = {
  ecmaVersion: 'latest',
  parser: tseslint.parser,
  sourceType: 'module'
};

const ruleTester = new RuleTester({ languageOptions });

const SIGNAL = 'signal: AbortSignal.timeout(5000)';

const withSignal = [
  `fetch(url, { ${SIGNAL} });`,
  "fetch(url, { 'signal': controller.signal });",
  "fetch(url, { ['signal']: controller.signal });",
  'const load = (signal: AbortSignal) => fetch(url, { signal });',
  `fetch(url, { ${SIGNAL} } satisfies RequestInit);`,
  `globalThis.fetch(url, { ${SIGNAL} });`,
  `const options = { ${SIGNAL} }; fetch(url, options);`,
  `const options = { ${SIGNAL} } as const; fetch(url, options);`,
  `const shared = { ${SIGNAL} }; fetch(url, { ...shared, method: 'POST' });`,
  `const shared = { ${SIGNAL} }; const options = { ...shared, method: 'POST' }; fetch(url, options);`,
  `fetch(new Request(url, { ${SIGNAL} }));`,
  `const order = new Request(url, { ${SIGNAL} }); fetch(order);`,
  `fetch(new Request(url), { ${SIGNAL} });`
];

const unknownOptions = [
  'const load = (options: RequestInit) => fetch(url, options);',
  'const load = (options: RequestInit) => fetch(url, { ...options, method: "POST" });',
  "import { options } from './options'; fetch(url, options);",
  'fetch(url, optionsFor(order));',
  'fetch(url, { ...optionsFor(order) });',
  'fetch(url, { ...(isSlow ? { signal } : {}) });',
  'fetch(url, isSlow ? slow : quick);',
  'fetch(url, { [key]: value });',
  'fetch(...parameters);',
  'let options = {}; options = withTimeout; fetch(url, options);',
  'const { options } = settings; fetch(url, options);',
  'const load = () => fetch(url, options); const options = {};',
  'const options = { ...options }; fetch(url, options);'
];

const changedOptions = [
  'const options: RequestInit = {}; options.signal = controller.signal; fetch(url, options);',
  "const options: RequestInit = {}; options['signal'] = controller.signal; fetch(url, options);",
  'const options: RequestInit = {}; options[key] = value; fetch(url, options);',
  'const options = {}; Object.assign(options, { signal }); fetch(url, options);',
  'const options = {}; addTimeout(options); fetch(url, options);'
];

const requestArguments = [
  'const load = (request: Request) => fetch(request);',
  'const load = (input: string | Request) => fetch(input);',
  'const load = (input: RequestInfo) => fetch(input);',
  'orders.map((request) => fetch(request));',
  'fetch(event.request);',
  'fetch(request.clone());',
  'const copy = original.clone(); fetch(copy);',
  'const copy = createRequest(order); fetch(copy);',
  'fetch(createRequest(order));',
  'const copy: Request = build(order); fetch(copy);',
  'fetch(new Request(url, options));',
  'fetch(new Request(...parameters));'
];

// The copy of a `Request` takes over its signal.
const copiedRequests = [
  'const load = (request: Request) => fetch(new Request(request));',
  'const load = (request: Request) => fetch(new Request(request, { headers }));',
  'const load = (request: Request) => { const copy = new Request(request, { headers }); return fetch(copy); };',
  `const original = new Request(url, { ${SIGNAL} }); fetch(new Request(original, { headers }));`,
  'fetch(new Request());'
];

const unclearInputs = [
  'const load = (req) => fetch(req);',
  'app.use((c) => fetch(c.req.raw));',
  'const load = (input) => fetch(input);',
  'const load = (input: Target) => fetch(input);',
  'const load = (url: string | Request) => fetch(url);',
  'const load = ({ input }: { input: Request }) => fetch(input);',
  'class Orders { constructor(private readonly input: Request) {} load() { return fetch(this.input); } }',
  `let order = new Request(url, { ${SIGNAL} }); fetch(order);`,
  `let order; order = new Request(url, { ${SIGNAL} }); fetch(order);`,
  'fetch(isCached ? request : url);',
  'fetch(request ?? url);',
  'fetch(await createRequest(order));',
  'fetch(await build(order));',
  'fetch(requestFromUrl(url));',
  'fetch(requests[0]);',
  'const [first] = requests; fetch(first);',
  'for (const order of requests) fetch(order);',
  'requests.map((order) => fetch(order));',
  'fetch(requestsById.get(id)!);',
  `fetch(new OrderRequest(url, { ${SIGNAL} }));`,
  `const order = new OrderRequest(url, { ${SIGNAL} }); fetch(order);`
];

const otherFetch = [
  'const fetch = (url: string) => url; fetch(url);',
  'const load = (fetch: Loader) => fetch(url);',
  "import fetch from 'some-client'; fetch(url);",
  'orders.fetch(url);',
  'this.fetch(url);',
  'const load = (globalThis: Loader) => globalThis.fetch(url);',
  'new Request(url);',
  'fetch();'
];

const valid = [
  ...withSignal,
  ...unknownOptions,
  ...changedOptions,
  ...requestArguments,
  ...copiedRequests,
  ...unclearInputs,
  ...otherFetch
];

const missingCode = [
  'fetch(url);',
  'fetch("https://example.com/orders");',
  'fetch(`${base}/orders/${id}`);',
  'fetch(new URL("/orders", base));',
  'fetch(request.url);',
  'fetch(orderUrl(id));',
  'const url = new URL("/orders", base); url.searchParams.set("page", "2"); fetch(url);',
  'const load = async (url: string): Promise<Response> => fetch(url);',
  'const load = async (): Promise<void> => { await fetch(url); };',
  'globalThis.fetch(url);',
  "fetch(url, { method: 'POST' });",
  'fetch(url, {});',
  'fetch(url, undefined);',
  'fetch(url, null);',
  'fetch(url, { ...undefined });',
  "fetch(url, { headers: { signal: 'x' } });",
  "fetch(url, { method: 'POST' } satisfies RequestInit);",
  "const options = { method: 'POST' }; fetch(url, options);",
  "const options: RequestInit = { method: 'POST' }; fetch(url, options);",
  "const options = { method: 'POST' } as const; fetch(url, options);",
  "const options = { method: 'POST' }; options.method = 'PUT'; fetch(url, options);",
  "const shared = { method: 'POST' }; fetch(url, { ...shared, body });",
  'fetch(new Request(url));',
  "const order = new Request(url, { method: 'POST' }); fetch(order);",
  'const request = new Request(url); fetch(request);',
  'const original = new Request(url); fetch(new Request(original, { headers }));',
  'const load = (path: string) => fetch(path);',
  'const load = (target: string | URL) => fetch(target);',
  'const load = (path?: string | null) => fetch(path!);',
  "const ORDERS = '/orders'; fetch(ORDERS);",
  'fetch(base + path);',
  'fetch(this.baseUrl);',
  'fetch(ORDERS_URL);',
  'fetch(link.href);',
  'fetch(order?.url);',
  'fetch(url.toString());',
  'fetch(String(target));',
  'fetch(await orderUrl(id));',
  "fetch(isTest ? '/test' : url);",
  "fetch(url ?? '/orders');",
  'for (const url of urls) fetch(url);',
  'const load = ({ url }: Order) => fetch(url);'
];

const invalid = missingCode.map((code): RuleTester.InvalidTestCase => {
  const error: RuleTester.TestCaseError = { messageId: 'missingSignal' };
  const testCase: RuleTester.InvalidTestCase = { code, errors: [error] };

  return testCase;
});

const sharedOptionsError: RuleTester.TestCaseError = { messageId: 'missingSignal' };

invalid.push({
  name: 'reports each call that uses the same options',
  code: "const options = { method: 'POST' }; fetch(firstUrl, options); fetch(secondUrl, options);",
  errors: [sharedOptionsError, sharedOptionsError]
});

ruleTester.run('fetch-needs-signal/fetch-needs-signal', rule, { valid, invalid });
