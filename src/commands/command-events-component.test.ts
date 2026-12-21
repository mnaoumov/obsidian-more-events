import type {
  App,
  Command
} from 'obsidian';

import { castTo } from '@mnaoumov/typescript-lib/object-utils';
import {
  describe,
  expect,
  it,
  vi
} from 'vitest';

import type { Cancellation } from '../../api.d.ts';

import { CommandEventsComponent } from './command-events-component.ts';

describe('CommandEventsComponent', () => {
  it('should leave Obsidian alone if a future command manager has no dispatcher', () => {
    const component = new CommandEventsComponent({ app: castTo<App>({ commands: { executeCommand: null } }) });
    component.load();
    component.unload();
  });
  it.each([true, false])('should preserve dispatch and announce only a successful return (%s)', (success) => {
    const command: Command = { id: 'alpha:bravo', name: 'Bravo' };
    const didExecuteCommandMock = vi.fn((_command: Command) => success);
    const trigger = vi.fn();
    const commands = { executeCommand: didExecuteCommandMock };
    const component = new CommandEventsComponent({ app: castTo<App>({ commands, workspace: { trigger } }) });
    component.load();
    try {
      expect(commands.executeCommand(command)).toBe(success);
      expect(didExecuteCommandMock).toHaveBeenCalledExactlyOnceWith(command);
      expect(didExecuteCommandMock.mock.contexts[0]).toBe(commands);
      expect(trigger.mock.calls.map(([name]: unknown[]) => name)).toEqual(
        success ? ['more-events:command-executing', 'more-events:command-executed'] : ['more-events:command-executing']
      );
      expect(trigger.mock.calls.slice(1)).toEqual(success ? [['more-events:command-executed', { id: 'alpha:bravo', name: 'Bravo' }]] : []);
    } finally {
      component.unload();
    }
    expect(commands.executeCommand).toBe(didExecuteCommandMock);
  });
  it('should announce the command before dispatch with an open cancellation', () => {
    const command: Command = { id: 'alpha:bravo', name: 'Bravo' };
    const order: string[] = [];
    const commands = {
      executeCommand: vi.fn((_command: Command) => {
        order.push('dispatch');
        return true;
      })
    };
    const trigger = vi.fn((name: string, payload: unknown, cancellation?: Cancellation) => {
      order.push(name);
      if (name !== 'more-events:command-executing') {
        return;
      }
      expect(payload).toEqual({ id: 'alpha:bravo', name: 'Bravo' });
      expect(cancellation?.isCancelled).toBe(false);
    });
    const component = new CommandEventsComponent({ app: castTo<App>({ commands, workspace: { trigger } }) });
    component.load();
    try {
      expect(commands.executeCommand(command)).toBe(true);
      expect(order).toEqual(['more-events:command-executing', 'dispatch', 'more-events:command-executed']);
    } finally {
      component.unload();
    }
  });

  it('should skip the callback, report failure and announce nothing after a cancel', () => {
    const command: Command = { id: 'alpha:bravo', name: 'Bravo' };
    const didExecuteCommandMock = vi.fn((_command: Command) => true);
    const seen: boolean[] = [];
    const trigger = vi.fn((name: string, _payload: unknown, cancellation?: Cancellation) => {
      if (name !== 'more-events:command-executing' || !cancellation) {
        return;
      }
      cancellation.cancel();
      seen.push(cancellation.isCancelled);
      cancellation.cancel();
      seen.push(cancellation.isCancelled);
    });
    const commands = { executeCommand: didExecuteCommandMock };
    const component = new CommandEventsComponent({ app: castTo<App>({ commands, workspace: { trigger } }) });
    component.load();
    try {
      expect(commands.executeCommand(command)).toBe(false);
      expect(didExecuteCommandMock).not.toHaveBeenCalled();
      expect(seen).toEqual([true, true]);
      expect(trigger.mock.calls.map(([name]) => name)).toEqual(['more-events:command-executing']);
    } finally {
      component.unload();
    }
  });

  it('should ignore a cancel made after the dispatch was decided', () => {
    const command: Command = { id: 'alpha:bravo', name: 'Bravo' };
    let late: Cancellation | undefined;
    const didExecuteCommandMock = vi.fn((_command: Command) => true);
    const trigger = vi.fn((name: string, _payload: unknown, cancellation?: Cancellation) => {
      if (name === 'more-events:command-executing') {
        late = cancellation;
      }
    });
    const commands = { executeCommand: didExecuteCommandMock };
    const component = new CommandEventsComponent({ app: castTo<App>({ commands, workspace: { trigger } }) });
    component.load();
    try {
      expect(commands.executeCommand(command)).toBe(true);
      late?.cancel();
      expect(late?.isCancelled).toBe(false);
      expect(didExecuteCommandMock).toHaveBeenCalledOnce();
    } finally {
      component.unload();
    }
  });

  it('should not let a listener change the payload the executed event carries', () => {
    const command: Command = { id: 'alpha:bravo', name: 'Bravo' };
    const trigger = vi.fn((name: string, payload: unknown) => {
      if (name === 'more-events:command-executing') {
        Reflect.set(castTo<object>(payload), 'id', 'changed');
      }
    });
    const commands = { executeCommand: vi.fn((_command: Command) => true) };
    const component = new CommandEventsComponent({ app: castTo<App>({ commands, workspace: { trigger } }) });
    component.load();
    try {
      commands.executeCommand(command);
      expect(trigger.mock.calls[1]).toEqual(['more-events:command-executed', { id: 'alpha:bravo', name: 'Bravo' }]);
      expect(command.id).toBe('alpha:bravo');
    } finally {
      component.unload();
    }
  });
});
