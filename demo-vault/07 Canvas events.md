# Canvas events

Obsidian's canvas tells a plugin nothing about what happens on it: not when the selection changes, not when a card is added or moved, not when the canvas is made read-only, a card opens its editor or the canvas is panned or zoomed, and it offers no place to add a button to the toolbar above a selection. Every canvas plugin that needs one of these patches the canvas's internals for itself. This plugin patches them once, for everybody.

| Event                                     | Fires once                                                           | Payload                                   |
| ----------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------- |
| `more-events:canvas-content-changed`      | a node or a connection was added, changed, moved, resized or removed | `leaf`, `change`                          |
| `more-events:canvas-node-editing-changed` | a card started or stopped being edited                               | `leaf`, `nodeId`, `isEditing`             |
| `more-events:canvas-node-rendered`        | a card's element was built, or brought up to date                    | `leaf`, `node`, `nodeEl`, `isFirstRender` |
| `more-events:canvas-read-only-changed`    | the canvas was made read-only, or editable again                     | `leaf`, `isReadOnly`                      |
| `more-events:canvas-selection-changed`    | what is selected changed                                             | `leaf`, `selection`                       |
| `more-events:canvas-toolbar-rendered`     | the toolbar above a selection was built                              | `leaf`, `toolbarEl`, `selection`          |
| `more-events:canvas-viewport-changed`     | the canvas was panned or zoomed, and came to rest                    | `leaf`, `viewport`                        |

`change` lists the ids of the nodes and of the connections that were `added`, `changed` and `removed`. `selection` holds copies of the selected nodes and connections, as the canvas file stores them. `viewport` is `{ x, y, zoom }`: the canvas point in the middle of the view, and the zoom as a power of two (0 is 100 %), the same three numbers the canvas keeps in its tab's state. `node` is a copy of the card as the canvas file stores it, `nodeEl` the card's element, and `isFirstRender` whether this pass built it.

## Watch them arrive

Open the demo canvas:

```codescript-toolkit-button
---
caption: Open the demo canvas
---
await require('/demoSetup.ts').openDemoCanvas(app);
```

Start listening. This shows a notice for each event, and adds an info button to the toolbar above a selection:

```codescript-toolkit-button
---
caption: Start listening
---
require('/demoSetup.ts').startListeningToCanvasEvents(app);
```

Manual equivalent: the six `on(...)` calls from your own plugin. The buttons leave `more-events:canvas-node-rendered` out, because it fires for every card the canvas draws and a notice for each would bury the rest.

Now click a card, drag it, double-click it to edit it, press the toolbar's new info button, and pan or zoom the canvas. The canvas's settings button, at its top right, has the **Read-only** item. Then stop:

```codescript-toolkit-button
---
caption: Stop listening
---
require('/demoSetup.ts').stopListeningToCanvasEvents();
```

## What the events promise

- **Selection** is announced once per gesture, on the frame the canvas draws it, so clearing a selection and selecting something else is one event, and a gesture that ends where it started is none.
- **Content** is announced for every edit the canvas commits, for an undo and a redo, and for the canvas file changing on disk while it is open, from Sync or another editor.
- **Read-only** is announced for a real change only.
- **Card editing** is announced when a text card or a note card opens its editor in place, and when it closes it.
- **The toolbar** is announced each time Obsidian builds it, after its own buttons, so a button added from the event shows beside them. Obsidian empties the toolbar before each build, so add the button every time.
- **A card rendered** is announced after each render pass Obsidian makes for it, its own content included: the first builds the element, and each later one, when the card is added, moved, resized, recolored or changed, brings it up to date. Obsidian keeps the same element for the card's lifetime, so a decoration added on the first pass lasts.
- **The viewport** is announced once per gesture, when it has come to rest: a drag, a wheel or trackpad scroll, a pinch, a space-bar pan, **Zoom to fit** and **Zoom to selection** each wait until the animation has ended and 200 ms have passed with no further move, and a gesture that ends where it started is none.

## What they deliberately do not promise

- **Opening a canvas file** is not a content change, and nothing is announced for it.
- **Opening a canvas file** is not a viewport change either: the view it restores, or the zoom to fit Obsidian applies to a file with none, is where the next gesture starts from. A gesture made while that opening animation is still running is folded into it.
- **A card scrolling back into view** is re-attached with the element it already had, with no render, so it is not announced. A pass Obsidian repeats, such as a text card fitting its height to its text, is announced each time.
- **Exporting a canvas as an image** moves the viewport tile by tile without telling the canvas, and ends with a zoom to fit, so nothing of it is announced.
- **Opening a canvas file** resets the read-only state before restoring the one the file was left in, so switching a leaf from one read-only canvas to another announces `false` and then `true`.
- **The first canvas opened after `More Events` loads** is patched just after it opens, because the canvas's classes are not exported and are reached from an open canvas, so the read-only state it opens in and the first render of the cards it opens with are not announced. Every later change, on it and on every other canvas, is.
