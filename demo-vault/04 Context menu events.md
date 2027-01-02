---
demo-status: right-click me in All properties
demo-topics:
  - menus
  - events
  - properties
---

# Context menu events

Obsidian lets a plugin add items to some of its context menus: it raises `file-menu` when you right-click a file, `editor-menu` in a note, and a few others. Many more menus are built with no event at all, so the only way to add an item to one is to patch the code that builds it. This set publishes events for those menus, starting with the **Bookmarks** view.

Each event fires just before the menu opens, after Obsidian has added its own items, so an item a listener adds appears in it. The listener receives the `Menu` first, then the arguments below. Obsidian raises an undocumented event of its own for the rows marked *relay*, and `More Events` relays it under a stable name. The others fire nothing in Obsidian.

| Event                                           | Fires for the menu of                                                               | Arguments after `menu`               |
| ----------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------ |
| `more-events:all-properties-menu`               | a property in the **All properties** view                                           | `leaf`, `propertyNames`              |
| `more-events:bases-column-menu`                 | a Bases table column header                                                         | `leaf`, `column`                     |
| `more-events:bases-kanban-column-menu`          | a Bases board column's empty area                                                   | `leaf`, `column`                     |
| `more-events:bases-view-menu`                   | a Bases view settings page's **More options** button (a click)                      | `leaf`, `viewName`                   |
| `more-events:bookmarks-menu`                    | one or more bookmarks (*relay*)                                                     | `bookmarks`                          |
| `more-events:bookmarks-view-menu`               | the **Bookmarks** view's empty area                                                 | `leaf`                               |
| `more-events:callout-menu`                      | a Live Preview callout                                                              | `leaf`, `callout`                    |
| `more-events:canvas-align-menu`                 | a canvas selection toolbar's **Align** button (a click)                             | `leaf`, `selection`                  |
| `more-events:canvas-edge-menu`                  | a canvas connection (*relay*)                                                       | `leaf`, `edge`                       |
| `more-events:canvas-group-background-menu`      | a selected canvas group's background button, once it has one (a click)              | `leaf`, `selection`                  |
| `more-events:canvas-line-direction-menu`        | a canvas selection toolbar's **Line direction** button (a click)                    | `leaf`, `selection`                  |
| `more-events:canvas-node-connection-drop-menu`  | a connection dropped onto empty canvas (*relay*)                                    | `leaf`, `fromNode`, `drop`           |
| `more-events:canvas-node-menu`                  | a canvas node (*relay*)                                                             | `leaf`, `node`                       |
| `more-events:canvas-selection-menu`             | a canvas selection (*relay*)                                                        | `leaf`, `selection`                  |
| `more-events:canvas-view-menu`                  | a canvas's empty background                                                         | `leaf`, `position`                   |
| `more-events:community-plugin-menu`             | a plugin's row in **Settings -> Community plugins**, or its **More options** button | `communityPluginId`                  |
| `more-events:community-plugin-setting-tab-menu` | a community plugin's tab in the Settings sidebar                                    | `communityPluginId`                  |
| `more-events:core-plugin-setting-tab-menu`      | a core plugin's tab in the Settings sidebar                                         | `corePluginId`                       |
| `more-events:css-snippet-menu`                  | a CSS snippet's row in **Settings -> Appearance** (desktop)                         | `snippet`                            |
| `more-events:external-image-menu`               | a Live Preview image embedded from a URL                                            | `leaf`, `image`                      |
| `more-events:file-explorer-root-menu`           | the vault name or the File Explorer empty area                                      | `spot`: `vault-name` or `empty-area` |
| `more-events:history-menu`                      | a view's back or forward button                                                     | `leaf`, `direction`                  |
| `more-events:leaf-menu`                         | a tab header, or a view's **More options** (*relay*)                                | `leaf`                               |
| `more-events:markdown-properties-menu`          | a note's **Properties** heading (*relay*)                                           | `file`                               |
| `more-events:markdown-viewport-menu`            | a note's margin or the editor's gutter (*relay*)                                    | `view`, `mode`                       |
| `more-events:pdf-display-menu`                  | the PDF toolbar display options chevron (a click)                                   | `leaf`                               |
| `more-events:pdf-outline-menu`                  | an entry in a PDF's outline                                                         | `leaf`, `outlineItem`                |
| `more-events:pdf-page-menu`                     | a page of a PDF (desktop)                                                           | `leaf`, `pageNumber`                 |
| `more-events:pdf-sidebar-menu`                  | the PDF toolbar sidebar options chevron (a click)                                   | `leaf`                               |
| `more-events:pdf-thumbnail-menu`                | a page thumbnail in a PDF's sidebar                                                 | `leaf`, `pageNumber`                 |
| `more-events:property-menu`                     | a property's icon                                                                   | `leaf`, `property`                   |
| `more-events:property-value-menu`               | a value of a list or tags property                                                  | `leaf`, `value`                      |
| `more-events:publish-file-menu`                 | a file in the **Publish changes** dialog                                            | `item`                               |
| `more-events:receive-files-menu`                | files shared to Obsidian, once imported (mobile, *relay*)                           | `files`                              |
| `more-events:receive-text-menu`                 | text shared to Obsidian (mobile, *relay*)                                           | `text`                               |
| `more-events:ribbon-menu`                       | the ribbon's empty area                                                             | `side`                               |
| `more-events:search-results-menu`               | the **Search** view's result count (*relay*)                                        | `searchView`                         |
| `more-events:sidebar-toggle-menu`               | a sidebar's toggle button                                                           | `side`                               |
| `more-events:sync-files-menu`                   | several files selected in the **Sync history** view (desktop)                       | `paths`                              |
| `more-events:sync-status-menu`                  | the **Sync** status icon (a click or a right-click)                                 | `status`                             |
| `more-events:tab-group-menu`                    | a tab group's tab list chevron (*relay*)                                            | `tabGroup`                           |
| `more-events:tab-switcher-menu`                 | the mobile navigation bar's tab button (mobile)                                     | `leaf`                               |
| `more-events:table-cell-menu`                   | a Live Preview table cell                                                           | `leaf`, `cell`                       |
| `more-events:table-handle-menu`                 | a Live Preview table's row or column drag handle                                    | `leaf`, `handle`                     |
| `more-events:vault-menu`                        | the vault name in the left sidebar (desktop)                                        | nothing                              |
| `more-events:web-viewer-history-menu`           | a page in the **Web viewer**'s History view                                         | `leaf`, `historyItem`                |

The full declarations are in [`api.d.ts`](https://github.com/mnaoumov/obsidian-more-events/blob/main/api.d.ts), and [05 Why it patches](<./05 Why it patches.md>) explains how the events are recovered. The live examples and contract details follow below.

## Try the bookmarks ones

First, a bookmark to right-click. This bookmarks this note and opens the **Bookmarks** view in the left sidebar:

```codescript-toolkit-button
---
caption: Show the bookmarks view
---
await require('/demoSetup.ts').showBookmarksView(app);
```

Manual equivalent: **Bookmark...** from this note's menu, then the bookmark icon in the left sidebar.

Then start listening. This registers the two handlers a plugin would register in its own `onload`, and each adds one item to its menu:

```codescript-toolkit-button
---
caption: Start listening
---
require('/demoSetup.ts').startListeningToBookmarksMenus(app);
```

Now right-click the bookmark: the menu has a **Describe these bookmarks (added by a listener)** item, and clicking it shows what the listener was told. Select several bookmarks with Ctrl or Shift and right-click again, and it describes all of them. Then right-click the empty area below the last bookmark: Obsidian's **New group** is followed by **Added by a listener to the empty area**. Then stop:

```codescript-toolkit-button
---
caption: Stop listening
---
require('/demoSetup.ts').stopListeningToBookmarksMenus();
```

## Try the canvas and ribbon ones

First, a canvas to right-click, with two cards, a connection between them and a group with a background. This opens the demo canvas in a new tab, turning the **Canvas** core plugin back on first if the toggle on [01 Core plugin events](<./01 Core plugin events.md>) left it off:

```codescript-toolkit-button
---
caption: Open the demo canvas
---
await require('/demoSetup.ts').openDemoCanvas(app);
```

Manual equivalent: open `_assets/Context menu demo.canvas` from the file explorer.

Then start listening:

```codescript-toolkit-button
---
caption: Start listening to the canvas and ribbon menus
---
require('/demoSetup.ts').startListeningToCanvasAndRibbonMenus(app);
```

Now right-click the empty canvas, away from the cards: below Obsidian's own items is **Where did I click? (added by a listener)**, and clicking it shows the point in canvas coordinates. Right-click a card: below Obsidian's **Zoom to selection** is **Which node is this? (added by a listener)**. Right-click the connection between the cards: below **Follow connection** is **What does this connect? (added by a listener)**. Select both cards with Shift and right-click one: below **Create group** is **What is selected? (added by a listener)**. Hover a card, drag from the small circle on one of its edges and let go on empty canvas: below **Add note from vault** is **Where was this dropped? (added by a listener)**. With both cards still selected, click **Align** in the toolbar above them: below Obsidian's alignment items is **What will this act on? (added by a listener)**. Click the connection alone and then **Line direction** in its toolbar, or click the label of the group below the cards and then its background button (the picture icon): each menu carries the same item. Then right-click the ribbon on the far left, in the gap below its icons: Obsidian's **Hide ribbon** is joined by **Added by a listener to the ribbon**. Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the canvas and ribbon menus
---
require('/demoSetup.ts').stopListeningToCanvasAndRibbonMenus();
```

## Try the All properties and History ones

First, a property and a visited page to right-click. This note carries a `demo-status` property for the first. This opens the **All properties** view and the **Web viewer**'s History view in the left sidebar, turning the **Web viewer** core plugin on and giving an empty history one entry, `https://obsidian.md/`:

```codescript-toolkit-button
---
caption: Show the All properties and History views
---
await require('/demoSetup.ts').showAllPropertiesAndHistoryViews(app);
```

Manual equivalent: **All properties** from the command palette; then turn on **Web viewer** in **Settings -> Core plugins**, open a page in it, and run `Web viewer: Show history`.

Then start listening:

```codescript-toolkit-button
---
caption: Start listening to the All properties and History menus
---
require('/demoSetup.ts').startListeningToAllPropertiesAndHistoryMenus(app);
```

Now right-click `demo-status` in **All properties**: below Obsidian's **Rename** and **Delete** is **Name these properties (added by a listener)**. Select several properties with Ctrl or Shift and right-click one of them, and it names them all. Then right-click the page in the History view: below **Copy URL** is **Which page is this? (added by a listener)**. Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the All properties and History menus
---
require('/demoSetup.ts').stopListeningToAllPropertiesAndHistoryMenus();
```

## Try the PDF ones

A PDF open in its own tab has menus that fire nothing: the toolbar's sidebar and display options, a page thumbnail's, an outline entry's and a page's own. First, a PDF to right-click. This opens a three-page demo PDF in a new tab, with its thumbnail sidebar open:

```codescript-toolkit-button
---
caption: Open the demo PDF
---
await require('/demoSetup.ts').openDemoPdf(app);
```

Manual equivalent: open `_assets/Context menu demo.pdf` from the file explorer, then the sidebar button at the left end of the PDF toolbar.

Then start listening:

```codescript-toolkit-button
---
caption: Start listening to the PDF menus
---
require('/demoSetup.ts').startListeningToPdfMenus(app);
```

Click the chevron next to the sidebar toggle, then the one next to zoom-in: each options menu gains **Which PDF is this? (added by a listener)**. That item names the PDF whose toolbar you clicked. Embedded PDFs are not announced. Now right-click the thumbnail of page 2: below Obsidian's **Copy link to page 2** is **Which page is this? (added by a listener)**, and clicking it names the PDF and the page. Switch the sidebar to the outline with the button at its top and right-click **Part 2**: below **Copy link to "Part 2"** is **Which outline entry is this? (added by a listener)**. Then select some text on a page and right-click it: below Obsidian's **Copy** and quote items is **Which page is this? (added by a listener)** again, on the desktop app only, as Obsidian shows a page no menu on mobile. Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the PDF menus
---
require('/demoSetup.ts').stopListeningToPdfMenus();
```

## Try the sidebar toggle and community plugin ones

These two menus are shown a moment after the right-click rather than during it, which is the harder case for `More Events` to recognize. Start listening:

```codescript-toolkit-button
---
caption: Start listening to the sidebar toggle and community plugin menus
---
require('/demoSetup.ts').startListeningToSidebarToggleAndCommunityPluginMenus(app);
```

Now right-click the button at the top of the left sidebar that opens and closes it: below Obsidian's **Left sidebar** and **Ribbon** is **Which sidebar is this? (added by a listener)**. Then open **Settings -> Community plugins** and right-click `More Events` in the list of installed plugins: below Obsidian's **Uninstall** is **Which plugin is this? (added by a listener)**. The three-dot **More options** button on the same row opens the same menu with the same item. Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the sidebar toggle and community plugin menus
---
require('/demoSetup.ts').stopListeningToSidebarToggleAndCommunityPluginMenus();
```

## Try the callout and plugin settings tab ones

These are shown a moment after the right-click too. Start listening:

```codescript-toolkit-button
---
caption: Start listening to the callout and plugin settings tab menus
---
require('/demoSetup.ts').startListeningToCalloutAndPluginSettingTabMenus(app);
```

Now, in Live Preview, right-click the callout below: below Obsidian's **Edit** and **Callout type** is **Which callout is this? (added by a listener)**, and clicking it names the callout's type and line.

> [!tip] Right-click me
> This callout is here to be right-clicked.

Then open **Settings** and right-click a plugin's tab in the sidebar, such as **File recovery** under **Core plugins** or one of your own under **Community plugins**: below Obsidian's **Reveal in plugin list** is **Which plugin is this? (added by a listener)**. Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the callout and plugin settings tab menus
---
require('/demoSetup.ts').stopListeningToCalloutAndPluginSettingTabMenus();
```

## Try the table ones

A table cell's menu is shown a moment after the right-click as well, and a drag handle's is shown twice, once at once and once a moment later. Start listening:

```codescript-toolkit-button
---
caption: Start listening to the table menus
---
require('/demoSetup.ts').startListeningToTableMenus(app);
```

Now, in Live Preview, right-click a cell of the table below that you are not typing in: below Obsidian's **Row** and **Column** is **Which cell is this? (added by a listener)**, and clicking it names the cell's row and column and the table's line. Then hover a cell and right-click the grip that appears above a column or left of a row: below Obsidian's own items is **Which handle is this? (added by a listener)**.

| Planet  | Moons |
| ------- | ----- |
| Mercury | 0     |
| Earth   | 1     |
| Mars    | 2     |

Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the table menus
---
require('/demoSetup.ts').stopListeningToTableMenus();
```

## Try the property value and Bases column ones

These two menus are also shown a moment after the right-click. Start listening:

```codescript-toolkit-button
---
caption: Start listening to the property value and Bases column menus
---
require('/demoSetup.ts').startListeningToPropertyValueAndBasesColumnMenus(app);
```

Now right-click one of the values of `demo-topics` in this note's properties, at the top: below Obsidian's **Edit**, **Copy** and **Remove from list** is **Which value is this? (added by a listener)**, and clicking it names the property, the value and its place in the list. Then open the demo base and right-click a column header of its table: below Obsidian's **Hide column** and the sort items is **Which column is this? (added by a listener)**.

```codescript-toolkit-button
---
caption: Open the demo base
---
await require('/demoSetup.ts').openDemoBase(app);
```

Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the property value and Bases column menus
---
require('/demoSetup.ts').stopListeningToPropertyValueAndBasesColumnMenus();
```

## Try the property and CSS snippet ones

A property's own menu opens from its icon, on a click as well as a right-click, and a CSS snippet's row has a menu in **Settings -> Appearance -> CSS snippets** on the desktop app. Start listening:

```codescript-toolkit-button
---
caption: Start listening to the property and CSS snippet menus
---
require('/demoSetup.ts').startListeningToPropertyAndCssSnippetMenus(app);
```

Now click the icon beside `demo-topics` in this note's properties, at the top: below Obsidian's **Property type**, clipboard items and **Remove** is **Which property is this? (added by a listener)**, and clicking it names the property. Then open **Settings -> Appearance -> CSS snippets** and right-click `more-events-demo`, a snippet this vault ships: below Obsidian's **Show in system explorer** (**Reveal in Finder** on macOS) is **Which snippet is this? (added by a listener)**.

Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the property and CSS snippet menus
---
require('/demoSetup.ts').stopListeningToPropertyAndCssSnippetMenus();
```

## Try the external image and board column ones

These two menus are shown a moment after the right-click too. The image below is embedded from a URL rather than from the vault, a `data:` URL, so it shows with no network; an image from the vault already fires Obsidian's own `file-menu` and is not announced again. Start listening:

```codescript-toolkit-button
---
caption: Start listening to the external image and board column menus
---
require('/demoSetup.ts').startListeningToExternalImageAndBasesKanbanColumnMenus(app);
```

Now, in Live Preview, right-click the image below: below Obsidian's **Copy image**, **Remove image** and **Reset size** is **Which image is this? (added by a listener)**, and clicking it names the image's line and URL.

![Right-click me](data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNDAiIGhlaWdodD0iMTIwIj48cmVjdCB3aWR0aD0iMjQwIiBoZWlnaHQ9IjEyMCIgcng9IjEyIiBmaWxsPSIjN2MzYWVkIi8+PHRleHQgeD0iMTIwIiB5PSI2OCIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNmZmYiPlJpZ2h0LWNsaWNrIG1lPC90ZXh0Pjwvc3ZnPg==)

Then open the demo base's board and right-click a column's empty area, below its cards: below Obsidian's **Add item**, **Hide column** and **Edit columns** is **Which column is this? (added by a listener)**, and clicking it names the value the column groups by.

```codescript-toolkit-button
---
caption: Open the demo base's board
---
await require('/demoSetup.ts').openDemoBase(app, 'Demo board');
```

Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the external image and board column menus
---
require('/demoSetup.ts').stopListeningToExternalImageAndBasesKanbanColumnMenus();
```

## Try the Bases view one

This menu opens on a click, not a right-click, and a moment later, so `More Events` tells it apart by the button it hangs from. Start listening:

```codescript-toolkit-button
---
caption: Start listening to the Bases view menu
---
require('/demoSetup.ts').startListeningToBasesViewMenu(app);
```

Then open the demo base, right-click the views button at the left of its toolbar to open the settings of the view it shows, and click the **More options** button beside the settings' title: below Obsidian's **Set as default view**, **Duplicate view** and **Delete view** is **Which view is this? (added by a listener)**, and clicking it names the view.

```codescript-toolkit-button
---
caption: Open the demo base to try its view settings
---
await require('/demoSetup.ts').openDemoBase(app, 'Demo board');
```

Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the Bases view menu
---
require('/demoSetup.ts').stopListeningToBasesViewMenu();
```

## Try the vault name, history, tab and tab group ones

The vault name's and the back arrow's menus raise nothing in Obsidian, while a tab's and a tab group's raise events of Obsidian's own that it documents nowhere, which `More Events` relays. Start listening:

```codescript-toolkit-button
---
caption: Start listening to the vault name, history, tab and tab group menus
---
require('/demoSetup.ts').startListeningToVaultAndTabMenus(app);
```

Now right-click the vault name at the bottom of the left sidebar, on the desktop app: below Obsidian's **Show in system explorer** and **Copy path** is **Which vault is this? (added by a listener)**. Then open another note in this tab and right-click the back arrow at the left of its header: below the page it would go back to is **Which history is this? (added by a listener)**, and clicking it counts the pages that way. Then right-click this note's tab header: among Obsidian's **Close** and split items is **Which tab is this? (added by a listener)**. Then click the chevron at the right end of the tab headers: below Obsidian's **Close all** is **Which tab group is this? (added by a listener)**, and clicking it names the tabs in the group.

Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the vault name, history, tab and tab group menus
---
require('/demoSetup.ts').stopListeningToVaultAndTabMenus();
```

## Try the note margin, Properties and Search ones

These three raise events of Obsidian's own that it documents nowhere, which `More Events` relays. Start listening:

```codescript-toolkit-button
---
caption: Start listening to the note margin, Properties and Search menus
---
require('/demoSetup.ts').startListeningToNoteAndSearchMenus(app);
```

Now right-click this note's margin, beside or below its text: below Obsidian's **Readable line length** and **Inline title** is **Which note is this? (added by a listener)**, which works in Reading view too. Then open a note with properties and right-click its **Properties** heading: below Obsidian's **Add file property** and **Sort** is **Whose properties are these? (added by a listener)**. Then search for anything in the **Search** view and click the result count above the results: below Obsidian's **Copy search results** is **How many results? (added by a listener)**.

Then stop:

```codescript-toolkit-button
---
caption: Stop listening to the note margin, Properties and Search menus
---
require('/demoSetup.ts').stopListeningToNoteAndSearchMenus();
```

## The Sync and Publish ones

These three need an Obsidian account. Their menus exist only in a vault connected to **Sync** or to a **Publish** site, so this demo vault has no button for them:

1. `more-events:sync-status-menu` fires when the **Sync** status icon is clicked or right-clicked: the icon in the status bar on desktop, or in the right sidebar's header on mobile. It hands over the state the icon shows, from the **Sync** plugin itself: `synced`, `syncing`, `paused`, `error`, `disconnected` or `uninitialized`.
2. `more-events:sync-files-menu` fires when you right-click a file in the **Sync history** view while several files are selected there (Alt+click selects them). It hands over the selected files' paths. A single file's menu is Obsidian's own `file-menu`, so it is left to that.
3. `more-events:publish-file-menu` fires when you right-click a file in the **Publish changes** dialog. It hands over the file's path and how it differs from the site: `new`, `changed`, `deleted` or `to-delete`. Obsidian asks the Publish server for the site's address before it shows this menu, so it opens a moment after the click.

```ts
this.registerEvent(this.app.workspace.on('more-events:sync-status-menu', (menu, status) => {
  menu.addItem((item) => item.setTitle(`Sync is ${status}`));
}));
```

## The mobile ones

These three exist only in the mobile app, so this demo vault has no button for them:

1. `more-events:tab-switcher-menu` fires when you long-press the tab button in the navigation bar at the bottom of the screen. Its menu holds **New tab**, **Undo close tab** and the items that close tabs, and it hands over the leaf those items act on, the most recently active one (`null` when there is none). The same menu also opens from the chevron inside the tab switcher, on a tap, and fires the same event. The copy of it in the native side bar of a foldable phone fires nothing, because Obsidian prepares that one in the background. <!-- markdownlint-disable-line command-name-as-code -- New tab and Undo close tab are items of the tab button menu here, not the commands. -->
2. `more-events:receive-text-menu` fires when you share text to Obsidian from another app. It hands over the shared text. Obsidian adds **Add text to file** and **Choose a file...** to this menu, and **Daily notes** adds **Today's daily note**.
3. `more-events:receive-files-menu` fires when you share files to Obsidian from another app, after you tap **Import into vault**: the menu that confirms the import. It hands over the vault files the import created.

```ts
this.registerEvent(this.app.workspace.on('more-events:receive-text-menu', (menu, text) => {
  menu.addItem((item) => item.setTitle(`Save "${text.slice(0, 20)}" as a new note`));
}));
```

## What the events promise

- **They fire before the menu opens**, after Obsidian has added its own items, so an item you add appears in the menu.
- **The bookmarks are Obsidian's own objects**, not copies, so the **Bookmarks** core plugin recognizes them if you hand them back to it. Read them; do not write to them.
- **The history entry is a copy**, a plain title and address, so writing to it changes nothing in Obsidian.
- **The canvas nodes and connections are copies too**, in the shape the canvas file stores them, so writing to them changes nothing on the canvas.
- **Listeners run in the order they subscribed, which is plugin load order**, exactly as for Obsidian's own `file-menu`. An item you add with `setSection` sits in a section Obsidian appends the first time it meets it, so two plugins' sections swap places when their load order does. To keep a fixed place, insert your section yourself with `placeMenuSection` from `@mnaoumov/obsidian-lib/menu-section-order` (in the `@mnaoumov/obsidian-lib` releases after 13.1.0), which orders it by a number and your plugin id among the sections other plugins placed the same way.

## Where they come from

Obsidian already raises an event for the bookmark menu, `bookmarks:bookmarks-menu`, for the tab and tab group menus, `leaf-menu` and `tab-group-menu`, for the note margin, Properties and Search results menus, `markdown-viewport-menu`, `markdown-properties-menu` and `search:results-menu`, and for the canvas node, connection, selection and connection drop menus, `canvas:node-menu`, `canvas:edge-menu`, `canvas:selection-menu` and `canvas:node-connection-drop-menu`, but documents and types them nowhere. `More Events` relays them under names it keeps stable, so a plugin that listens here keeps working if Obsidian renames its own.

The vault name menu, the back and forward history menus, the bookmarks empty-area menu, the canvas background menu, the ribbon menu, the **All properties** menu, the History menu, the PDF thumbnail, outline and page menus, the sidebar toggle menu, the community plugin menu, the callout menu, the plugin settings tab menus, the table cell and drag handle menus, the property value menu, the Bases column header menu, a property's own menu, the CSS snippet menu, the external image menu, the board column menu, the canvas selection toolbar's **Align**, **Line direction** and group background menus, the **Sync** status and history menus and the **Publish changes** file menu raise nothing at all. `More Events` recognizes each as it is about to be shown, through one patch on `Menu`, and every later menu that fires no event goes through that same patch.

## Try the File Explorer root menu

The vault name and the empty area below the File Explorer files both stand for the vault root. This event receives the menu and a plain string: `vault-name` or `empty-area`. Enable **Files** in the left sidebar, then start listening:

```codescript-toolkit-button
---
caption: Listen to File Explorer root menus
---
require('/demoSetup.ts').startListeningToFileExplorerRootMenus(app);
```

Right-click either spot. Choose the added item to see which spot opened it. With `Root Folder Context Menu` installed, its folder actions and this listener's item share one menu. Without it, the vault name retains its normal vault menu. `more-events:vault-menu` remains the existing event for that native desktop vault menu; the root event identifies both root-menu locations and also works when the folder menu replaces it.

The shared `obsidian-lib` component owns one installation across subscribers, including separately bundled library copies. Unloading either plugin leaves the other working. This event does not itself request that the root be presented as an ordinary folder.

```codescript-toolkit-button
---
caption: Stop listening to File Explorer root menus
---
require('/demoSetup.ts').stopListeningToFileExplorerRootMenus();
```
