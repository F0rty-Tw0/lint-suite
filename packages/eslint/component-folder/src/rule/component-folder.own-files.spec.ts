import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { componentOf, fileComponent } from './test/utils/component-source.spec.util.ts';
import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const VERSE = fileComponent('verse');
const BAR_CHART = componentOf('BarChart', "template: '<canvas></canvas>', styleUrl: './charts.component.scss'");
const LINE_CHART = componentOf('LineChart', "template: '<canvas></canvas>', styleUrl: './charts.component.scss'");
const ORDER_NOTES_FILES = "templateUrl: './order-notes.component.html', styleUrl: './orders.component.scss'";
const ORDER_HISTORY_FILES = "templateUrl: './order-history.component.html', styleUrl: './orders.component.scss'";
const REQUIRE_FOLDER = [{ requireFolder: true }];

const { file, dispose } = writeTempWorkspace({
  'pnpm-workspace.yaml': '',
  'apps/web/package.json': '{}',
  'apps/web/src/app/style/ui/verse-foot.component.ts': componentOf('Verse', "template: '', styleUrl: './verse-foot.scss'"),
  'apps/web/src/app/style/ui/verse-text.component.ts': componentOf('Other', "template: '', styleUrls: ['./verse-text.scss']"),
  'apps/web/src/app/charts/feature/bar-chart.component.ts': BAR_CHART,
  'apps/web/src/app/charts/feature/line-chart.component.ts': LINE_CHART,
  'apps/web/src/app/orders/feature/order-notes.component.ts': componentOf('OrderNotes', ORDER_NOTES_FILES),
  'apps/web/src/app/orders/feature/order-history.component.ts': componentOf('OrderHistory', ORDER_HISTORY_FILES)
});

afterAll(dispose);

const appFile = (path: string): string => file(`apps/web/src/app/${path}`);

const severalError = (target: string): RuleTester.TestCaseError => {
  const data = { target };
  const error: RuleTester.TestCaseError = { messageId: 'severalComponents', data };

  return error;
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'accepts components that share one style file and have no file with their own name',
    filename: appFile('charts/feature/bar-chart.component.ts'),
    code: BAR_CHART
  },
  {
    name: 'accepts a component without a file of its own name in a folder with another name',
    filename: appFile('wrong/ui/foot/bar-chart.component.ts'),
    code: BAR_CHART
  },
  {
    name: 'does not count a component that only uses a shared style file',
    filename: appFile('charts/feature/verse.component.ts'),
    code: VERSE
  },
  {
    name: 'accepts a component without a file of its own name when every layer needs a folder',
    filename: appFile('charts/feature/bar-chart.component.ts'),
    code: BAR_CHART,
    options: REQUIRE_FOLDER
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports components that share a style file and have a template of their own',
    filename: appFile('orders/feature/order-notes.component.ts'),
    code: componentOf('OrderNotes', ORDER_NOTES_FILES),
    errors: [severalError('feature/order-notes/order-notes.component.ts')]
  },
  {
    name: 'reports a component with only a style file',
    filename: appFile('style/ui/verse-foot.component.ts'),
    code: componentOf('Verse', "template: '', styleUrl: './verse-foot.scss'"),
    errors: [severalError('ui/verse-foot/verse-foot.component.ts')]
  },
  {
    name: 'reports a component with only a list of style files',
    filename: appFile('style/ui/verse-text.component.ts'),
    code: componentOf('Other', "template: '', styleUrls: ['./verse-text.scss']"),
    errors: [severalError('ui/verse-text/verse-text.component.ts')]
  },
  {
    name: 'reports a component with only a template file',
    filename: appFile('style/ui/verse-foot.component.ts'),
    code: componentOf('Verse', "'templateUrl': `./verse-foot.html`"),
    errors: [severalError('ui/verse-foot/verse-foot.component.ts')]
  }
];

ruleTester.run('component-folder: files of its own', rule, { valid, invalid });
