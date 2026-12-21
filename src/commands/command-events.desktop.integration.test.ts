import { evalInObsidian } from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  describe,
  expect,
  it
} from 'vitest';

describe('Command dispatch events', () => {
  it('should announce successful dispatch once, after the callback, and ignore unknown ids', { timeout: 120_000 }, async () => {
    const result = await evalInObsidian({
      callback({ app }) {
        const calls: string[] = [];
        const id = 'more-events-test:alpha';
        app.commands.addCommand({
          callback: () => {
            calls.push('callback');
          },
          id,
          name: 'Alpha'
        });
        const ref = app.workspace.on('more-events:command-executed', (command) => {
          if (command.id === id) {
            calls.push(`${command.id}:${command.name}`);
          }
        });
        try {
          const isUnknown = app.commands.executeCommandById('more-events-test:missing');
          const isSuccess = app.commands.executeCommandById(id);
          return { calls, success: isSuccess, unknown: isUnknown };
        } finally {
          app.workspace.offref(ref);
          app.commands.removeCommand(id);
        }
      },
      vaultPath: getTemporaryVault().path
    });
    expect(result).toEqual({ calls: ['callback', 'more-events-test:alpha:Alpha'], success: true, unknown: false });
  });

  it('should announce the command before its callback and let a listener cancel it', { timeout: 120_000 }, async () => {
    const result = await evalInObsidian({
      callback({ app }) {
        const calls: string[] = [];
        const id = 'more-events-test:bravo';
        let shouldCancel = false;
        app.commands.addCommand({
          callback: () => {
            calls.push('callback');
          },
          id,
          name: 'Bravo'
        });
        const executingRef = app.workspace.on('more-events:command-executing', (command, cancellation) => {
          if (command.id !== id) {
            return;
          }
          calls.push(`executing:${command.name}`);
          if (shouldCancel) {
            cancellation.cancel();
          }
        });
        const executedRef = app.workspace.on('more-events:command-executed', (command) => {
          if (command.id === id) {
            calls.push('executed');
          }
        });
        try {
          const isAllowed = app.commands.executeCommandById(id);
          calls.push('---');
          shouldCancel = true;
          const isCancelledRun = app.commands.executeCommandById(id);
          return { allowed: isAllowed, calls, cancelled: isCancelledRun };
        } finally {
          app.workspace.offref(executingRef);
          app.workspace.offref(executedRef);
          app.commands.removeCommand(id);
        }
      },
      vaultPath: getTemporaryVault().path
    });
    expect(result).toEqual({
      allowed: true,
      calls: ['executing:Bravo', 'callback', 'executed', '---', 'executing:Bravo'],
      cancelled: false
    });
  });
});
