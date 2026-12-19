import type { RuleExample } from '../../common/rule-docs.type.ts';

export const STORYBOOK_RECOMMENDED_EXAMPLES: RuleExample[] = [
  {
    rule: 'storybook/await-interactions',
    summary:
      'Put `await` before each `userEvent`, `expect` and `waitFor` call in a `play` function. Otherwise the next step starts before this one is done.',
    wrong: `import { expect, userEvent } from 'storybook/test';

export default { component: CounterComponent };

export const Clicked = {
  play: async ({ canvas }) => {
    userEvent.click(canvas.getByRole('button'));
    expect(canvas.getByText('1 click')).toBeVisible();
  }
};
`,
    right: `import { expect, userEvent } from 'storybook/test';

export default { component: CounterComponent };

export const Clicked = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'));
    await expect(canvas.getByText('1 click')).toBeVisible();
  }
};
`
  },
  {
    rule: 'storybook/context-in-play-function',
    summary:
      'Pass the context on when you call the `play` function of another story. Without it, that function has no `canvas` to work with.',
    wrong: `export default { component: LoginFormComponent };

export const Filled = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Name'), 'Ada');
  }
};

export const Submitted = {
  play: async (context) => {
    await Filled.play();
    await context.userEvent.click(context.canvas.getByRole('button'));
  }
};
`,
    right: `export default { component: LoginFormComponent };

export const Filled = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Name'), 'Ada');
  }
};

export const Submitted = {
  play: async (context) => {
    await Filled.play(context);
    await context.userEvent.click(context.canvas.getByRole('button'));
  }
};
`
  },
  {
    rule: 'storybook/default-exports',
    summary:
      'Add a default export that names the component. Storybook cannot load a story file without it.',
    wrong: `import { ButtonComponent } from './button.component';

export const Primary = { args: { label: 'Save' } };
`,
    right: `import { ButtonComponent } from './button.component';

export default { component: ButtonComponent };

export const Primary = { args: { label: 'Save' } };
`
  },
  {
    rule: 'storybook/hierarchy-separator',
    summary:
      'Separate the groups in a `title` with `/`. Storybook no longer splits a title at `|`.',
    wrong: `export default {
  title: 'Forms|Button',
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
`,
    right: `export default {
  title: 'Forms/Button',
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
`
  },
  {
    rule: 'storybook/no-redundant-story-name',
    summary:
      'Remove a `name` that is the same as the one Storybook makes from the export: `PrimaryButton` becomes "Primary Button" by itself.',
    wrong: `export default { component: ButtonComponent };

export const PrimaryButton = {
  name: 'Primary Button',
  args: { label: 'Save' }
};
`,
    right: `export default { component: ButtonComponent };

export const PrimaryButton = {
  args: { label: 'Save' }
};
`
  },
  {
    rule: 'storybook/no-renderer-packages',
    summary:
      'Import from the framework package in your `.storybook/main` file, such as `@storybook/react-vite`, not from the renderer package `@storybook/react`.',
    wrong: `import type { Meta } from '@storybook/react';

import { Button } from './button';

const meta: Meta<typeof Button> = { component: Button };

export default meta;

export const Primary = { args: { label: 'Save' } };
`,
    right: `import type { Meta } from '@storybook/react-vite';

import { Button } from './button';

const meta: Meta<typeof Button> = { component: Button };

export default meta;

export const Primary = { args: { label: 'Save' } };
`
  },
  {
    rule: 'storybook/prefer-pascal-case',
    summary: 'Start the name of a story with a capital letter.',
    wrong: `export default { component: ButtonComponent };

export const primaryButton = { args: { label: 'Save' } };
`,
    right: `export default { component: ButtonComponent };

export const PrimaryButton = { args: { label: 'Save' } };
`
  },
  {
    rule: 'storybook/static-csf-properties',
    summary:
      'Write `title`, `id`, `tags`, `includeStories` and `excludeStories` as fixed values. Storybook reads them without running the file, so it cannot work out an imported value or a function call.',
    wrong: `import { GROUP } from './groups';

export default {
  title: \`\${GROUP}/Button\`,
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
`,
    right: `export default {
  title: 'Forms/Button',
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
`
  },
  {
    rule: 'storybook/story-exports',
    summary:
      'Export at least one story from a story file. Without one, Storybook has nothing to show.',
    wrong: `export default { component: ButtonComponent };

const Primary = { args: { label: 'Save' } };
`,
    right: `export default { component: ButtonComponent };

export const Primary = { args: { label: 'Save' } };
`
  },
  {
    rule: 'storybook/use-storybook-expect',
    summary:
      'Import `expect` from `storybook/test`. A story runs in the browser, where the global `expect` of a test runner does not exist.',
    wrong: `export default { component: ButtonComponent };

export const Primary = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeEnabled();
  }
};
`,
    right: `import { expect } from 'storybook/test';

export default { component: ButtonComponent };

export const Primary = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeEnabled();
  }
};
`,
    note: 'The report names `@storybook/test`. Since Storybook 9 that package is `storybook/test`.'
  },
  {
    rule: 'storybook/use-storybook-testing-library',
    summary:
      'Import `userEvent`, `within` and the other Testing Library functions from `storybook/test`. Storybook then shows each step in the Interactions panel.',
    wrong: `import userEvent from '@testing-library/user-event';

export default { component: CounterComponent };

export const Clicked = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'));
  }
};
`,
    right: `import { userEvent } from 'storybook/test';

export default { component: CounterComponent };

export const Clicked = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'));
  }
};
`
  },
  {
    rule: 'storybook/no-uninstalled-addons',
    summary:
      'List only addons that are in your `package.json`. Correct the name, or install the addon.',
    wrong: {
      '.storybook/main.ts': `export default {
  framework: '@storybook/angular',
  stories: ['../src/**/*.stories.ts'],
  addons: ['@storybook/addon-doc']
};
`
    },
    right: {
      '.storybook/main.ts': `export default {
  framework: '@storybook/angular',
  stories: ['../src/**/*.stories.ts'],
  addons: ['@storybook/addon-docs']
};
`
    },
    note: 'In this example `package.json` lists `@storybook/addon-docs`. ESLint reads the `package.json` of the folder it runs in, so in a monorepo it may not see an addon that only the app lists.'
  }
];
