# Command events

`More Events` announces commands dispatched by Obsidian's command manager, whether they came from a hotkey, the command palette, a menu or another plugin's `executeCommandById` call.

| Event | Fires when | Payload |
| --- | --- | --- |
| `more-events:command-executed` | synchronous command dispatch returns successfully | `{ id, name }` |
| `more-events:command-executing` | the dispatcher is about to run a command; cancellable | `{ id, name }`, `cancellation` |

The payload is a copy of the command's qualified id and display name. The event fires after its synchronous callback returns. Obsidian does not await asynchronous callbacks, so this event does not promise their completion or success. Obsidian also reports successful dispatch when a `checkCallback` declines to act; the event preserves that meaning. Unknown command ids and dispatches that return failure are silent. Calling a command's callback directly bypasses the dispatcher and this event.

## Stop a command before it runs

`more-events:command-executing` fires before the dispatcher runs the command's callback. Its second argument is a `Cancellation`: a listener that calls `cancellation.cancel()` keeps the callback from running. The dispatch then reports failure, so `executeCommandById` returns `false`, a keyboard shortcut is not consumed and goes on to its default handling, and no `more-events:command-executed` follows. Every listener still runs, and one that should respect an earlier veto reads `cancellation.isCancelled`. Only a call made during the event counts: a `cancel()` after an `await` changes nothing, because the command has already run.

```ts
this.registerEvent(
  this.app.workspace.on('more-events:command-executing', (command, cancellation) => {
    if (command.id === 'editor:toggle-bold') {
      cancellation.cancel();
    }
  })
);
```

Every cancellable before-event of `More Events` takes the same `Cancellation` as its last argument.

This button blocks Obsidian's `Toggle bold` command until it is pressed again:

```codescript-toolkit-button
---
caption: Block Toggle bold
---
require('/demoSetup.ts').toggleBlockingBold(app);
```

## Watch it arrive

Start listening, then run any command from the palette or its keyboard shortcut:

```codescript-toolkit-button
---
caption: Listen for commands
---
require('/demoSetup.ts').startListeningToCommands(app);
```

This button dispatches Obsidian's Save command. It produces a command notice even when the note is clean; [save events](<./06 File events.md>) require changed content:

```codescript-toolkit-button
---
caption: Dispatch Save
---
app.commands.executeCommandById('editor:save-file');
```

```codescript-toolkit-button
---
caption: Stop listening for commands
---
require('/demoSetup.ts').stopListeningToCommands();
```
