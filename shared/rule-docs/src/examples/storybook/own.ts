import type { RuleExample } from '../../common/rule-docs.type.ts';

export const STORYBOOK_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: 'storybook/csf-component',
    summary:
      'Set `component` in the default export. Storybook uses it to create the controls and the table of inputs.',
    wrong: `export default {
  title: 'Forms/Button'
};

export const Primary = { args: { label: 'Save' } };
`,
    right: `import { ButtonComponent } from './button.component';

export default {
  title: 'Forms/Button',
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
`
  },
  {
    rule: 'storybook/no-stories-of',
    summary:
      'Replace `storiesOf`, which Storybook 8 removed, with a default export for the component and one named export for each story.',
    wrong: `import { storiesOf } from '@storybook/angular';

import { ButtonComponent } from './button.component';

storiesOf('Forms/Button', module).add('Primary', () => ({
  component: ButtonComponent,
  props: { label: 'Save' }
}));
`,
    right: `import { ButtonComponent } from './button.component';

export default {
  title: 'Forms/Button',
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
`
  }
];
