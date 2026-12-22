/**
 * @file
 *
 * The runtime half of this plugin's published contract: the event names, the registry contract and its
 * version.
 *
 * The TYPES are not declared here. They live in the repo-root `api.d.ts`, which is the file a consumer
 * reads, and are imported from it so there is exactly one declaration of each and nothing to drift.
 */

import type { ApiContract } from '@mnaoumov/typescript-lib/api-contract';

import type {
  AfterSaveEventName,
  AllPropertiesMenuEventName,
  BasesColumnMenuEventName,
  BasesKanbanColumnMenuEventName,
  BasesViewMenuEventName,
  BeforeLinkOpenEventName,
  BeforeSaveEventName,
  BookmarksMenuEventName,
  BookmarksViewMenuEventName,
  CalloutMenuEventName,
  CanvasAlignMenuEventName,
  CanvasContentChangedEventName,
  CanvasEdgeMenuEventName,
  CanvasGroupBackgroundMenuEventName,
  CanvasLineDirectionMenuEventName,
  CanvasNodeConnectionDropMenuEventName,
  CanvasNodeEditingChangedEventName,
  CanvasNodeMenuEventName,
  CanvasNodeRenderedEventName,
  CanvasReadOnlyChangedEventName,
  CanvasSelectionChangedEventName,
  CanvasSelectionMenuEventName,
  CanvasToolbarRenderedEventName,
  CanvasViewMenuEventName,
  CanvasViewportChangedEventName,
  CommandExecutedEventName,
  CommandExecutingEventName,
  CommunityPluginDisabledEventName,
  CommunityPluginEnabledEventName,
  CommunityPluginMenuEventName,
  CommunityPluginSettingTabMenuEventName,
  CommunityPluginUninstalledEventName,
  ConfigChangedEventName,
  CorePluginDisabledEventName,
  CorePluginEnabledEventName,
  CorePluginSettingTabMenuEventName,
  CssSnippetMenuEventName,
  ExternalImageMenuEventName,
  FileExplorerRootMenuEventName,
  FrontmatterChangedEventName,
  HistoryMenuEventName,
  IndexReadyEventName,
  LeafClosedEventName,
  LeafMenuEventName,
  LeafVisibilityChangedEventName,
  MarkdownModeChangedEventName,
  MarkdownPreviewRenderedEventName,
  MarkdownPropertiesMenuEventName,
  MarkdownViewportMenuEventName,
  MobileKeyboardHiddenEventName,
  MobileKeyboardShownEventName,
  MobileKeyboardWillHideEventName,
  MobileKeyboardWillShowEventName,
  NewFileReadyEventName,
  PdfDisplayMenuEventName,
  PdfOutlineMenuEventName,
  PdfPageMenuEventName,
  PdfSidebarMenuEventName,
  PdfThumbnailMenuEventName,
  PropertyMenuEventName,
  PropertyValueMenuEventName,
  PublishFileMenuEventName,
  ReceiveFilesMenuEventName,
  ReceiveTextMenuEventName,
  RibbonMenuEventName,
  SearchResultsMenuEventName,
  SidebarToggleMenuEventName,
  SyncFilesMenuEventName,
  SyncStatusChangedEventName,
  SyncStatusMenuEventName,
  TabGroupMenuEventName,
  TableCellMenuEventName,
  TableHandleMenuEventName,
  TabSwitcherMenuEventName,
  TaskCheckboxClickedEventName,
  VaultMenuEventName,
  WebViewerHistoryMenuEventName
} from '../../api.d.ts';

import { MORE_EVENTS_API_CONTRACT } from '../../api-contract.ts';

export type {
  AfterSaveEventName,
  AllPropertiesMenuEventName,
  BasesColumnMenuEventName,
  BasesColumnMenuItem,
  BasesKanbanColumnMenuEventName,
  BasesKanbanColumnMenuItem,
  BasesViewMenuEventName,
  BeforeLinkOpenEventName,
  BeforeSaveEventName,
  BookmarkMenuItem,
  BookmarksMenuEventName,
  BookmarksViewMenuEventName,
  CalloutMenuEventName,
  CalloutMenuItem,
  Cancellation,
  CanvasAlignMenuEventName,
  CanvasContentChange,
  CanvasContentChangedEventName,
  CanvasEdgeMenuEventName,
  CanvasGroupBackgroundMenuEventName,
  CanvasItemChanges,
  CanvasLineDirectionMenuEventName,
  CanvasMenuPosition,
  CanvasMenuSelection,
  CanvasNodeConnectionDrop,
  CanvasNodeConnectionDropMenuEventName,
  CanvasNodeEditingChangedEventName,
  CanvasNodeMenuEventName,
  CanvasNodeRenderedEventName,
  CanvasReadOnlyChangedEventName,
  CanvasSelectionChangedEventName,
  CanvasSelectionMenuEventName,
  CanvasToolbarRenderedEventName,
  CanvasViewMenuEventName,
  CanvasViewport,
  CanvasViewportChangedEventName,
  CommandExecutedEventName,
  CommandExecutingEventName,
  CommunityPluginDisabledEventName,
  CommunityPluginEnabledEventName,
  CommunityPluginEventName,
  CommunityPluginEventPayload,
  CommunityPluginMenuEventName,
  CommunityPluginSettingTabMenuEventName,
  CommunityPluginUninstalledEventName,
  ConfigChangedEventName,
  CorePluginDisabledEventName,
  CorePluginEnabledEventName,
  CorePluginEventName,
  CorePluginEventPayload,
  CorePluginSettingTabMenuEventName,
  CssSnippetMenuEventName,
  CssSnippetMenuItem,
  ExecutedCommand,
  ExternalImageMenuEventName,
  ExternalImageMenuItem,
  FileExplorerRootMenuEventName,
  FileExplorerRootMenuSpot,
  FileSaveChange,
  FrontmatterChange,
  FrontmatterChangedEventName,
  HistoryMenuDirection,
  HistoryMenuEventName,
  IndexReadyEventName,
  LeafClosedEventName,
  LeafMenuEventName,
  LeafVisibilityChangedEventName,
  LinkOpenRequest,
  MarkdownModeChangedEventName,
  MarkdownPreviewRenderedEventName,
  MarkdownPropertiesMenuEventName,
  MarkdownViewportMenuEventName,
  MobileKeyboardHiddenEventName,
  MobileKeyboardShownEventName,
  MobileKeyboardState,
  MobileKeyboardWillHideEventName,
  MobileKeyboardWillShowEventName,
  MoreEventsApi,
  NewFileReadyEventName,
  PdfDisplayMenuEventName,
  PdfOutlineMenuEventName,
  PdfOutlineMenuItem,
  PdfPageMenuEventName,
  PdfSidebarMenuEventName,
  PdfThumbnailMenuEventName,
  PropertyMenuEventName,
  PropertyMenuItem,
  PropertyValueMenuEventName,
  PropertyValueMenuItem,
  PublishChangeType,
  PublishFileMenuEventName,
  PublishFileMenuItem,
  ReceiveFilesMenuEventName,
  ReceiveTextMenuEventName,
  RibbonMenuEventName,
  RibbonSide,
  SearchResultsMenuEventName,
  SidebarSide,
  SidebarToggleMenuEventName,
  SyncFilesMenuEventName,
  SyncStatus,
  SyncStatusChangedEventName,
  SyncStatusMenuEventName,
  TabGroupMenuEventName,
  TableCellMenuEventName,
  TableCellMenuItem,
  TableCellPosition,
  TableHandleAxis,
  TableHandleMenuEventName,
  TableHandleMenuItem,
  TabSwitcherMenuEventName,
  TaskCheckboxClick,
  TaskCheckboxClickedEventName,
  VaultMenuEventName,
  WebViewerHistoryMenuEventName,
  WebViewerHistoryMenuItem
} from '../../api.d.ts';

/**
 * Triggered on `app.workspace` when the context menu of a property in the **All properties** view is about to open.
 */
export const ALL_PROPERTIES_MENU_EVENT_NAME: AllPropertiesMenuEventName = 'more-events:all-properties-menu';

/**
 * Triggered on `app.workspace` when the context menu of a column header in a Bases table is about to open.
 */
export const BASES_COLUMN_MENU_EVENT_NAME: BasesColumnMenuEventName = 'more-events:bases-column-menu';

/**
 * Triggered on `app.workspace` when the context menu of a column in a Bases board view is about to open.
 */
export const BASES_KANBAN_COLUMN_MENU_EVENT_NAME: BasesKanbanColumnMenuEventName = 'more-events:bases-kanban-column-menu';

/**
 * Triggered on `app.workspace` when the **More options** menu of a Bases view's configuration page is about to open.
 */
export const BASES_VIEW_MENU_EVENT_NAME: BasesViewMenuEventName = 'more-events:bases-view-menu';

/**
 * Triggered on `app.workspace` when the context menu of one or more bookmarks is about to open.
 */
export const BOOKMARKS_MENU_EVENT_NAME: BookmarksMenuEventName = 'more-events:bookmarks-menu';

/**
 * Triggered on `app.workspace` when the context menu of the **Bookmarks** view's empty area is about to open.
 */
export const BOOKMARKS_VIEW_MENU_EVENT_NAME: BookmarksViewMenuEventName = 'more-events:bookmarks-view-menu';

/**
 * Triggered on `app.workspace` when the context menu of a callout in a Live Preview editor is about to open.
 */
export const CALLOUT_MENU_EVENT_NAME: CalloutMenuEventName = 'more-events:callout-menu';

/**
 * Triggered on `app.workspace` when the context menu of a connection on a canvas is about to open.
 */
export const CANVAS_EDGE_MENU_EVENT_NAME: CanvasEdgeMenuEventName = 'more-events:canvas-edge-menu';

/**
 * Triggered on `app.workspace` when the menu shown after a connection is dragged out of a canvas node onto empty
 * canvas is about to open.
 */
export const CANVAS_NODE_CONNECTION_DROP_MENU_EVENT_NAME: CanvasNodeConnectionDropMenuEventName = 'more-events:canvas-node-connection-drop-menu';

/**
 * Triggered on `app.workspace` when the context menu of a single node on a canvas is about to open.
 */
export const CANVAS_NODE_MENU_EVENT_NAME: CanvasNodeMenuEventName = 'more-events:canvas-node-menu';

/**
 * Triggered on `app.workspace` when the context menu of a selection on a canvas is about to open.
 */
export const CANVAS_SELECTION_MENU_EVENT_NAME: CanvasSelectionMenuEventName = 'more-events:canvas-selection-menu';

/**
 * Triggered on `app.workspace` when the context menu of the **Canvas** view's empty background is about to open.
 */
export const CANVAS_VIEW_MENU_EVENT_NAME: CanvasViewMenuEventName = 'more-events:canvas-view-menu';

/**
 * Triggered on `app.workspace` after a community plugin has been disabled.
 */
export const COMMUNITY_PLUGIN_DISABLED_EVENT_NAME: CommunityPluginDisabledEventName = 'more-events:community-plugin-disabled';

/**
 * Triggered on `app.workspace` after a community plugin has been enabled.
 */
export const COMMUNITY_PLUGIN_ENABLED_EVENT_NAME: CommunityPluginEnabledEventName = 'more-events:community-plugin-enabled';

/**
 * Triggered on `app.workspace` when the context menu of a community plugin's row in **Settings -> Community plugins** is about to open.
 */
export const COMMUNITY_PLUGIN_MENU_EVENT_NAME: CommunityPluginMenuEventName = 'more-events:community-plugin-menu';

/**
 * Triggered on `app.workspace` when the context menu of a community plugin's tab in the Settings sidebar is about to open.
 */
export const COMMUNITY_PLUGIN_SETTING_TAB_MENU_EVENT_NAME: CommunityPluginSettingTabMenuEventName = 'more-events:community-plugin-setting-tab-menu';

/**
 * Triggered on `app.workspace` after a core plugin has been disabled.
 */
export const CORE_PLUGIN_DISABLED_EVENT_NAME: CorePluginDisabledEventName = 'more-events:core-plugin-disabled';

/**
 * Triggered on `app.workspace` after a core plugin has been enabled.
 */
export const CORE_PLUGIN_ENABLED_EVENT_NAME: CorePluginEnabledEventName = 'more-events:core-plugin-enabled';

/**
 * Triggered on `app.workspace` when the context menu of a core plugin's tab in the Settings sidebar is about to open.
 */
export const CORE_PLUGIN_SETTING_TAB_MENU_EVENT_NAME: CorePluginSettingTabMenuEventName = 'more-events:core-plugin-setting-tab-menu';

/**
 * Triggered on `app.workspace` when the context menu of a snippet's row on the **CSS snippets** page of **Settings -> Appearance** is about to open.
 */
export const CSS_SNIPPET_MENU_EVENT_NAME: CssSnippetMenuEventName = 'more-events:css-snippet-menu';

/**
 * Triggered on `app.workspace` when the context menu of an external image in a Live Preview editor is about to open.
 */
export const EXTERNAL_IMAGE_MENU_EVENT_NAME: ExternalImageMenuEventName = 'more-events:external-image-menu';

/**
 * Triggered on `app.workspace` when the history menu of a view's back or forward button is about to open.
 */
export const HISTORY_MENU_EVENT_NAME: HistoryMenuEventName = 'more-events:history-menu';

/**
 * Triggered on `app.workspace` when a leaf's menu, from its tab header or its view's **More options** button, is about to open.
 */
export const LEAF_MENU_EVENT_NAME: LeafMenuEventName = 'more-events:leaf-menu';

/**
 * Triggered on `app.workspace` when the menu of a note's **Properties** heading is about to open.
 */
export const MARKDOWN_PROPERTIES_MENU_EVENT_NAME: MarkdownPropertiesMenuEventName = 'more-events:markdown-properties-menu';

/**
 * Triggered on `app.workspace` when a note's viewport menu, from a right-click in its margin, is about to open.
 */
export const MARKDOWN_VIEWPORT_MENU_EVENT_NAME: MarkdownViewportMenuEventName = 'more-events:markdown-viewport-menu';

/**
 * Triggered on `app.workspace` once a newly created file has its initial content, including one an `obsidian://` action writes after creating it.
 */
export const NEW_FILE_READY_EVENT_NAME: NewFileReadyEventName = 'more-events:new-file-ready';

/**
 * Triggered on `app.workspace` when the context menu of an item in the PDF view's outline is about to open.
 */
export const PDF_OUTLINE_MENU_EVENT_NAME: PdfOutlineMenuEventName = 'more-events:pdf-outline-menu';

/**
 * Triggered on `app.workspace` when the context menu of a page in the PDF view is about to open.
 */
export const PDF_PAGE_MENU_EVENT_NAME: PdfPageMenuEventName = 'more-events:pdf-page-menu';

/**
 * Triggered on `app.workspace` when the context menu of a page thumbnail in the PDF view is about to open.
 */
export const PDF_THUMBNAIL_MENU_EVENT_NAME: PdfThumbnailMenuEventName = 'more-events:pdf-thumbnail-menu';

/**
 * Triggered on `app.workspace` when a property's own menu, the one its icon opens, is about to open.
 */
export const PROPERTY_MENU_EVENT_NAME: PropertyMenuEventName = 'more-events:property-menu';

/**
 * Triggered on `app.workspace` when the context menu of one value of a list or tags property is about to open.
 */
export const PROPERTY_VALUE_MENU_EVENT_NAME: PropertyValueMenuEventName = 'more-events:property-value-menu';

/**
 * Triggered on `app.workspace` when the context menu of the ribbon's empty area is about to open.
 */
export const RIBBON_MENU_EVENT_NAME: RibbonMenuEventName = 'more-events:ribbon-menu';

/**
 * Triggered on `app.workspace` when the **Search** view's results menu is about to open.
 */
export const SEARCH_RESULTS_MENU_EVENT_NAME: SearchResultsMenuEventName = 'more-events:search-results-menu';

/**
 * Triggered on `app.workspace` when the context menu of a sidebar toggle button is about to open.
 */
export const SIDEBAR_TOGGLE_MENU_EVENT_NAME: SidebarToggleMenuEventName = 'more-events:sidebar-toggle-menu';

/**
 * Triggered on `app.workspace` when a tab group's tab list menu is about to open.
 */
export const TAB_GROUP_MENU_EVENT_NAME: TabGroupMenuEventName = 'more-events:tab-group-menu';

/**
 * Triggered on `app.workspace` when the context menu of a table cell in a Live Preview editor is about to open.
 */
export const TABLE_CELL_MENU_EVENT_NAME: TableCellMenuEventName = 'more-events:table-cell-menu';

/**
 * Triggered on `app.workspace` when the context menu of a table's row or column drag handle in a Live Preview editor is about to open.
 */
export const TABLE_HANDLE_MENU_EVENT_NAME: TableHandleMenuEventName = 'more-events:table-handle-menu';

/**
 * Triggered on `app.workspace` after a task's checkbox was clicked and Obsidian wrote the toggled task, in Reading view or in the Live Preview editor.
 */
export const TASK_CHECKBOX_CLICKED_EVENT_NAME: TaskCheckboxClickedEventName = 'more-events:task-checkbox-clicked';

/**
 * Triggered on `app.workspace` when the context menu of the vault name at the bottom of the left sidebar is about to open.
 */
export const VAULT_MENU_EVENT_NAME: VaultMenuEventName = 'more-events:vault-menu';

/**
 * Triggered on `app.workspace` when the context menu of an entry in the **Web viewer** History view is about to open.
 */
export const WEB_VIEWER_HISTORY_MENU_EVENT_NAME: WebViewerHistoryMenuEventName = 'more-events:web-viewer-history-menu';

/**
 * The contract this plugin publishes: the repo-root `api-contract.ts` constant a consumer copies, so the
 * provider and its consumers validate against one definition. Assigning it here is also what checks that
 * its schemas are Standard Schemas the registry accepts.
 */
export const PLUGIN_API_CONTRACT: ApiContract = MORE_EVENTS_API_CONTRACT;

/**
 * The version of the contract above — independent of the plugin's own version, so a consumer asks for
 * `'^1'` and keeps working across releases that change nothing it depends on.
 *
 * `1.19.0` rather than `2.0.0`, for the same reason every earlier step was a minor: the events since `1.0.0`
 * were ADDED and nothing already published changed its meaning, so a consumer written against any
 * `1.x` compiles and runs unaltered. The payloads are declared additive-only in `api.d.ts` precisely so
 * this stays a minor.
 *
 * The history: `1.0.0` was the core-plugin pair, `1.1.0` added the community-plugin pair, `1.2.0` added
 * `isUserInitiated` to both, `1.3.0` added the context-menu events: the bookmarks pair, the canvas view
 * one and the ribbon one, all in the same release, and `1.4.0` added the **All properties** and **Web viewer**
 * History item menus, the PDF view's thumbnail, outline item and page menus, the sidebar toggle buttons' menu, a community plugin's
 * settings row menu, a callout's menu, the core and community plugin settings tab menus, a Live Preview
 * table's cell and drag handle menus, a property value's menu, a Bases table column header's menu, a property's own
 * menu, a CSS snippet row's menu, an external image's menu, a Bases board column's menu, the vault name's menu and a view's back and forward button history menus, and
 * the relays of Obsidian's own `leaf-menu`, `tab-group-menu`, `search:results-menu`, `markdown-viewport-menu`,
 * `markdown-properties-menu`, `canvas:node-menu`, `canvas:edge-menu` and `canvas:selection-menu`, and `1.5.0` added the
 * canvas selection toolbar's **Align**, **Line direction** and group background menus, and `1.6.0` added
 * `more-events:new-file-ready`, and `1.7.0` added the canvas events: the selection, content, read-only and card editing
 * changes, and the selection toolbar being rendered, and `1.8.0` added `more-events:task-checkbox-clicked`.
 * `1.9.0` added before/after saves, command dispatch and indexed frontmatter diffs. `1.12.0` added the **Sync** status
 * menu, the **Sync history** view's multi-selection menu and the **Publish changes** dialog's file row menu. `1.13.0`
 * added `more-events:sync-status-changed`, and `1.14.0` added the mobile navigation bar's tab button menu and the
 * relays of Obsidian's own share-sheet menus, `receive-text-menu` and `receive-files-menu`, and `1.15.0` added the four
 * mobile keyboard events, and `1.16.0` added `more-events:canvas-viewport-changed`, and `1.17.0` added
 * `more-events:canvas-node-rendered`, and `1.18.0` added the cancellable `more-events:command-executing` and the
 * `Cancellation` argument every cancellable before-event carries, and `1.19.0` appended that argument to
 * `more-events:before-link-open`.
 */
export const PLUGIN_API_VERSION = '1.19.0';

/**
 * The File Explorer vault-root context-menu event.
 */
export const FILE_EXPLORER_ROOT_MENU_EVENT_NAME: FileExplorerRootMenuEventName = 'more-events:file-explorer-root-menu';

/**
The PDF toolbar's sidebar options menu event.
*/
export const PDF_SIDEBAR_MENU_EVENT_NAME: PdfSidebarMenuEventName = 'more-events:pdf-sidebar-menu';

/**
The PDF toolbar's display options menu event.
*/
export const PDF_DISPLAY_MENU_EVENT_NAME: PdfDisplayMenuEventName = 'more-events:pdf-display-menu';

/**
 * The canvas selection toolbar's **Align** menu event.
 */
export const CANVAS_ALIGN_MENU_EVENT_NAME: CanvasAlignMenuEventName = 'more-events:canvas-align-menu';

/**
 * The canvas selection toolbar's **Line direction** menu event.
 */
export const CANVAS_LINE_DIRECTION_MENU_EVENT_NAME: CanvasLineDirectionMenuEventName = 'more-events:canvas-line-direction-menu';

/**
 * The canvas selection toolbar's group background menu event.
 */
export const CANVAS_GROUP_BACKGROUND_MENU_EVENT_NAME: CanvasGroupBackgroundMenuEventName = 'more-events:canvas-group-background-menu';

/**
 * Triggered on `app.workspace` after a canvas's content has changed.
 */
export const CANVAS_CONTENT_CHANGED_EVENT_NAME: CanvasContentChangedEventName = 'more-events:canvas-content-changed';

/**
 * Triggered on `app.workspace` after a canvas card starts or stops being edited.
 */
export const CANVAS_NODE_EDITING_CHANGED_EVENT_NAME: CanvasNodeEditingChangedEventName = 'more-events:canvas-node-editing-changed';

/**
 * Triggered on `app.workspace` after a canvas is made read-only, or editable again.
 */
export const CANVAS_READ_ONLY_CHANGED_EVENT_NAME: CanvasReadOnlyChangedEventName = 'more-events:canvas-read-only-changed';

/**
 * Triggered on `app.workspace` after what is selected on a canvas has changed.
 */
export const CANVAS_SELECTION_CHANGED_EVENT_NAME: CanvasSelectionChangedEventName = 'more-events:canvas-selection-changed';

/**
 * Triggered on `app.workspace` after the toolbar above a canvas selection has been built.
 */
export const CANVAS_TOOLBAR_RENDERED_EVENT_NAME: CanvasToolbarRenderedEventName = 'more-events:canvas-toolbar-rendered';

/**
 * Triggered on `app.workspace` after a canvas was panned or zoomed and its viewport has come to rest.
 */
export const CANVAS_VIEWPORT_CHANGED_EVENT_NAME: CanvasViewportChangedEventName = 'more-events:canvas-viewport-changed';

/**
 * Triggered on `app.workspace` after a canvas card's element was built or brought up to date by a render pass.
 */
export const CANVAS_NODE_RENDERED_EVENT_NAME: CanvasNodeRenderedEventName = 'more-events:canvas-node-rendered';

/**
Before a changed text-view snapshot is written.
*/
export const BEFORE_SAVE_EVENT_NAME: BeforeSaveEventName = 'more-events:before-save';
/**
After a changed text-view snapshot is successfully written.
*/
export const AFTER_SAVE_EVENT_NAME: AfterSaveEventName = 'more-events:after-save';
/**
After Obsidian accepts synchronous command dispatch.
*/
export const COMMAND_EXECUTED_EVENT_NAME: CommandExecutedEventName = 'more-events:command-executed';
/**
Before Obsidian's synchronous dispatcher runs a command; a listener can cancel it.
*/
export const COMMAND_EXECUTING_EVENT_NAME: CommandExecutingEventName = 'more-events:command-executing';
/**
After the indexed frontmatter differs from its previous snapshot.
*/
export const FRONTMATTER_CHANGED_EVENT_NAME: FrontmatterChangedEventName = 'more-events:frontmatter-changed';

/**
A detached workspace leaf.
*/
export const LEAF_CLOSED_EVENT_NAME: LeafClosedEventName = 'more-events:leaf-closed';
/**
Observed leaf visibility transition.
*/
export const LEAF_VISIBILITY_CHANGED_EVENT_NAME: LeafVisibilityChangedEventName = 'more-events:leaf-visibility-changed';
/**
A completed Reading/editing mode transition.
*/
export const MARKDOWN_MODE_CHANGED_EVENT_NAME: MarkdownModeChangedEventName = 'more-events:markdown-mode-changed';
/**
A completed Reading-view rendering pass.
*/
export const MARKDOWN_PREVIEW_RENDERED_EVENT_NAME: MarkdownPreviewRenderedEventName = 'more-events:markdown-preview-rendered';
/**
The first clean metadata index after this plugin load.
*/
export const INDEX_READY_EVENT_NAME: IndexReadyEventName = 'more-events:index-ready';
/**
An installed community plugin disappeared.
*/
export const COMMUNITY_PLUGIN_UNINSTALLED_EVENT_NAME: CommunityPluginUninstalledEventName = 'more-events:community-plugin-uninstalled';
/**
A native vault configuration key changed.
*/
export const CONFIG_CHANGED_EVENT_NAME: ConfigChangedEventName = 'more-events:config-changed';
/**
Before an internal link request is resolved by its destination leaf.
*/
export const BEFORE_LINK_OPEN_EVENT_NAME: BeforeLinkOpenEventName = 'more-events:before-link-open';
/**
The **Sync** status icon's menu.
*/
export const SYNC_STATUS_MENU_EVENT_NAME: SyncStatusMenuEventName = 'more-events:sync-status-menu';
/**
The **Sync history** view's menu for several selected files.
*/
export const SYNC_FILES_MENU_EVENT_NAME: SyncFilesMenuEventName = 'more-events:sync-files-menu';
/**
The menu of a file row in the **Publish changes** dialog.
*/
export const PUBLISH_FILE_MENU_EVENT_NAME: PublishFileMenuEventName = 'more-events:publish-file-menu';
/**
A change of the core **Sync** plugin's state.
*/
export const SYNC_STATUS_CHANGED_EVENT_NAME: SyncStatusChangedEventName = 'more-events:sync-status-changed';
/**
The mobile navigation bar's tab button menu.
*/
export const TAB_SWITCHER_MENU_EVENT_NAME: TabSwitcherMenuEventName = 'more-events:tab-switcher-menu';
/**
The menu for text shared to Obsidian from another app.
*/
export const RECEIVE_TEXT_MENU_EVENT_NAME: ReceiveTextMenuEventName = 'more-events:receive-text-menu';
/**
The menu for files shared to Obsidian from another app, once imported.
*/
export const RECEIVE_FILES_MENU_EVENT_NAME: ReceiveFilesMenuEventName = 'more-events:receive-files-menu';
/**
The mobile keyboard starts animating in.
*/
export const MOBILE_KEYBOARD_WILL_SHOW_EVENT_NAME: MobileKeyboardWillShowEventName = 'more-events:mobile-keyboard-will-show';
/**
The mobile keyboard is up.
*/
export const MOBILE_KEYBOARD_SHOWN_EVENT_NAME: MobileKeyboardShownEventName = 'more-events:mobile-keyboard-shown';
/**
A mobile keyboard animation starts while it is up.
*/
export const MOBILE_KEYBOARD_WILL_HIDE_EVENT_NAME: MobileKeyboardWillHideEventName = 'more-events:mobile-keyboard-will-hide';
/**
The mobile keyboard is down.
*/
export const MOBILE_KEYBOARD_HIDDEN_EVENT_NAME: MobileKeyboardHiddenEventName = 'more-events:mobile-keyboard-hidden';
