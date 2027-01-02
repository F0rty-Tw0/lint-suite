import type { RuleTester } from 'eslint';

import { injectedCase, injectedError, resultCase, resultError, validCase } from './test/utils/call-read-case.spec.util.ts';
import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const INJECT = "import { inject } from '@angular/core';";

const valid: RuleTester.ValidTestCase[] = [
  validCase('accepts a field of its own', `${INJECT} class Page { device = inject(Device); isOnline = this.device.isOnline; }`),
  validCase('accepts destructuring', `${INJECT} const { isOnline } = inject(Device);`),
  validCase('accepts a property read in a loop test', `${INJECT} while (inject(Device).isOnline) next();`),
  validCase('accepts a method call in a loop test', `${INJECT} while (inject(Queue).next()) draw();`),
  validCase('accepts a method call on an own `inject`', 'const inject = (key) => key; inject(Device).run();'),
  validCase('accepts a method call on an `inject` without an import', 'inject(Device).run();'),
  validCase('accepts a method call on an `inject` of another package', "import { inject } from 'vue'; inject(Device).run();"),
  validCase('accepts a method call on another import', "import { get as inject } from '@angular/core'; inject(Device).run();"),
  validCase('accepts a method call on a default import', "import inject from '@angular/core'; inject(Device).run();"),
  validCase(
    'accepts a method call on a parameter with the name of the import',
    `${INJECT} const run = (inject) => inject(Device).run();`
  ),
  validCase('accepts a method call on a method named `inject`', `${INJECT} this.inject(Device).run();`)
];

const reported: RuleTester.InvalidTestCase[] = [
  injectedCase(
    'reports a property read in a field',
    `${INJECT} class Page { isOnline = inject(Device).isOnline; }`,
    'inject(Device)',
    'isOnline'
  ),
  injectedCase('reports a method call', `${INJECT} inject(DestroyRef).onDestroy(stop);`, 'inject(DestroyRef)', 'onDestroy'),
  injectedCase('reports `?.`', `${INJECT} inject(Device, options)?.run();`, 'inject(Device, options)', 'run'),
  injectedCase('reports brackets', `${INJECT} use(inject(Device)['isOnline']);`, 'inject(Device)', "'isOnline'"),
  injectedCase('reports `!`', `${INJECT} inject(Device)!.run();`, 'inject(Device)', 'run'),
  injectedCase('reports a call without arguments', `${INJECT} use(inject().name);`, 'inject()', 'name'),
  injectedCase('reports a renamed import', "import { inject as use } from '@angular/core'; use(Device).run();", 'use(Device)', 'run'),
  injectedCase(
    'reports an import with a quoted name',
    "import { 'inject' as use } from '@angular/core'; use(Device).run();",
    'use(Device)',
    'run'
  ),
  injectedCase(
    'reports a function in a loop test',
    `${INJECT} while (rows.some((row) => inject(Device).has(row))) next();`,
    'inject(Device)',
    'has'
  )
];

const ownInject: RuleTester.InvalidTestCase[] = [
  resultCase(
    'reports a property read on an own `inject` as any call',
    'const inject = (key) => key; use(inject(Device).isOnline);',
    'inject(Device)',
    'isOnline'
  )
];

const MEDIA = `${INJECT} use(inject(DOCUMENT).defaultView?.matchMedia(query).matches);`;
const mediaErrors: RuleTester.TestCaseError[] = [
  injectedError(MEDIA, 'inject(DOCUMENT)', 'defaultView'),
  resultError(MEDIA, 'inject(DOCUMENT).defaultView?.matchMedia(query)', 'matches')
];

const TOKEN = `${INJECT} use(inject(Injector).get(TOKEN).name);`;
const tokenErrors: RuleTester.TestCaseError[] = [
  injectedError(TOKEN, 'inject(Injector)', 'get'),
  resultError(TOKEN, 'inject(Injector).get(TOKEN)', 'name')
];

const twoCalls: RuleTester.InvalidTestCase[] = [
  { name: 'reports two property reads in one chain', code: MEDIA, errors: mediaErrors },
  { name: 'reports a method call and a property read in one chain', code: TOKEN, errors: tokenErrors }
];

const invalid = [...reported, ...ownInject, ...twoCalls];

ruleTester.run('call-result-name: inject()', rule, { valid, invalid });
