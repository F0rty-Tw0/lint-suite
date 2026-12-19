import type {
  ActiveRule,
  RuleExample,
  RulePage,
  RuleSetting,
  SampleFile
} from '../../common/rule-docs.type.ts';

export const RULE_SETTING_STUB: RuleSetting = {
  severity: 'error',
  options: []
};

export const ACTIVE_RULE_STUB: ActiveRule = {
  rule: 'json/no-duplicate-keys',
  setting: RULE_SETTING_STUB,
  others: [],
  onlyIn: null,
  section: null,
  hasDefaultOptions: false,
  description: 'Disallow duplicate keys in JSON objects',
  url: 'https://example.test/no-duplicate-keys'
};

export const RULE_EXAMPLE_STUB: RuleExample = {
  rule: 'json/no-duplicate-keys',
  wrong: '{ "a": 1, "a": 2 }',
  right: '{ "a": 1 }'
};

const preset: RulePage['preset'] = { linter: 'eslint', config: [] };

const sample: SampleFile = { name: 'x.json', label: '*.json' };

export const RULE_PAGE_STUB: RulePage = {
  id: 'json',
  title: 'JSON',
  intro: 'This preset checks `.json` files.',
  preset,
  longOptionSources: {},
  samples: [sample],
  extended: async () => Promise.resolve([])
};
