import type { CanvasViewCanvas } from '@obsidian-typings/obsidian-public-latest';
import type {
  App,
  WorkspaceLeaf
} from 'obsidian';
import type { AllCanvasNodeData } from 'obsidian/canvas.d.ts';

import { MonkeyAroundComponent } from '@mnaoumov/obsidian-lib/components/monkey-around-component';
import { castTo } from '@mnaoumov/typescript-lib/object-utils';

import type {
  CanvasContentChange,
  CanvasItemChanges,
  CanvasViewport
} from '../../api.d.ts';

import {
  CANVAS_CONTENT_CHANGED_EVENT_NAME,
  CANVAS_NODE_EDITING_CHANGED_EVENT_NAME,
  CANVAS_NODE_RENDERED_EVENT_NAME,
  CANVAS_READ_ONLY_CHANGED_EVENT_NAME,
  CANVAS_SELECTION_CHANGED_EVENT_NAME,
  CANVAS_TOOLBAR_RENDERED_EVENT_NAME,
  CANVAS_VIEWPORT_CHANGED_EVENT_NAME
} from '../api/more-events-api.ts';
import { getSelection } from '../context-menus/canvas/canvas-selection.ts';

/**
 * Parameters for the {@link CanvasPatchComponent} constructor.
 */
export interface CanvasPatchComponentConstructorParams {
  /**
   * The Obsidian application instance.
   */
  readonly app: App;
}

/**
 * What the canvas file stores, as `canvas.data` holds it: `{}` until a file has been read into the canvas.
 */
interface CanvasDataSeam {
  readonly edges?: readonly CanvasItemSeam[];
  readonly nodes?: readonly CanvasItemSeam[];
}

/**
 * One node or connection, as the canvas file stores it.
 */
interface CanvasItemSeam {
  readonly id: string;
}

/**
 * The members of a node's base class (`app.js:156237` in 1.15.0, `Ur`, `:154414` in 1.15.1) the patch reads and wraps.
 */
interface CanvasNodeSeam {
  readonly canvas: CanvasSeam;
  readonly getData: () => unknown;
  readonly id: string;
  readonly initialized?: boolean;
  readonly isEditing?: boolean;
  readonly nodeEl: HTMLElement;
  readonly render: () => void;
  readonly setIsEditing: (isEditing: boolean) => void;
}

/**
 * A render pass in progress on one node: how deep the subclass and base `render` calls nest, and whether the pass
 * builds the element.
 */
interface NodeRender {
  // eslint-disable-next-line typescript-dev-toolkit/readonly-interface-members -- The nesting depth is counted up and down as the overrides call super.
  depth: number;
  readonly isFirstRender: boolean;
}

/**
 * The members of the `Canvas` class (`JP`, `app.js:153588` in 1.15.0) the patch reads and wraps.
 */
interface CanvasSeam {
  readonly addNode: (node: CanvasNodeSeam) => void;
  readonly applyHistory: (data: CanvasDataSeam) => void;
  readonly canvasEl: HTMLElement;
  readonly data: CanvasDataSeam;
  readonly isDragging?: boolean;
  readonly isHoldingSpace?: boolean;
  readonly markViewportChanged: () => void;
  readonly menu: CanvasToolbarSeam;
  readonly nodes: Map<string, CanvasNodeSeam>;
  readonly onResize: () => void;
  readonly overrideHistory: () => void;
  readonly readonly?: boolean;
  readonly requestSave: (shouldPushHistory?: boolean) => void;
  readonly selection: Set<unknown>;
  readonly setData: (data: CanvasDataSeam) => void;
  readonly setReadonly: (isReadOnly: boolean) => void;
  readonly setViewport: (x: number, y: number, zoom: number) => void;
  readonly tx: number;
  readonly ty: number;
  readonly tZoom: number;
  readonly updateSelection: (update: () => void) => void;
  readonly view: CanvasViewSeam;
  readonly viewportChanged?: boolean;
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
  readonly zoomToFitQueued?: boolean;
}

/**
 * The members of the canvas selection toolbar class (`KP`, `app.js:152600` in 1.15.0) the patch reads and wraps.
 */
interface CanvasToolbarSeam {
  readonly canvas: CanvasSeam;
  readonly menuEl: HTMLElement;
  readonly render: (shouldRebuild?: boolean) => void;
}

interface CanvasViewSeam {
  readonly canvas?: CanvasSeam;
  readonly leaf: WorkspaceLeaf;
}

/**
 * The methods that write `canvas.data`, each the only way an edit, an undo or a redo, or a read of the file reaches it.
 */
type ContentWriterName = 'applyHistory' | 'overrideHistory' | 'requestSave' | 'setData';

const CONTENT_WRITER_NAMES: readonly ContentWriterName[] = ['applyHistory', 'overrideHistory', 'requestSave', 'setData'];

/**
 * A content write in progress on one canvas: the data before it, kept as JSON by id, and how deep the writers nest.
 */
interface ContentWrite {
  readonly before: ItemSnapshot;
  // eslint-disable-next-line typescript-dev-toolkit/readonly-interface-members -- The nesting depth is counted up and down as the writers enter and leave.
  depth: number;
  readonly isLoad: boolean;
}

/**
 * How long, in milliseconds, a canvas's viewport must stay where it is before a pan or zoom counts as over. Obsidian
 * holds its own zoom animation for the same 200 ms after each wheel step (pauseAnimation, pp.js:153673 in 1.15.1).
 */
const VIEWPORT_REST_IN_MS = 200;

/**
 * Every node and every connection of a canvas's data, by id, as JSON.
 */
interface ItemSnapshot {
  readonly edges: Map<string, string>;
  readonly nodes: Map<string, string>;
}

/**
 * What the patch knows about one canvas's viewport.
 */
class ViewportWatch {
  /**
   * The viewport last announced, or the one the canvas came to rest at after opening;
ull until either.
   */
  public baseline: CanvasViewport | null = null;

  /**
   * Whether an animation-frame poll is waiting for the viewport to come to rest.
   */
  public isPolling = false;

  /**
   * Whether the viewport is being RESTORED (opened, reset or zoomed to fit for a file just read) rather than moved, so
   * the rest it reaches is the new baseline and is not announced.
   */
  public isRestoring = false;

  /**
   * When the viewport was last marked changed, by Date.now(), the clock Obsidian's own pauseAnimation uses.
   */
  public lastMoveTime = 0;
}

/**
 * Announces what happens to a canvas: its selection, its content, its read-only state, a card's editing state, the
 * selection toolbar being rebuilt, its viewport being panned or zoomed, and a card being rendered.
 *
 * **Obsidian raises none of these, and the classes involved are not exported**, so every canvas plugin that wants one
 * patches the same `Canvas` prototype today. This is that patch, once, for everybody, the way the `Menu` patch is for
 * menus. Measured in catalyst 1.15.0:
 *
 * - **Selection.** Every `select`, `deselect`, `toggleSelect`, `selectOnly`, `selectAll` and `deselectAll` goes through
 *   `updateSelection(fn)` (`app.js:154367`), which keeps the selection it started from and requests a frame, where the
 *   change is applied to the nodes and the toolbar. So the first call of a gesture keeps the selection before it, and
 *   an animation frame requested after the canvas's own compares; one gesture is one event, and a gesture that ends
 *   where it started is none.
 * - **Content.** `requestSave` (`:154118`), `overrideHistory` (`:154123`), `applyHistory` (`:154138`, undo and redo)
 *   and `setData` (`:154013`, the file read, an external change included) are the only writers of `canvas.data`, so
 *   each is wrapped, and the data before is diffed against the data after by id. A `setData` straight after `clear()`,
 *   whose data is `{}`, is the canvas LOADING a file and is not announced.
 * - **Read-only.** `setReadonly` (`:155256`), announced only for a real transition. Opening a canvas file calls it
 *   from `clear()` and then with the file's own stored state, so switching a leaf between two read-only canvases
 *   announces `false` and then `true`.
 * - **Card editing.** `setIsEditing` (`:156237`) is on the NODE base class, not the canvas, so the canvas patch cannot
 *   reach it. Its prototype is reached from the first node a canvas holds, or the first `addNode` (`:154315`) is
 *   handed, and patched there, once.
 * - **Toolbar rendered.** The toolbar's `render(force)` (`:152617`) is the only writer of its buttons: when `force` is
 *   truthy and something is selected and not being dragged, it empties `menuEl` and rebuilds them. A button added
 *   from the event therefore lasts until the next rebuild, which announces again.
 * - **Viewport** (measured in catalyst 1.15.1). Every pan and zoom (`panBy`, `panTo`, `zoomBy`, `zoomToBbox`, and through
 *   it **Zoom to fit** and **Zoom to selection**, the wheel handler's direct target writes, the pinch) ends in
 *   `markViewportChanged()` (`app.js:152822`), which requests the canvas frame. That frame animates `x`/`y`/`zoom`
 *   towards their targets and clears `viewportChanged` once they are reached (`:152906`). So the patch polls on the
 *   frames after the canvas's own until `viewportChanged` is clear, no drag (`isDragging`) or space-bar pan
 *   (`isHoldingSpace`) is held, and {@link VIEWPORT_REST_IN_MS} have passed since the last move, and then compares the
 *   viewport with the last one. `setViewport` (`:152404`), called only by `clear()` and the view state restore, and
 *   the queued zoom to fit `onResize` runs for a file just read (`:152716`), RESTORE the viewport: their rest is the
 *   new baseline, not an announcement.
 * - **Card rendered** (measured in catalyst 1.15.1). The node base class's `render()` (`Ur`, `app.js:154532`) builds
 *   the card's element on its first call (`initialize()`, guarded by `initialized`) and writes its position, size and
 *   color on every call; each kind of card overrides it and calls `super.render()` first (`:155119`, `:155209`,
 *   `:155500`, `:155900`), then brings its own content up to date. The canvas frame renders every dirty card that is
 *   attached (`:152933`), and a few callers render a card directly. So every prototype in a card's chain that owns
 *   `render` is wrapped, reached from every card an open canvas holds and every `addNode`, and the outermost call
 *   announces when it returns. Virtualization (`:153006`) re-attaches an element already built with no render, so a
 *   card scrolling back into view is not announced.
 *
 * The classes are reached from the first canvas leaf that has a canvas, so nothing is patched until one is open.
 */
export class CanvasPatchComponent extends MonkeyAroundComponent {
  private readonly app: App;
  private readonly contentWrites = new WeakMap<CanvasSeam, ContentWrite>();
  private isActive = false;
  private isCanvasPatched = false;
  private isNodePatched = false;
  private readonly nodeRenders = new WeakMap<CanvasNodeSeam, NodeRender>();
  private patchedNodeRenderPrototypes = new WeakSet<object>();
  private readonly selectionsBefore = new WeakMap<CanvasSeam, readonly unknown[]>();
  private viewportWatches = new WeakMap<CanvasSeam, ViewportWatch>();

  /**
   * Creates the component.
   *
   * @param params - The parameters.
   */
  public constructor(params: CanvasPatchComponentConstructorParams) {
    super();
    this.app = params.app;
  }

  /**
   * Patches the canvas classes once a canvas is open.
   */
  public override onload(): void {
    super.onload();
    this.isActive = true;
    this.register(() => {
      this.isActive = false;
      this.isCanvasPatched = false;
      this.isNodePatched = false;
      this.patchedNodeRenderPrototypes = new WeakSet<object>();
      this.viewportWatches = new WeakMap<CanvasSeam, ViewportWatch>();
    });

    this.app.workspace.onLayoutReady(() => {
      this.patchOpenCanvas();
      this.registerEvent(this.app.workspace.on('layout-change', this.patchOpenCanvas.bind(this)));
      this.registerEvent(this.app.workspace.on('active-leaf-change', this.patchOpenCanvas.bind(this)));
    });
  }

  private announceContentChange(canvas: CanvasSeam, before: ItemSnapshot): void {
    const after = takeSnapshot(canvas.data);
    const change: CanvasContentChange = {
      edges: diffItems(before.edges, after.edges),
      nodes: diffItems(before.nodes, after.nodes)
    };
    if (isEmptyChange(change.edges) && isEmptyChange(change.nodes)) {
      return;
    }
    this.app.workspace.trigger(CANVAS_CONTENT_CHANGED_EVENT_NAME, canvas.view.leaf, change);
  }

  private announceSelectionChange(canvas: CanvasSeam): void {
    const selectionBefore = this.selectionsBefore.get(canvas);
    this.selectionsBefore.delete(canvas);
    if (!selectionBefore || !this.isActive) {
      return;
    }
    const { selection } = canvas;
    if (selectionBefore.length === selection.size && selectionBefore.every((item) => selection.has(item))) {
      return;
    }
    this.app.workspace.trigger(CANVAS_SELECTION_CHANGED_EVENT_NAME, canvas.view.leaf, getSelection(castTo<CanvasViewCanvas>(canvas)));
  }

  private getViewportWatch(canvas: CanvasSeam): ViewportWatch {
    let watch = this.viewportWatches.get(canvas);
    if (!watch) {
      watch = new ViewportWatch();
      this.viewportWatches.set(canvas, watch);
    }
    return watch;
  }

  private patchCanvas(canvas: CanvasSeam): void {
    this.isCanvasPatched = true;
    const canvasPrototype = castTo<CanvasSeam>(Object.getPrototypeOf(canvas));

    this.registerMethodPatch({
      $object: canvasPrototype,
      methodName: 'updateSelection',
      patchHandler: ({ fallback, originalThis }) => {
        const isGestureStart = !this.selectionsBefore.has(originalThis);
        if (isGestureStart) {
          this.selectionsBefore.set(originalThis, [...originalThis.selection]);
        }
        fallback();
        if (isGestureStart) {
          // Requested after the canvas's own frame, which applies the change, so it runs after it in the same frame.
          originalThis.canvasEl.win.requestAnimationFrame(() => {
            this.announceSelectionChange(originalThis);
          });
        }
      }
    });

    for (const methodName of CONTENT_WRITER_NAMES) {
      this.registerMethodPatch({
        $object: canvasPrototype,
        methodName,
        patchHandler: ({ fallback, originalThis }) => {
          this.writeContent(originalThis, methodName, fallback);
        }
      });
    }

    this.registerMethodPatch({
      $object: canvasPrototype,
      methodName: 'setReadonly',
      patchHandler: ({ fallback, originalThis }) => {
        const wasReadOnly = !!originalThis.readonly;
        fallback();
        const isReadOnly = !!originalThis.readonly;
        if (wasReadOnly !== isReadOnly) {
          this.app.workspace.trigger(CANVAS_READ_ONLY_CHANGED_EVENT_NAME, originalThis.view.leaf, isReadOnly);
        }
      }
    });

    this.registerMethodPatch({
      $object: canvasPrototype,
      methodName: 'addNode',
      patchHandler: ({ fallback, originalArguments: [node] }) => {
        fallback();
        this.patchNode(node);
      }
    });

    this.registerMethodPatch({
      $object: castTo<CanvasToolbarSeam>(Object.getPrototypeOf(canvas.menu)),
      methodName: 'render',
      patchHandler: ({ fallback, originalArguments: [shouldRebuild], originalThis }) => {
        fallback();
        if (!shouldRebuild || originalThis.menuEl.childElementCount === 0) {
          return;
        }
        const toolbarCanvas = originalThis.canvas;
        this.app.workspace.trigger(
          CANVAS_TOOLBAR_RENDERED_EVENT_NAME,
          toolbarCanvas.view.leaf,
          originalThis.menuEl,
          getSelection(castTo<CanvasViewCanvas>(toolbarCanvas))
        );
      }
    });

    this.registerMethodPatch({
      $object: canvasPrototype,
      methodName: 'markViewportChanged',
      patchHandler: ({ fallback, originalThis }) => {
        fallback();
        this.getViewportWatch(originalThis).lastMoveTime = Date.now();
        this.pollViewport(originalThis);
      }
    });

    this.registerMethodPatch({
      $object: canvasPrototype,
      methodName: 'setViewport',
      patchHandler: ({ fallback, originalThis }) => {
        fallback();
        this.getViewportWatch(originalThis).isRestoring = true;
        this.pollViewport(originalThis);
      }
    });

    this.registerMethodPatch({
      $object: canvasPrototype,
      methodName: 'onResize',
      patchHandler: ({ fallback, originalThis }) => {
        const wasZoomToFitQueued = isZoomToFitQueued(originalThis);
        fallback();
        // Read again through a call: `onResize` clears the flag when it runs the queued zoom to fit.
        if (!wasZoomToFitQueued || isZoomToFitQueued(originalThis)) {
          return;
        }

        this.getViewportWatch(originalThis).isRestoring = true;
        this.pollViewport(originalThis);
      }
    });

    for (const leaf of this.app.workspace.getLeavesOfType('canvas')) {
      const openCanvas = castTo<Partial<CanvasViewSeam>>(leaf.view).canvas;
      if (!openCanvas) {
        continue;
      }

      // Each kind of card is its own class, so every card already open is a chance to meet one.
      for (const node of openCanvas.nodes.values()) {
        this.patchNode(node);
      }

      // The canvases already open have opened: where each one is looking now is where its first gesture starts from.
      const watch = this.getViewportWatch(openCanvas);
      if (openCanvas.viewportChanged) {
        watch.isRestoring = true;
        this.pollViewport(openCanvas);
      } else {
        watch.baseline = readViewport(openCanvas);
      }
    }
  }

  private announceNodeRendered(node: CanvasNodeSeam, isFirstRender: boolean): void {
    const { canvas } = node;
    // The temporary node a connection is dragged to is rendered too, but no canvas holds it.
    if (!this.isActive || canvas.nodes.get(node.id) !== node) {
      return;
    }
    this.app.workspace.trigger(
      CANVAS_NODE_RENDERED_EVENT_NAME,
      canvas.view.leaf,
      castTo<AllCanvasNodeData>(node.getData()),
      node.nodeEl,
      isFirstRender
    );
  }

  private patchNode(node: CanvasNodeSeam): void {
    // The node subclasses (text, file, link, group) inherit the method; patch the class that declares it.
    const nodePrototypes: CanvasNodeSeam[] = [];
    let nodePrototype = castTo<CanvasNodeSeam | null>(Object.getPrototypeOf(node));
    while (nodePrototype) {
      nodePrototypes.push(nodePrototype);
      if (Object.hasOwn(nodePrototype, 'setIsEditing')) {
        break;
      }
      nodePrototype = castTo<CanvasNodeSeam | null>(Object.getPrototypeOf(nodePrototype));
    }
    if (!nodePrototype) {
      return;
    }

    this.patchNodeRender(nodePrototypes);

    if (this.isNodePatched) {
      return;
    }
    this.isNodePatched = true;

    this.registerMethodPatch({
      $object: nodePrototype,
      methodName: 'setIsEditing',
      patchHandler: ({ fallback, originalThis }) => {
        const wasEditing = !!originalThis.isEditing;
        fallback();
        const isEditing = !!originalThis.isEditing;
        if (wasEditing !== isEditing) {
          this.app.workspace.trigger(CANVAS_NODE_EDITING_CHANGED_EVENT_NAME, originalThis.canvas.view.leaf, originalThis.id, isEditing);
        }
      }
    });
  }

  private patchNodeRender(nodePrototypes: readonly CanvasNodeSeam[]): void {
    // Every kind of card overrides `render` and calls `super.render()` first, so the pass is over only when the
    // outermost of the nested calls returns.
    for (const nodePrototype of nodePrototypes) {
      if (!Object.hasOwn(nodePrototype, 'render') || this.patchedNodeRenderPrototypes.has(nodePrototype)) {
        continue;
      }
      this.patchedNodeRenderPrototypes.add(nodePrototype);
      this.registerMethodPatch({
        $object: nodePrototype,
        methodName: 'render',
        patchHandler: ({ fallback, originalThis }) => {
          let nodeRender = this.nodeRenders.get(originalThis);
          if (nodeRender) {
            nodeRender.depth++;
          } else {
            nodeRender = { depth: 1, isFirstRender: !originalThis.initialized };
            this.nodeRenders.set(originalThis, nodeRender);
          }

          try {
            fallback();
          } finally {
            nodeRender.depth--;
            if (nodeRender.depth === 0) {
              this.nodeRenders.delete(originalThis);
            }
          }

          if (nodeRender.depth === 0) {
            this.announceNodeRendered(originalThis, nodeRender.isFirstRender);
          }
        }
      });
    }
  }

  private patchOpenCanvas(): void {
    if (this.isCanvasPatched) {
      return;
    }
    for (const leaf of this.app.workspace.getLeavesOfType('canvas')) {
      // A deferred leaf has no canvas yet.
      const canvas = castTo<Partial<CanvasViewSeam>>(leaf.view).canvas;
      if (canvas) {
        this.patchCanvas(canvas);
        return;
      }
    }
  }

  private pollViewport(canvas: CanvasSeam): void {
    const watch = this.getViewportWatch(canvas);
    if (watch.isPolling) {
      return;
    }
    watch.isPolling = true;

    const poll = (): void => {
      if (!this.isActive || this.viewportWatches.get(canvas) !== watch) {
        watch.isPolling = false;
        return;
      }
      if (!canvas.canvasEl.isConnected) {
        // A canvas out of the DOM draws no frame, and a closed one never will again, so stop; a restore in progress
        // still lands where it was aimed.
        watch.isPolling = false;
        if (watch.isRestoring) {
          watch.isRestoring = false;
          watch.baseline = { x: canvas.tx, y: canvas.ty, zoom: canvas.tZoom };
        }
        return;
      }
      const isMoving = !!canvas.viewportChanged || !!canvas.isDragging || !!canvas.isHoldingSpace
        || Date.now() - watch.lastMoveTime < VIEWPORT_REST_IN_MS;
      if (isMoving) {
        canvas.canvasEl.win.requestAnimationFrame(poll);
        return;
      }
      watch.isPolling = false;
      this.settleViewport(canvas, watch);
    };

    // Requested after the canvas's own frame, which moves the viewport, so it runs after it in the same frame.
    canvas.canvasEl.win.requestAnimationFrame(poll);
  }

  private settleViewport(canvas: CanvasSeam, watch: ViewportWatch): void {
    const viewport = readViewport(canvas);
    const { baseline } = watch;
    if (watch.isRestoring || !baseline) {
      watch.isRestoring = false;
      watch.baseline = viewport;
      return;
    }
    if (baseline.x === viewport.x && baseline.y === viewport.y && baseline.zoom === viewport.zoom) {
      return;
    }
    watch.baseline = viewport;
    this.app.workspace.trigger(CANVAS_VIEWPORT_CHANGED_EVENT_NAME, canvas.view.leaf, { ...viewport });
  }

  private writeContent(canvas: CanvasSeam, methodName: ContentWriterName, fallback: () => void): void {
    let write = this.contentWrites.get(canvas);
    if (write) {
      write.depth++;
    } else {
      write = {
        before: takeSnapshot(canvas.data),
        depth: 1,
        // `clear()` leaves `{}`, so a read of the file into it is the canvas loading, not its content changing.
        isLoad: methodName === 'setData' && !Array.isArray(canvas.data.nodes)
      };
      this.contentWrites.set(canvas, write);
    }

    try {
      fallback();
    } finally {
      write.depth--;
      if (write.depth === 0) {
        this.contentWrites.delete(canvas);
      }
    }

    if (write.depth === 0 && !write.isLoad && this.isActive) {
      this.announceContentChange(canvas, write.before);
    }
  }
}

function diffItems(before: Map<string, string>, after: Map<string, string>): CanvasItemChanges {
  const added: string[] = [];
  const changed: string[] = [];
  const removed: string[] = [];
  for (const [id, json] of after) {
    const jsonBefore = before.get(id);
    if (jsonBefore === undefined) {
      added.push(id);
    } else if (jsonBefore !== json) {
      changed.push(id);
    }
  }
  for (const id of before.keys()) {
    if (!after.has(id)) {
      removed.push(id);
    }
  }
  return { added, changed, removed };
}

function isEmptyChange(changes: CanvasItemChanges): boolean {
  return changes.added.length === 0 && changes.changed.length === 0 && changes.removed.length === 0;
}

function isZoomToFitQueued(canvas: CanvasSeam): boolean {
  return !!canvas.zoomToFitQueued;
}

function readViewport(canvas: CanvasSeam): CanvasViewport {
  return { x: canvas.x, y: canvas.y, zoom: canvas.zoom };
}

function snapshotItems(items: readonly CanvasItemSeam[] | undefined): Map<string, string> {
  const snapshot = new Map<string, string>();
  for (const item of Array.isArray(items) ? items : []) {
    snapshot.set(item.id, toCanonicalJson(item));
  }
  return snapshot;
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sortKeys(item));
  }
  return typeof value !== 'object' || value === null ? value : Object.fromEntries(
    Object.entries(value)
      .sort(([key1], [key2]) => key1.localeCompare(key2))
      .map(([key, nestedValue]) => [key, sortKeys(nestedValue)])
  );
}

function takeSnapshot(data: CanvasDataSeam): ItemSnapshot {
  return {
    edges: snapshotItems(data.edges),
    nodes: snapshotItems(data.nodes)
  };
}

/**
 * Writes a node or a connection as JSON with the keys of every object sorted, so two copies that differ only in key
 * order compare equal. They do in practice: the file holds its nodes as whoever wrote it ordered the keys, while the
 * canvas's own `getData()` orders them its own way, so without this the first save after opening a file would report
 * every node as changed (measured in the real app, 2026-11-01).
 *
 * @param item - The node or the connection.
 * @returns The JSON.
 */
function toCanonicalJson(item: CanvasItemSeam): string {
  return JSON.stringify(castTo<CanvasItemSeam>(sortKeys(item)));
}
