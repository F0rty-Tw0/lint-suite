import type { LayerCase } from './layer-imports.type.ts';

const ORDERS = 'libs/orders';
const COMMON = 'libs/common';

const importing = (isReported: boolean, imports: [string, string][]): LayerCase[] => {
  return imports.map(([file, target]) => {
    const layerCase: LayerCase = { file, target, isReported };

    return layerCase;
  });
};

const ALLOWED = importing(false, [
  [`${ORDERS}/src/index.ts`, './lib/feature/list'],
  [`${ORDERS}/src/index.ts`, './lib/plain'],
  [`${ORDERS}/src/lib/feature/index.ts`, './list'],
  [`${ORDERS}/src/lib/feature/page.ts`, '../plain'],
  [`${ORDERS}/src/lib/feature/page.ts`, '../config/env'],
  [`${ORDERS}/src/lib/feature/page.spec.ts`, '../test/common/order'],
  [`${ORDERS}/src/lib/data-access/orders.ts`, '../config/env'],
  [`${ORDERS}/src/lib/ui/table.ts`, './config/columns'],
  [`${ORDERS}/src/lib/ui/table.ts`, '../common/order'],
  [`${ORDERS}/src/lib/ui/table.ts`, '../../../../common/src'],
  [`${ORDERS}/src/lib/config/routes.ts`, '../feature/list'],
  [`${ORDERS}/src/lib/common/stubs/index.ts`, './order.stub'],
  [`${ORDERS}/src/lib/test/index.ts`, '../common/stubs/order.stub'],
  [`${ORDERS}/src/lib/test/utils/render.ts`, '../../feature/list'],
  [`${ORDERS}/src/main.ts`, './lib/feature/list'],
  [`${ORDERS}/src/test-setup.ts`, './lib/test/setup'],
  [`${ORDERS}/src/testing.ts`, './lib/test/common/order'],
  [`${ORDERS}/src/testing.ts`, './lib/common/order.stub'],
  [`${ORDERS}/vite.config.ts`, './src/lib/test/setup'],
  [`${COMMON}/src/index.ts`, './lib/utils/dates'],
  [`${COMMON}/src/lib/money/index.ts`, './utils/round'],
  [`${COMMON}/logger/src/index.ts`, './lib/utils/format'],
  ['libs/testing/src/index.ts', './lib/order.stub'],
  ['libs/config/src/lib/ui/form.ts', '../common/field']
]);

const REPORTED = importing(true, [
  [`${ORDERS}/src/index.ts`, './lib/test/common/order'],
  [`${ORDERS}/src/index.ts`, './lib/common/order.stub'],
  [`${ORDERS}/src/index.ts`, './lib/common/stubs'],
  [`${ORDERS}/src/main.ts`, './lib/test/setup'],
  [`${ORDERS}/src/lib/feature/page.ts`, '../data-access/orders'],
  [`${ORDERS}/src/lib/feature/page.ts`, '../test/common/order'],
  [`${ORDERS}/src/lib/config/routes.ts`, '../test/setup'],
  [`${ORDERS}/src/lib/ui/table.ts`, '../feature/list'],
  [`${ORDERS}/src/lib/ui/table.ts`, '../config/env'],
  [`${ORDERS}/src/lib/ui/index.ts`, '../feature/list'],
  [`${ORDERS}/src/lib/utils/total.ts`, '../configs/env'],
  [`${ORDERS}/src/lib/common/order.ts`, '../utils/total'],
  [`${COMMON}/src/index.ts`, './lib/test/stubs/date'],
  ['libs/config/src/lib/ui/form.ts', '../feature/editor']
]);

export const LAYER_CASES: LayerCase[] = [...ALLOWED, ...REPORTED];
