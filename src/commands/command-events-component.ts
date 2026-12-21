import type { App } from 'obsidian';

import { MonkeyAroundComponent } from '@mnaoumov/obsidian-lib/components/monkey-around-component';

import type {
  Cancellation,
  ExecutedCommand
} from '../../api.d.ts';

import {
  COMMAND_EXECUTED_EVENT_NAME,
  COMMAND_EXECUTING_EVENT_NAME
} from '../api/more-events-api.ts';

/**
Parameters for the command announcer.
*/
export interface CommandEventsComponentConstructorParams {
  /**
  The application whose command manager is observed.
  */
  readonly app: App;
}

/**
Announces command dispatch before the callback runs, with the chance to cancel it, and after a successful
synchronous dispatch, not asynchronous callback completion.
*/
export class CommandEventsComponent extends MonkeyAroundComponent {
  private readonly app: App;

  /** Creates the announcer.
   * @param params - The application.
   */
  public constructor(params: CommandEventsComponentConstructorParams) {
    super();
    this.app = params.app;
  }

  /**
  Installs the command manager patch.
  */
  public override onload(): void {
    super.onload();
    if (typeof this.app.commands.executeCommand !== 'function') {
      return;
    }
    this.registerMethodPatch({
      $object: this.app.commands,
      methodName: 'executeCommand',
      patchHandler: ({ fallback, originalArguments: [command] }) => {
        const { id, name } = command;
        if (this.isCancelled({ id, name })) {
          return false;
        }
        const isResult = fallback();
        if (isResult) {
          this.app.workspace.trigger(COMMAND_EXECUTED_EVENT_NAME, { id, name });
        }
        return isResult;
      }
    });
  }

  private isCancelled(command: ExecutedCommand): boolean {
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
      this.app.workspace.trigger(COMMAND_EXECUTING_EVENT_NAME, { ...command }, cancellation);
    } finally {
      isDispatching = false;
    }
    return isCancelled;
  }
}
