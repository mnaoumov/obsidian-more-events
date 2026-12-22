import type { PdfView } from '@obsidian-typings/obsidian-public-latest';
import type {
  App,
  Menu,
  ObsidianProtocolData,
  TFile,
  WorkspaceLeaf
} from 'obsidian';

import { appendCodeBlock } from '@mnaoumov/obsidian-lib/html-element';
import { watchPluginApi } from '@mnaoumov/obsidian-lib/plugin/plugin-api';
import {
  Component,
  Notice,
  Platform,
  setIcon,
  setTooltip
} from 'obsidian';

/**
 * A copy of the declaration from the plugin's repo-root `api.d.ts`.
 *
 * Copied rather than imported, and that is the point being demonstrated as well as a practicality: this
 * script runs inside the vault, where the repo is not resolvable, and a consumer plugin is in the same
 * position. Copying the declaration is the supported route — it is why that file imports nothing.
 */
interface MoreEventsApi {
  readonly getEnabledCommunityPluginIds: () => string[];
  readonly getEnabledCorePluginIds: () => string[];
  readonly isCommunityPluginEnabled: (communityPluginId: string) => boolean;
  readonly isCorePluginEnabled: (corePluginId: string) => boolean;
}

const PLUGIN_ID = 'more-events';
const COMMUNITY_PLUGIN_DISABLED_EVENT_NAME = 'more-events:community-plugin-disabled';
const COMMUNITY_PLUGIN_ENABLED_EVENT_NAME = 'more-events:community-plugin-enabled';
const CORE_PLUGIN_DISABLED_EVENT_NAME = 'more-events:core-plugin-disabled';
const CORE_PLUGIN_ENABLED_EVENT_NAME = 'more-events:core-plugin-enabled';
const DEMO_CORE_PLUGIN_ID = 'canvas';
const NOTICE_DURATION_IN_MILLISECONDS = 8000;

/**
 * The throwaway community plugin the toggle button below flips.
 *
 * A vault has no community plugin that is safe to toggle for a demonstration — `More Events` itself publishes
 * the events, `CodeScript Toolkit` is what runs these buttons — so the demo brings its own. It is written into
 * `.obsidian/plugins/` on first press and does nothing at all; the toggle never persists it to
 * `community-plugins.json`, so pressing these buttons leaves your configuration exactly as it found it.
 */
const DEMO_COMMUNITY_PLUGIN_ID = 'more-events-demo-plugin';
const JSON_INDENT = 2;
const DEMO_COMMUNITY_PLUGIN_NAME = 'More Events Demo Plugin';

const DEMO_COMMUNITY_PLUGIN_MAIN_JS = `const { Plugin } = require('obsidian');
module.exports = class extends Plugin {};
`;

const DEMO_COMMUNITY_PLUGIN_MANIFEST_JSON = JSON.stringify(
  {
    author: 'More Events demo vault',
    description: 'A do-nothing plugin that exists only so the demo vault has something safe to enable and disable.',
    id: DEMO_COMMUNITY_PLUGIN_ID,
    isDesktopOnly: false,
    minAppVersion: '0.15.0',
    name: DEMO_COMMUNITY_PLUGIN_NAME,
    version: '1.0.0'
  },
  null,
  JSON_INDENT
);

const ALL_PROPERTIES_MENU_EVENT_NAME = 'more-events:all-properties-menu';
const BASES_COLUMN_MENU_EVENT_NAME = 'more-events:bases-column-menu';
const BASES_KANBAN_COLUMN_MENU_EVENT_NAME = 'more-events:bases-kanban-column-menu';
const BASES_VIEW_MENU_EVENT_NAME = 'more-events:bases-view-menu';
const BOOKMARKS_MENU_EVENT_NAME = 'more-events:bookmarks-menu';
const BOOKMARKS_VIEW_MENU_EVENT_NAME = 'more-events:bookmarks-view-menu';
const CALLOUT_MENU_EVENT_NAME = 'more-events:callout-menu';
const CANVAS_ALIGN_MENU_EVENT_NAME = 'more-events:canvas-align-menu';
const CANVAS_EDGE_MENU_EVENT_NAME = 'more-events:canvas-edge-menu';
const CANVAS_GROUP_BACKGROUND_MENU_EVENT_NAME = 'more-events:canvas-group-background-menu';
const CANVAS_LINE_DIRECTION_MENU_EVENT_NAME = 'more-events:canvas-line-direction-menu';
const CANVAS_NODE_CONNECTION_DROP_MENU_EVENT_NAME = 'more-events:canvas-node-connection-drop-menu';
const CANVAS_NODE_MENU_EVENT_NAME = 'more-events:canvas-node-menu';
const CANVAS_SELECTION_MENU_EVENT_NAME = 'more-events:canvas-selection-menu';
const CANVAS_VIEW_MENU_EVENT_NAME = 'more-events:canvas-view-menu';
const CSS_SNIPPET_MENU_EVENT_NAME = 'more-events:css-snippet-menu';
const EXTERNAL_IMAGE_MENU_EVENT_NAME = 'more-events:external-image-menu';
const HISTORY_MENU_EVENT_NAME = 'more-events:history-menu';
const LEAF_MENU_EVENT_NAME = 'more-events:leaf-menu';
const MARKDOWN_PROPERTIES_MENU_EVENT_NAME = 'more-events:markdown-properties-menu';
const MARKDOWN_VIEWPORT_MENU_EVENT_NAME = 'more-events:markdown-viewport-menu';
const PDF_DISPLAY_MENU_EVENT_NAME = 'more-events:pdf-display-menu';
const PDF_SIDEBAR_MENU_EVENT_NAME = 'more-events:pdf-sidebar-menu';
const PDF_OUTLINE_MENU_EVENT_NAME = 'more-events:pdf-outline-menu';
const PDF_PAGE_MENU_EVENT_NAME = 'more-events:pdf-page-menu';
const PDF_THUMBNAIL_MENU_EVENT_NAME = 'more-events:pdf-thumbnail-menu';
const PROPERTY_MENU_EVENT_NAME = 'more-events:property-menu';
const PROPERTY_VALUE_MENU_EVENT_NAME = 'more-events:property-value-menu';
const COMMUNITY_PLUGIN_MENU_EVENT_NAME = 'more-events:community-plugin-menu';
const COMMUNITY_PLUGIN_SETTING_TAB_MENU_EVENT_NAME = 'more-events:community-plugin-setting-tab-menu';
const CORE_PLUGIN_SETTING_TAB_MENU_EVENT_NAME = 'more-events:core-plugin-setting-tab-menu';
const RIBBON_MENU_EVENT_NAME = 'more-events:ribbon-menu';
const SEARCH_RESULTS_MENU_EVENT_NAME = 'more-events:search-results-menu';
const SIDEBAR_TOGGLE_MENU_EVENT_NAME = 'more-events:sidebar-toggle-menu';
const TAB_GROUP_MENU_EVENT_NAME = 'more-events:tab-group-menu';
const TABLE_CELL_MENU_EVENT_NAME = 'more-events:table-cell-menu';
const TABLE_HANDLE_MENU_EVENT_NAME = 'more-events:table-handle-menu';
const VAULT_MENU_EVENT_NAME = 'more-events:vault-menu';
const WEB_VIEWER_HISTORY_MENU_EVENT_NAME = 'more-events:web-viewer-history-menu';
const DEMO_HISTORY_TITLE = 'Obsidian';
const MAX_SHOWN_URL_LENGTH = 60;
const DEMO_HISTORY_URL = 'https://obsidian.md/';
const HISTORY_STORE_WAIT_IN_MILLISECONDS = 5000;
const HISTORY_STORE_POLL_IN_MILLISECONDS = 100;
const CONTEXT_MENU_NOTE_PATH = '04 Context menu events.md';
const DEMO_BASE_PATH = '_assets/Context menu demo.base';
const DEMO_CANVAS_PATH = '_assets/Context menu demo.canvas';
const DEMO_PDF_PATH = '_assets/Context menu demo.pdf';
const PDF_SIDEBAR_WAIT_IN_MILLISECONDS = 5000;
const PDF_SIDEBAR_POLL_IN_MILLISECONDS = 100;

// The subscriptions the listen buttons create, kept here so the stop buttons can find them again. A real
// plugin has its own `Component` for this and never needs a module-level handle.
const allPropertiesAndHistoryMenuListening: ListeningComponentHolder = { component: null };
const bookmarksMenuListening: ListeningComponentHolder = { component: null };
const calloutAndPluginSettingTabMenuListening: ListeningComponentHolder = { component: null };
const basesViewMenuListening: ListeningComponentHolder = { component: null };
const canvasAndRibbonMenuListening: ListeningComponentHolder = { component: null };
const communityPluginListening: ListeningComponentHolder = { component: null };
const corePluginListening: ListeningComponentHolder = { component: null };
const externalImageAndBasesKanbanColumnMenuListening: ListeningComponentHolder = { component: null };
const pdfMenuListening: ListeningComponentHolder = { component: null };
const noteAndSearchMenuListening: ListeningComponentHolder = { component: null };
const propertyAndCssSnippetMenuListening: ListeningComponentHolder = { component: null };
const propertyValueAndBasesColumnMenuListening: ListeningComponentHolder = { component: null };
const sidebarToggleAndCommunityPluginMenuListening: ListeningComponentHolder = { component: null };
const tableMenuListening: ListeningComponentHolder = { component: null };
const vaultAndTabMenuListening: ListeningComponentHolder = { component: null };

/**
 * The ids of one kind of canvas item a content change added, changed and removed, as `api.d.ts` declares them.
 */
interface CanvasItemChanges {
  readonly added: readonly string[];
  readonly changed: readonly string[];
  readonly removed: readonly string[];
}

/**
 * A subscription a listen button made, kept where its stop button can find it again.
 */
interface ListeningComponentHolder {
  // eslint-disable-next-line typescript-dev-toolkit/readonly-interface-members -- The listen and stop buttons replace it.
  component: Component | null;
}

/**
 * The PDF.js sidebar of a PDF view.
 */
interface PdfSidebar {
  readonly isOpen: boolean;
  readonly open: () => void;
}

/**
 * The PDF.js viewer of a PDF view, as far as this demo needs it.
 */
interface PdfViewer {
  readonly pdfSidebar?: PdfSidebar;
}

/**
 * The child of a PDF view's viewer that holds PDF.js.
 */
interface PdfViewerChild {
  readonly pdfViewer: null | PdfViewer;
}

/**
 * The viewer of a PDF view.
 */
interface PdfViewerContainer {
  readonly child: null | PdfViewerChild;
}


/**
 * Opens the demo base in a new tab, turning the **Bases** core plugin on first if it is off, so there is a table
 * header to right-click.
 *
 * Manual equivalent: turn on **Bases** in **Settings -> Core plugins**, then open `_assets/Context menu demo.base`
 * from the file explorer, and pick the view from its view menu. With no `viewName`, the base shows its first view.
 */
export async function openDemoBase(app: App, viewName?: string): Promise<void> {
  const file = app.vault.getFileByPath(DEMO_BASE_PATH);
  if (!file) {
    new Notice(`${DEMO_BASE_PATH} is missing from this vault.`);
    return;
  }

  const basesCorePlugin = app.internalPlugins.getPluginById('bases');
  if (!basesCorePlugin) {
    new Notice('The Bases core plugin was not found.');
    return;
  }
  if (!basesCorePlugin.enabled) {
    await basesCorePlugin.enable(true);
    new Notice(createPluginNameFragment('', 'Bases', ' was off, so it was turned on to open the demo base.'));
  }

  // The view's state names the base's view to show.
  await app.workspace.getLeaf('tab').setViewState({
    active: true,
    state: viewName ? { file: file.path, viewName } : { file: file.path },
    type: 'bases'
  });
}

/**
 * Opens the demo canvas in a new tab, so there is a canvas background to right-click.
 *
 * With the Canvas core plugin off — the toggle button on **01 Core plugin events** leaves it off after one
 * press — Obsidian has no view for a `.canvas` file and hands it to the operating system's default app
 * instead. So this turns Canvas back on first.
 *
 * Manual equivalent: open `_assets/Context menu demo.canvas` from the file explorer.
 */
export async function openDemoCanvas(app: App): Promise<void> {
  const file = app.vault.getFileByPath(DEMO_CANVAS_PATH);
  if (!file) {
    new Notice(`${DEMO_CANVAS_PATH} is missing from this vault.`);
    return;
  }

  const canvasCorePlugin = app.internalPlugins.getPluginById(DEMO_CORE_PLUGIN_ID);
  if (!canvasCorePlugin) {
    new Notice(createPluginNameFragment('', 'Canvas', ' core plugin not found.'));
    return;
  }

  if (!canvasCorePlugin.enabled) {
    await canvasCorePlugin.enable(true);
    new Notice(createPluginNameFragment('', 'Canvas', ' was off, so it was turned on to open the demo canvas.'));
  }

  await app.workspace.getLeaf('tab').openFile(file);
}

/**
 * Opens the demo PDF in a new tab with its thumbnail sidebar open, so there is a thumbnail to right-click.
 *
 * Manual equivalent: open `_assets/Context menu demo.pdf` from the file explorer, then the sidebar button at
 * the left end of the PDF toolbar.
 */
export async function openDemoPdf(app: App): Promise<void> {
  const file = app.vault.getFileByPath(DEMO_PDF_PATH);
  if (!file) {
    new Notice(`${DEMO_PDF_PATH} is missing from this vault.`);
    return;
  }

  const leaf = app.workspace.getLeaf('tab');
  await leaf.openFile(file, { active: true });

  // The viewer loads the document after the view is shown, and the sidebar can only be opened once it has.
  for (let waited = 0; waited < PDF_SIDEBAR_WAIT_IN_MILLISECONDS; waited += PDF_SIDEBAR_POLL_IN_MILLISECONDS) {
    const pdfSidebar = castTo<PdfViewerContainer | undefined>(castTo<PdfView>(leaf.view).viewer)?.child?.pdfViewer?.pdfSidebar;
    if (pdfSidebar?.isOpen) {
      return;
    }
    pdfSidebar?.open();
    await sleep(PDF_SIDEBAR_POLL_IN_MILLISECONDS);
  }
}

/**
 * Opens the **All properties** view and the **Web viewer**'s History view in the left sidebar, so there is a
 * property and a visited page to right-click.
 *
 * The **Web viewer** core plugin is off by default, so this turns it on, and an empty history gets one entry
 * for `https://obsidian.md/`, so the History view has something to show without visiting a page first.
 *
 * Manual equivalent: **All properties** from the command palette; then turn on **Web viewer** in
 * **Settings -> Core plugins**, open a page in it, and run **Web viewer: Show history**.
 */
export async function showAllPropertiesAndHistoryViews(app: App): Promise<void> {
  const propertiesCorePlugin = app.internalPlugins.getPluginById('properties');
  const webViewerCorePlugin = app.internalPlugins.getPluginById('webviewer');
  if (!propertiesCorePlugin || !webViewerCorePlugin) {
    new Notice('The Properties view or Web viewer core plugin was not found. The Web viewer exists only on the desktop.');
    return;
  }

  if (!propertiesCorePlugin.enabled) {
    await propertiesCorePlugin.enable(true);
  }
  if (!webViewerCorePlugin.enabled) {
    await webViewerCorePlugin.enable(true);
    new Notice(createPluginNameFragment('', 'Web viewer', ' was off, so it was turned on to show its history.'));
  }

  const { db: historyDatabase } = webViewerCorePlugin.instance;
  // The IndexedDB connection is `null` until the plugin has opened it, which it starts on enable without waiting.
  for (let waited = 0; castTo<IDBDatabase | null>(historyDatabase.db) === null && waited < HISTORY_STORE_WAIT_IN_MILLISECONDS; waited += HISTORY_STORE_POLL_IN_MILLISECONDS) {
    await sleep(HISTORY_STORE_POLL_IN_MILLISECONDS);
  }
  const historyItems = await historyDatabase.getHistoryItems();
  if (historyItems.length === 0) {
    await historyDatabase.addHistoryItem(DEMO_HISTORY_URL, DEMO_HISTORY_TITLE);
  }

  await app.workspace.ensureSideLeaf('all-properties', 'left', { reveal: true });
  await app.workspace.ensureSideLeaf('webviewer-history', 'left', { reveal: true });
}

/**
 * Bookmarks the context-menu note, if it is not bookmarked yet, and reveals the **Bookmarks** view, so there
 * is a bookmark to right-click.
 *
 * Manual equivalent: **Bookmark...** from the note's own menu, then the bookmark icon in the left sidebar.
 */
export async function showBookmarksView(app: App): Promise<void> {
  const bookmarks = app.internalPlugins.getEnabledPluginById('bookmarks');
  if (!bookmarks) {
    new Notice('Turn on the Bookmarks core plugin in Settings -> Core plugins first.');
    return;
  }

  if (bookmarks.items.every((item) => item.path !== CONTEXT_MENU_NOTE_PATH)) {
    bookmarks.addItem({ ctime: Date.now(), path: CONTEXT_MENU_NOTE_PATH, title: '', type: 'file' });
  }

  await app.workspace.ensureSideLeaf('bookmarks', 'left', { reveal: true });
}

/**
 * Lists the community plugins that are loaded right now, straight from the plugin's API.
 *
 * This is the question the events cannot answer: nothing has changed, so nothing has fired, and a listener
 * that has only just loaded still has to start from somewhere.
 *
 * Manual equivalent: open **Settings -> Community plugins** and read the toggles — with the caveat that the
 * API answers for what is actually LOADED, which is not the same list when community plugins are switched
 * off wholesale.
 */
export async function showEnabledCommunityPlugins(app: App): Promise<void> {
  const moreEventsApi = await getApi(app);
  const enabledCommunityPluginIds = moreEventsApi.getEnabledCommunityPluginIds();
  new Notice(
    `${String(enabledCommunityPluginIds.length)} community plugins loaded:\n${enabledCommunityPluginIds.join(', ')}`,
    NOTICE_DURATION_IN_MILLISECONDS
  );
}

/**
 * Lists the core plugins that are enabled right now, straight from the plugin's API.
 *
 * Manual equivalent: open **Settings -> Core plugins** and read the toggles.
 */
export async function showEnabledCorePlugins(app: App): Promise<void> {
  const moreEventsApi = await getApi(app);
  const enabledCorePluginIds = moreEventsApi.getEnabledCorePluginIds();
  new Notice(
    `${String(enabledCorePluginIds.length)} core plugins enabled:\n${enabledCorePluginIds.join(', ')}`,
    NOTICE_DURATION_IN_MILLISECONDS
  );
}

/**
 * Asks the API whether one named core plugin is enabled.
 *
 * Manual equivalent: find the **Canvas** row in **Settings -> Core plugins**.
 */
export async function showWhetherCanvasIsEnabled(app: App): Promise<void> {
  const moreEventsApi = await getApi(app);
  const isEnabled = moreEventsApi.isCorePluginEnabled(DEMO_CORE_PLUGIN_ID);
  new Notice(createPluginNameFragment('', 'Canvas', ` is ${isEnabled ? 'enabled' : 'disabled'}.`));
}

/**
 * Asks the API whether the throwaway demo plugin is loaded — the same answer as the list above, for the one
 * plugin a caller actually cares about.
 *
 * Press the toggle button on **02 Community plugin events** and then press this again: the answer follows
 * immediately, because the API reads live state rather than a cached copy.
 *
 * Manual equivalent: find that plugin's row in **Settings -> Community plugins**.
 */
export async function showWhetherDemoCommunityPluginIsEnabled(app: App): Promise<void> {
  const moreEventsApi = await getApi(app);
  const isEnabled = moreEventsApi.isCommunityPluginEnabled(DEMO_COMMUNITY_PLUGIN_ID);
  new Notice(createPluginNameFragment('', DEMO_COMMUNITY_PLUGIN_NAME, ` is ${isEnabled ? 'loaded' : 'not loaded'}.`));
}

/**
 * Subscribes to the **All properties** and History menu events and adds one item to each menu, until the
 * stop button below.
 *
 * Manual equivalent: the same two `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToAllPropertiesAndHistoryMenus(app: App): void {
  if (allPropertiesAndHistoryMenuListening.component) {
    new Notice('Already listening. Right-click a property in All properties, or a page in the History view.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(ALL_PROPERTIES_MENU_EVENT_NAME, (menu, _leaf, propertyNames) => {
      menu.addItem((item) => {
        item
          .setTitle('Name these properties (added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`${String(propertyNames.length)} ${propertyNames.length === 1 ? 'property' : 'properties'}:\n${propertyNames.join('\n')}`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(WEB_VIEWER_HISTORY_MENU_EVENT_NAME, (menu, _leaf, historyItem) => {
      menu.addItem((item) => {
        item
          .setTitle('Which page is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`${historyItem.title || '(no title)'}\n${historyItem.url}`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.load();
  allPropertiesAndHistoryMenuListening.component = component;

  new Notice('Listening. Now right-click a property in All properties, or a page in the History view.');
}

/**
 * Subscribes to the Bases view menu event and adds one item to the menu, until the stop button below.
 *
 * Manual equivalent: the same `app.workspace.on(...)` call from your own plugin's `onload`.
 */
export function startListeningToBasesViewMenu(app: App): void {
  if (basesViewMenuListening.component) {
    new Notice('Already listening. Open a view\'s settings in a base and click its More options button.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(BASES_VIEW_MENU_EVENT_NAME, (menu, leaf, viewName) => {
      menu.addItem((item) => {
        item
          .setTitle('Which view is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`The "${viewName}" view of ${leaf.getDisplayText()}`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.load();
  basesViewMenuListening.component = component;

  new Notice('Listening. Now open a view\'s settings in the demo base and click its More options button.');
}

/**
 * Subscribes to both bookmarks menu events and adds one item to each menu, until the stop button below.
 *
 * Manual equivalent: the same two `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToBookmarksMenus(app: App): void {
  if (bookmarksMenuListening.component) {
    new Notice('Already listening. Right-click a bookmark, or the empty area below the last one.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(BOOKMARKS_MENU_EVENT_NAME, (menu, bookmarkItems) => {
      menu.addItem((item) => {
        item
          .setTitle('Describe these bookmarks (added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            const descriptions = bookmarkItems.map((bookmarkItem) => `${bookmarkItem.type}: ${bookmarkItem.path ?? bookmarkItem.title ?? ''}`);
            new Notice(`${String(bookmarkItems.length)} bookmark(s):\n${descriptions.join('\n')}`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(BOOKMARKS_VIEW_MENU_EVENT_NAME, (menu, leaf) => {
      menu.addItem((item) => {
        item
          .setTitle('Added by a listener to the empty area')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`This item came from a listener. The menu is for the ${leaf.view.getDisplayText()} view.`);
          });
      });
    })
  );
  component.load();
  bookmarksMenuListening.component = component;

  new Notice('Listening. Now right-click a bookmark, or the empty area below the last one.');
}

/**
 * Subscribes to the callout and plugin settings tab menu events and adds one item to each menu, until the stop
 * button below.
 *
 * Manual equivalent: the same `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToCalloutAndPluginSettingTabMenus(app: App): void {
  if (calloutAndPluginSettingTabMenuListening.component) {
    new Notice('Already listening. Right-click a callout, or a plugin\'s tab in the Settings sidebar.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(CALLOUT_MENU_EVENT_NAME, (menu, leaf, callout) => {
      menu.addItem((item) => {
        item
          .setTitle('Which callout is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`A "${callout.type}" callout on line ${String(callout.line + 1)} of ${leaf.getDisplayText()}`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(CORE_PLUGIN_SETTING_TAB_MENU_EVENT_NAME, (menu, corePluginId) => {
      menu.addItem((item) => {
        item
          .setTitle('Which plugin is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`The core plugin ${corePluginId}`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(COMMUNITY_PLUGIN_SETTING_TAB_MENU_EVENT_NAME, (menu, communityPluginId) => {
      menu.addItem((item) => {
        item
          .setTitle('Which plugin is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            const manifest = app.plugins.manifests[communityPluginId];
            new Notice(
              createPluginNameFragment('The ', manifest?.name ?? communityPluginId, ` community plugin (${communityPluginId})`),
              NOTICE_DURATION_IN_MILLISECONDS
            );
          });
      });
    })
  );
  component.load();
  calloutAndPluginSettingTabMenuListening.component = component;

  new Notice('Listening. Now right-click the callout in this note, or a plugin\'s tab in the Settings sidebar.');
}

/**
 * Subscribes to the canvas view, node, connection, selection and selection toolbar menu events and the ribbon menu
 * event, and adds one item to each menu, until the stop button below.
 *
 * Manual equivalent: the same `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToCanvasAndRibbonMenus(app: App): void {
  if (canvasAndRibbonMenuListening.component) {
    new Notice('Already listening. Right-click the canvas, a card, the connection or a selection, or the ribbon below its icons.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(CANVAS_VIEW_MENU_EVENT_NAME, (menu, leaf, position) => {
      menu.addItem((item) => {
        item
          .setTitle('Where was the click? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`${leaf.getDisplayText()}: x ${String(Math.round(position.x))}, y ${String(Math.round(position.y))} in canvas coordinates.`);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(CANVAS_NODE_MENU_EVENT_NAME, (menu, leaf, node) => {
      menu.addItem((item) => {
        item
          .setTitle('Which node is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`${leaf.getDisplayText()}: a ${node.type} node, ${String(node.width)} x ${String(node.height)}, id ${node.id}`);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(CANVAS_EDGE_MENU_EVENT_NAME, (menu, leaf, edge) => {
      menu.addItem((item) => {
        item
          .setTitle('What does this connect? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`This connection goes from node ${edge.fromNode} to node ${edge.toNode} in ${leaf.getDisplayText()}.`);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(CANVAS_SELECTION_MENU_EVENT_NAME, (menu, leaf, selection) => {
      menu.addItem((item) => {
        item
          .setTitle('What is selected? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`In ${leaf.getDisplayText()}: ${String(selection.nodes.length)} node(s) and ${String(selection.edges.length)} connection(s).`);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(CANVAS_NODE_CONNECTION_DROP_MENU_EVENT_NAME, (menu, leaf, fromNode, drop) => {
      menu.addItem((item) => {
        item
          .setTitle('Where was this dropped? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`In ${leaf.getDisplayText()}: dragged out of the ${drop.fromSide} side of node ${fromNode.id}, dropped at ${String(Math.round(drop.position.x))}, ${String(Math.round(drop.position.y))}.`);
          });
      });
    })
  );
  for (const eventName of [CANVAS_ALIGN_MENU_EVENT_NAME, CANVAS_GROUP_BACKGROUND_MENU_EVENT_NAME, CANVAS_LINE_DIRECTION_MENU_EVENT_NAME] as const) {
    component.registerEvent(
      app.workspace.on(eventName, (menu, leaf, selection) => {
        menu.addItem((item) => {
          item
            .setTitle('What will this act on? (Added by a listener)')
            .setIcon('lucide-info')
            .onClick(() => {
              new Notice(`In ${leaf.getDisplayText()}: ${String(selection.nodes.length)} node(s) and ${String(selection.edges.length)} connection(s) are selected.`);
            });
        });
      })
    );
  }
  component.registerEvent(
    app.workspace.on(RIBBON_MENU_EVENT_NAME, (menu, side) => {
      menu.addItem((item) => {
        item
          .setTitle('Added by a listener to the ribbon')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`This item came from a listener. The menu is for the ${side} ribbon.`);
          });
      });
    })
  );
  component.load();
  canvasAndRibbonMenuListening.component = component;

  new Notice('Listening. Now right-click the canvas, a card, the connection or a selection, or the ribbon below its icons.');
}

/**
 * Subscribes to both community-plugin events and shows a notice for each one, until the stop button below.
 *
 * Manual equivalent: the same two `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToCommunityPlugins(app: App): void {
  if (communityPluginListening.component) {
    new Notice('Already listening. Toggle a community plugin in Settings -> Community plugins.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(COMMUNITY_PLUGIN_ENABLED_EVENT_NAME, ({ communityPluginId, communityPluginName, isUserInitiated }) => {
      new Notice(createPluginNameFragment('Enabled: ', communityPluginName, ` (${communityPluginId}), ${describeInitiator(isUserInitiated)}`));
    })
  );
  component.registerEvent(
    app.workspace.on(COMMUNITY_PLUGIN_DISABLED_EVENT_NAME, ({ communityPluginId, communityPluginName, isUserInitiated }) => {
      new Notice(createPluginNameFragment('Disabled: ', communityPluginName, ` (${communityPluginId}), ${describeInitiator(isUserInitiated)}`));
    })
  );
  component.load();
  communityPluginListening.component = component;

  new Notice('Listening. Now toggle a community plugin — the button below brings its own.');
}

/**
 * Subscribes to both core-plugin events and shows a notice for each one, until the stop button below.
 *
 * Manual equivalent: the same two `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToCorePlugins(app: App): void {
  if (corePluginListening.component) {
    new Notice('Already listening. Toggle a core plugin in Settings -> Core plugins.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(CORE_PLUGIN_ENABLED_EVENT_NAME, ({ corePluginId, corePluginName, isUserInitiated }) => {
      new Notice(createPluginNameFragment('Enabled: ', corePluginName, ` (${corePluginId}), ${describeInitiator(isUserInitiated)}`));
    })
  );
  component.registerEvent(
    app.workspace.on(CORE_PLUGIN_DISABLED_EVENT_NAME, ({ corePluginId, corePluginName, isUserInitiated }) => {
      new Notice(createPluginNameFragment('Disabled: ', corePluginName, ` (${corePluginId}), ${describeInitiator(isUserInitiated)}`));
    })
  );
  component.load();
  corePluginListening.component = component;

  new Notice('Listening. Now toggle a core plugin in Settings -> Core plugins.');
}

/**
 * Subscribes to the external image and Bases board column menu events and adds one item to each menu, until the
 * stop button below.
 *
 * Manual equivalent: the same two `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToExternalImageAndBasesKanbanColumnMenus(app: App): void {
  if (externalImageAndBasesKanbanColumnMenuListening.component) {
    new Notice('Already listening. Right-click an image embedded from a URL, or a column of a base\'s board.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(EXTERNAL_IMAGE_MENU_EVENT_NAME, (menu, leaf, image) => {
      menu.addItem((item) => {
        item
          .setTitle('Which image is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            const shownUrl = image.url.length > MAX_SHOWN_URL_LENGTH ? `${image.url.slice(0, MAX_SHOWN_URL_LENGTH)}...` : image.url;
            new Notice(`The image on line ${String(image.line + 1)} of ${leaf.getDisplayText()}, from ${shownUrl}`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(BASES_KANBAN_COLUMN_MENU_EVENT_NAME, (menu, leaf, column) => {
      menu.addItem((item) => {
        item
          .setTitle('Which column is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            const groupText = column.groupKey === null ? 'the column of the notes with no value' : `the "${column.groupKey}" column`;
            new Notice(`${groupText} of the "${column.viewName}" view of ${leaf.getDisplayText()}`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.load();
  externalImageAndBasesKanbanColumnMenuListening.component = component;

  new Notice('Listening. Now right-click the image in this note, or a column of the demo board.');
}

/**
 * Subscribes to the note margin, **Properties** heading and **Search** results menu events and adds one item to each
 * menu, until the stop button below.
 *
 * Manual equivalent: the same `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToNoteAndSearchMenus(app: App): void {
  if (noteAndSearchMenuListening.component) {
    new Notice('Already listening. Right-click this note\'s margin or its Properties heading, or click a search\'s result count.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(MARKDOWN_VIEWPORT_MENU_EVENT_NAME, (menu, view, mode) => {
      menu.addItem((item) => {
        item
          .setTitle('Which note is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            const modeText = mode === 'preview' ? 'Reading view' : 'editor';
            new Notice(`The ${modeText} of "${view.file?.path ?? 'no file'}"`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(MARKDOWN_PROPERTIES_MENU_EVENT_NAME, (menu, file) => {
      menu.addItem((item) => {
        item
          .setTitle('Whose properties are these? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`The properties of "${file?.path ?? 'no file'}"`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(SEARCH_RESULTS_MENU_EVENT_NAME, (menu, searchView) => {
      menu.addItem((item) => {
        item
          .setTitle('How many results? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            const resultCount = searchView.containerEl.querySelectorAll('.search-result').length;
            new Notice(`${String(resultCount)} file(s) found`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.load();
  noteAndSearchMenuListening.component = component;

  new Notice('Listening. Now right-click this note\'s margin or its Properties heading, or click a search\'s result count.');
}

/**
 * Subscribes to the PDF toolbar, thumbnail, outline and page menu events and adds one item to each menu, until the stop
 * button below.
 *
 * Manual equivalent: the same `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToPdfMenus(app: App): void {
  if (pdfMenuListening.component) {
    new Notice('Already listening. Right-click a page thumbnail, an outline entry or a page of the PDF.');
    return;
  }

  function addWhichPageItem(menu: Menu, leaf: WorkspaceLeaf, pageNumber: number): void {
    menu.addItem((item) => {
      item
        .setTitle('Which page is this? (Added by a listener)')
        .setIcon('lucide-info')
        .onClick(() => {
          new Notice(`${leaf.getDisplayText()}: page ${String(pageNumber)}`, NOTICE_DURATION_IN_MILLISECONDS);
        });
    });
  }

  const component = new Component();
  for (const eventName of [PDF_DISPLAY_MENU_EVENT_NAME, PDF_SIDEBAR_MENU_EVENT_NAME] as const) {
    component.registerEvent(app.workspace.on(eventName, (menu, leaf) => {
      menu.addItem((item) => item
        .setTitle('Which PDF is this? (Added by a listener)')
        .setIcon('lucide-info')
        .onClick(() => { new Notice(leaf.getDisplayText(), NOTICE_DURATION_IN_MILLISECONDS); }));
    }));
  }
  component.registerEvent(app.workspace.on(PDF_THUMBNAIL_MENU_EVENT_NAME, addWhichPageItem));
  component.registerEvent(app.workspace.on(PDF_PAGE_MENU_EVENT_NAME, addWhichPageItem));
  component.registerEvent(
    app.workspace.on(PDF_OUTLINE_MENU_EVENT_NAME, (menu, leaf, outlineItem) => {
      menu.addItem((item) => {
        item
          .setTitle('Which outline entry is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`${leaf.getDisplayText()}: "${outlineItem.title}", page ${String(outlineItem.pageNumber)}`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.load();
  pdfMenuListening.component = component;

  new Notice('Listening. Now right-click a page thumbnail, an outline entry or a page of the PDF.');
}

/**
 * Subscribes to the property and CSS snippet menu events and adds one item to each menu, until the stop button
 * below.
 *
 * Manual equivalent: the same two `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToPropertyAndCssSnippetMenus(app: App): void {
  if (propertyAndCssSnippetMenuListening.component) {
    new Notice('Already listening. Click a property\'s icon, or right-click a snippet in Settings -> Appearance -> CSS snippets.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(PROPERTY_MENU_EVENT_NAME, (menu, leaf, property) => {
      menu.addItem((item) => {
        item
          .setTitle('Which property is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`The "${property.key}" property of ${leaf.getDisplayText()}`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(CSS_SNIPPET_MENU_EVENT_NAME, (menu, snippet) => {
      menu.addItem((item) => {
        item
          .setTitle('Which snippet is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`The "${snippet.name}" CSS snippet`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.load();
  propertyAndCssSnippetMenuListening.component = component;

  new Notice('Listening. Now click the icon of demo-topics in this note\'s properties, or right-click a snippet in Settings -> Appearance -> CSS snippets.');
}

/**
 * Subscribes to the property value and Bases column header menu events and adds one item to each menu, until
 * the stop button below.
 *
 * Manual equivalent: the same two `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToPropertyValueAndBasesColumnMenus(app: App): void {
  if (propertyValueAndBasesColumnMenuListening.component) {
    new Notice('Already listening. Right-click a value of a list property, or a column header of a base\'s table.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(PROPERTY_VALUE_MENU_EVENT_NAME, (menu, leaf, value) => {
      menu.addItem((item) => {
        item
          .setTitle('Which value is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(
              `"${value.value}", value ${String(value.index + 1)} of the "${value.key}" property of ${leaf.getDisplayText()}`,
              NOTICE_DURATION_IN_MILLISECONDS
            );
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(BASES_COLUMN_MENU_EVENT_NAME, (menu, leaf, column) => {
      menu.addItem((item) => {
        item
          .setTitle('Which column is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(
              `The ${column.propertyId} column of the "${column.viewName}" view of ${leaf.getDisplayText()}`,
              NOTICE_DURATION_IN_MILLISECONDS
            );
          });
      });
    })
  );
  component.load();
  propertyValueAndBasesColumnMenuListening.component = component;

  new Notice('Listening. Now right-click a value of demo-topics in this note\'s properties, or a column header of the demo base.');
}

/**
 * Subscribes to the sidebar toggle and community plugin row menu events and adds one item to each menu, until
 * the stop button below.
 *
 * Manual equivalent: the same two `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToSidebarToggleAndCommunityPluginMenus(app: App): void {
  if (sidebarToggleAndCommunityPluginMenuListening.component) {
    new Notice('Already listening. Right-click a sidebar toggle button, or a plugin in Settings -> Community plugins.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(SIDEBAR_TOGGLE_MENU_EVENT_NAME, (menu, side) => {
      menu.addItem((item) => {
        item
          .setTitle('Which sidebar is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`The ${side} sidebar`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(COMMUNITY_PLUGIN_MENU_EVENT_NAME, (menu, communityPluginId) => {
      menu.addItem((item) => {
        item
          .setTitle('Which plugin is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            const manifest = app.plugins.manifests[communityPluginId];
            new Notice(
              createPluginNameFragment('', manifest?.name ?? communityPluginId, ` (${communityPluginId}), version ${manifest?.version ?? 'unknown'}`),
              NOTICE_DURATION_IN_MILLISECONDS
            );
          });
      });
    })
  );
  component.load();
  sidebarToggleAndCommunityPluginMenuListening.component = component;

  new Notice('Listening. Now right-click a sidebar toggle button, or a plugin in Settings -> Community plugins.');
}

/**
 * Subscribes to the table cell and drag handle menu events and adds one item to each menu, until the stop
 * button below.
 *
 * Manual equivalent: the same two `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToTableMenus(app: App): void {
  if (tableMenuListening.component) {
    new Notice('Already listening. Right-click a cell of the table, or one of its drag handles.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(TABLE_CELL_MENU_EVENT_NAME, (menu, leaf, cell) => {
      menu.addItem((item) => {
        item
          .setTitle('Which cell is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            const selection = cell.selectedCells.length > 0 ? `, in a selection of ${String(cell.selectedCells.length)} cells` : '';
            new Notice(
              `Row ${String(cell.row)}, column ${String(cell.column)}${selection}, of the table on line ${String(cell.line + 1)} of ${leaf.getDisplayText()}`,
              NOTICE_DURATION_IN_MILLISECONDS
            );
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(TABLE_HANDLE_MENU_EVENT_NAME, (menu, leaf, handle) => {
      menu.addItem((item) => {
        item
          .setTitle('Which handle is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(
              `The handle of ${handle.axis} ${String(handle.index)} of the table on line ${String(handle.line + 1)} of ${leaf.getDisplayText()}`,
              NOTICE_DURATION_IN_MILLISECONDS
            );
          });
      });
    })
  );
  component.load();
  tableMenuListening.component = component;

  new Notice('Listening. Now right-click a cell of the table in this note, or one of its drag handles.');
}

/**
 * Subscribes to the vault name, leaf, tab group and history menu events and adds one item to each menu, until the
 * stop button below.
 *
 * Manual equivalent: the same four `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToVaultAndTabMenus(app: App): void {
  if (vaultAndTabMenuListening.component) {
    new Notice('Already listening. Right-click the vault name, a tab or the back arrow, or click the chevron right of the tabs.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(VAULT_MENU_EVENT_NAME, (menu) => {
      menu.addItem((item) => {
        item
          .setTitle('Which vault is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`The vault "${app.vault.getName()}"`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(LEAF_MENU_EVENT_NAME, (menu, leaf) => {
      menu.addItem((item) => {
        item
          .setTitle('Which tab is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            new Notice(`The tab "${leaf.getDisplayText()}"`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(TAB_GROUP_MENU_EVENT_NAME, (menu, tabGroup) => {
      menu.addItem((item) => {
        item
          .setTitle('Which tab group is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            const tabTitles: string[] = [];
            app.workspace.iterateAllLeaves((leaf) => {
              if (leaf.parent === tabGroup) {
                tabTitles.push(leaf.getDisplayText());
              }
            });
            new Notice(`The tab group holding ${tabTitles.join(', ')}`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.registerEvent(
    app.workspace.on(HISTORY_MENU_EVENT_NAME, (menu, leaf, direction) => {
      menu.addItem((item) => {
        item
          .setTitle('Which history is this? (Added by a listener)')
          .setIcon('lucide-info')
          .onClick(() => {
            const pages = direction === 'back' ? leaf.history.backHistory : leaf.history.forwardHistory;
            new Notice(`${String(pages.length)} page(s) ${direction} in the tab "${leaf.getDisplayText()}"`, NOTICE_DURATION_IN_MILLISECONDS);
          });
      });
    })
  );
  component.load();
  vaultAndTabMenuListening.component = component;

  new Notice('Listening. Now right-click the vault name or this tab, or click the chevron right of the tabs.');
}

/**
 * Drops both **All properties** and History menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToAllPropertiesAndHistoryMenus(): void {
  if (!allPropertiesAndHistoryMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  allPropertiesAndHistoryMenuListening.component.unload();
  allPropertiesAndHistoryMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Stops the listener the start button above registered.
 *
 * Manual equivalent: unloading the component that registered it, which a plugin gets for free when it is disabled.
 */
export function stopListeningToBasesViewMenu(): void {
  if (!basesViewMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  basesViewMenuListening.component.unload();
  basesViewMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops both bookmarks menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToBookmarksMenus(): void {
  if (!bookmarksMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  bookmarksMenuListening.component.unload();
  bookmarksMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops the callout and plugin settings tab menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToCalloutAndPluginSettingTabMenus(): void {
  if (!calloutAndPluginSettingTabMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  calloutAndPluginSettingTabMenuListening.component.unload();
  calloutAndPluginSettingTabMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops the canvas and ribbon menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToCanvasAndRibbonMenus(): void {
  if (!canvasAndRibbonMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  canvasAndRibbonMenuListening.component.unload();
  canvasAndRibbonMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops the external image and Bases board column menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToExternalImageAndBasesKanbanColumnMenus(): void {
  if (!externalImageAndBasesKanbanColumnMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  externalImageAndBasesKanbanColumnMenuListening.component.unload();
  externalImageAndBasesKanbanColumnMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops the note margin, **Properties** heading and **Search** results menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToNoteAndSearchMenus(): void {
  if (!noteAndSearchMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  noteAndSearchMenuListening.component.unload();
  noteAndSearchMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops the PDF menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToPdfMenus(): void {
  if (!pdfMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  pdfMenuListening.component.unload();
  pdfMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops the property and CSS snippet menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToPropertyAndCssSnippetMenus(): void {
  if (!propertyAndCssSnippetMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  propertyAndCssSnippetMenuListening.component.unload();
  propertyAndCssSnippetMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops the property value and Bases column header menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToPropertyValueAndBasesColumnMenus(): void {
  if (!propertyValueAndBasesColumnMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  propertyValueAndBasesColumnMenuListening.component.unload();
  propertyValueAndBasesColumnMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops the sidebar toggle and community plugin row menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToSidebarToggleAndCommunityPluginMenus(): void {
  if (!sidebarToggleAndCommunityPluginMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  sidebarToggleAndCommunityPluginMenuListening.component.unload();
  sidebarToggleAndCommunityPluginMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops the table cell and drag handle menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToTableMenus(): void {
  if (!tableMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  tableMenuListening.component.unload();
  tableMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops the vault name, leaf and tab group menu subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToVaultAndTabMenus(): void {
  if (!vaultAndTabMenuListening.component) {
    new Notice('Not listening.');
    return;
  }

  vaultAndTabMenuListening.component.unload();
  vaultAndTabMenuListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Treats a value as the given type, for an Obsidian object no typings describe.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- The type parameter is the cast's target.
function castTo<T>(value: unknown): T {
  return value as T;
}

/**
 * Describes the added, changed and removed ids of one kind of canvas item, for a notice.
 */
function describeCanvasItemChanges(changes: CanvasItemChanges): string {
  return describeCanvasItemIds('added', changes.added) + describeCanvasItemIds('changed', changes.changed)
    + describeCanvasItemIds('removed', changes.removed);
}

/**
 * Describes one list of canvas item ids, or nothing when it is empty.
 */
function describeCanvasItemIds(kind: string, ids: readonly string[]): string {
  return ids.length === 0 ? '' : ` ${kind} ${ids.join(', ')};`;
}

const NEW_FILE_READY_EVENT_NAME = 'more-events:new-file-ready';
const NEW_FILE_READY_DEMO_NOTE_PATH = 'New file ready demo.md';
const newFileReadyListening: ListeningComponentHolder = { component: null };

/**
 * Creates the demo note the way an `obsidian://new?file=...&content=...` link does, replacing it when it is
 * already there.
 *
 * Manual equivalent: opening such a link, or clipping a page with Web Clipper.
 */
export async function createNoteThroughObsidianUri(app: App): Promise<void> {
  const existingFile = app.vault.getFileByPath(NEW_FILE_READY_DEMO_NOTE_PATH);
  if (existingFile) {
    await app.fileManager.trashFile(existingFile);
  }

  // `obsidian-typings` declares an `index__` pseudo-member on `ObsidianProtocolData` that no real link carries.
  const params = {
    action: 'new',
    content: 'This note was created by `obsidian://new`, which writes its content after creating it.',
    file: NEW_FILE_READY_DEMO_NOTE_PATH,
    silent: 'true'
  };
  await app.workspace.protocolHandler.handlers.get('new')?.(castTo<ObsidianProtocolData>(params));
}

/**
 * Subscribes to `more-events:new-file-ready` and, for comparison, to Obsidian's own `create`, and shows a notice
 * for each with how much the file held at that moment, until the stop button below.
 *
 * Manual equivalent: the same two `on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToNewFileReady(app: App): void {
  if (newFileReadyListening.component) {
    new Notice('Already listening. Create a note with the button below.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.vault.on('create', (file) => {
      const size = app.vault.getFileByPath(file.path)?.stat.size;
      if (size !== undefined) {
        new Notice(`create: ${file.path} holds ${String(size)} bytes`, NOTICE_DURATION_IN_MILLISECONDS);
      }
    })
  );
  component.registerEvent(
    app.workspace.on(NEW_FILE_READY_EVENT_NAME, (file: TFile) => {
      new Notice(`${NEW_FILE_READY_EVENT_NAME}: ${file.path} holds ${String(file.stat.size)} bytes`, NOTICE_DURATION_IN_MILLISECONDS);
    })
  );
  component.load();
  newFileReadyListening.component = component;

  new Notice('Listening. Now create a note with the button below.');
}

/**
 * Drops both subscriptions of the new file ready demo.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToNewFileReady(): void {
  if (!newFileReadyListening.component) {
    new Notice('Not listening.');
    return;
  }

  newFileReadyListening.component.unload();
  newFileReadyListening.component = null;
  new Notice('Stopped listening.');
}

const TASK_CHECKBOX_CLICKED_EVENT_NAME = 'more-events:task-checkbox-clicked';
const taskCheckboxListening: ListeningComponentHolder = { component: null };

/**
 * The click `more-events:task-checkbox-clicked` hands over, as far as the demo shows it.
 */
interface TaskCheckboxClickLike {
  readonly char: string;
  readonly line: number;
  readonly lineText: string;
  readonly mode: string;
  readonly previousChar: string;
}

/**
 * Subscribes to `more-events:task-checkbox-clicked` and shows a notice for every task checkbox clicked, until the
 * stop button below.
 *
 * Manual equivalent: the same `on(...)` call from your own plugin's `onload`.
 */
export function startListeningToTaskCheckboxes(app: App): void {
  if (taskCheckboxListening.component) {
    new Notice('Already listening. Click a task checkbox.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(TASK_CHECKBOX_CLICKED_EVENT_NAME, (_leaf: WorkspaceLeaf, file: TFile, task: TaskCheckboxClickLike) => {
      new Notice(
        `${TASK_CHECKBOX_CLICKED_EVENT_NAME} (${task.mode}): ${file.path}, line ${String(task.line)}, [${task.previousChar}] -> [${task.char}]\n${task.lineText}`,
        NOTICE_DURATION_IN_MILLISECONDS
      );
    })
  );
  component.load();
  taskCheckboxListening.component = component;

  new Notice('Listening. Now click a task checkbox, in Reading view or in Live Preview.');
}

/**
 * Drops the task checkbox subscription.
 *
 * Manual equivalent: unloading the component that registered it, which a plugin gets for free when it is disabled.
 */
export function stopListeningToTaskCheckboxes(): void {
  if (!taskCheckboxListening.component) {
    new Notice('Not listening.');
    return;
  }

  taskCheckboxListening.component.unload();
  taskCheckboxListening.component = null;
  new Notice('Stopped listening.');
}

const CANVAS_CONTENT_CHANGED_EVENT_NAME = 'more-events:canvas-content-changed';
const CANVAS_NODE_EDITING_CHANGED_EVENT_NAME = 'more-events:canvas-node-editing-changed';
const CANVAS_READ_ONLY_CHANGED_EVENT_NAME = 'more-events:canvas-read-only-changed';
const CANVAS_SELECTION_CHANGED_EVENT_NAME = 'more-events:canvas-selection-changed';
const CANVAS_TOOLBAR_RENDERED_EVENT_NAME = 'more-events:canvas-toolbar-rendered';
const canvasEventListening: ListeningComponentHolder = { component: null };

/**
 * Subscribes to the five canvas events, shows a notice for each, and adds a button to the selection toolbar, until
 * the stop button below.
 *
 * Manual equivalent: the same `app.workspace.on(...)` calls from your own plugin's `onload`.
 */
export function startListeningToCanvasEvents(app: App): void {
  if (canvasEventListening.component) {
    new Notice('Already listening. Select, move or edit a card on the demo canvas.');
    return;
  }

  const component = new Component();
  component.registerEvent(
    app.workspace.on(CANVAS_SELECTION_CHANGED_EVENT_NAME, (_leaf, selection) => {
      new Notice(`${CANVAS_SELECTION_CHANGED_EVENT_NAME}: ${String(selection.nodes.length)} node(s), ${String(selection.edges.length)} connection(s)`, NOTICE_DURATION_IN_MILLISECONDS);
    })
  );
  component.registerEvent(
    app.workspace.on(CANVAS_CONTENT_CHANGED_EVENT_NAME, (_leaf, change) => {
      const nodes = describeCanvasItemChanges(change.nodes);
      const edges = describeCanvasItemChanges(change.edges);
      new Notice(`${CANVAS_CONTENT_CHANGED_EVENT_NAME}: nodes${nodes || ' unchanged;'} connections${edges || ' unchanged'}`, NOTICE_DURATION_IN_MILLISECONDS);
    })
  );
  component.registerEvent(
    app.workspace.on(CANVAS_READ_ONLY_CHANGED_EVENT_NAME, (_leaf, isReadOnly) => {
      new Notice(`${CANVAS_READ_ONLY_CHANGED_EVENT_NAME}: ${isReadOnly ? 'read-only' : 'editable'}`, NOTICE_DURATION_IN_MILLISECONDS);
    })
  );
  component.registerEvent(
    app.workspace.on(CANVAS_NODE_EDITING_CHANGED_EVENT_NAME, (_leaf, nodeId, isEditing) => {
      new Notice(`${CANVAS_NODE_EDITING_CHANGED_EVENT_NAME}: card ${nodeId} ${isEditing ? 'is being edited' : 'is no longer edited'}`, NOTICE_DURATION_IN_MILLISECONDS);
    })
  );
  component.registerEvent(
    app.workspace.on(CANVAS_TOOLBAR_RENDERED_EVENT_NAME, (_leaf, toolbarEl, selection) => {
      const buttonEl = toolbarEl.createEl('button', { cls: 'clickable-icon' });
      setIcon(buttonEl, 'lucide-info');
      setTooltip(buttonEl, 'What is selected? (Added by a listener)', { placement: 'top' });
      buttonEl.addEventListener('click', () => {
        const ids = [...selection.nodes, ...selection.edges].map((item) => item.id).join(', ');
        new Notice(`Selected: ${ids}`);
      });
    })
  );
  component.load();
  canvasEventListening.component = component;

  new Notice('Listening. Now select, move or edit a card on the demo canvas.');
}

/**
 * Drops the canvas event subscriptions. The toolbar button stays until Obsidian next rebuilds the toolbar.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToCanvasEvents(): void {
  if (!canvasEventListening.component) {
    new Notice('Not listening.');
    return;
  }

  canvasEventListening.component.unload();
  canvasEventListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops both community-plugin subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToCommunityPlugins(): void {
  if (!communityPluginListening.component) {
    new Notice('Not listening.');
    return;
  }

  communityPluginListening.component.unload();
  communityPluginListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Drops both core-plugin subscriptions.
 *
 * Manual equivalent: unloading the component that registered them, which a plugin gets for free when it is
 * disabled.
 */
export function stopListeningToCorePlugins(): void {
  if (!corePluginListening.component) {
    new Notice('Not listening.');
    return;
  }

  corePluginListening.component.unload();
  corePluginListening.component = null;
  new Notice('Stopped listening.');
}

/**
 * Turns the Canvas core plugin off if it is on, and on if it is off — so the core-plugin events can be seen
 * without leaving that note.
 *
 * Manual equivalent: the **Canvas** toggle in **Settings -> Core plugins**.
 */
export async function toggleCanvasCorePlugin(app: App): Promise<void> {
  const canvasCorePlugin = app.internalPlugins.getPluginById(DEMO_CORE_PLUGIN_ID);
  if (!canvasCorePlugin) {
    new Notice(createPluginNameFragment('', 'Canvas', ' core plugin not found.'));
    return;
  }

  if (canvasCorePlugin.enabled) {
    canvasCorePlugin.disable(true);
  } else {
    await canvasCorePlugin.enable(true);
  }

  await app.internalPlugins.saveConfig();
}

/**
 * Loads the throwaway demo plugin if it is unloaded, and unloads it if it is loaded — so the
 * community-plugin events can be seen without leaving this note.
 *
 * `enablePlugin` / `disablePlugin` rather than their `...AndSave` siblings, on purpose: both raise the same
 * signal, and the plain pair never writes to `community-plugins.json`, so a demo cannot leave a throwaway
 * plugin ticked in your vault's configuration.
 *
 * That choice is also why the notice this produces says *programmatically* rather than *by the user*: the
 * `...AndSave` pair is what the Settings toggle calls and what passes Obsidian's user flag, so this button
 * demonstrates the other side of `isUserInitiated` for free.
 *
 * Manual equivalent: any plugin's toggle in **Settings -> Community plugins**.
 */
export async function toggleDemoCommunityPlugin(app: App): Promise<void> {
  await installDemoCommunityPlugin(app);

  if (app.plugins.getPlugin(DEMO_COMMUNITY_PLUGIN_ID)) {
    await app.plugins.disablePlugin(DEMO_COMMUNITY_PLUGIN_ID);
  } else {
    await app.plugins.enablePlugin(DEMO_COMMUNITY_PLUGIN_ID);
  }
}

/**
 * Builds notice text whose plugin name renders as code, the way every plugin name in this collection's UI
 * does.
 *
 * @param prefix - The text before the name.
 * @param pluginName - The plugin's display name.
 * @param suffix - The text after the name.
 * @returns The fragment to pass to `Notice`.
 */
function createPluginNameFragment(prefix: string, pluginName: string, suffix: string): DocumentFragment {
  return createFragment((fragment) => {
    fragment.appendText(prefix);
    appendCodeBlock(fragment, pluginName);
    fragment.appendText(suffix);
  });
}

/**
 * Puts Obsidian's own user flag into words for a notice.
 *
 * @param isUserInitiated - The payload's `isUserInitiated`.
 * @returns `'by the user'` or `'programmatically'`.
 */
function describeInitiator(isUserInitiated: boolean): string {
  return isUserInitiated ? 'by the user' : 'programmatically';
}

async function getApi(app: App): Promise<MoreEventsApi> {
  const moreEventsApiRef = watchPluginApi<MoreEventsApi>({
    apiVersionRange: '^1',
    app,
    component: new Component(),
    pluginId: PLUGIN_ID
  });

  return await moreEventsApiRef.whenAvailable();
}

async function installDemoCommunityPlugin(app: App): Promise<void> {
  const demoCommunityPluginFolderPath = `${app.vault.configDir}/plugins/${DEMO_COMMUNITY_PLUGIN_ID}`;

  if (!await app.vault.adapter.exists(demoCommunityPluginFolderPath)) {
    await app.vault.adapter.mkdir(demoCommunityPluginFolderPath);
  }

  await app.vault.adapter.write(`${demoCommunityPluginFolderPath}/manifest.json`, DEMO_COMMUNITY_PLUGIN_MANIFEST_JSON);
  await app.vault.adapter.write(`${demoCommunityPluginFolderPath}/main.js`, DEMO_COMMUNITY_PLUGIN_MAIN_JS);

  // Obsidian reads the plugins folder at startup, so a manifest written a moment ago is not known yet.
  await app.plugins.loadManifests();
}

const rootMenuListening: ListeningComponentHolder = { component: null };

/**
 * Adds a live item identifying which vault-root spot opened the menu.
 *
 * @param app - The application.
 */
export function startListeningToFileExplorerRootMenus(app: App): void {
  stopListeningToFileExplorerRootMenus();
  const component = new Component();
  component.registerEvent(app.workspace.on('more-events:file-explorer-root-menu', (menu, spot) => {
    menu.addItem((item) => item.setTitle(`Root menu from ${spot} (added by a listener)`).onClick(() => {
      new Notice(`The vault root menu was opened from ${spot}.`, NOTICE_DURATION_IN_MILLISECONDS);
    }));
  }));
  component.load();
  rootMenuListening.component = component;
  new Notice('Listening. Right-click the vault name or the empty area below the File Explorer files.');
}

/**
 * Removes the vault-root demo subscription.
 */
export function stopListeningToFileExplorerRootMenus(): void {
  rootMenuListening.component?.unload();
  rootMenuListening.component = null;
}
const fileChangesListenerHolder: ListeningComponentHolder = { component: null };
const commandsListenerHolder: ListeningComponentHolder = { component: null };

/** Watches synchronous command dispatch.
 * @param app - The application.
 */
export function startListeningToCommands(app: App): void {
  stopListeningToCommands();
  const listener = new Component();
  listener.load();
  commandsListenerHolder.component = listener;
  listener.registerEvent(app.workspace.on('more-events:command-executed', (command) => {
    new Notice(createFragment((fragment) => {
      fragment.appendText('Command: ');
      appendCodeBlock(fragment, command.name);
      fragment.appendText(' (');
      appendCodeBlock(fragment, command.id);
      fragment.appendText(')');
    }));
  }));
  new Notice('Listening for commands');
}

const blockBoldHolder: ListeningComponentHolder = { component: null };

/** Watches actual saves and indexed frontmatter changes.
 * @param app - The application.
 */
export function startListeningToFileChanges(app: App): void {
  stopListeningToFileChanges();
  const listener = new Component();
  listener.load();
  fileChangesListenerHolder.component = listener;
  listener.registerEvent(app.workspace.on('more-events:before-save', (file) => {
    new Notice(`Before save: ${file.path}`);
  }));
  listener.registerEvent(app.workspace.on('more-events:after-save', (file) => {
    new Notice(`After save: ${file.path}`);
  }));
  listener.registerEvent(app.workspace.on('more-events:frontmatter-changed', (file, change) => {
    new Notice(`${file.path}: ${JSON.stringify(change)}`);
  }));
  new Notice('Listening for saves and property changes');
}

/**
Stops the command demonstration.
*/
export function stopListeningToCommands(): void {
  commandsListenerHolder.component?.unload();
  commandsListenerHolder.component = null;
}

/**
Stops the file-change demonstration.
*/
export function stopListeningToFileChanges(): void {
  fileChangesListenerHolder.component?.unload();
  fileChangesListenerHolder.component = null;
}

/** Blocks Obsidian's Toggle bold command, or lifts the block when it is already on.
 * @param app - The application.
 */
export function toggleBlockingBold(app: App): void {
  if (blockBoldHolder.component) {
    blockBoldHolder.component.unload();
    blockBoldHolder.component = null;
    new Notice('Toggle bold is no longer blocked');
    return;
  }
  const listener = new Component();
  listener.load();
  blockBoldHolder.component = listener;
  listener.registerEvent(app.workspace.on('more-events:command-executing', (command, cancellation) => {
    if (command.id !== 'editor:toggle-bold') {
      return;
    }
    cancellation.cancel();
    new Notice(createFragment((fragment) => {
      fragment.appendText('Cancelled ');
      appendCodeBlock(fragment, command.name);
    }));
  }));
  new Notice('Toggle bold is blocked');
}

const workspaceListenerHolder: ListeningComponentHolder = { component: null };

const blockLinksHolder: ListeningComponentHolder = { component: null };

/** Demonstrates the key-specific configuration relay without retaining a setting change.
 * @param app - The application.
 */
export function demonstrateConfigChange(app: App): void {
  const previous = app.vault.getConfig('readableLineLength');
  const ref = app.workspace.on('more-events:config-changed', (key) => {
    if (key === 'readableLineLength') {
      new Notice(`Config changed: ${key}`);
    }
  });
  try {
    app.vault.setConfig('readableLineLength', !previous);
  } finally {
    app.workspace.offref(ref);
    app.vault.setConfig('readableLineLength', previous);
  }
}

/** Reloads the announcer with a readiness listener already registered.
 * @param app - The application.
 */
export async function demonstrateIndexReadiness(app: App): Promise<void> {
  const listener = new Component();
  listener.load();
  const ready = new Promise<void>((resolve) => {
    listener.registerEvent(app.workspace.on('more-events:index-ready', () => {
      new Notice('Metadata parsing and link resolution are ready.');
      resolve();
    }));
  });
  try {
    await app.plugins.disablePlugin(PLUGIN_ID);
    if (!await app.plugins.enablePlugin(PLUGIN_ID)) {throw new Error('Could not reload More Events');}
    await ready;
  } finally {
    listener.unload();
  }
}

/** Watches leaf, mode and preview transitions.
 * @param app - The application.
 */
export function startListeningToWorkspaceEvents(app: App): void {
  stopListeningToWorkspaceEvents();
  const listener = new Component();
  listener.load();
  workspaceListenerHolder.component = listener;
  listener.registerEvent(app.workspace.on('more-events:leaf-closed', (_leaf, file) => {
    new Notice(`Closed tab: ${file?.path ?? 'no file'}`);
  }));
  listener.registerEvent(app.workspace.on('more-events:leaf-visibility-changed', (leaf, isVisible) => {
    new Notice(`Tab ${leaf.id}: ${isVisible ? 'visible' : 'hidden'}`);
  }));
  listener.registerEvent(app.workspace.on('more-events:markdown-mode-changed', (_leaf, mode) => {
    new Notice(`Markdown mode: ${mode}`);
  }));
  listener.registerEvent(app.workspace.on('more-events:markdown-preview-rendered', (_leaf, file) => {
    new Notice(`Preview rendered: ${file.path}`);
  }));
  listener.registerEvent(app.workspace.on('more-events:before-link-open', (_leaf, request) => {
    new Notice(`Before link: ${request.linktext} from ${request.sourcePath}`);
  }));
  new Notice('Listening. Switch tabs, change Reading/editing mode, or close a tab.');
}

/**
Stops the workspace demonstration.
*/
export function stopListeningToWorkspaceEvents(): void {
  workspaceListenerHolder.component?.unload();
  workspaceListenerHolder.component = null;
}

/** Blocks internal links to the Index readiness note, or lifts the block when it is already on.
 * @param app - The application.
 */
export function toggleBlockingIndexReadinessLinks(app: App): void {
  if (blockLinksHolder.component) {
    blockLinksHolder.component.unload();
    blockLinksHolder.component = null;
    new Notice('These links are no longer blocked');
    return;
  }
  const listener = new Component();
  listener.load();
  blockLinksHolder.component = listener;
  listener.registerEvent(app.workspace.on('more-events:before-link-open', (_leaf, request, cancellation) => {
    if (!request.linktext.includes('11 Index readiness')) {
      return;
    }
    cancellation.cancel();
    new Notice(`Cancelled link: ${request.linktext}`);
  }));
  new Notice('These links are blocked');
}

/** Removes only the throwaway plugin this demo created, listening before the operation.
 * @param app - The application.
 */
export async function uninstallDemoCommunityPlugin(app: App): Promise<void> {
  await installDemoCommunityPlugin(app);
  const listener = new Component();
  listener.load();
  const removed = new Promise<void>((resolve) => {
    listener.registerEvent(app.workspace.on('more-events:community-plugin-uninstalled', (plugin) => {
      if (plugin.communityPluginId !== DEMO_COMMUNITY_PLUGIN_ID) {
        return;
      }

      new Notice(createPluginNameFragment('Uninstalled: ', plugin.communityPluginName, ''));
      resolve();
    }));
  });
  try {
    // Let the native manifest refresh establish the installation before uninstalling it.
    await new Promise<void>((resolve) => {
      const ref = app.plugins.on('changed', () => { app.plugins.offref(ref); resolve(); });
    });
    await app.plugins.uninstallPlugin(DEMO_COMMUNITY_PLUGIN_ID);
    await removed;
  } finally {
    listener.unload();
  }
}

/**
 * The subscription the Sync listen button creates, kept so the stop button can find it again.
 */
const syncStatusListening: ListeningComponentHolder = { component: null };

/**
 * Shows the core **Sync** plugin's current state, then announces every change of it in a notice.
 *
 * @param app - The application.
 */
export function startListeningToSyncStatus(app: App): void {
  if (syncStatusListening.component) {
    new Notice('Already listening. Edit a note, or pause Sync in Settings -> Sync.');
    return;
  }
  const sync = app.internalPlugins.getEnabledPluginById('sync');
  const component = new Component();
  component.load();
  component.registerEvent(app.workspace.on('more-events:sync-status-changed', (status, previousStatus) => {
    new Notice(`Sync: ${previousStatus} -> ${status}`, NOTICE_DURATION_IN_MILLISECONDS);
  }));
  syncStatusListening.component = component;
  new Notice(
    sync
      ? `Listening. Sync is ${sync.getStatus()} now. Edit a note, or pause Sync in Settings -> Sync.`
      : 'Listening. The Sync core plugin is not enabled in this vault, so nothing will arrive until it is.',
    NOTICE_DURATION_IN_MILLISECONDS
  );
}

/**
 * Removes the listener {@link startListeningToSyncStatus} added.
 */
export function stopListeningToSyncStatus(): void {
  if (!syncStatusListening.component) {
    new Notice('Not listening.');
    return;
  }
  syncStatusListening.component.unload();
  syncStatusListening.component = null;
  new Notice('Stopped listening.');
}
/**
 * The subscription the mobile keyboard listen button creates, kept so the stop button can find it again.
 */
const mobileKeyboardListening: ListeningComponentHolder = { component: null };

/**
 * Announces every mobile keyboard event in a notice.
 *
 * @param app - The application.
 */
export function startListeningToMobileKeyboard(app: App): void {
  if (mobileKeyboardListening.component) {
    new Notice('Already listening. Tap into a note to raise the keyboard.');
    return;
  }
  const component = new Component();
  component.load();
  component.registerEvent(app.workspace.on('more-events:mobile-keyboard-will-show', ({ keyboardHeight }) => {
    new Notice(`Keyboard will show: ${String(keyboardHeight)} px`, NOTICE_DURATION_IN_MILLISECONDS);
  }));
  component.registerEvent(app.workspace.on('more-events:mobile-keyboard-shown', ({ hasPhysicalKeyboard, keyboardHeight }) => {
    new Notice(`Keyboard shown: ${String(keyboardHeight)} px${hasPhysicalKeyboard ? ', hardware keyboard attached' : ''}`, NOTICE_DURATION_IN_MILLISECONDS);
  }));
  component.registerEvent(app.workspace.on('more-events:mobile-keyboard-will-hide', () => {
    new Notice('Keyboard animating while up', NOTICE_DURATION_IN_MILLISECONDS);
  }));
  component.registerEvent(app.workspace.on('more-events:mobile-keyboard-hidden', () => {
    new Notice('Keyboard hidden', NOTICE_DURATION_IN_MILLISECONDS);
  }));
  mobileKeyboardListening.component = component;
  new Notice(
    Platform.isMobileApp
      ? 'Listening. Tap into a note to raise the keyboard.'
      : 'Listening. These events come from the mobile app, so nothing arrives on desktop.',
    NOTICE_DURATION_IN_MILLISECONDS
  );
}

/**
 * Removes the listener {@link startListeningToMobileKeyboard} added.
 */
export function stopListeningToMobileKeyboard(): void {
  if (!mobileKeyboardListening.component) {
    new Notice('Not listening.');
    return;
  }
  mobileKeyboardListening.component.unload();
  mobileKeyboardListening.component = null;
  new Notice('Stopped listening.');
}