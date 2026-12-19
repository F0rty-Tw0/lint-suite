import { describe, expect, it } from 'vitest';

import {
  createPackageConsumer,
  runPackageConsumerSmoke,
  typecheckPackageConsumer
} from './test/utils/package-consumer.spec.util.ts';

describe('FEATURE: packed package consumer', (): void => {
  describe('GIVEN built public packages', (): void => {
    it('WHEN installed in isolation THEN dependencies and declarations resolve', async (): Promise<void> => {
      const consumer = await createPackageConsumer();

      try {
        expect(() => runPackageConsumerSmoke(consumer)).not.toThrow();
        expect(() => {
          typecheckPackageConsumer(consumer);
        }).not.toThrow();
      } finally {
        await consumer.dispose();
      }
    }, 300_000);
  });
});
