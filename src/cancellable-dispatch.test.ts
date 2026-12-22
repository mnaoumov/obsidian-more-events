import {
  describe,
  expect,
  it
} from 'vitest';

import type { Cancellation } from '../api.d.ts';

import { isDispatchCancelled } from './cancellable-dispatch.ts';

describe('isDispatchCancelled', () => {
  it('should report no cancel when no listener asks for one', () => {
    const seen: boolean[] = [];
    const isCancelled = isDispatchCancelled((cancellation) => {
      seen.push(cancellation.isCancelled);
    });
    expect(isCancelled).toBe(false);
    expect(seen).toEqual([false]);
  });

  it('should report a cancel, show it to later listeners and tolerate a repeated one', () => {
    const seen: boolean[] = [];
    const isCancelled = isDispatchCancelled((cancellation) => {
      cancellation.cancel();
      seen.push(cancellation.isCancelled);
      cancellation.cancel();
      seen.push(cancellation.isCancelled);
    });
    expect(isCancelled).toBe(true);
    expect(seen).toEqual([true, true]);
  });

  it('should ignore a cancel made after the dispatch', () => {
    const late: Cancellation[] = [];
    const isCancelled = isDispatchCancelled((cancellation) => {
      late.push(cancellation);
    });
    late[0]?.cancel();
    expect(isCancelled).toBe(false);
    expect(late[0]?.isCancelled).toBe(false);
  });

  it('should close the cancellation when the dispatch throws', () => {
    const late: Cancellation[] = [];
    expect(() =>
      isDispatchCancelled((cancellation) => {
        late.push(cancellation);
        throw new Error('listener');
      })
    ).toThrow('listener');
    late[0]?.cancel();
    expect(late[0]?.isCancelled).toBe(false);
  });
});
