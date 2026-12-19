import assert from 'node:assert/strict';

import { test } from 'vitest';

import { isMisshapenClass } from './misshapen-class.util.ts';

test.for([
  'table__row',
  'table--big',
  'table__row--is-open',
  '_-table__row',
  'u-table__row',
  'mdi--home'
])('isMisshapenClass accepts %s, which matches the pattern', (name): void => {
  const isMisshapen = isMisshapenClass(name);

  assert.equal(isMisshapen, false);
});

test.for(['', 'table', 'mb-sm', '-mt-2', 'table-', 'tableRow'])(
  'isMisshapenClass accepts "%s", which has no BEM separator',
  (name): void => {
    const isMisshapen = isMisshapenClass(name);

    assert.equal(isMisshapen, false);
  }
);

test.for(['md:a__b__c', 'bg-[--x]', 'é__b__c'])(
  'isMisshapenClass accepts %s, which holds other characters',
  (name): void => {
    const isMisshapen = isMisshapenClass(name);

    assert.equal(isMisshapen, false);
  }
);

test.for([
  'table__row__cell',
  'table--big--wide',
  'table--big__cell',
  'table_active',
  '--big'
])('isMisshapenClass rejects %s', (name): void => {
  const isMisshapen = isMisshapenClass(name);

  assert.equal(isMisshapen, true);
});
