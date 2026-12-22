import type { Cancellation } from '../api.d.ts';

/**
 * Dispatches a cancellable before-event with a fresh {@link Cancellation}. Only a cancel made while the event is
 * being dispatched counts, so a listener that calls `cancel()` later changes nothing.
 *
 * @param dispatch - Triggers the event, handing its listeners the cancellation as the last argument.
 * @returns Whether a listener cancelled the action.
 */
export function isDispatchCancelled(dispatch: (cancellation: Cancellation) => void): boolean {
  let isCancelled = false;
  let isDispatching = true;
  const cancellation: Cancellation = {
    cancel(): void {
      if (isDispatching) {
        isCancelled = true;
      }
    },
    get isCancelled(): boolean {
      return isCancelled;
    }
  };
  try {
    dispatch(cancellation);
  } finally {
    isDispatching = false;
  }
  return isCancelled;
}
