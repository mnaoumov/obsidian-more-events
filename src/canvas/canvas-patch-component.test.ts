import type {
  App as AppOriginal,
  WorkspaceLeaf
} from 'obsidian';

import { castTo } from '@mnaoumov/typescript-lib/object-utils';
import { App } from 'obsidian-test-mocks/obsidian';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  CANVAS_CONTENT_CHANGED_EVENT_NAME,
  CANVAS_NODE_EDITING_CHANGED_EVENT_NAME,
  CANVAS_NODE_RENDERED_EVENT_NAME,
  CANVAS_READ_ONLY_CHANGED_EVENT_NAME,
  CANVAS_SELECTION_CHANGED_EVENT_NAME,
  CANVAS_TOOLBAR_RENDERED_EVENT_NAME,
  CANVAS_VIEWPORT_CHANGED_EVENT_NAME
} from '../api/more-events-api.ts';
import { CanvasPatchComponent } from './canvas-patch-component.ts';

interface FakeCanvasView {
  readonly canvas: FakeCanvas;
  readonly leaf: WorkspaceLeaf;
}

interface FakeData {
  readonly edges?: readonly FakeItemData[];
  readonly nodes?: readonly FakeItemData[];
}

interface FakeItemData {
  readonly id: string;
  readonly x?: number;
}

class FakeCanvas {
  public readonly animationFrames: (() => void)[] = [];
  public readonly canvasEl = {
    isConnected: true,
    win: {
      requestAnimationFrame: (callback: () => void): number => {
        this.animationFrames.push(callback);
        return this.animationFrames.length;
      }
    }
  };

  public data: FakeData = {};
  public readonly edges = new Map<string>();
  public isDragging = false;
  public isHoldingSpace = false;
  public readonly menu: FakeToolbar;
  public readonly nodes = new Map<string, FakeNode>();
  public readonly = false;
  public readonly selection = new Set<unknown>();
  public tx = 0;
  public ty = 0;
  public tZoom = 0;
  public readonly view: FakeCanvasView;
  public viewportChanged = false;
  public x = 0;
  public y = 0;
  public zoom = 0;
  public zoomToFitQueued = false;

  public constructor(leaf: WorkspaceLeaf) {
    this.view = { canvas: this, leaf };
    this.menu = new FakeToolbar(this);
  }

  public addNode(node: FakeNode): void {
    this.nodes.set(node.id, node);
  }

  public applyHistory(data: FakeData): void {
    this.data = data;
  }

  public clear(): void {
    this.data = {};
  }

  /**
   * What the canvas's own frame does once the viewport has reached its targets.
   */
  public finishViewportAnimation(): void {
    this.x = this.tx;
    this.y = this.ty;
    this.zoom = this.tZoom;
    this.viewportChanged = false;
  }

  public markViewportChanged(): void {
    this.viewportChanged = true;
  }

  public onResize(): void {
    if (!this.zoomToFitQueued) {
      return;
    }

    this.zoomToFitQueued = false;
    this.tZoom = -1;
    this.markViewportChanged();
  }

  public overrideHistory(): void {
    this.data = this.getData();
  }

  public panBy(dx: number, dy: number): void {
    this.x += dx;
    this.y += dy;
    this.tx = this.x;
    this.ty = this.y;
    this.markViewportChanged();
  }

  public requestSave(): void {
    this.data = this.getData();
  }

  public runAnimationFrames(): void {
    for (const callback of this.animationFrames.splice(0)) {
      callback();
    }
  }

  public setData(data: FakeData): void {
    this.data = data;
  }

  public setReadonly(isReadOnly: boolean): void {
    this.readonly = isReadOnly;
  }

  public setViewport(x: number, y: number, zoom: number): void {
    if (x === this.x && y === this.y && zoom === this.zoom) {
      return;
    }
    this.x = x;
    this.tx = x;
    this.y = y;
    this.ty = y;
    this.zoom = zoom;
    this.tZoom = zoom;
    this.markViewportChanged();
  }

  public updateSelection(update: () => void): void {
    update();
  }

  public zoomBy(delta: number): void {
    this.tZoom += delta;
    this.markViewportChanged();
  }

  private getData(): FakeData {
    return { edges: [], nodes: Array.from(this.nodes.values(), (node) => node.getData()) };
  }
}

/*
 * Stand-ins for Obsidian's unexported canvas classes, with the members the patch reads. Each test builds its own
 * canvas, but the classes are shared, so a patch left behind by one test would show in the next; `afterEach` unloads
 * the component, which removes them.
 */
class FakeNode {
  public initialized = false;
  public isEditing = false;
  public readonly nodeEl = castTo<HTMLElement>({ className: 'canvas-node' });
  public renderError: Error | null = null;
  public x = 0;

  public constructor(public readonly canvas: FakeCanvas, public readonly id: string) {}

  public getData(): FakeItemData {
    return { id: this.id, x: this.x };
  }

  public render(): void {
    if (this.renderError) {
      throw this.renderError;
    }
    this.initialized = true;
  }

  public setIsEditing(isEditing: boolean): void {
    this.isEditing = isEditing;
  }
}

class FakeGroupNode extends FakeNode {}

class FakeTextNode extends FakeNode {
  public renderedText = '';
  public text = '';

  public override render(): void {
    super.render();
    this.renderedText = this.text;
  }
}

class FakeToolbar {
  public readonly menuEl = { childElementCount: 0 };

  public constructor(public readonly canvas: FakeCanvas) {}

  public render(shouldRebuild?: boolean): void {
    if (!shouldRebuild) {
      return;
    }
    this.menuEl.childElementCount = this.canvas.selection.size === 0 ? 0 : 3;
  }
}

describe('CanvasPatchComponent', () => {
  let app: AppOriginal;
  let canvas: FakeCanvas;
  let component: CanvasPatchComponent;
  let leaf: WorkspaceLeaf;
  let leaves: WorkspaceLeaf[];
  let triggered: unknown[][];

  beforeEach(() => {
    const mockApp = App.createConfigured__();
    mockApp.workspace.setLayoutReady__();
    app = castTo<AppOriginal>(mockApp);
    leaf = castTo<WorkspaceLeaf>({});
    canvas = useCanvas(new FakeCanvas(leaf));
    leaves = [leaf];
    vi.spyOn(app.workspace, 'getLeavesOfType').mockImplementation((viewType) => viewType === 'canvas' ? leaves : []);
    triggered = [];
    const originalTrigger = app.workspace.trigger.bind(app.workspace);
    vi.spyOn(app.workspace, 'trigger').mockImplementation((name: string, ...data: unknown[]) => {
      if (name.startsWith('more-events:')) {
        triggered.push([name, ...data]);
      }
      originalTrigger(name, ...data);
    });
    component = new CanvasPatchComponent({ app });
  });

  afterEach(() => {
    component.unload();
  });

  describe('installing the patch', () => {
    it('should patch nothing while no canvas is open', () => {
      leaves = [];
      const originalUpdateSelection = FakeCanvas.prototype.updateSelection;
      component.load();

      expect(FakeCanvas.prototype.updateSelection).toBe(originalUpdateSelection);
    });

    it('should patch once a canvas leaf opens', () => {
      leaves = [];
      component.load();
      leaves = [leaf];
      app.workspace.trigger('layout-change');

      selectNode(canvas, addNode(canvas, 'n1'));

      expect(triggered.map(([name]) => name)).toEqual([CANVAS_SELECTION_CHANGED_EVENT_NAME]);
    });

    it('should patch only once however often the layout changes', () => {
      component.load();
      app.workspace.trigger('layout-change');
      app.workspace.trigger('active-leaf-change', leaf);

      canvas.setReadonly(true);

      expect(triggered).toEqual([[CANVAS_READ_ONLY_CHANGED_EVENT_NAME, leaf, true]]);
    });

    it('should patch again when loaded again after an unload', () => {
      component.load();
      component.unload();
      component.load();

      canvas.setReadonly(true);

      expect(triggered).toEqual([[CANVAS_READ_ONLY_CHANGED_EVENT_NAME, leaf, true]]);
    });

    it('should skip a deferred leaf with no canvas', () => {
      const deferredLeaf = castTo<WorkspaceLeaf>({ view: {} });
      leaves = [deferredLeaf, leaf];
      component.load();

      selectNode(canvas, addNode(canvas, 'n1'));

      expect(triggered).toHaveLength(1);
    });

    it('should restore every method on unload', () => {
      const originalRender = FakeToolbar.prototype.render;
      const originalNodeRender = FakeNode.prototype.render;
      const originalTextNodeRender = FakeTextNode.prototype.render;
      const originalSetIsEditing = FakeNode.prototype.setIsEditing;
      const originalSetReadonly = FakeCanvas.prototype.setReadonly;
      canvas.addNode(new FakeTextNode(canvas, 'n1'));
      component.load();
      component.unload();

      expect(FakeToolbar.prototype.render).toBe(originalRender);
      expect(FakeNode.prototype.render).toBe(originalNodeRender);
      expect(FakeTextNode.prototype.render).toBe(originalTextNodeRender);
      expect(FakeNode.prototype.setIsEditing).toBe(originalSetIsEditing);
      expect(FakeCanvas.prototype.setReadonly).toBe(originalSetReadonly);
    });
  });

  describe('selection', () => {
    it('should announce one change per gesture, after the frame', () => {
      component.load();
      const first = addNode(canvas, 'n1');
      const second = addNode(canvas, 'n2');

      canvas.updateSelection(() => {
        canvas.selection.add(first);
      });
      canvas.updateSelection(() => {
        canvas.selection.add(second);
      });
      expect(triggered).toEqual([]);

      canvas.runAnimationFrames();

      expect(triggered).toEqual([
        [CANVAS_SELECTION_CHANGED_EVENT_NAME, leaf, { edges: [], nodes: [{ id: 'n1', x: 0 }, { id: 'n2', x: 0 }] }]
      ]);
    });

    it('should announce nothing for a gesture that ends where it started', () => {
      component.load();
      const node = addNode(canvas, 'n1');

      canvas.updateSelection(() => {
        canvas.selection.add(node);
      });
      canvas.updateSelection(() => {
        canvas.selection.delete(node);
      });
      canvas.runAnimationFrames();

      expect(triggered).toEqual([]);
    });

    it('should announce a swap of one item for another', () => {
      component.load();
      const first = addNode(canvas, 'n1');
      const second = addNode(canvas, 'n2');
      selectNode(canvas, first);
      triggered.length = 0;

      canvas.updateSelection(() => {
        canvas.selection.clear();
        canvas.selection.add(second);
      });
      canvas.runAnimationFrames();

      expect(triggered).toEqual([[CANVAS_SELECTION_CHANGED_EVENT_NAME, leaf, { edges: [], nodes: [{ id: 'n2', x: 0 }] }]]);
    });

    it('should announce nothing once unloaded before the frame', () => {
      component.load();
      const node = addNode(canvas, 'n1');

      canvas.updateSelection(() => {
        canvas.selection.add(node);
      });
      component.unload();
      canvas.runAnimationFrames();

      expect(triggered).toEqual([]);
    });
  });

  describe('content', () => {
    it('should announce the added, changed and removed ids of an edit', () => {
      canvas.data = { edges: [{ id: 'e1' }], nodes: [{ id: 'n1', x: 0 }, { id: 'n2', x: 0 }] };
      component.load();

      canvas.setData({ edges: [{ id: 'e2' }], nodes: [{ id: 'n1', x: 10 }, { id: 'n3', x: 0 }] });

      expect(triggered).toEqual([
        [
          CANVAS_CONTENT_CHANGED_EVENT_NAME,
          leaf,
          {
            edges: { added: ['e2'], changed: [], removed: ['e1'] },
            nodes: { added: ['n3'], changed: ['n1'], removed: ['n2'] }
          }
        ]
      ]);
    });

    it('should announce a save, an undo and an overridden history', () => {
      component.load();
      const node = addNode(canvas, 'n1');

      canvas.requestSave();
      node.x = 5;
      canvas.overrideHistory();
      canvas.applyHistory({ nodes: [] });

      expect(triggered.map(([, , change]) => change)).toEqual([
        { edges: { added: [], changed: [], removed: [] }, nodes: { added: ['n1'], changed: [], removed: [] } },
        { edges: { added: [], changed: [], removed: [] }, nodes: { added: [], changed: ['n1'], removed: [] } },
        { edges: { added: [], changed: [], removed: [] }, nodes: { added: [], changed: [], removed: ['n1'] } }
      ]);
    });

    it('should not take a node whose keys the save reordered for a changed one', () => {
      canvas.data = { edges: [{ id: 'e1' }], nodes: [castTo<FakeItemData>({ id: 'n1', nested: { a: [2, 1], b: 1 }, x: 0 })] };
      component.load();

      canvas.setData({ edges: [{ id: 'e1' }], nodes: [castTo<FakeItemData>({ id: 'n1', nested: { a: [2, 1], b: 1 }, x: 0 })] });

      expect(triggered).toEqual([]);
    });

    it('should not announce a save that changed nothing', () => {
      component.load();
      addNode(canvas, 'n1');
      canvas.requestSave();
      triggered.length = 0;

      canvas.requestSave();

      expect(triggered).toEqual([]);
    });

    it('should not announce the canvas loading its file', () => {
      component.load();

      canvas.clear();
      canvas.setData({ nodes: [{ id: 'n1' }] });

      expect(triggered).toEqual([]);
    });

    it('should announce once for nested writers', () => {
      class NestingCanvas extends FakeCanvas {
        public override applyHistory(data: FakeData): void {
          super.applyHistory(data);
          this.requestSave();
        }
      }
      const nestingCanvas = useCanvas(new NestingCanvas(leaf));
      component.load();
      addNode(nestingCanvas, 'n1');

      nestingCanvas.applyHistory({ nodes: [] });

      expect(triggered).toEqual([
        [
          CANVAS_CONTENT_CHANGED_EVENT_NAME,
          leaf,
          { edges: { added: [], changed: [], removed: [] }, nodes: { added: ['n1'], changed: [], removed: [] } }
        ]
      ]);
    });

    it('should pass a writer\'s error on and announce nothing', () => {
      const error = new Error('failed');
      class ThrowingCanvas extends FakeCanvas {
        public override setData(data: FakeData): void {
          super.setData(data);
          throw error;
        }
      }
      const throwingCanvas = useCanvas(new ThrowingCanvas(leaf));
      throwingCanvas.data = { nodes: [] };
      component.load();

      expect(() => {
        throwingCanvas.setData({ nodes: [{ id: 'n1' }] });
      }).toThrow(error);
      throwingCanvas.setReadonly(true);
      expect(triggered).toEqual([[CANVAS_READ_ONLY_CHANGED_EVENT_NAME, leaf, true]]);
    });
  });
  describe('read-only', () => {
    it('should announce a real transition only', () => {
      component.load();

      canvas.setReadonly(false);
      canvas.setReadonly(true);
      canvas.setReadonly(true);
      canvas.setReadonly(false);

      expect(triggered).toEqual([
        [CANVAS_READ_ONLY_CHANGED_EVENT_NAME, leaf, true],
        [CANVAS_READ_ONLY_CHANGED_EVENT_NAME, leaf, false]
      ]);
    });
  });

  describe('card editing', () => {
    it('should reach the node class from a node the canvas already holds', () => {
      const node = new FakeTextNode(canvas, 'n1');
      canvas.addNode(node);
      component.load();

      node.setIsEditing(true);
      node.setIsEditing(true);
      node.setIsEditing(false);

      expect(triggered).toEqual([
        [CANVAS_NODE_EDITING_CHANGED_EVENT_NAME, leaf, 'n1', true],
        [CANVAS_NODE_EDITING_CHANGED_EVENT_NAME, leaf, 'n1', false]
      ]);
    });

    it('should reach the node class from the first node added to an empty canvas', () => {
      component.load();
      const node = addNode(canvas, 'n1');

      node.setIsEditing(true);

      expect(triggered).toEqual([[CANVAS_NODE_EDITING_CHANGED_EVENT_NAME, leaf, 'n1', true]]);
    });

    it('should patch nothing on a node whose class declares no setIsEditing', () => {
      component.load();
      const bareNode = castTo<FakeNode>(Object.create(null));

      expect(() => {
        canvas.addNode(bareNode);
      }).not.toThrow();
    });
  });

  describe('toolbar', () => {
    it('should announce a rebuild with buttons, with the toolbar and the selection', () => {
      component.load();
      const node = addNode(canvas, 'n1');
      canvas.selection.add(node);

      canvas.menu.render(true);

      expect(triggered).toEqual([
        [CANVAS_TOOLBAR_RENDERED_EVENT_NAME, leaf, canvas.menu.menuEl, { edges: [], nodes: [{ id: 'n1', x: 0 }] }]
      ]);
    });

    it('should not announce a render that rebuilt nothing', () => {
      component.load();
      canvas.selection.add(addNode(canvas, 'n1'));

      canvas.menu.render(false);
      canvas.selection.clear();
      canvas.menu.render(true);

      expect(triggered).toEqual([]);
    });
  });

  describe('card rendered', () => {
    function renderEvents(): unknown[][] {
      return triggered.filter(([name]) => name === CANVAS_NODE_RENDERED_EVENT_NAME);
    }

    it('should announce each pass once, after the card kind\'s own work, with the first pass marked', () => {
      const node = new FakeTextNode(canvas, 'n1');
      canvas.addNode(node);
      component.load();
      const textsAtEvent: string[] = [];
      app.workspace.on(CANVAS_NODE_RENDERED_EVENT_NAME, () => {
        textsAtEvent.push(node.renderedText);
      });

      node.text = 'one';
      node.render();
      node.x = 5;
      node.text = 'two';
      node.render();

      expect(renderEvents()).toEqual([
        [CANVAS_NODE_RENDERED_EVENT_NAME, leaf, { id: 'n1', x: 0 }, node.nodeEl, true],
        [CANVAS_NODE_RENDERED_EVENT_NAME, leaf, { id: 'n1', x: 5 }, node.nodeEl, false]
      ]);
      expect(textsAtEvent).toEqual(['one', 'two']);
    });

    it('should reach a card kind first met through addNode', () => {
      canvas.addNode(new FakeTextNode(canvas, 'n1'));
      component.load();
      const group = new FakeGroupNode(canvas, 'g1');
      canvas.addNode(group);

      group.render();

      expect(renderEvents()).toEqual([[CANVAS_NODE_RENDERED_EVENT_NAME, leaf, { id: 'g1', x: 0 }, group.nodeEl, true]]);
    });

    it('should not announce a node the canvas does not hold', () => {
      canvas.addNode(new FakeTextNode(canvas, 'n1'));
      component.load();

      new FakeTextNode(canvas, 'dummy').render();

      expect(renderEvents()).toEqual([]);
    });

    it('should pass a render error on, announce nothing, and announce the next pass', () => {
      const node = addNode(canvas, 'n1');
      component.load();
      node.renderError = new Error('render failed');

      expect(() => {
        node.render();
      }).toThrow('render failed');
      node.renderError = null;
      node.render();

      expect(renderEvents()).toEqual([[CANVAS_NODE_RENDERED_EVENT_NAME, leaf, { id: 'n1', x: 0 }, node.nodeEl, true]]);
    });

    it('should announce nothing once unloaded', () => {
      const node = addNode(canvas, 'n1');
      component.load();
      component.unload();

      node.render();

      expect(renderEvents()).toEqual([]);
    });
  });

  describe('viewport', () => {
    let now: number;

    beforeEach(() => {
      now = 1000;
      vi.spyOn(Date, 'now').mockImplementation(() => now);
    });

    function rest(): void {
      now += 250;
      canvas.finishViewportAnimation();
      canvas.runAnimationFrames();
    }

    function viewportEvents(): unknown[][] {
      return triggered.filter(([name]) => name === CANVAS_VIEWPORT_CHANGED_EVENT_NAME);
    }

    it('should announce a pan once the viewport has come to rest', () => {
      component.load();

      canvas.panBy(10, 20);
      canvas.runAnimationFrames();
      expect(viewportEvents()).toEqual([]);

      rest();

      expect(triggered).toEqual([[CANVAS_VIEWPORT_CHANGED_EVENT_NAME, leaf, { x: 10, y: 20, zoom: 0 }]]);
    });

    it('should announce one gesture made of many moves once', () => {
      component.load();

      for (let step = 0; step < 5; step++) {
        canvas.panBy(1, 0);
        now += 16;
        canvas.finishViewportAnimation();
        canvas.runAnimationFrames();
      }
      rest();

      expect(viewportEvents()).toEqual([[CANVAS_VIEWPORT_CHANGED_EVENT_NAME, leaf, { x: 5, y: 0, zoom: 0 }]]);
    });

    it('should wait while the zoom animates, and announce where it lands', () => {
      component.load();

      canvas.zoomBy(1);
      now += 1000;
      canvas.runAnimationFrames();
      expect(viewportEvents()).toEqual([]);

      rest();

      expect(viewportEvents()).toEqual([[CANVAS_VIEWPORT_CHANGED_EVENT_NAME, leaf, { x: 0, y: 0, zoom: 1 }]]);
    });

    it('should wait while a drag or a space-bar pan is held', () => {
      component.load();
      canvas.isDragging = true;

      canvas.panBy(5, 0);
      rest();
      expect(viewportEvents()).toEqual([]);

      canvas.isDragging = false;
      canvas.isHoldingSpace = true;
      rest();
      expect(viewportEvents()).toEqual([]);

      canvas.isHoldingSpace = false;
      rest();
      expect(viewportEvents()).toEqual([[CANVAS_VIEWPORT_CHANGED_EVENT_NAME, leaf, { x: 5, y: 0, zoom: 0 }]]);
    });

    it('should not announce a gesture that ends where it started', () => {
      component.load();

      canvas.panBy(5, 0);
      canvas.runAnimationFrames();
      canvas.panBy(-5, 0);
      rest();

      expect(viewportEvents()).toEqual([]);
    });

    it('should not announce a restored viewport, and announce the next pan from it', () => {
      component.load();

      canvas.setViewport(100, 200, -1);
      rest();
      expect(viewportEvents()).toEqual([]);

      canvas.panBy(1, 1);
      rest();
      expect(viewportEvents()).toEqual([[CANVAS_VIEWPORT_CHANGED_EVENT_NAME, leaf, { x: 101, y: 201, zoom: -1 }]]);
    });

    it('should not announce the zoom to fit queued for a file just read', () => {
      component.load();
      canvas.zoomToFitQueued = true;

      canvas.onResize();
      rest();
      canvas.onResize();
      rest();

      expect(viewportEvents()).toEqual([]);
    });

    it('should take a canvas still animating when patched as opening', () => {
      canvas.viewportChanged = true;
      canvas.tZoom = 2;
      component.load();

      rest();
      expect(viewportEvents()).toEqual([]);

      canvas.panBy(3, 0);
      rest();
      expect(viewportEvents()).toEqual([[CANVAS_VIEWPORT_CHANGED_EVENT_NAME, leaf, { x: 3, y: 0, zoom: 2 }]]);
    });

    it('should take a canvas whose first gesture comes before any baseline as opening', () => {
      leaves = [];
      component.load();
      leaves = [leaf];
      app.workspace.trigger('layout-change');
      // Patched now, with a baseline; a second canvas of the same class opened later has none until it rests.
      const otherLeaf = castTo<WorkspaceLeaf>({});
      const otherCanvas = useCanvas(new FakeCanvas(otherLeaf));

      otherCanvas.panBy(4, 0);
      now += 250;
      otherCanvas.finishViewportAnimation();
      otherCanvas.runAnimationFrames();

      expect(viewportEvents()).toEqual([]);
    });

    it('should stop polling a canvas taken out of the DOM, landing a restore where it was aimed', () => {
      component.load();

      canvas.setViewport(50, 0, 0);
      canvas.panBy(1, 0);
      canvas.canvasEl.isConnected = false;
      canvas.runAnimationFrames();
      expect(canvas.animationFrames).toEqual([]);

      canvas.canvasEl.isConnected = true;
      canvas.panBy(1, 0);
      rest();
      expect(viewportEvents()).toEqual([[CANVAS_VIEWPORT_CHANGED_EVENT_NAME, leaf, { x: 52, y: 0, zoom: 0 }]]);
    });

    it('should stop polling a canvas taken out of the DOM mid-gesture, keeping its baseline', () => {
      component.load();

      canvas.panBy(1, 0);
      canvas.canvasEl.isConnected = false;
      canvas.runAnimationFrames();
      canvas.canvasEl.isConnected = true;
      canvas.panBy(1, 0);
      rest();

      expect(viewportEvents()).toEqual([[CANVAS_VIEWPORT_CHANGED_EVENT_NAME, leaf, { x: 2, y: 0, zoom: 0 }]]);
    });

    it('should hand each listener a copy the next announcement does not depend on', () => {
      component.load();
      app.workspace.on(CANVAS_VIEWPORT_CHANGED_EVENT_NAME, (_leaf, viewport) => {
        Object.assign(viewport, { x: 999 });
      });

      canvas.panBy(1, 0);
      rest();
      // A move that comes back to rest where the last announcement left it.
      canvas.panBy(0, 0);
      rest();

      expect(viewportEvents()).toHaveLength(1);
    });

    it('should announce nothing once unloaded', () => {
      component.load();

      canvas.panBy(1, 0);
      component.unload();
      rest();

      expect(viewportEvents()).toEqual([]);
      expect(canvas.animationFrames).toEqual([]);
    });
  });
});

function addNode(canvas: FakeCanvas, id: string): FakeNode {
  const node = new FakeTextNode(canvas, id);
  canvas.addNode(node);
  return node;
}

function selectNode(canvas: FakeCanvas, node: FakeNode): void {
  canvas.updateSelection(() => {
    canvas.selection.add(node);
  });
  canvas.runAnimationFrames();
}

function useCanvas<T extends FakeCanvas>(canvas: T): T {
  Object.assign(canvas.view.leaf, { view: canvas.view });
  return canvas;
}
