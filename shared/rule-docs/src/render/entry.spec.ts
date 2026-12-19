import { describe, expect, it } from 'vitest';

import type {
  ActiveRule,
  RuleExample,
  RulePage,
  RuleSetting,
  SampleSetting
} from '../common/rule-docs.type.ts';
import {
  ACTIVE_RULE_STUB,
  RULE_EXAMPLE_STUB,
  RULE_PAGE_STUB,
  RULE_SETTING_STUB
} from '../test/stubs/rule-docs.stub.ts';
import { renderEntry, renderShortEntry, ruleAnchor } from './entry.ts';

const FULL_ENTRY = `### \`json/no-duplicate-keys\`

Disallow duplicate keys in JSON objects

**Error**

**Wrong**

\`\`\`json
{ "a": 1, "a": 2 }
\`\`\`

**Right**

\`\`\`json
{ "a": 1 }
\`\`\`

[Rule documentation](https://example.test/no-duplicate-keys)`;

const SHORT_ENTRY = `### \`eqeqeq\`

**Error**

Off in \`*.spec.ts\`

**Options**

\`\`\`json
[
  "smart"
]
\`\`\`

[Full entry on the Base page](base.md#eqeqeq)`;

const LONG_OPTIONS = Array.from({ length: 39 }, (_item, index) => index);

const renderActive = (overrides: Partial<ActiveRule>): string => {
  const active: ActiveRule = { ...ACTIVE_RULE_STUB, ...overrides };

  return renderEntry(active, RULE_EXAMPLE_STUB, RULE_PAGE_STUB);
};

const renderExample = (overrides: Partial<RuleExample>): string => {
  const example: RuleExample = { ...RULE_EXAMPLE_STUB, ...overrides };

  return renderEntry(ACTIVE_RULE_STUB, example, RULE_PAGE_STUB);
};

const settingWith = (options: unknown[]): RuleSetting => {
  const setting: RuleSetting = { ...RULE_SETTING_STUB, options };

  return setting;
};

const inSpecs = (setting: RuleSetting | null): SampleSetting => {
  const sample: SampleSetting = { label: '*.spec.ts', setting };

  return sample;
};

const numberedLines = (count: number): string[] => {
  return Array.from({ length: count }, (_line, index) => `line ${index + 1}`);
};

describe('FEATURE: rule entry', () => {
  describe('GIVEN a rule without options', () => {
    it('WHEN it is rendered THEN the entry has every part in order', () => {
      const entry = renderActive({});

      expect(entry).toBe(FULL_ENTRY);
    });

    it('WHEN its severity is warning THEN the entry says so', () => {
      const setting: RuleSetting = { severity: 'warning', options: [] };

      const entry = renderActive({ setting });

      expect(entry).toContain('\n\n**Warning**\n\n');
    });
  });

  describe('GIVEN a rule with another setting in some samples', () => {
    const warning: RuleSetting = { severity: 'warning', options: [] };

    it.each<[string, SampleSetting]>([
      ['Off in `*.spec.ts`', inSpecs(null)],
      ['Warning in `*.spec.ts`', inSpecs(warning)],
      [
        'Other options in `*.spec.ts`\n\n```json\n[\n  "smart"\n]\n```',
        inSpecs(settingWith(['smart']))
      ]
    ])('WHEN it is rendered THEN the line is %j', (expected, other) => {
      const entry = renderActive({ others: [other] });

      expect(entry).toContain(`**Error**\n\n${expected}\n\n**Wrong**`);
    });

    it('WHEN two samples are off THEN one line names both', () => {
      const stories: SampleSetting = { label: '*.stories.ts', setting: null };

      const entry = renderActive({ others: [inSpecs(null), stories] });

      expect(entry).toContain('\n\nOff in `*.spec.ts`, `*.stories.ts`\n\n');
    });

    it('WHEN it is on in one sample only THEN only that sample is named', () => {
      const others = [inSpecs(null)];

      const entry = renderActive({ onlyIn: 'package.json', others });

      expect(entry).toContain(
        '**Error**\n\nOnly in `package.json`\n\n**Wrong**'
      );
    });
  });

  describe('GIVEN a rule with options', () => {
    it('WHEN they are the defaults THEN there is no options block', () => {
      const setting = settingWith(['smart']);

      const entry = renderActive({ setting, hasDefaultOptions: true });

      expect(entry).toBe(FULL_ENTRY);
    });

    it('WHEN they hold a regular expression THEN it is printed as text', () => {
      const entry = renderActive({ setting: settingWith([/^a$/u]) });

      expect(entry).toContain(
        '**Options**\n\n```json\n[\n  "/^a$/u"\n]\n```\n\n**Wrong**'
      );
    });

    it('WHEN they hold functions THEN the functions are left out', () => {
      const message = (): string => 'text';
      const options = ['a', message, { message, max: 1 }];

      const entry = renderActive({ setting: settingWith(options) });

      expect(entry).toContain('[\n  "a",\n  {\n    "max": 1\n  }\n]');
    });
  });

  describe('GIVEN a rule with options around 40 lines', () => {
    it('WHEN the page names the source THEN the entry links to it', () => {
      const setting = settingWith([LONG_OPTIONS]);
      const active: ActiveRule = { ...ACTIVE_RULE_STUB, setting };
      const longOptionSources = { [active.rule]: 'packages/a/src/b.ts' };
      const page: RulePage = { ...RULE_PAGE_STUB, longOptionSources };

      const entry = renderEntry(active, RULE_EXAMPLE_STUB, page);

      expect(entry).toContain(
        '**Options**\n\nSee [`packages/a/src/b.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/a/src/b.ts)\n\n**Wrong**'
      );
    });

    it('WHEN the page names no source THEN it throws with the rule name', () => {
      const setting = settingWith([LONG_OPTIONS]);

      expect(() => renderActive({ setting })).toThrow('json/no-duplicate-keys');
    });

    it('WHEN they take exactly 40 lines THEN they are printed', () => {
      const setting = settingWith(LONG_OPTIONS.slice(1));

      const entry = renderActive({ setting });

      expect(entry).toContain('\n  38\n]\n```');
    });
  });

  describe('GIVEN an example', () => {
    it('WHEN it has over 40 lines THEN its first 10 lines and the rest count are shown', () => {
      const lines = numberedLines(41);
      const shown = numberedLines(10).join('\n');

      const entry = renderExample({ wrong: lines.join('\n') });

      expect(entry).toContain(
        `\`\`\`json\n${shown}\n\`\`\`\n\n… and 31 more lines.\n\n**Right**`
      );
    });

    it('WHEN it has 40 lines and a final newline THEN it is shown in full', () => {
      const code = numberedLines(40).join('\n');

      const entry = renderExample({ wrong: `${code}\n` });

      expect(entry).toContain(`\`\`\`json\n${code}\n\`\`\`\n\n**Right**`);
    });

    it('WHEN it has several files THEN each name is above its block', () => {
      const wrong = { 'a.ts': 'a;', 'b.component.html': '<b></b>' };

      const entry = renderExample({ wrong });

      expect(entry).toContain(
        '**Wrong**\n\n`a.ts`\n\n```ts\na;\n```\n\n`b.component.html`\n\n```html\n<b></b>\n```\n\n**Right**'
      );
    });

    it('WHEN it contains three backticks THEN the fence has four', () => {
      const entry = renderExample({ wrong: '```' });

      expect(entry).toContain('````json\n```\n````');
    });

    it('WHEN it has a note THEN the note is above the documentation link', () => {
      const entry = renderExample({ note: 'A <b> note.' });

      expect(entry).toContain('```\n\nA &lt;b> note.\n\n[Rule documentation]');
    });
  });

  describe('GIVEN the sentence of a rule', () => {
    it('WHEN it has HTML THEN only the text outside backticks is escaped', () => {
      const description = 'Disallow <b> | x in `<i>`';

      const entry = renderActive({ description });

      expect(entry).toContain('\n\nDisallow &lt;b> | x in `<i>`\n\n');
    });

    it('WHEN the example has a summary THEN it replaces the description', () => {
      const entry = renderExample({ summary: 'Own sentence.' });

      expect(entry).toContain('`\n\nOwn sentence.\n\n**Error**');
    });

    it('WHEN there is no sentence at all THEN it throws with the rule name', () => {
      expect(() => renderActive({ description: null })).toThrow(
        'json/no-duplicate-keys'
      );
    });
  });

  describe('GIVEN a rule with its full entry on another page', () => {
    it('WHEN the short entry is rendered THEN it links to the full entry', () => {
      const active: ActiveRule = {
        ...ACTIVE_RULE_STUB,
        rule: 'eqeqeq',
        setting: settingWith(['smart']),
        others: [inSpecs(null)]
      };
      const owner: RulePage = { ...RULE_PAGE_STUB, id: 'base', title: 'Base' };

      const entry = renderShortEntry(active, owner, RULE_PAGE_STUB);

      expect(entry).toBe(SHORT_ENTRY);
    });
  });

  describe('GIVEN a heading', () => {
    it.each([
      ['@angular-eslint/prefer-signals', 'angular-eslintprefer-signals'],
      [
        'From angular-eslint `tsRecommended`',
        'from-angular-eslint-tsrecommended'
      ]
    ])('WHEN it is %s THEN its anchor is %s', (heading, expected) => {
      const anchor = ruleAnchor(heading);

      expect(anchor).toBe(expected);
    });
  });
});
