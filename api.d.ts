/**
 * @file
 *
 * `More Events`' public surface, as a consumer sees it.
 *
 * Hand-written and self-contained on purpose: it imports from the `obsidian` package (`obsidian` and its
 * `obsidian/canvas` declarations) and nothing else, so a plugin that
 * has never heard of `@mnaoumov/obsidian-lib` can copy this file, or reference it, and depend on `More Events`
 * with no build-time dependency on this repo at all.
 *
 * Two things live here. The **events** — a `Workspace.on` overload plus the payloads they carry — which are
 * what most consumers want, and the **API** reached through the `@mnaoumov/obsidian-lib` plugin registry, which
 * answers the question the events cannot: what is enabled *right now*, before anything has changed. There
 * are two pairs of events, one for **core** plugins and one for **community** plugins, and they are
 * deliberately separate names rather than one pair with a kind flag: the two live in different managers,
 * their ids come from different namespaces, and almost every consumer wants exactly one of the two.
 *
 * The event NAMES are a wire contract and are spelled out as literal types rather than exported as
 * constants, because a declaration file has no runtime values to export: a consumer hardcodes the strings,
 * exactly as `@mnaoumov/obsidian-lib` tells third parties to hardcode its own broadcast's names. The payloads
 * are plain data for the same reason they are in that library — they cross between plugins that share no
 * code.
 */

import type {
  EventRef,
  MarkdownView,
  MarkdownViewModeType,
  Menu,
  TFile,
  View,
  WorkspaceLeaf,
  WorkspaceTabs
} from 'obsidian';
import type {
  AllCanvasNodeData,
  CanvasEdgeData,
  NodeSide
} from 'obsidian/canvas.d.ts';

/**
 * The name of the event triggered when the context menu of a property in the **All properties** view is
 * about to open — the right-click on a property, which offers its types, **Rename** and **Delete**.
 */
export type AllPropertiesMenuEventName = 'more-events:all-properties-menu';

/**
 * One bookmark, as the **Bookmarks** core plugin stores it — the object a bookmarks context menu is for.
 *
 * It is Obsidian's own object rather than a copy, so it is the one the **Bookmarks** core plugin's
 * methods recognize: hand it to `removeItem`, or compare it by identity with the plugin's `items`. Treat
 * it as read-only; writing to it edits the bookmark without telling Obsidian.
 *
 * Declared here rather than imported, because the public `obsidian` typings do not describe bookmarks at
 * all. Additive only, like the other payloads in this file.
 */
export interface BookmarkMenuItem {
  /**
   * When the bookmark was created, in milliseconds since the epoch. The **Bookmarks** core plugin uses it
   * as the bookmark's identity, so it is unique within a vault.
   */
  readonly ctime: number;

  /**
   * The bookmarks inside a `group`. Absent for every other type.
   */
  readonly items?: readonly BookmarkMenuItem[];

  /**
   * The vault path of a `file` or `folder` bookmark.
   */
  readonly path?: string;

  /**
   * The search query of a `search` bookmark.
   */
  readonly query?: string;

  /**
   * The heading or block a `file` bookmark points into, such as `#Heading` or `#^block-id`.
   */
  readonly subpath?: string;

  /**
   * The title the user gave the bookmark. Absent or empty when the bookmark shows its target's own name.
   */
  readonly title?: string;

  /**
   * What the bookmark points at.
   */
  readonly type: 'file' | 'folder' | 'graph' | 'group' | 'search' | 'url';

  /**
   * The address of a `url` bookmark.
   */
  readonly url?: string;
}

/**
 * The name of the event triggered when the context menu of a column header in a Bases table is about to open —
 * the right-click on the header, which offers **Hide column**, **Edit property** and the sort items.
 */
export type BasesColumnMenuEventName = 'more-events:bases-column-menu';

/**
 * One column of a Bases table view — the column a column header menu is for.
 *
 * Plain data, read from the table when the menu opens, and additive only, like the other payloads in this file.
 */
export interface BasesColumnMenuItem {
  /**
   * The id of the property the column shows, as the base's `order` writes it: `note.status`, `file.name` or
   * `formula.total`.
   */
  readonly propertyId: string;

  /**
   * The name of the base's view the table renders, as the base's `views` list writes it.
   */
  readonly viewName: string;
}

/**
 * The name of the event triggered when the context menu of a column in a Bases board view is about to open —
 * the right-click on the column's empty area, which offers **Add item**, **Hide column** and **Edit columns**. A
 * right-click on a card or on one of the column's buttons is not announced: Obsidian shows no column menu for it.
 */
export type BasesKanbanColumnMenuEventName = 'more-events:bases-kanban-column-menu';

/**
 * One column of a Bases board view — the column a board column menu is for.
 *
 * Plain data, read from the view when the menu opens, and additive only, like the other payloads in this file.
 */
export interface BasesKanbanColumnMenuItem {
  /**
   * The value the column groups by, as text: the value of the base's group-by property that every card in the
   * column shares. `null` for the column of the entries that have no value.
   */
  readonly groupKey: null | string;

  /**
   * The name of the base's view the board view renders, as the base's `views` list writes it.
   */
  readonly viewName: string;
}

/**
 * The name of the event triggered when the **More options** menu of a Bases view's configuration page is about to
 * open — the button beside the page's title, which offers **Set as default view**, **Duplicate view** and
 * **Delete view**.
 */
export type BasesViewMenuEventName = 'more-events:bases-view-menu';

/**
 * The name of the event triggered when the context menu of one or more bookmarks is about to open.
 */
export type BookmarksMenuEventName = 'more-events:bookmarks-menu';

/**
 * The name of the event triggered when the context menu of the **Bookmarks** view's empty area is about to
 * open — the right-click below the last bookmark, which offers **New group**.
 */
export type BookmarksViewMenuEventName = 'more-events:bookmarks-view-menu';

/**
 * The name of the event triggered when the context menu of a callout in a Live Preview editor is about to open
 * — the right-click on a rendered callout, which offers **Edit**, a **Callout type** submenu and **Delete**.
 */
export type CalloutMenuEventName = 'more-events:callout-menu';

/**
 * One callout in a Markdown note — the callout a callout menu is for.
 *
 * Plain data, read from the note when the menu opens, and additive only, like the other payloads in this file.
 */
export interface CalloutMenuItem {
  /**
   * The line of the callout's header, such as `> [!note] Title`, counted from 0 as `Editor.getLine` counts
   * it.
   */
  readonly line: number;

  /**
   * The callout's type, such as `note` or `warning`, as written in its header: the case is the note's, not
   * lowered.
   */
  readonly type: string;
}

/**
 * What changed in a canvas's content: the ids of the nodes and of the connections that were added, changed or
 * removed.
 *
 * Plain data, and additive only, like the other payloads in this file. The content itself is the canvas file's, which
 * the **Canvas** view hands out as JSON from its `getViewData()`.
 */
export interface CanvasContentChange {
  /**
   * The connections that changed.
   */
  readonly edges: CanvasItemChanges;

  /**
   * The nodes that changed.
   */
  readonly nodes: CanvasItemChanges;
}

/**
 * The name of the event triggered after a canvas's content has changed: a node or a connection added, changed, moved,
 * resized or removed, by an edit, an undo or a redo, or by the file changing on disk.
 */
export type CanvasContentChangedEventName = 'more-events:canvas-content-changed';

/**
 * The ids of the nodes, or of the connections, of a canvas that a change added, changed or removed, as the canvas
 * file stores them. Each list is in the order the canvas file holds the ids, and any of them can be empty, though not
 * all three.
 *
 * Plain data, and additive only, like the other payloads in this file.
 */
export interface CanvasItemChanges {
  /**
   * The ids the change added.
   */
  readonly added: readonly string[];

  /**
   * The ids whose stored data the change altered: moved, resized, recolored, relabeled or with a new text.
   */
  readonly changed: readonly string[];

  /**
   * The ids the change removed.
   */
  readonly removed: readonly string[];
}

/**
 * The name of the event triggered after a canvas card starts or stops being edited: its editor opened in place, or
 * closed.
 */
export type CanvasNodeEditingChangedEventName = 'more-events:canvas-node-editing-changed';

/**
 * The name of the event triggered after a canvas is made read-only, or editable again.
 */
export type CanvasReadOnlyChangedEventName = 'more-events:canvas-read-only-changed';

/**
 * The name of the event triggered after what is selected on a canvas has changed.
 */
export type CanvasSelectionChangedEventName = 'more-events:canvas-selection-changed';

/**
 * The name of the event triggered after the toolbar above a canvas selection has been built: the row of buttons
 * with **Remove**, **Set color**, **Zoom to selection** and the rest.
 */
export type CanvasToolbarRenderedEventName = 'more-events:canvas-toolbar-rendered';

/**
 * The name of the event triggered when the context menu of a connection on a canvas is about to open — the
 * right-click on an edge, which offers **Edit label**, **Follow connection** and **Remove**.
 */
export type CanvasEdgeMenuEventName = 'more-events:canvas-edge-menu';

/**
 * The name of the event triggered when the **Align** menu of the toolbar above a canvas selection is about to
 * open, which offers the align, arrange, distribute and justify items.
 */
export type CanvasAlignMenuEventName = 'more-events:canvas-align-menu';

/**
 * The name of the event triggered when the **Line direction** menu of the toolbar above a canvas selection of
 * connections is about to open, which offers **Nondirectional**, **Unidirectional** and **Bidirectional**.
 */
export type CanvasLineDirectionMenuEventName = 'more-events:canvas-line-direction-menu';

/**
 * The name of the event triggered when the background menu of the toolbar above a selected canvas group that has
 * a background is about to open, which offers **Replace background**, **Remove background** and the background
 * styles.
 */
export type CanvasGroupBackgroundMenuEventName = 'more-events:canvas-group-background-menu';

/**
 * What a canvas selection menu is for: every selected node and every selected connection, each as the canvas
 * file stores it.
 *
 * Plain data, and additive only, like the other payloads in this file: copies, so writing to them changes
 * nothing on the canvas.
 */
export interface CanvasMenuSelection {
  /**
   * The selected connections, as the canvas file stores them. A connection is in the selection only when it
   * was selected itself, not because both of its ends were.
   */
  readonly edges: readonly CanvasEdgeData[];

  /**
   * The selected nodes, as the canvas file stores them.
   */
  readonly nodes: readonly AllCanvasNodeData[];
}

/**
 * Where a connection dragged out of a canvas node was dropped onto empty canvas: the node it would be connected
 * to by an item of the connection-drop menu goes there.
 *
 * Plain data, and additive only, like the other payloads in this file.
 */
export interface CanvasNodeConnectionDrop {
  /**
   * The side of the node the connection was dragged out of.
   */
  readonly fromSide: NodeSide;

  /**
   * The point the connection was dropped at, in canvas coordinates. Obsidian puts the node an item of the menu
   * creates there.
   */
  readonly position: CanvasMenuPosition;

  /**
   * The side of that new node the connection would end on: the one facing `fromSide`.
   */
  readonly toSide: NodeSide;
}

/**
 * The name of the event triggered when the menu shown after a connection is dragged out of a canvas node onto
 * empty canvas is about to open, which offers **Add card**, **Add note from vault** and, for a file node, the
 * files its note links to.
 */
export type CanvasNodeConnectionDropMenuEventName = 'more-events:canvas-node-connection-drop-menu';

/**
 * The name of the event triggered when the context menu of a single node on a canvas is about to open — the
 * right-click on a card, a note, a link or a group, which offers **Zoom to selection**, **Remove** and the
 * node's own items.
 */
export type CanvasNodeMenuEventName = 'more-events:canvas-node-menu';

/**
 * The name of the event triggered when the context menu of a selection on a canvas is about to open — the
 * right-click on one of several selected nodes or connections, or on the selection box, which offers
 * **Create group**, **Zoom to selection** and **Remove**.
 */
export type CanvasSelectionMenuEventName = 'more-events:canvas-selection-menu';

/**
 * A point on a canvas, in the canvas's own coordinates: the ones a node's `x` and `y` are stored in, which
 * do not move when the view is panned or zoomed.
 *
 * Plain data, and additive only, like the other payloads in this file.
 */
export interface CanvasMenuPosition {
  /**
   * The horizontal coordinate, growing to the right.
   */
  readonly x: number;

  /**
   * The vertical coordinate, growing downwards.
   */
  readonly y: number;
}

/**
 * The name of the event triggered when the context menu of the **Canvas** view's empty background is about
 * to open — the right-click on no node, edge or selection, which offers **Add card** and the rest.
 */
export type CanvasViewMenuEventName = 'more-events:canvas-view-menu';

/**
 * The name of the event triggered after a community plugin has been disabled.
 */
export type CommunityPluginDisabledEventName = 'more-events:community-plugin-disabled';

/**
 * The name of the event triggered after a community plugin has been enabled.
 */
export type CommunityPluginEnabledEventName = 'more-events:community-plugin-enabled';

/**
 * Either community-plugin event name.
 */
export type CommunityPluginEventName = CommunityPluginDisabledEventName | CommunityPluginEnabledEventName;

/**
 * The payload both community-plugin events carry.
 *
 * Plain data, and additive only: a new member may be added, none may change meaning or be removed, because
 * a consumer compiled against an older copy of this file is still passed the same object.
 */
export interface CommunityPluginEventPayload {
  /**
   * The community plugin's id — the `id` from its `manifest.json`, which is also its folder name under
   * `.obsidian/plugins/` and the string `app.plugins.getPlugin` takes.
   */
  readonly communityPluginId: string;

  /**
   * The community plugin's display name, as Obsidian shows it in **Settings -> Community plugins**. Present
   * so a consumer can name the plugin in a notice without reaching into `app.plugins` for it.
   */
  readonly communityPluginName: string;

  /**
   * Whether Obsidian was told that this change came from the user.
   *
   * Obsidian carries its own flag for exactly this, one level below the signal these events are built on.
   * `Plugins.enablePlugin(id, isUserEnabled)` hands it to `loadPlugin`, which is what calls the plugin's
   * own `onUserEnable()`; `disablePlugin(id, isUserDisabled)` hands it to `unloadPlugin`, which is what
   * sets the plugin's `_userDisabled`. The toggle in **Settings -> Community plugins** reaches them
   * through `enablePluginAndSave` / `disablePluginAndSave`, which pass `true`. The `changed` signal
   * these events are built on carries no payload at all, so the flag is dropped; `More Events` recovers it.
   *
   * **It means one plugin's own toggle, which is narrower than "a person did it".** Obsidian passes
   * nothing when the master **Community plugins** switch unloads every plugin at once, and nothing when a
   * vault starts in restricted mode, so both report `false` although a person caused them. It is also a
   * claim rather than a proof: a plugin that calls `enablePluginAndSave` itself reports `true`, because
   * that is what Obsidian itself believes.
   *
   * `false` when nothing recorded the transition at all, which takes something moving
   * `app.plugins.plugins` without going through either method above.
   */
  readonly isUserInitiated: boolean;
}

/**
 * The name of the event triggered when the context menu of an installed community plugin's row in **Settings
 * -> Community plugins** is about to open — the right-click on the row, which offers **Hotkeys**, **View
 * details**, **Uninstall** and the rest.
 */
export type CommunityPluginMenuEventName = 'more-events:community-plugin-menu';

/**
 * The name of the event triggered when the context menu of a community plugin's tab in the Settings sidebar is
 * about to open — the right-click on the tab under **Community plugins**, which offers **Reveal in plugin
 * list**.
 */
export type CommunityPluginSettingTabMenuEventName = 'more-events:community-plugin-setting-tab-menu';

/**
 * The name of the event triggered after a core plugin has been disabled.
 */
export type CorePluginDisabledEventName = 'more-events:core-plugin-disabled';

/**
 * The name of the event triggered after a core plugin has been enabled.
 */
export type CorePluginEnabledEventName = 'more-events:core-plugin-enabled';

/**
 * Either core-plugin event name.
 */
export type CorePluginEventName = CorePluginDisabledEventName | CorePluginEnabledEventName;

/**
 * The name of the event triggered when the context menu of a core plugin's tab in the Settings sidebar is
 * about to open — the right-click on the tab under **Core plugins**, which offers **Reveal in plugin list**.
 */
export type CorePluginSettingTabMenuEventName = 'more-events:core-plugin-setting-tab-menu';

/**
 * The name of the event triggered when the context menu of a snippet's row on the **CSS snippets** page of
 * **Settings -> Appearance** is about to open — the right-click on the row, which offers **Show in system
 * explorer** (**Reveal in Finder** on macOS). Desktop only: Obsidian gives the row no menu on mobile.
 */
export type CssSnippetMenuEventName = 'more-events:css-snippet-menu';

/**
 * One CSS snippet — the snippet a CSS snippet menu is for.
 *
 * Plain data, read when the menu opens, and additive only, like the other payloads in this file.
 */
export interface CssSnippetMenuItem {
  /**
   * The snippet's name: its file name in `.obsidian/snippets` without `.css`, as `app.customCss.snippets` lists
   * it and as the row shows it.
   */
  readonly name: string;
}

/**
 * The payload both core-plugin events carry.
 *
 * Plain data, and additive only: a new member may be added, none may change meaning or be removed, because
 * a consumer compiled against an older copy of this file is still passed the same object.
 */
export interface CorePluginEventPayload {
  /**
   * The core plugin's id — `backlink`, `canvas`, `file-explorer` and so on. The same string
   * `app.internalPlugins.getPluginById` takes.
   */
  readonly corePluginId: string;

  /**
   * The core plugin's display name, as Obsidian shows it in **Settings -> Core plugins**. Present so a
   * consumer can name the plugin in a notice without reaching into `app.internalPlugins` for it.
   */
  readonly corePluginName: string;

  /**
   * Whether Obsidian was told that this change came from the user.
   *
   * Obsidian carries its own flag for exactly this: `InternalPlugin.enable(isEnabledByUser)` and
   * `.disable(isDisabledByUser)` take it, and it is what decides whether the core plugin's own
   * `onUserEnable()` / `onUserDisable()` hooks run. The toggle in **Settings -> Core plugins** passes
   * `true`. The `change` signal these events are built on drops it; `More Events` recovers it.
   *
   * **It means that plugin's own toggle, which is narrower than "a person did it"**, and it is a claim
   * rather than a proof: a plugin that calls `enable(true)` itself reports `true`, because that is what
   * Obsidian itself believes. Obsidian passes `false` when it enables the default core plugins at
   * startup.
   *
   * `false` when nothing recorded the transition at all, which takes something moving a core plugin
   * without going through either method above.
   */
  readonly isUserInitiated: boolean;
}

/**
 * The name of the event triggered when the context menu of an external image in a Live Preview editor is about to
 * open — the right-click on an image embedded from a URL, such as `![](https://example.com/a.png)`, which offers
 * **Copy image**, **Remove image** and **Reset size**. An image embedded from the vault is not announced: its menu
 * already fires Obsidian's own `file-menu`.
 */
export type ExternalImageMenuEventName = 'more-events:external-image-menu';

/**
 * One external image in a Markdown note — the image an external image menu is for.
 *
 * Plain data, read from the note when the menu opens, and additive only, like the other payloads in this file.
 */
export interface ExternalImageMenuItem {
  /**
   * The line the image's embed starts on, counted from 0 as `Editor.getLine` counts it.
   */
  readonly line: number;

  /**
   * The image's URL, as written in the note.
   */
  readonly url: string;
}

/**
 * Which way through a leaf's history a history menu goes.
 */
export type HistoryMenuDirection = 'back' | 'forward';

/**
 * The name of the event triggered when the history menu of a view's back or forward button is about to open — the
 * right-click on the arrow at the left of the view's header, which offers one item per page in that direction.
 */
export type HistoryMenuEventName = 'more-events:history-menu';

/**
 * The name of the event triggered when a leaf's menu is about to open — the right-click on its tab header, or the
 * click on its view's **More options** button, which offer **Close**, the split items and the view's own items.
 */
export type LeafMenuEventName = 'more-events:leaf-menu';

/**
 * The name of the event triggered when the menu of a note's **Properties** heading is about to open — the
 * right-click on the heading, or on the empty area of the **File properties** view, which offers **Add file
 * property**, **Sort** and the clearing item.
 */
export type MarkdownPropertiesMenuEventName = 'more-events:markdown-properties-menu';

/**
 * The name of the event triggered when a note's viewport menu is about to open — the right-click in the note's
 * margin, outside its text, or on the editor's gutter, which offers **Readable line length**, **Line numbers** and
 * **Inline title**.
 */
export type MarkdownViewportMenuEventName = 'more-events:markdown-viewport-menu';

/**
 * The name of the event triggered once a newly created file has its initial content — at once for a file created
 * with its content, and only after the `obsidian://` action that created it finished writing it, as
 * `obsidian://new` (and so Web Clipper) does.
 */
export type NewFileReadyEventName = 'more-events:new-file-ready';

/**
 * `More Events`' API, published through the `@mnaoumov/obsidian-lib` plugin registry.
 *
 * The events say when something changed; this says what the state is. A consumer needs both — it has to
 * reconcile once when it loads, and again on each event, and the load-time answer is the one no event can
 * give it.
 */
export interface MoreEventsApi {
  /**
   * The ids of the community plugins that are loaded right now.
   *
   * A fresh array on each call, so writing to it changes nothing here.
   *
   * @returns The enabled community plugin ids.
   */
  getEnabledCommunityPluginIds(): string[];

  /**
   * The ids of the core plugins enabled right now.
   *
   * A fresh array on each call, so writing to it changes nothing here.
   *
   * @returns The enabled core plugin ids.
   */
  getEnabledCorePluginIds(): string[];

  /**
   * Whether the named community plugin is loaded right now.
   *
   * @param communityPluginId - The community plugin's id, as
   * {@link CommunityPluginEventPayload.communityPluginId} carries it.
   * @returns `true` when it is enabled.
   */
  isCommunityPluginEnabled(communityPluginId: string): boolean;

  /**
   * Whether the named core plugin is enabled right now.
   *
   * @param corePluginId - The core plugin's id, as {@link CorePluginEventPayload.corePluginId} carries it.
   * @returns `true` when it is enabled.
   */
  isCorePluginEnabled(corePluginId: string): boolean;
}

/**
 * The name of the event triggered when the context menu of an item in the PDF view's outline is about to open —
 * the right-click on a heading in the sidebar's outline, which offers **Copy link to section**.
 */
export type PdfOutlineMenuEventName = 'more-events:pdf-outline-menu';

/**
 * One item of a PDF's outline — the item a PDF outline menu is for.
 *
 * Plain data, read when the menu opens, and additive only, like the other payloads in this file.
 */
export interface PdfOutlineMenuItem {
  /**
   * The number of the page the item points to, counted from 1 as in a `#page=` link.
   */
  readonly pageNumber: number;

  /**
   * The item's title, as the PDF stores it and as the outline shows it.
   */
  readonly title: string;
}

/**
 * The name of the event triggered when the context menu of a page in the PDF view is about to open — the
 * right-click on a page, which offers **Copy** for a text selection, the selection's quote and link items, and the
 * annotation items when it lands on an annotation. Desktop only: Obsidian gives a page no menu on mobile.
 */
export type PdfPageMenuEventName = 'more-events:pdf-page-menu';

/**
 * The name of the event triggered when the context menu of a page thumbnail in the PDF view's sidebar is
 * about to open — the right-click on a thumbnail, which offers **Copy link to page**.
 */
export type PdfThumbnailMenuEventName = 'more-events:pdf-thumbnail-menu';

/** The PDF toolbar's sidebar options menu, opened by its sidebar chevron. */
export type PdfSidebarMenuEventName = 'more-events:pdf-sidebar-menu';

/** The PDF toolbar's display options menu, opened by its zoom chevron. */
export type PdfDisplayMenuEventName = 'more-events:pdf-display-menu';

/**
 * The name of the event triggered when a property's own menu is about to open — the right-click or the click on
 * the property's icon in the properties editor, which offers **Property type**, the clipboard items and
 * **Remove**.
 */
export type PropertyMenuEventName = 'more-events:property-menu';

/**
 * One property — the property a property menu is for.
 *
 * Plain data, read from the properties editor when the menu opens, and additive only, like the other payloads
 * in this file.
 */
export interface PropertyMenuItem {
  /**
   * The property's key, as written in the note: the case is the note's, not lowered.
   */
  readonly key: string;
}

/**
 * The name of the event triggered when the context menu of one value of a list or tags property is about to
 * open — the right-click on the value's pill in the properties editor, which offers **Edit**, **Copy** and
 * **Remove from list**.
 */
export type PropertyValueMenuEventName = 'more-events:property-value-menu';

/**
 * One value of a list or tags property — the value a property value menu is for.
 *
 * Plain data, read from the properties editor when the menu opens, and additive only, like the other payloads
 * in this file.
 */
export interface PropertyValueMenuItem {
  /**
   * The value's place in the property's list, counted from 0.
   */
  readonly index: number;

  /**
   * The property's key, as written in the note: the case is the note's, not lowered.
   */
  readonly key: string;

  /**
   * The value as text, as Obsidian's own **Copy** item copies it.
   */
  readonly value: string;
}

/**
 * The name of the event triggered when the context menu of the ribbon's empty area is about to open — the
 * right-click below its icons, which offers a checkbox per ribbon action and **Hide ribbon**.
 */
export type RibbonMenuEventName = 'more-events:ribbon-menu';

/**
 * Which ribbon a ribbon menu belongs to. `left` is the one with the icons. `right` is the narrow strip at the
 * right edge that Obsidian shows while the right sidebar holds a tab; it has no icons, so its menu offers
 * only **Hide ribbon**.
 */
export type RibbonSide = 'left' | 'right';

/**
 * The name of the event triggered when the **Search** view's results menu is about to open — the click on the
 * result count above the results, which offers **Copy search results**.
 */
export type SearchResultsMenuEventName = 'more-events:search-results-menu';

/**
 * Which sidebar a sidebar toggle button opens and closes.
 */
export type SidebarSide = 'left' | 'right';

/**
 * The name of the event triggered when the context menu of a sidebar toggle button is about to open — the
 * right-click on the button at the top of a sidebar, which offers a checkbox for that sidebar, and on the left
 * one for the ribbon too.
 */
export type SidebarToggleMenuEventName = 'more-events:sidebar-toggle-menu';

/**
 * The name of the event triggered when a tab group's tab list menu is about to open — the click or the right-click
 * on the chevron at the right end of its tab headers, which offers **Stack tabs**, **Close all** and one item per
 * tab.
 */
export type TabGroupMenuEventName = 'more-events:tab-group-menu';

/**
 * The name of the event triggered when the context menu of a table cell in a Live Preview editor is about to
 * open — the right-click on a cell that is not the one being edited, which offers **Row** and **Column**
 * submenus and the sort items, or on a cell of a cell selection, which offers the selection's items.
 */
export type TableCellMenuEventName = 'more-events:table-cell-menu';

/**
 * One cell of a Live Preview table, and the table it is in — the cell a table cell menu is for.
 *
 * Plain data, read from the rendered table when the menu opens, and additive only, like the other payloads in
 * this file.
 */
export interface TableCellMenuItem extends TableCellPosition {
  /**
   * The line of the table's header row, counted from 0 as `Editor.getLine` counts it.
   */
  readonly line: number;

  /**
   * The selected cells, row by row, when the table has a cell selection; the menu then acts on them. Empty when
   * it has none.
   */
  readonly selectedCells: readonly TableCellPosition[];
}

/**
 * Where a cell is in its table.
 */
export interface TableCellPosition {
  /**
   * The cell's column, counted from 0.
   */
  readonly column: number;

  /**
   * The cell's row, counted from 0 for the header row. The delimiter row (`| --- |`) is not counted, so row `n`
   * of a table whose header row is on line `line` is on line `line + n + 1` for every `n` above 0.
   */
  readonly row: number;
}

/**
 * What a table's drag handle moves: a column, from the handle above its header cell, or a row, from the handle
 * left of its first cell.
 */
export type TableHandleAxis = 'column' | 'row';

/**
 * The name of the event triggered when the context menu of a table's row or column drag handle in a Live
 * Preview editor is about to open — the right-click on the grip, which offers the row items, or the sort and
 * column items.
 */
export type TableHandleMenuEventName = 'more-events:table-handle-menu';

/**
 * One drag handle of a Live Preview table, and the table it is in — the handle a table handle menu is for.
 *
 * Plain data, read from the rendered table when the menu opens, and additive only, like the other payloads in
 * this file.
 */
export interface TableHandleMenuItem {
  /**
   * Whether the handle moves a column or a row.
   */
  readonly axis: TableHandleAxis;

  /**
   * The column or the row the handle moves, counted from 0 as {@link TableCellPosition} counts them.
   */
  readonly index: number;

  /**
   * The line of the table's header row, counted from 0 as `Editor.getLine` counts it.
   */
  readonly line: number;
}

/**
 * One task checkbox click, as Obsidian wrote it to the note: the task's line and its status character before and
 * after.
 *
 * Plain data, and additive only, like the other payloads in this file.
 */
export interface TaskCheckboxClick {
  /**
   * The task's status character after the click, between the `[` and the `]`: `x` for a task Obsidian checked, and a
   * space for one it unchecked. Obsidian unchecks a task of any other status, such as `-` or `/`.
   */
  readonly char: string;

  /**
   * Whether the task is checked after the click: `char` is not a space.
   */
  readonly isChecked: boolean;

  /**
   * The task's line, counted from 0 as `Editor.getLine` counts it.
   */
  readonly line: number;

  /**
   * The task's whole line after the click, such as `- [x] Call the bank`.
   */
  readonly lineText: string;

  /**
   * The mode the Markdown view was in: `preview` for Reading view, `source` for the editor (Live Preview, where
   * checkboxes are rendered).
   */
  readonly mode: MarkdownViewModeType;

  /**
   * The task's status character before the click.
   */
  readonly previousChar: string;
}

/**
 * The name of the event triggered after a task's checkbox was clicked and Obsidian wrote the toggled task to the
 * note, in Reading view or in the Live Preview editor.
 */
export type TaskCheckboxClickedEventName = 'more-events:task-checkbox-clicked';

/**
 * The name of the event triggered when the context menu of the vault name at the bottom of the left sidebar is about
 * to open — the right-click on the vault name, which offers **Show in system explorer** (**Reveal in Finder** on
 * macOS) and **Copy path**. Desktop only: Obsidian shows the vault name there on the desktop app alone.
 */
export type VaultMenuEventName = 'more-events:vault-menu';

/**
 * The name of the event triggered when the context menu of an entry in the **Web viewer** core plugin's
 * History view is about to open — the right-click on a visited page, which offers **Copy URL** and **Remove
 * from history**.
 */
export type WebViewerHistoryMenuEventName = 'more-events:web-viewer-history-menu';

/**
 * One entry of the **Web viewer** core plugin's history — the page a History view menu is for.
 *
 * A plain copy of the stored entry, so writing to it changes nothing in Obsidian. Additive only, like the
 * other payloads in this file.
 */
export interface WebViewerHistoryMenuItem {
  /**
   * The page's title when it was visited. Empty when the page had none.
   */
  readonly title: string;

  /**
   * The page's address.
   */
  readonly url: string;
}

/**
 * The File Explorer vault-root context-menu event.
 */
export type FileExplorerRootMenuEventName = 'more-events:file-explorer-root-menu';

/**
 * The spot from which the vault-root menu was opened.
 */
export type FileExplorerRootMenuSpot = 'empty-area' | 'vault-name';

declare module 'obsidian' {
  interface Workspace {
    /**
     * Subscribes to the vault-root menu opened from the vault name or the File Explorer's empty area.
     *
     * Add items to `menu` before it opens. With `Root Folder Context Menu` enabled this is the root's
     * folder menu, with unsafe root operations removed; otherwise the vault name retains its native menu.
     *
     * @param name - Should be `'more-events:file-explorer-root-menu'`.
     * @param callback - Receives the menu and the spot that opened it.
     * @param context - The context passed as `this` to the callback.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See below.
    on(name: FileExplorerRootMenuEventName, callback: (menu: Menu, spot: FileExplorerRootMenuSpot) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a property in the **All properties** view.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown.
     *
     * @param name - Should be `'more-events:all-properties-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the **All properties** view, and
     * the names of the properties the menu acts on: every selected one when the user right-clicks a
     * property that is part of a multiple selection, otherwise the one right-clicked. Never empty.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    /*
     * An augmentation of an EXISTING overload set has to stay a method signature. A property member does not
     * merge into `Workspace.on`'s overloads, and the failure surfaces at every call site rather than here.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: AllPropertiesMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, propertyNames: readonly string[]) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a column header in a Bases table view.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a
     * right-click on the header of a table in a base opened in its own tab. A base embedded in a note is not
     * announced, and neither is the header's tap on mobile, which opens the same menu.
     *
     * @param name - Should be `'more-events:bases-column-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the **Bases** view (its `view.file`
     * is the base), and the column.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: BasesColumnMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, column: BasesColumnMenuItem) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a column in a Bases board view.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a
     * right-click on a column's empty area in a base opened in its own tab. A card, the column's buttons and a
     * read-only base show no column menu, and a base embedded in a note is not announced.
     *
     * @param name - Should be `'more-events:bases-kanban-column-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the **Bases** view (its `view.file`
     * is the base), and the column.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: BasesKanbanColumnMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, column: BasesKanbanColumnMenuItem) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the **More options** menu of a Bases view's configuration page.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a
     * click on the button beside the title of the page the **Views** toolbar menu opens for a view, in a base opened
     * in its own tab. A base embedded in a note is not announced.
     *
     * @param name - Should be `'more-events:bases-view-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the **Bases** view (its `view.file`
     * is the base), and the name of the view the page configures, as the base's `views` list writes it. That
     * need not be the view the base shows, since the list of views opens the page of any of them.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: BasesViewMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, viewName: string) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of one or more bookmarks in the **Bookmarks** view.
     *
     * Shaped like Obsidian's own `files-menu`: add items to `menu` and they appear in it. Triggered before
     * the menu is shown, after Obsidian has added its own items.
     *
     * @param name - Should be `'more-events:bookmarks-menu'`.
     * @param callback - The callback receiving the menu, and the bookmarks it is for: one, or every selected
     * one when the user right-clicks a multiple selection. Never empty.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    /*
     * An augmentation of an EXISTING overload set has to stay a method signature. A property member does not
     * merge into `Workspace.on`'s overloads, and the failure surfaces at every call site rather than here.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: BookmarksMenuEventName, callback: (menu: Menu, bookmarks: readonly BookmarkMenuItem[]) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of the **Bookmarks** view's empty area, below its last bookmark.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own **New group**.
     *
     * @param name - Should be `'more-events:bookmarks-view-menu'`.
     * @param callback - The callback receiving the menu, and the leaf holding the **Bookmarks** view.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: BookmarksViewMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a callout in a Live Preview editor.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a
     * right-click on a rendered callout in a Markdown view. A callout in another editor, such as a canvas card's,
     * and one in Reading view are not announced.
     *
     * @param name - Should be `'more-events:callout-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the Markdown view (its `view.editor`
     * is the editor the callout is in), and the callout.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CalloutMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, callout: CalloutMenuItem) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of an external image in a Live Preview editor.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a
     * right-click on an image embedded from a URL in a Markdown view. An image in another editor, such as a canvas
     * card's, and one in Reading view are not announced, and neither is an image embedded from the vault, whose
     * menu fires Obsidian's own `file-menu`.
     *
     * @param name - Should be `'more-events:external-image-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the Markdown view (its `view.editor`
     * is the editor the image is in), and the image.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: ExternalImageMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, image: ExternalImageMenuItem) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of the **Canvas** view's empty background.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered only where Obsidian shows
     * that menu: on an editable canvas, for a right-click on no node, edge or selection. A canvas embedded
     * in a note or shown in a hover popover is not announced.
     *
     * @param name - Should be `'more-events:canvas-view-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the **Canvas** view, and the
     * point that was right-clicked in canvas coordinates — where a node created from the menu belongs.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CanvasViewMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, position: CanvasMenuPosition) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a connection on a canvas.
     *
     * A relay of Obsidian's own `canvas:edge-menu`, which it documents and types nowhere: add items to `menu` and
     * they appear in it, after Obsidian's own. Triggered before the menu is shown, for a right-click on a
     * connection that is not part of a larger selection, whose menu is `more-events:canvas-selection-menu`.
     *
     * @param name - Should be `'more-events:canvas-edge-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the **Canvas** view, and the
     * connection as the canvas file stores it: a copy.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CanvasEdgeMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, edge: CanvasEdgeData) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the menu shown after a connection is dragged out of a canvas node onto empty canvas.
     *
     * A relay of Obsidian's own `canvas:node-connection-drop-menu`, which it documents and types nowhere: add items
     * to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, at the end of a
     * drag from one of a node's connection handles that ends on no other node. The dragged connection stays on the
     * canvas while the menu is open and is removed when it closes, unless one of Obsidian's own items was chosen,
     * so an item added here that wants a connection creates its own.
     *
     * @param name - Should be `'more-events:canvas-node-connection-drop-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the **Canvas** view, the node the
     * connection was dragged out of, as the canvas file stores it (a copy), and where it was dropped.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(
      name: CanvasNodeConnectionDropMenuEventName,
      callback: (menu: Menu, leaf: WorkspaceLeaf, fromNode: AllCanvasNodeData, drop: CanvasNodeConnectionDrop) => unknown,
      context?: unknown
    ): EventRef;

    /**
     * Subscribes to the context menu of a single node on a canvas.
     *
     * A relay of Obsidian's own `canvas:node-menu`, which it documents and types nowhere: add items to `menu` and
     * they appear in it, after Obsidian's own. Triggered before the menu is shown, for a right-click on a node
     * that is not part of a larger selection, whose menu is `more-events:canvas-selection-menu`. A file node's
     * menu also fires Obsidian's own `file-menu`, unless the node shows only a heading or a block of the file.
     *
     * @param name - Should be `'more-events:canvas-node-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the **Canvas** view, and the node as
     * the canvas file stores it: a copy.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CanvasNodeMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, node: AllCanvasNodeData) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a selection on a canvas.
     *
     * A relay of Obsidian's own `canvas:selection-menu`, which it documents and types nowhere: add items to `menu`
     * and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a right-click on one of
     * several selected nodes or connections, or on the selection box around them. When the selection holds more
     * than one file node, the same menu also fires Obsidian's own `files-menu`.
     *
     * @param name - Should be `'more-events:canvas-selection-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the **Canvas** view, and what is
     * selected, as the canvas file stores it: copies.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CanvasSelectionMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, selection: CanvasMenuSelection) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to a menu of the toolbar shown above a canvas selection: **Align**, **Line direction**, or a
     * group's background.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, when its
     * toolbar button is clicked. A group's background button opens a menu only when the group already has a
     * background; otherwise it opens the file picker, and nothing is announced. A canvas in a hover popover is not
     * announced.
     *
     * @param name - The **Align**, **Line direction** or group background menu event name.
     * @param callback - The callback receiving the menu, the leaf holding the **Canvas** view, and what is
     * selected, as the canvas file stores it: copies. The **Align** menu acts on the selected nodes, or, for a
     * single selected group, on the nodes inside it; the **Line direction** menu on the selected connections; the
     * background menu on the one selected group.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(
      name: CanvasAlignMenuEventName | CanvasGroupBackgroundMenuEventName | CanvasLineDirectionMenuEventName,
      callback: (menu: Menu, leaf: WorkspaceLeaf, selection: CanvasMenuSelection) => unknown,
      context?: unknown
    ): EventRef;

    /**
     * Subscribes to a canvas's content having changed.
     *
     * Triggered after the change, once the canvas holds it, for every edit the canvas commits (a node or a connection
     * added, changed, moved, resized or removed), for an undo and a redo, and for the canvas file changing on disk,
     * by Sync or another editor, while it is open. Opening a canvas file is not a change and is not announced. A
     * change that ends where it started, such as a node dragged back to its place, is not announced either.
     *
     * @param name - Should be `'more-events:canvas-content-changed'`.
     * @param callback - The callback receiving the leaf holding the **Canvas** view, and the ids of what changed.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CanvasContentChangedEventName, callback: (leaf: WorkspaceLeaf, change: CanvasContentChange) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to a canvas card starting or stopping being edited.
     *
     * Triggered after the change, when a text card or a note card opens its editor in place and when it closes it,
     * which deselecting the card or clicking elsewhere does.
     *
     * @param name - Should be `'more-events:canvas-node-editing-changed'`.
     * @param callback - The callback receiving the leaf holding the **Canvas** view, the card's node id, as the
     * canvas file stores it, and whether the card is being edited now.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CanvasNodeEditingChangedEventName, callback: (leaf: WorkspaceLeaf, nodeId: string, isEditing: boolean) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to a canvas being made read-only, or editable again.
     *
     * Triggered after the change, for the **Read-only** item of the canvas's settings menu and for the state a canvas
     * file was left in being restored when it opens. Opening a canvas file resets the state first, so switching a leaf
     * from one read-only canvas to another announces `false` and then `true`.
     *
     * @param name - Should be `'more-events:canvas-read-only-changed'`.
     * @param callback - The callback receiving the leaf holding the **Canvas** view, and whether it is read-only now.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CanvasReadOnlyChangedEventName, callback: (leaf: WorkspaceLeaf, isReadOnly: boolean) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to what is selected on a canvas having changed.
     *
     * Triggered once per change, on the animation frame in which the canvas draws it, so selecting several items in
     * one gesture, or clearing a selection and selecting something else, is one event. A gesture that leaves the
     * selection as it was is not announced.
     *
     * @param name - Should be `'more-events:canvas-selection-changed'`.
     * @param callback - The callback receiving the leaf holding the **Canvas** view, and what is selected now, as the
     * canvas file stores it: copies. Both lists are empty when nothing is.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CanvasSelectionChangedEventName, callback: (leaf: WorkspaceLeaf, selection: CanvasMenuSelection) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the toolbar above a canvas selection having been built.
     *
     * Add a button to `toolbarEl` and it shows in the toolbar beside Obsidian's own. Triggered after Obsidian has
     * emptied the toolbar and built its buttons, which it does when the selection changes or the canvas turns
     * read-only. A button added here lasts until the next build, which triggers this again, so add it here every
     * time rather than once.
     *
     * @param name - Should be `'more-events:canvas-toolbar-rendered'`.
     * @param callback - The callback receiving the leaf holding the **Canvas** view, the toolbar element, whose
     * children are `button.clickable-icon` elements, and what is selected, as the canvas file stores it: copies.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CanvasToolbarRenderedEventName, callback: (leaf: WorkspaceLeaf, toolbarEl: HTMLElement, selection: CanvasMenuSelection) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to a community plugin being enabled or disabled.
     *
     * **Enabled here means LOADED** — the plugin's code is running and `app.plugins.getPlugin(id)` answers
     * with it. That is deliberately not the same as membership of `app.plugins.enabledPlugins`, which is
     * the persisted config and can name a plugin that is not running at all: switching **Community
     * plugins** off in Settings unloads every one of them without touching that set, and so does starting
     * Obsidian in restricted mode.
     *
     * Triggered after the change has happened, so `getEnabledCommunityPluginIds()` already reflects it.
     * Nothing is triggered for the community plugins that were already loaded when `More Events` loaded, nor
     * for any plugin Obsidian loads at startup, before the layout is ready, so what a listener hears never
     * depends on plugin load order — read those from the API instead.
     *
     * @param name - Should be `'more-events:community-plugin-enabled'` or
     * `'more-events:community-plugin-disabled'`.
     * @param callback - The callback receiving the community plugin's payload.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    /*
     * An augmentation of an EXISTING overload set has to stay a method signature. A property member does not
     * merge into `Workspace.on`'s overloads, and the failure surfaces at every call site rather than here.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CommunityPluginEventName, callback: (payload: CommunityPluginEventPayload) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of an installed community plugin's row in **Settings -> Community plugins**.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a
     * right-click on the row, and for a click on the row's **More options** button, which opens the same menu.
     *
     * @param name - Should be `'more-events:community-plugin-menu'`.
     * @param callback - The callback receiving the menu, and the community plugin's id, as
     * {@link CommunityPluginEventPayload.communityPluginId} carries it. Its manifest is in `app.plugins.manifests`.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CommunityPluginMenuEventName, callback: (menu: Menu, communityPluginId: string) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a community plugin's tab in the Settings sidebar.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown. A core
     * plugin's tab triggers `'more-events:core-plugin-setting-tab-menu'` instead.
     *
     * @param name - Should be `'more-events:community-plugin-setting-tab-menu'`.
     * @param callback - The callback receiving the menu, and the community plugin's id, as
     * {@link CommunityPluginEventPayload.communityPluginId} carries it.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CommunityPluginSettingTabMenuEventName, callback: (menu: Menu, communityPluginId: string) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to a core plugin being enabled or disabled.
     *
     * Triggered after the change has happened, so `getEnabledCorePluginIds()` already reflects it. Nothing
     * is triggered for the core plugins that were already enabled when `More Events` loaded — read those
     * from the API instead.
     *
     * @param name - Should be `'more-events:core-plugin-enabled'` or `'more-events:core-plugin-disabled'`.
     * @param callback - The callback receiving the core plugin's payload.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    /*
     * An augmentation of an EXISTING overload set has to stay a method signature. A property member does not
     * merge into `Workspace.on`'s overloads, and the failure surfaces at every call site rather than here.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CorePluginEventName, callback: (payload: CorePluginEventPayload) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a core plugin's tab in the Settings sidebar.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown. A
     * community plugin's tab triggers `'more-events:community-plugin-setting-tab-menu'` instead.
     *
     * @param name - Should be `'more-events:core-plugin-setting-tab-menu'`.
     * @param callback - The callback receiving the menu, and the core plugin's id, as
     * {@link CorePluginEventPayload.corePluginId} carries it.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CorePluginSettingTabMenuEventName, callback: (menu: Menu, corePluginId: string) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a snippet's row on the **CSS snippets** page of **Settings -> Appearance**.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, on the
     * desktop app only, where Obsidian gives the row its menu.
     *
     * @param name - Should be `'more-events:css-snippet-menu'`.
     * @param callback - The callback receiving the menu, and the snippet. Its path is
     * `app.customCss.getSnippetPath(snippet.name)`.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: CssSnippetMenuEventName, callback: (menu: Menu, snippet: CssSnippetMenuItem) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the history menu of a view's back or forward button, in the view's header.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a
     * right-click on the button. The pages it lists are `leaf.history.backHistory` or `forwardHistory`, nearest
     * first. Holding the mouse button down on the button, or dragging down from it, opens the same menu, and is not
     * announced.
     *
     * @param name - Should be `'more-events:history-menu'`.
     * @param callback - The callback receiving the menu, the leaf whose history it lists, and which way it goes.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: HistoryMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, direction: HistoryMenuDirection) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to a leaf's menu: the one its tab header's right-click opens, and the one its view's **More
     * options** button opens.
     *
     * A relay of Obsidian's own `leaf-menu`, which it documents and types nowhere: add items to `menu` and they
     * appear in it. Triggered before the menu is shown, after Obsidian and the view have added their own items.
     * Obsidian triggers nothing for a tab header's menu while the leaf is not visible, such as a background tab of a
     * stacked group.
     *
     * @param name - Should be `'more-events:leaf-menu'`.
     * @param callback - The callback receiving the menu, and the leaf it is for.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: LeafMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the menu of a note's **Properties** heading.
     *
     * A relay of Obsidian's own `markdown-properties-menu`, which it documents and types nowhere: add items to `menu`
     * and they appear in it. Triggered before the menu is shown, after Obsidian's own items, for a right-click on the
     * **Properties** heading of a note, and for one on the empty area of the **File properties** view.
     *
     * @param name - Should be `'more-events:markdown-properties-menu'`.
     * @param callback - The callback receiving the menu, and the file whose properties it is for, `null` when the
     * view shows none.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: MarkdownPropertiesMenuEventName, callback: (menu: Menu, file: null | TFile) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to a note's viewport menu, the one a right-click in the note's margin opens.
     *
     * A relay of Obsidian's own `markdown-viewport-menu`, which it documents and types nowhere: add items to `menu`
     * and they appear in it. Triggered before the menu is shown, after Obsidian's own items, for a trusted right-click
     * outside the note's text — beside it when **Readable line length** is on, or below it — and, in the editor, on
     * its gutter. Not on a touch screen.
     *
     * @param name - Should be `'more-events:markdown-viewport-menu'`.
     * @param callback - The callback receiving the menu, the note's view, and whether the click was in its editor
     * (`'source'`, Live Preview included) or its Reading view (`'preview'`).
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: MarkdownViewportMenuEventName, callback: (menu: Menu, view: MarkdownView, mode: MarkdownViewModeType) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to a newly created file having its initial content: what Obsidian's own `create` does not promise.
     *
     * Exactly once per file created after the layout is ready, folders excluded. A file created while no
     * `obsidian://` action runs, such as a new note or a file another plugin writes with `vault.create`, is announced
     * straight from its `create`, which Obsidian fires once that content is written. A file created while an
     * `obsidian://` action runs is announced once that action's handler has finished, because `obsidian://new` (what
     * Web Clipper uses), `obsidian://unique` and `obsidian://daily` create the file empty and write the content
     * afterwards; a plugin's own action is covered the same way when its handler returns a promise that settles when
     * it is done. Another file created during that run is held until it ends too, so it comes late rather than early.
     * A file deleted before its action ends is not announced. A plugin that creates a file and writes it afterwards
     * outside any `obsidian://` action is not covered: nothing tells it apart from a file meant to stay as created.
     *
     * @param name - Should be `'more-events:new-file-ready'`.
     * @param callback - The callback receiving the file.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: NewFileReadyEventName, callback: (file: TFile) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of an item in the PDF view's outline.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown,
     * for a PDF opened in its own tab, and only for an item that points to a page, as Obsidian shows no menu for
     * any other. A PDF embedded in a note is not announced.
     *
     * @param name - Should be `'more-events:pdf-outline-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the PDF view (its `view.file` is
     * the PDF), and the outline item.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: PdfOutlineMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, outlineItem: PdfOutlineMenuItem) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a page in the PDF view.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown,
     * on the desktop app only, for a PDF opened in its own tab. A PDF embedded in a note is not announced. The
     * text selection the menu offers to copy is still the window's selection when the event is triggered.
     *
     * @param name - Should be `'more-events:pdf-page-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the PDF view (its `view.file` is
     * the PDF), and the number of the page right-clicked, counted from 1 as in a `#page=` link.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: PdfPageMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, pageNumber: number) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the sidebar options or display options menu of a PDF opened in its own tab.
     *
     * Add items to `menu` before it opens. Embedded PDFs are not announced.
     *
     * @param name - The sidebar or display menu event name.
     * @param callback - Receives the menu and the leaf whose `view.file` is the PDF.
     * @param context - The context passed as `this` to the callback.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: PdfDisplayMenuEventName | PdfSidebarMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a page thumbnail in the PDF view's sidebar.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown,
     * for a PDF opened in its own tab. A PDF embedded in a note is not announced.
     *
     * @param name - Should be `'more-events:pdf-thumbnail-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the PDF view (its `view.file` is
     * the PDF), and the number of the page right-clicked, counted from 1 as in a `#page=` link.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: PdfThumbnailMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, pageNumber: number) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to a property's own menu in the properties editor, the one its icon opens.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a
     * right-click or a click on the property's icon in a Markdown view's properties or in the **Properties** view.
     * A properties editor shown outside a tab, such as a hover popover's, is not announced.
     *
     * @param name - Should be `'more-events:property-menu'`.
     * @param callback - The callback receiving the menu, the leaf whose view shows the properties (its
     * `view.file` is the note), and the property.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: PropertyMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, property: PropertyMenuItem) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of one value of a list or tags property in the properties editor.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a
     * right-click on a value's pill in a Markdown view's properties or in the **Properties** view. A properties
     * editor shown outside a tab, such as a hover popover's, is not announced.
     *
     * @param name - Should be `'more-events:property-value-menu'`.
     * @param callback - The callback receiving the menu, the leaf whose view shows the properties (its
     * `view.file` is the note), and the value.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: PropertyValueMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, value: PropertyValueMenuItem) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of the ribbon's empty area, below its icons.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. A ribbon icon has no context menu
     * at all, so nothing is triggered for one.
     *
     * @param name - Should be `'more-events:ribbon-menu'`.
     * @param callback - The callback receiving the menu, and which ribbon it belongs to.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: RibbonMenuEventName, callback: (menu: Menu, side: RibbonSide) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the **Search** view's results menu, the one the result count above the results opens.
     *
     * A relay of Obsidian's own `search:results-menu`, which it documents and types nowhere: add items to `menu` and
     * they appear in it. Triggered before the menu is shown, after Obsidian's **Copy search results**. Obsidian's own
     * **Bookmarks** core plugin adds **Bookmark** to it the same way.
     *
     * @param name - Should be `'more-events:search-results-menu'`.
     * @param callback - The callback receiving the menu, and the **Search** view it is for, whose leaf is
     * `searchView.leaf`.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: SearchResultsMenuEventName, callback: (menu: Menu, searchView: View) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a sidebar toggle button.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown.
     *
     * @param name - Should be `'more-events:sidebar-toggle-menu'`.
     * @param callback - The callback receiving the menu, and which sidebar the button toggles.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: SidebarToggleMenuEventName, callback: (menu: Menu, side: SidebarSide) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to a tab group's tab list menu, the one the chevron at the right end of its tab headers opens.
     *
     * A relay of Obsidian's own `tab-group-menu`, which it documents and types nowhere: add items to `menu` and
     * they appear in it. Triggered before the menu is shown, after Obsidian's **Stack tabs** and **Close all** and
     * before its one item per tab.
     *
     * @param name - Should be `'more-events:tab-group-menu'`.
     * @param callback - The callback receiving the menu, and the tab group it is for.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: TabGroupMenuEventName, callback: (menu: Menu, tabGroup: WorkspaceTabs) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a table cell in a Live Preview editor.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a
     * right-click on a cell of a table in a Markdown view that is not the cell being edited, or that is part of a
     * cell selection. A right-click in the cell being edited opens the editor menu, which Obsidian announces as
     * `editor-menu`, and is not announced here.
     *
     * @param name - Should be `'more-events:table-cell-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the Markdown view (its `view.editor`
     * is the editor the table is in), and the cell.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: TableCellMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, cell: TableCellMenuItem) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of a table's row or column drag handle in a Live Preview editor.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, for a
     * right-click on a handle of a table in a Markdown view.
     *
     * @param name - Should be `'more-events:table-handle-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the Markdown view (its `view.editor`
     * is the editor the table is in), and the handle.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: TableHandleMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, handle: TableHandleMenuItem) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to a task's checkbox being clicked, in Reading view as well as in the Live Preview editor.
     *
     * Triggered after Obsidian has toggled the task, once per click that changed the note: for a checkbox in a
     * Markdown view's Reading view, a task's checkbox in its Live Preview editor, and a task inside a block Live
     * Preview renders, such as a callout. The note's text already holds the new status, and the file is saved
     * afterwards, as Obsidian always does. A checkbox in an embedded note or a hover popover writes another file and is
     * not announced, nor is a task edited by typing, by a command or by another plugin.
     *
     * @param name - Should be `'more-events:task-checkbox-clicked'`.
     * @param callback - The callback receiving the leaf holding the Markdown view, the note, and the click.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: TaskCheckboxClickedEventName, callback: (leaf: WorkspaceLeaf, file: TFile, task: TaskCheckboxClick) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of the vault name at the bottom of the left sidebar.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown, on the
     * desktop app only, for a right-click on the vault name. Its click opens the vault switcher, which is not
     * announced. The menu is for the open vault, which a listener reaches as `app.vault`.
     *
     * @param name - Should be `'more-events:vault-menu'`.
     * @param callback - The callback receiving the menu.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: VaultMenuEventName, callback: (menu: Menu) => unknown, context?: unknown): EventRef;

    /**
     * Subscribes to the context menu of an entry in the **Web viewer** core plugin's History view.
     *
     * Add items to `menu` and they appear in it, after Obsidian's own. Triggered before the menu is shown.
     *
     * @param name - Should be `'more-events:web-viewer-history-menu'`.
     * @param callback - The callback receiving the menu, the leaf holding the History view, and the history
     * entry right-clicked.
     * @param context - The context passed as `this` to the `callback` function.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- A property member does not merge into an existing overload set. See above.
    on(name: WebViewerHistoryMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf, historyItem: WebViewerHistoryMenuItem) => unknown, context?: unknown): EventRef;
  }
}

/** The text supplied to a Vault.modify save. */
export interface FileSaveChange {
  /** The snapshot being written; changing this object does not change the write. */
  readonly content: string;
}

/** The command handed to Obsidian's synchronous dispatcher. */
export interface ExecutedCommand {
  /** The globally qualified command id. */
  readonly id: string;
  /** The display name at dispatch time. */
  readonly name: string;
}

/** A diff of indexed YAML properties, excluding Obsidian's deprecated position bookkeeping. */
export interface FrontmatterChange {
  /** Added, removed or changed top-level property names, sorted alphabetically. */
  readonly changedKeys: readonly string[];
  /** Independent copies of the new indexed properties. An absent property has no key. */
  readonly newValues: Readonly<Record<string, unknown>>;
  /** Independent copies of the previous indexed properties. */
  readonly oldValues: Readonly<Record<string, unknown>>;
}

/** Before a Vault.modify write. */
export type BeforeSaveEventName = 'more-events:before-save';
/** After that Vault.modify write succeeds. */
export type AfterSaveEventName = 'more-events:after-save';
/** After synchronous command dispatch returns successfully. */
export type CommandExecutedEventName = 'more-events:command-executed';
/** Before synchronous command dispatch runs a command's callback; cancellable. @since 1.18.0 */
export type CommandExecutingEventName = 'more-events:command-executing';

/**
 * The last argument of every cancellable `more-events:*` before-event. One fresh object per dispatch.
 *
 * Every listener runs, in registration order, whether or not an earlier one cancelled; a listener that
 * should defer to an earlier veto reads `isCancelled`. A cancel cannot be taken back. Only a call made
 * while the event is being dispatched counts: the action is decided as soon as the last listener returns,
 * so calling `cancel()` later, for example after an `await`, changes nothing.
 * @since 1.18.0
 */
export interface Cancellation {
  /** Whether a listener has already called `cancel()` during this dispatch. */
  readonly isCancelled: boolean;
  /** Asks that the action not run. */
  cancel(): void;
}
/** After already-indexed frontmatter changes. */
export type FrontmatterChangedEventName = 'more-events:frontmatter-changed';

declare module 'obsidian' {
  interface Workspace {
    /**
     * Observes a Vault.modify call immediately before its write starts. Includes manual saves,
     * autosaves, saves when closing a view and plugin calls to vault.modify. Clean text-view saves are silent.
     * This is a synchronous observation, not a cancellable, mutable or awaitable transformation hook.
     *
     * @param name - The before-save event name.
     * @param callback - Receives the file and a copy of the supplied text.
     * @param context - The callback's `this` value.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- Augments an existing overload set.
    on(name: BeforeSaveEventName, callback: (file: TFile, change: FileSaveChange) => unknown, context?: unknown): EventRef;
    /**
     * Observes a successful Vault.modify write. A failed write has a before event and no after event.
     * Unloading this plugin during a write suppresses its after event. Metadata indexing may finish later.
     *
     * @param name - The after-save event name.
     * @param callback - Receives the file and a copy of the supplied text.
     * @param context - The callback's `this` value.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- Augments an existing overload set.
    on(name: AfterSaveEventName, callback: (file: TFile, change: FileSaveChange) => unknown, context?: unknown): EventRef;
    /**
     * Observes successful synchronous command dispatch. Includes keyboard, palette and executeCommandById
     * calls. Obsidian does not await asynchronous callbacks, and its success result does not guarantee that
     * a checkCallback performed an action. Direct calls to a command's callback bypass the dispatcher.
     *
     * @param name - The command event name.
     * @param callback - Receives a plain copy of the command id and name.
     * @param context - The callback's `this` value.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- Augments an existing overload set.
    on(name: CommandExecutedEventName, callback: (command: ExecutedCommand) => unknown, context?: unknown): EventRef;
    /**
     * Before Obsidian's synchronous command dispatcher runs a command, with the chance to stop it. Includes
     * keyboard, palette and executeCommandById calls. A listener that calls `cancellation.cancel()` stops the
     * callback from running; the dispatch then reports failure (`executeCommandById` returns `false`, and a
     * hotkey is not consumed, so the key goes on to its default handling), and no `more-events:command-executed`
     * follows. Fires for every dispatch, including a `checkCallback` that then declines to act.
     * Direct calls to a command's callback bypass the dispatcher.
     * @since 1.18.0
     *
     * @param name - The command-executing event name.
     * @param callback - Receives a plain copy of the command id and name, and the dispatch's cancellation.
     * @param context - The callback's `this` value.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- Augments an existing overload set.
    on(name: CommandExecutingEventName, callback: (command: ExecutedCommand, cancellation: Cancellation) => unknown, context?: unknown): EventRef;
    /**
     * Observes a semantic change between consecutive indexed frontmatter snapshots. Initial indexing establishes
     * a baseline and is silent. Body edits and YAML key reordering are silent; nested changes name their top-level
     * key. Removing all properties produces an empty newValues object. Rename retains the baseline; delete drops it.
     *
     * @param name - The frontmatter event name.
     * @param callback - Receives the file and independently copied old/new values and changed keys.
     * @param context - The callback's `this` value.
     * @returns The event reference.
     */
    // eslint-disable-next-line @typescript-eslint/method-signature-style -- Augments an existing overload set.
    on(name: FrontmatterChangedEventName, callback: (file: TFile, change: FrontmatterChange) => unknown, context?: unknown): EventRef;
  }
}

/** A workspace leaf was detached. @since 1.10.0 */
export type LeafClosedEventName = 'more-events:leaf-closed';
/** Observed workspace visibility changed. @since 1.10.0 */
export type LeafVisibilityChangedEventName = 'more-events:leaf-visibility-changed';
/** Reading/editing mode changed. @since 1.10.0 */
export type MarkdownModeChangedEventName = 'more-events:markdown-mode-changed';
/** A Reading-view rendering pass finished. @since 1.10.0 */
export type MarkdownPreviewRenderedEventName = 'more-events:markdown-preview-rendered';
/** The first metadata index after plugin load is clean. @since 1.10.0 */
export type IndexReadyEventName = 'more-events:index-ready';
/** An installed community plugin disappeared. @since 1.10.0 */
export type CommunityPluginUninstalledEventName = 'more-events:community-plugin-uninstalled';

/** Identifies the installed plugin that was removed, even if it was disabled. */
export interface CommunityPluginUninstalledPayload {
  /** The removed manifest's id. */
  readonly communityPluginId: string;
  /** The display name captured before removal. */
  readonly communityPluginName: string;
}

declare module 'obsidian' {
  interface Workspace {
    /**
     * After a workspace leaf is detached. The leaf's view has already been cleared; use the captured file.
     * A file is supplied for a FileView, or `null` for views without one. Closing a tab is independent of
     * whether other tabs still show the same file. Moving a tab between groups is not a close.
     * @since 1.10.0
     */
    on(name: LeafClosedEventName, callback: (leaf: WorkspaceLeaf, file: TFile | null) => unknown, context?: unknown): EventRef;
    /**
     * A leaf's `isVisible()` value changed at a native layout, active-leaf or resize notification.
     * Newly observed visible leaves report `true`; existing leaves form a silent baseline on plugin load.
     * Focus alone is not visibility, and an eventual close has its own event. Collapsed sidebars count
     * according to Obsidian's own visibility test. This is sampled state, not every intermediate DOM change.
     * @since 1.10.0
     */
    on(name: LeafVisibilityChangedEventName, callback: (leaf: WorkspaceLeaf, isVisible: boolean) => unknown, context?: unknown): EventRef;
    /**
     * After a Markdown view switches between `source` (editing) and `preview` (Reading).
     * Does not distinguish Live Preview from Source mode, both of which are `source`.
     * @since 1.10.0
     */
    on(name: MarkdownModeChangedEventName, callback: (leaf: WorkspaceLeaf, mode: 'source' | 'preview') => unknown, context?: unknown): EventRef;
    /**
     * After Obsidian completes a Reading-view render pass and its tracked post-processing promises.
     * May repeat for the same content when the renderer runs again. Virtualized offscreen DOM, network
     * images and untracked third-party work are not promised complete. Clearing a view is not a render.
     * @since 1.10.0
     */
    on(name: MarkdownPreviewRenderedEventName, callback: (leaf: WorkspaceLeaf, file: TFile) => unknown, context?: unknown): EventRef;
    /**
     * Once per `More Events` load, when metadata parsing and link resolution first become idle.
     * Also fires asynchronously when enabled after startup with an already-clean index. Subscribe before
     * enabling the plugin to observe that case; this event is not replayed to later subscribers. It does
     * not reconstruct changes made while Obsidian was closed or promise that files never change again.
     * @since 1.10.0
     */
    on(name: IndexReadyEventName, callback: () => unknown, context?: unknown): EventRef;
    /**
     * An installed community plugin's manifest disappeared at the manager's debounced change signal.
     * Includes native uninstall and a manifest refresh after external removal, including disabled plugins.
     * Removal is confirmed asynchronously against its recorded plugin folder, avoiding the temporary empty
     * manifest map during refresh. Unload or reinstallation cancels an outstanding confirmation.
     * Disabling, failed removal and in-place updates do not remove the installed manifest and are silent.
     * A remove/reinstall coalesced into one native signal is not observable here.
     * @since 1.10.0
     */
    on(name: CommunityPluginUninstalledEventName, callback: (plugin: CommunityPluginUninstalledPayload) => unknown, context?: unknown): EventRef;
  }
}

/** A native vault configuration key changed. @since 1.11.0 */
export type ConfigChangedEventName = 'more-events:config-changed';
/** Before a workspace leaf resolves internal link text; cancellable since 1.19.0. @since 1.11.0 */
export type BeforeLinkOpenEventName = 'more-events:before-link-open';

/** Plain snapshot of an internal-link opening request. */
export interface LinkOpenRequest {
  /** Original link text, including any heading or block subpath. */
  readonly linktext: string;
  /** Source path used for relative link resolution. */
  readonly sourcePath: string;
}

declare module 'obsidian' {
  interface Workspace {
    /**
     * Relays Vault.config-changed synchronously after the in-memory configuration changes.
     * Includes native external app.json reloads; not arbitrary plugin data, CSS or other config files.
     * The key is open-ended. Read the current value through the vault; persistence may still be pending.
     * No replay or initial snapshot. @since 1.11.0
     */
    on(name: ConfigChangedEventName, callback: (key: string) => unknown, context?: unknown): EventRef;
    /**
     * Before an attached leaf's openLinkText resolves, creates or opens an internal target.
     * Includes Workspace.openLinkText, which delegates to that method, and direct leaf calls.
     * This is a request notification, not a success signal. No external URLs, embeds,
     * direct openFile calls or detached leaves. The payload is copied; changing it cannot redirect navigation.
     *
     * A listener that calls `cancellation.cancel()` stops the request: the target is neither resolved, created
     * nor opened, and the caller's promise still fulfills. Obsidian makes the leaf of a link opened in a new tab,
     * split or window before this event, so cancelling such a request leaves that leaf empty; the listener
     * receives it as `leaf` and may detach it.
     * @since 1.11.0; the `cancellation` argument since 1.19.0
     *
     * @param name - The before-link-open event name.
     * @param callback - Receives the leaf, a plain copy of the request, and the request's cancellation.
     * @param context - The callback's `this` value.
     * @returns The event reference.
     */
    on(
      name: BeforeLinkOpenEventName,
      callback: (leaf: WorkspaceLeaf, request: LinkOpenRequest, cancellation: Cancellation) => unknown,
      context?: unknown
    ): EventRef;
  }
}

/** The **Sync** status icon's menu is about to open. @since 1.12.0 */
export type SyncStatusMenuEventName = 'more-events:sync-status-menu';
/** The **Sync history** view's menu for several selected files is about to open. @since 1.12.0 */
export type SyncFilesMenuEventName = 'more-events:sync-files-menu';
/** The menu of a file row in the **Publish changes** dialog is about to open. @since 1.12.0 */
export type PublishFileMenuEventName = 'more-events:publish-file-menu';

/**
 * What the core **Sync** plugin reports about the vault when its status menu opens, from its own `getStatus()`.
 *
 * - `uninitialized`: Sync has not finished loading.
 * - `disconnected`: the vault is not connected to a remote vault.
 * - `error`: the last sync failed, or a file is waiting to be retried.
 * - `paused`: syncing is paused.
 * - `syncing`: a sync is under way.
 * - `synced`: everything is synced.
 */
export type SyncStatus = 'disconnected' | 'error' | 'paused' | 'synced' | 'syncing' | 'uninitialized';

/**
 * How a file in the **Publish changes** dialog differs from the published site.
 *
 * - `new`: in the vault, not on the site.
 * - `changed`: on both, with different content.
 * - `deleted`: on the site, no longer in the vault.
 * - `to-delete`: on both, unchanged (listed so that it can be unpublished).
 */
export type PublishChangeType = 'changed' | 'deleted' | 'new' | 'to-delete';

/** A file row in the **Publish changes** dialog, as plain data. */
export interface PublishFileMenuItem {
  /** The vault path of the file. */
  readonly path: string;
  /** How the file differs from the published site. */
  readonly type: PublishChangeType;
}

declare module 'obsidian' {
  interface Workspace {
    /**
     * The status icon of the core **Sync** plugin is clicked or right-clicked: the icon in the status bar on desktop,
     * in the right sidebar's header on mobile. Obsidian fires nothing for this menu.
     * @since 1.12.0
     */
    on(name: SyncStatusMenuEventName, callback: (menu: Menu, status: SyncStatus) => unknown, context?: unknown): EventRef;
    /**
     * A file is right-clicked in the **Sync history** view while it is one of several selected files. A single file's
     * menu already fires Obsidian's public `file-menu` (through `handleLinkContextMenu`), so it is not announced here.
     * The paths are the selected files', in selection order. Desktop only.
     * @since 1.12.0
     */
    on(name: SyncFilesMenuEventName, callback: (menu: Menu, paths: string[]) => unknown, context?: unknown): EventRef;
    /**
     * A file row is right-clicked in the **Publish changes** dialog of the core **Publish** plugin. Obsidian fires
     * nothing for this menu, and shows it only after it has asked the Publish server for the site's address.
     * @since 1.12.0
     */
    on(name: PublishFileMenuEventName, callback: (menu: Menu, item: PublishFileMenuItem) => unknown, context?: unknown): EventRef;
  }
}

/** The core **Sync** plugin's state changed. @since 1.13.0 */
export type SyncStatusChangedEventName = 'more-events:sync-status-changed';

declare module 'obsidian' {
  interface Workspace {
    /**
     * The core **Sync** plugin's own `getStatus()` answers something else than it did last time. `syncing` to `synced`
     * is the vault going idle; Obsidian's progress lines (uploading, downloading, comparing a file) are not
     * announced, only the six states. Nothing is announced while the plugin is disabled, and a re-enable is announced
     * from its next real transition. No initial snapshot: read the current state from the plugin when you subscribe.
     * @since 1.13.0
     */
    on(name: SyncStatusChangedEventName, callback: (status: SyncStatus, previousStatus: SyncStatus) => unknown, context?: unknown): EventRef;
  }
}

/** The mobile navigation bar's tab button menu is about to open. Mobile only. @since 1.14.0 */
export type TabSwitcherMenuEventName = 'more-events:tab-switcher-menu';
/** The menu Obsidian shows for text shared to it from another app is about to open. Mobile only. @since 1.14.0 */
export type ReceiveTextMenuEventName = 'more-events:receive-text-menu';
/** The menu Obsidian shows once files shared to it from another app are imported is about to open. Mobile only. @since 1.14.0 */
export type ReceiveFilesMenuEventName = 'more-events:receive-files-menu';

/** The mobile app's keyboard starts animating in. @since 1.15.0 */
export type MobileKeyboardWillShowEventName = 'more-events:mobile-keyboard-will-show';
/** The mobile app's keyboard finished animating, and is up. @since 1.15.0 */
export type MobileKeyboardShownEventName = 'more-events:mobile-keyboard-shown';
/** The mobile app's keyboard starts animating while it is up. @since 1.15.0 */
export type MobileKeyboardWillHideEventName = 'more-events:mobile-keyboard-will-hide';
/** The mobile app's keyboard finished animating, and is down. @since 1.15.0 */
export type MobileKeyboardHiddenEventName = 'more-events:mobile-keyboard-hidden';

/** What the mobile app's native keyboard notification reported, as plain data. */
export interface MobileKeyboardState {
  /** Whether a hardware keyboard is attached. Obsidian treats the on-screen keyboard as not shown when one is. */
  readonly hasPhysicalKeyboard: boolean;
  /** The keyboard's height in CSS pixels: the target height for a will-show, the final one for a shown, and 0 for a hide. */
  readonly keyboardHeight: number;
  /** The height of the app's window in CSS pixels. */
  readonly screenHeight: number;
}

declare module 'obsidian' {
  interface Workspace {
    /**
     * The tab button of the mobile navigation bar is long-pressed, or the chevron button inside the tab switcher is
     * tapped, which opens the same menu. That menu holds **New tab**, **Undo close tab** and
     * the close items, and acts on the most recently active leaf, which is passed, `null` when there is none; the
     * leaves its **Close N tabs** item closes are every unpinned tab of the main area. Obsidian fires nothing for
     * this menu. The copy of it in the native side bar of a foldable phone is not announced, because Obsidian
     * prepares that one in the background.
     * @since 1.14.0
     */
    on(name: TabSwitcherMenuEventName, callback: (menu: Menu, leaf: WorkspaceLeaf | null) => unknown, context?: unknown): EventRef;
    /**
     * Text is shared to Obsidian from another app through the operating system's share sheet. A relay of Obsidian's
     * own `receive-text-menu`; the text is exactly what the other app shared.
     * @since 1.14.0
     */
    on(name: ReceiveTextMenuEventName, callback: (menu: Menu, text: string) => unknown, context?: unknown): EventRef;
    /**
     * Files shared to Obsidian from another app have been imported into the vault, after **Import into vault** in
     * the menu shown for them. A relay of Obsidian's own `receive-files-menu`; the files are the vault files the
     * import created, in the order they were shared.
     * @since 1.14.0
     */
    on(name: ReceiveFilesMenuEventName, callback: (menu: Menu, files: TFile[]) => unknown, context?: unknown): EventRef;
    /**
     * The keyboard's insets animation starts towards a visible keyboard. A notice, not proof: the animation can still be
     * interrupted, so read the final state from {@link MobileKeyboardShownEventName}. Mobile only; nothing fires on desktop.
     * Relays Obsidian's native `keyboardWillShow` window event.
     * @since 1.15.0
     */
    on(name: MobileKeyboardWillShowEventName, callback: (state: MobileKeyboardState) => unknown, context?: unknown): EventRef;
    /**
     * The keyboard's insets animation ended with the keyboard visible. This is the event that says the keyboard is up,
     * including after a keyboard that was already up changed its height. Mobile only.
     * Relays Obsidian's native `keyboardDidShow` window event.
     * @since 1.15.0
     */
    on(name: MobileKeyboardShownEventName, callback: (state: MobileKeyboardState) => unknown, context?: unknown): EventRef;
    /**
     * A keyboard insets animation starts while the keyboard is up. On Android this is ALSO raised when a keyboard that is
     * up only changes its height, and is then followed by a will-show and a shown rather than a hidden, so it is a notice,
     * never proof the keyboard is going away. The height is 0. Mobile only.
     * Relays Obsidian's native `keyboardWillHide` window event.
     * @since 1.15.0
     */
    on(name: MobileKeyboardWillHideEventName, callback: (state: MobileKeyboardState) => unknown, context?: unknown): EventRef;
    /**
     * The keyboard's insets animation ended with the keyboard gone. The height is 0. Mobile only.
     * Relays Obsidian's native `keyboardDidHide` window event.
     * @since 1.15.0
     */
    on(name: MobileKeyboardHiddenEventName, callback: (state: MobileKeyboardState) => unknown, context?: unknown): EventRef;
  }
}

/** A canvas was panned or zoomed, and its viewport has come to rest. @since 1.16.0 */
export type CanvasViewportChangedEventName = 'more-events:canvas-viewport-changed';

/** Where a canvas is looking, as plain data: the same three numbers the canvas stores in its leaf's view state. */
export interface CanvasViewport {
  /** The canvas point at the middle of the view, across, in canvas coordinates. */
  readonly x: number;
  /** The canvas point at the middle of the view, down, in canvas coordinates. */
  readonly y: number;
  /** The zoom level, as a power of two: 0 is 100 %, 1 is 200 % and -1 is 50 %. */
  readonly zoom: number;
}

declare module 'obsidian' {
  interface Workspace {
    /**
     * A canvas was panned or zoomed, and its viewport has come to rest where the callback says. One gesture is one
     * event: a drag, a wheel or trackpad scroll, a pinch, a space-bar pan, **Zoom to fit** and **Zoom to selection**
     * are each announced once, when the animation has ended and 200 ms have passed with no further move. The viewport
     * a canvas OPENS at, restored from its view state or zoomed to fit its cards, is not announced, and neither is a
     * gesture that ends where it started.
     * @since 1.16.0
     */
    on(name: CanvasViewportChangedEventName, callback: (leaf: WorkspaceLeaf, viewport: CanvasViewport) => unknown, context?: unknown): EventRef;
  }
}

/** A canvas card's element was built or brought up to date by a render pass. @since 1.17.0 */
export type CanvasNodeRenderedEventName = 'more-events:canvas-node-rendered';

declare module 'obsidian' {
  interface Workspace {
    /**
     * A canvas card was rendered: its element was built, on the first pass, or brought up to date with the card's
     * position, size, color and content, on a later one. Triggered after the whole pass, Obsidian's own work for the
     * card's kind included, so an element added to `nodeEl` here shows on the card. Obsidian keeps the same element
     * for the card's lifetime, so a decoration added once lasts, and `isFirstRender` says when to add it. A card that
     * scrolls back into view is re-attached with no render, and is not announced. A pass Obsidian makes several times
     * in a row, such as a text card fitting its height to its text, is announced each time.
     * @since 1.17.0
     */
    on(name: CanvasNodeRenderedEventName, callback: (leaf: WorkspaceLeaf, node: AllCanvasNodeData, nodeEl: HTMLElement, isFirstRender: boolean) => unknown, context?: unknown): EventRef;
  }
}
