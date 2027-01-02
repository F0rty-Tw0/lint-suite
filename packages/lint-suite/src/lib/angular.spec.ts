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

const ROOM_TEMPLATE = '`\n<h2>Room</h2>\n<p>Two beds</p>\n<p>Sea view</p>\n<p>Free</p>\n`';

const roomWith = (metadata: string, body = ''): string => {
  return `import { Component, inject, input } from '@angular/core';\n\n@Component({ selector: 'app-room', ${metadata} })\nexport class Room {\n${body}\n}\n`;
};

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

  it('accepts inject() first and the inputs after it', async () => {
    const room = roomWith("template: '{{ id() }}'", '  private readonly rooms = inject(Rooms);\n  public readonly id = input(0);');
    const ruleIds = await reportedRuleIds(eslint, room, join(import.meta.dirname, 'angular.spec.ts'));

    expect(ruleIds).not.toContain('@angular-eslint/inject-at-top');
    expect(ruleIds).not.toContain('no-restricted-syntax');
  });

  it('reports inject() after an input', async () => {
    const room = roomWith("template: '{{ id() }}'", '  public readonly id = input(0);\n  private readonly rooms = inject(Rooms);');
    const ruleIds = await reportedRuleIds(eslint, room, join(import.meta.dirname, 'angular.spec.ts'));

    expect(ruleIds).toContain('@angular-eslint/inject-at-top');
  });

  it.each([
    ['angular.ts', true],
    ['angular.spec.ts', false]
  ])('reports a long inline template in %s: %s', async (file, expected) => {
    const room = roomWith(`template: ${ROOM_TEMPLATE}`);
    const ruleIds = await reportedRuleIds(eslint, room, join(import.meta.dirname, file));

    expect(ruleIds.includes('@angular-eslint/component-max-inline-declarations')).toBe(expected);
  });

  it.each(['src/a.stories.mdx', 'src/a.stub.html', 'src/a.spec.ts.snap'])('does not lint %s', async (file) => {
    const config: unknown = await eslint.calculateConfigForFile(file);

    expect(config).toBeUndefined();
  });
});
