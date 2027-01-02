import type { PageId, SampleFile } from '../common/rule-docs.type.ts';

/** The first sample of a page also names the file of a single-file example. */
export const PAGE_SAMPLES: Readonly<Record<PageId, SampleFile[]>> = {
  base: [
    { name: 'x.ts', label: '*.ts' },
    { name: 'x.js', label: '*.js' },
    { name: 'x.spec.ts', label: '*.spec.ts' },
    { name: 'x.action.ts', label: '*.action.ts' },
    { name: 'x.state.ts', label: '*.state.ts' }
  ],
  javascript: [
    { name: 'x.js', label: '*.js' },
    { name: 'x.cjs', label: '*.cjs' }
  ],
  typescript: [
    { name: 'x.ts', label: '*.ts' },
    { name: 'x.spec.ts', label: '*.spec.ts' },
    { name: 'x.action.ts', label: '*.action.ts' },
    { name: 'x.actions.ts', label: '*.actions.ts' },
    { name: 'x.state.ts', label: '*.state.ts' },
    { name: 'x.stub.ts', label: '*.stub.ts' },
    { name: 'x.stories.ts', label: '*.stories.ts' },
    { name: 'x.e2e.ts', label: '*.e2e.ts' },
    { name: 'x.d.ts', label: '*.d.ts' }
  ],
  angular: [
    { name: 'x.ts', label: '*.ts' },
    { name: 'x.spec.ts', label: '*.spec.ts' },
    { name: 'x.stories.ts', label: '*.stories.ts' },
    { name: 'x.action.ts', label: '*.action.ts' },
    { name: 'feature/x.ts', label: 'feature/*.ts' },
    { name: 'main.ts', label: 'main.ts' },
    { name: 'src/x.routes.ts', label: 'src/*.routes.ts' },
    { name: 'src/app/x.ts', label: 'src/app/*.ts' },
    { name: 'src/app/ui/x.ts', label: 'src/app/*/*.ts' },
    { name: 'src/app/ui/a/x.ts', label: 'src/app/*/*/*.ts' },
    { name: 'src/app/ui/a/b/x.ts', label: 'src/app/*/*/*/*.ts' },
    { name: 'src/app/feature/x.ts', label: 'src/app/feature/*.ts' },
    { name: 'src/app/feature/a/x.ts', label: 'src/app/feature/*/*.ts' },
    { name: 'src/app/feature/a/b/x.ts', label: 'src/app/feature/*/*/*.ts' }
  ],
  'angular-template': [
    { name: 'x.component.html', label: '*.component.html' },
    { name: 'index.html', label: 'index.html' }
  ],
  rxjs: [
    { name: 'x.ts', label: '*.ts' },
    { name: 'x.spec.ts', label: '*.spec.ts' }
  ],
  vitest: [
    { name: 'x.spec.ts', label: '*.spec.ts' },
    { name: 'src/x.ts', label: 'src/**/*.ts' }
  ],
  playwright: [{ name: 'x.e2e.ts', label: '*.e2e.ts' }],
  fastify: [
    { name: 'x.ts', label: '*.ts' },
    { name: 'x.action.ts', label: '*.action.ts' },
    { name: 'feature/x.ts', label: 'feature/**/*.ts' },
    { name: 'feature/x.action.ts', label: 'feature/**/*.action.ts' },
    { name: 'src/data-access/x.ts', label: 'src/data-access/*.ts' },
    { name: 'src/feature/x.ts', label: 'src/feature/*.ts' }
  ],
  json: [
    { name: 'x.json', label: '*.json' },
    { name: 'tsconfig.json', label: 'tsconfig.json' }
  ],
  storybook: [
    { name: 'x.stories.ts', label: '*.stories.ts' },
    { name: '.storybook/main.ts', label: '.storybook/main.ts' }
  ],
  boundaries: [
    { name: 'x.ts', label: '*.ts' },
    { name: 'src/feature/x.ts', label: 'src/feature/*.ts' },
    { name: 'src/data-access/x.ts', label: 'src/data-access/*.ts' },
    { name: 'package.json', label: 'package.json' },
    { name: 'x.stories.ts', label: '*.stories.ts' }
  ],
  stylelint: [
    { name: 'x.scss', label: '*.scss' },
    { name: 'x.css', label: '*.css' },
    { name: 'x.ts', label: '*.ts' },
    { name: '_tokens.scss', label: '_tokens.scss' }
  ]
};
