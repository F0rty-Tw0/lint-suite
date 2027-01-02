import { describe, expect, it } from 'vitest';

import { targetRead } from '../test/utils/target-read.spec.util.ts';
import { callBehind, isCalled, isInLoopTest } from './call-member.util.ts';

describe('FEATURE: member of a call', () => {
  describe('GIVEN a member on a call', () => {
    it.each([
      ['nothing around it', 'find(id).target;'],
      ['parentheses', '(find(id)).target;'],
      ['`!`', 'find(id)!.target;'],
      ['`as`', '(find(id) as Order).target;'],
      ['`satisfies`', '(find(id) satisfies Order).target;'],
      ['angle brackets', '(<Order>find(id)).target;'],
      ['a chain around it', '(find?.(id)).target;'],
      ['two wrappers', '(find?.(id)! as Order).target;']
    ])('WHEN the call has %s THEN the call is found', (_title, code) => {
      const { member } = targetRead(code);

      const call = callBehind(member.object);

      expect(call?.type).toBe('CallExpression');
    });
  });

  describe('GIVEN a member on something else', () => {
    it.each(['order.target;', 'new Order().target;', '(await load()).target;', "import('x').target;", '(find(id) ?? other).target;'])(
      'WHEN the code is %s THEN no call is found',
      (code) => {
        const { member } = targetRead(code);

        const call = callBehind(member.object);

        expect(call).toBeUndefined();
      }
    );
  });

  describe('GIVEN a member that is called', () => {
    it.each([
      'order.target();',
      'order?.target();',
      'order.target?.();',
      '(order.target)();',
      '(order?.target)();',
      'order.target!();',
      '(order.target as Run)();',
      'order.target`text`;'
    ])('WHEN the code is %s THEN it counts as called', (code) => {
      const { member } = targetRead(code);

      const result = isCalled(member);

      expect(result).toBe(true);
    });
  });

  describe('GIVEN a member that is not called itself', () => {
    it.each([
      'order.target;',
      'use(order.target);',
      'order.target.run();',
      'new order.target();',
      'order.target = 1;',
      'html`${order.target}`;'
    ])('WHEN the code is %s THEN it does not count as called', (code) => {
      const { member } = targetRead(code);

      const result = isCalled(member);

      expect(result).toBe(false);
    });
  });

  describe('GIVEN a member that a loop reads again in each round', () => {
    it.each([
      'while (order.target) next();',
      'do next(); while (order.target);',
      'for (; order.target; ) next();',
      'for (; ; order.target) next();',
      'while (ready && !order.target) next();'
    ])('WHEN the code is %s THEN it stands in the loop test', (code) => {
      const { member } = targetRead(code);

      const result = isInLoopTest(member);

      expect(result).toBe(true);
    });
  });

  describe('GIVEN a member that is not a part of a loop test', () => {
    it.each([
      'order.target;',
      'while (ready) order.target;',
      'do order.target; while (ready);',
      'for (order.target; ready; ) next();',
      'for (;;) order.target;',
      'for (const row of order.target) next();',
      'while (rows.some(() => order.target)) next();',
      'while (rows.some(function () { return order.target; })) next();'
    ])('WHEN the code is %s THEN it stands outside of a loop test', (code) => {
      const { member } = targetRead(code);

      const result = isInLoopTest(member);

      expect(result).toBe(false);
    });
  });
});
