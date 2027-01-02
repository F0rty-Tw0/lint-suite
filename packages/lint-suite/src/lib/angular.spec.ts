import { join } from 'node:path';

import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { angular } from './angular.ts';
import { reportedRuleIds } from './test/utils/reported-rule-ids.spec.util.ts';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: angular
});

const code = `
import { Component, computed } from '@angular/core';

@Component({ selector: 'app-x', template: '{{ total() }}' })
export class X {
  protected readonly total = computed(() => 1);
}
`;

describe('angular', () => {
  it('reports a computed() that reads no signal', async () => {
    const filePath = join(import.meta.dirname, 'angular.spec.ts');
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).toContain('@angular-eslint/reactive-context-must-read-signal');
  });

  it.each([
    ["@Injectable({ providedIn: 'root' })", true],
    ["@Injectable({ providedIn: 'platform' })", false],
    ['@Service()', false]
  ])('reports %s as a service that should use @Service(): %s', async (decorator, expected) => {
    const filePath = join(import.meta.dirname, 'angular.spec.ts');
    const service = `import { Injectable, Service } from '@angular/core';\n\n${decorator}\nexport class Room {}\n`;
    const ruleIds = await reportedRuleIds(eslint, service, filePath);

    expect(ruleIds.includes('@angular-eslint/prefer-service-decorator')).toBe(expected);
  });
});
