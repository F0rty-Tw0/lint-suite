# Storybook

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: node --conditions=development shared/rule-docs/src/build-rule-docs.ts -->

This preset checks Storybook stories and the `.storybook/main` file.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From eslint-plugin-storybook `flat/recommended`](#from-eslint-plugin-storybook-flatrecommended)

## Rules added by lint-suite

### `storybook/csf-component`

Set `component` in the default export. Storybook uses it to create the controls and the table of inputs.

**Warning**

Only in `*.stories.ts`

**Wrong**

```ts
export default {
  title: 'Forms/Button'
};

export const Primary = { args: { label: 'Save' } };
```

**Right**

```ts
import { ButtonComponent } from './button.component';

export default {
  title: 'Forms/Button',
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/csf-component.md)

### `storybook/no-stories-of`

Replace `storiesOf`, which Storybook 8 removed, with a default export for the component and one named export for each story.

**Error**

Only in `*.stories.ts`

**Wrong**

```ts
import { storiesOf } from '@storybook/angular';

import { ButtonComponent } from './button.component';

storiesOf('Forms/Button', module).add('Primary', () => ({
  component: ButtonComponent,
  props: { label: 'Save' }
}));
```

**Right**

```ts
import { ButtonComponent } from './button.component';

export default {
  title: 'Forms/Button',
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/no-stories-of.md)

## From eslint-plugin-storybook `flat/recommended`

### `storybook/await-interactions`

Put `await` before each `userEvent`, `expect` and `waitFor` call in a `play` function. Otherwise the next step starts before this one is done.

**Error**

Only in `*.stories.ts`

**Wrong**

```ts
import { expect, userEvent } from 'storybook/test';

export default { component: CounterComponent };

export const Clicked = {
  play: async ({ canvas }) => {
    userEvent.click(canvas.getByRole('button'));
    expect(canvas.getByText('1 click')).toBeVisible();
  }
};
```

**Right**

```ts
import { expect, userEvent } from 'storybook/test';

export default { component: CounterComponent };

export const Clicked = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'));
    await expect(canvas.getByText('1 click')).toBeVisible();
  }
};
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/await-interactions.md)

### `storybook/context-in-play-function`

Pass the context on when you call the `play` function of another story. Without it, that function has no `canvas` to work with.

**Error**

Only in `*.stories.ts`

**Wrong**

```ts
export default { component: LoginFormComponent };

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
```

**Right**

```ts
export default { component: LoginFormComponent };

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
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/context-in-play-function.md)

### `storybook/default-exports`

Add a default export that names the component. Storybook cannot load a story file without it.

**Error**

Only in `*.stories.ts`

**Wrong**

```ts
import { ButtonComponent } from './button.component';

export const Primary = { args: { label: 'Save' } };
```

**Right**

```ts
import { ButtonComponent } from './button.component';

export default { component: ButtonComponent };

export const Primary = { args: { label: 'Save' } };
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/default-exports.md)

### `storybook/hierarchy-separator`

Separate the groups in a `title` with `/`. Storybook no longer splits a title at `|`.

**Warning**

Only in `*.stories.ts`

**Wrong**

```ts
export default {
  title: 'Forms|Button',
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
```

**Right**

```ts
export default {
  title: 'Forms/Button',
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/hierarchy-separator.md)

### `storybook/no-redundant-story-name`

Remove a `name` that is the same as the one Storybook makes from the export: `PrimaryButton` becomes "Primary Button" by itself.

**Warning**

Only in `*.stories.ts`

**Wrong**

```ts
export default { component: ButtonComponent };

export const PrimaryButton = {
  name: 'Primary Button',
  args: { label: 'Save' }
};
```

**Right**

```ts
export default { component: ButtonComponent };

export const PrimaryButton = {
  args: { label: 'Save' }
};
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/no-redundant-story-name.md)

### `storybook/no-renderer-packages`

Import from the framework package in your `.storybook/main` file, such as `@storybook/react-vite`, not from the renderer package `@storybook/react`.

**Error**

Only in `*.stories.ts`

**Wrong**

```ts
import type { Meta } from '@storybook/react';

import { Button } from './button';

const meta: Meta<typeof Button> = { component: Button };

export default meta;

export const Primary = { args: { label: 'Save' } };
```

**Right**

```ts
import type { Meta } from '@storybook/react-vite';

import { Button } from './button';

const meta: Meta<typeof Button> = { component: Button };

export default meta;

export const Primary = { args: { label: 'Save' } };
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/no-renderer-packages.md)

### `storybook/no-uninstalled-addons`

List only addons that are in your `package.json`. Correct the name, or install the addon.

**Error**

Only in `.storybook/main.ts`

**Wrong**

`.storybook/main.ts`

```ts
export default {
  framework: '@storybook/angular',
  stories: ['../src/**/*.stories.ts'],
  addons: ['@storybook/addon-doc']
};
```

**Right**

`.storybook/main.ts`

```ts
export default {
  framework: '@storybook/angular',
  stories: ['../src/**/*.stories.ts'],
  addons: ['@storybook/addon-docs']
};
```

In this example `package.json` lists `@storybook/addon-docs`. ESLint reads the `package.json` of the folder it runs in, so in a monorepo it may not see an addon that only the app lists.

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/no-uninstalled-addons.md)

### `storybook/prefer-pascal-case`

Start the name of a story with a capital letter.

**Warning**

Only in `*.stories.ts`

**Wrong**

```ts
export default { component: ButtonComponent };

export const primaryButton = { args: { label: 'Save' } };
```

**Right**

```ts
export default { component: ButtonComponent };

export const PrimaryButton = { args: { label: 'Save' } };
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/prefer-pascal-case.md)

### `storybook/static-csf-properties`

Write `title`, `id`, `tags`, `includeStories` and `excludeStories` as fixed values. Storybook reads them without running the file, so it cannot work out an imported value or a function call.

**Error**

Only in `*.stories.ts`

**Wrong**

```ts
import { GROUP } from './groups';

export default {
  title: `${GROUP}/Button`,
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
```

**Right**

```ts
export default {
  title: 'Forms/Button',
  component: ButtonComponent
};

export const Primary = { args: { label: 'Save' } };
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/static-csf-properties.md)

### `storybook/story-exports`

Export at least one story from a story file. Without one, Storybook has nothing to show.

**Error**

Only in `*.stories.ts`

**Wrong**

```ts
export default { component: ButtonComponent };

const Primary = { args: { label: 'Save' } };
```

**Right**

```ts
export default { component: ButtonComponent };

export const Primary = { args: { label: 'Save' } };
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/story-exports.md)

### `storybook/use-storybook-expect`

Import `expect` from `storybook/test`. A story runs in the browser, where the global `expect` of a test runner does not exist.

**Error**

Only in `*.stories.ts`

**Wrong**

```ts
export default { component: ButtonComponent };

export const Primary = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeEnabled();
  }
};
```

**Right**

```ts
import { expect } from 'storybook/test';

export default { component: ButtonComponent };

export const Primary = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeEnabled();
  }
};
```

The report names `@storybook/test`. Since Storybook 9 that package is `storybook/test`.

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/use-storybook-expect.md)

### `storybook/use-storybook-testing-library`

Import `userEvent`, `within` and the other Testing Library functions from `storybook/test`. Storybook then shows each step in the Interactions panel.

**Error**

Only in `*.stories.ts`

**Wrong**

```ts
import userEvent from '@testing-library/user-event';

export default { component: CounterComponent };

export const Clicked = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'));
  }
};
```

**Right**

```ts
import { userEvent } from 'storybook/test';

export default { component: CounterComponent };

export const Clicked = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'));
  }
};
```

[Rule documentation](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/use-storybook-testing-library.md)
