import type { CanvasView } from '@obsidian-typings/obsidian-public-latest';
import type {
  EventRef,
  WorkspaceLeaf
} from 'obsidian';

import {
  ContextId,
  evalInObsidian
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it
} from 'vitest';

import type { CanvasViewport } from '../api/more-events-api.ts';

import { CANVAS_VIEWPORT_CHANGED_EVENT_NAME } from '../api/more-events-api.ts';

const TEST_TIMEOUT_IN_MS = 120_000;
const PAN_DISTANCE_IN_PIXELS = 200;

/**
 * What the suite keeps in Obsidian between its short closures.
 */
interface CanvasViewportEventsContext {
  /**
   * The listener to remove when the canvas is closed.
   */
  readonly eventRef: EventRef;

  /**
   * The leaf the canvas is open in.
   */
  readonly leaf: WorkspaceLeaf;

  /**
   * Whether each event was handed {@link leaf}.
   */
  readonly leafMatches: boolean[];

  /**
   * The viewport the canvas came to rest at after opening.
   */
  readonly openedViewport: CanvasViewport;

  /**
   * What each event was handed, one entry per call.
   */
  readonly viewports: CanvasViewport[];

  /**
   * Whether the Canvas core plugin was enabled before the suite turned it on.
   */
  readonly wasCanvasEnabled: boolean;
}

interface CanvasViewportEventsRecord {
  readonly currentViewport: CanvasViewport;
  readonly leafMatches: boolean[];
  readonly openedViewport: CanvasViewport;
  readonly viewports: CanvasViewport[];
}

/*
 * The tests that can fail for the right reason: each moves a real canvas's viewport with trusted input, the way a
 * person does, so an event whose seam Obsidian stopped calling fails here on an empty list, and one that fires per
 * frame of a gesture, or for the canvas opening, fails on a list that is too long.
 *
 * Desktop only: the trusted drag and click go through Electron's `sendInputEvent`.
 */
describe('Canvas viewport events', () => {
  let contextId: ContextId<CanvasViewportEventsContext>;

  beforeEach(() => {
    contextId = new ContextId<CanvasViewportEventsContext>();
  });

  afterEach(async () => {
    await closeCanvas(contextId);
    await contextId.dispose(getTemporaryVault().path);
  });

  it('should announce a middle-button drag across the canvas once, where it came to rest', { timeout: TEST_TIMEOUT_IN_MS }, async () => {
    await openCanvas(contextId, 'pan');
    await evalInObsidian({
      async callback({ context, lib, PAN_DISTANCE_IN_PIXELS: panDistance }): Promise<void> {
        const { dragMouse } = lib;
        const { canvas } = context.leaf.view as CanvasView;
        const rect = canvas.wrapperEl.getBoundingClientRect();
        // The bottom left corner: the cards are zoomed to fit in the middle, and the controls are on the right.
        const from = { x: Math.round(rect.left + 40), y: Math.round(rect.bottom - 40) };
        await dragMouse({ button: 'middle', from, steps: 20, to: { x: from.x + panDistance, y: from.y - panDistance } });
      },
      contextId,
      input: { PAN_DISTANCE_IN_PIXELS },
      vaultPath: getTemporaryVault().path
    });
    await waitForViewport(contextId);

    const record = await readRecord(contextId);
    expect(record.viewports).toEqual([record.currentViewport]);
    expect(record.leafMatches).toEqual([true]);
    expect(record.currentViewport.zoom).toBe(record.openedViewport.zoom);
    // Dragging the canvas right and up moves the point in the middle of the view left and down.
    expect(record.currentViewport.x).toBeLessThan(record.openedViewport.x);
    expect(record.currentViewport.y).toBeGreaterThan(record.openedViewport.y);
  });

  it('should announce the Zoom in button once its animation has ended', { timeout: TEST_TIMEOUT_IN_MS }, async () => {
    await openCanvas(contextId, 'zoom');
    await evalInObsidian({
      async callback({ context, lib }): Promise<void> {
        const { clickMouse, waitUntil } = lib;
        const { canvas } = context.leaf.view as CanvasView;

        function findZoomInButton(): Element | null {
          return canvas.wrapperEl.querySelector(':scope .canvas-control-item:has(> .lucide-plus)');
        }

        await waitUntil({
          message: 'the Zoom in button to show',
          predicate: () => !!findZoomInButton(),
          timeoutInMilliseconds: 10_000
        });
        const buttonRect = findZoomInButton()?.getBoundingClientRect();
        if (!buttonRect) {
          throw new Error('The Zoom in button is not there.');
        }
        await clickMouse({ x: Math.round(buttonRect.left + buttonRect.width / 2), y: Math.round(buttonRect.top + buttonRect.height / 2) });
      },
      contextId,
      vaultPath: getTemporaryVault().path
    });
    await waitForViewport(contextId);

    const record = await readRecord(contextId);
    expect(record.viewports).toEqual([record.currentViewport]);
    expect(record.leafMatches).toEqual([true]);
    expect(record.currentViewport.zoom).toBeGreaterThan(record.openedViewport.zoom);
  });
});

/**
 * Removes the listener, closes the canvas and restores the Canvas core plugin.
 *
 * @param contextId - The context the canvas lives in.
 * @returns A {@link Promise} that resolves once everything is back.
 */
async function closeCanvas(contextId: ContextId<CanvasViewportEventsContext>): Promise<void> {
  await evalInObsidian({
    callback({ app, context }): void {
      // `openCanvas` may have failed before it filled the context, so every member may be missing.
      const partialContext = context as Partial<CanvasViewportEventsContext>;
      if (partialContext.eventRef) {
        app.workspace.offref(partialContext.eventRef);
      }
      partialContext.leaf?.detach();
      if (partialContext.wasCanvasEnabled === false) {
        app.internalPlugins.getPluginById('canvas')?.disable(false);
      }
    },
    contextId,
    vaultPath: getTemporaryVault().path
  });
}

/**
 * Writes a canvas holding two cards, listens to the viewport event, opens the canvas, and waits until its viewport has
 * come to rest. Opening it is no event, so it throws if the listener heard anything by then.
 *
 * @param contextId - The context to keep the canvas in.
 * @param name - The test's name, which names its canvas file.
 * @returns A {@link Promise} that resolves once the canvas is ready for input.
 */
async function openCanvas(contextId: ContextId<CanvasViewportEventsContext>, name: string): Promise<void> {
  await evalInObsidian({
    async callback({
      app,
      CANVAS_VIEWPORT_CHANGED_EVENT_NAME: canvasViewportChangedEventName,
      context,
      lib,
      name: testName
    }): Promise<void> {
      const { waitUntil } = lib;
      const canvasPath = `Canvas viewport events test ${testName}.canvas`;
      const canvasContent = JSON.stringify({
        edges: [],
        nodes: [
          { height: 120, id: 'n1', text: 'First card', type: 'text', width: 240, x: 0, y: 0 },
          { height: 120, id: 'n2', text: 'Second card', type: 'text', width: 240, x: 480, y: 0 }
        ]
      });

      // See `rightClickCanvas` in the canvas object suite for why Canvas is turned on first.
      const canvasCorePlugin = app.internalPlugins.getPluginById('canvas');
      if (!canvasCorePlugin) {
        throw new Error('The Canvas core plugin was not found.');
      }
      Object.assign(context, { wasCanvasEnabled: canvasCorePlugin.enabled });
      if (!canvasCorePlugin.enabled) {
        await canvasCorePlugin.enable(false);
      }

      const existingFile = app.vault.getFileByPath(canvasPath);
      if (existingFile) {
        await app.vault.modify(existingFile, canvasContent);
      }
      const file = existingFile ?? await app.vault.create(canvasPath, canvasContent);

      const leafMatches: boolean[] = [];
      const viewports: CanvasViewport[] = [];
      const leaf = app.workspace.getLeaf('tab');
      Object.assign(context, { leaf, leafMatches, viewports });

      const eventRef = app.workspace.on(canvasViewportChangedEventName, (canvasLeaf, viewport) => {
        viewports.push({ ...viewport });
        leafMatches.push(canvasLeaf === leaf);
      });
      Object.assign(context, { eventRef });

      await leaf.openFile(file);
      await app.workspace.revealLeaf(leaf);
      if (leaf.view.getViewType() !== 'canvas') {
        throw new Error(`Expected a canvas view, got ${leaf.view.getViewType()}`);
      }
      // A cast, because `getViewType()` does not narrow `leaf.view`.
      const { canvas } = leaf.view as CanvasView;

      // The canvas zooms to fit on open, so the viewport moves until the animation ends.
      let lastViewportKey = '';
      await waitUntil({
        message: 'the canvas to render its cards and its viewport to stop moving',
        predicate: () => {
          const rect = canvas.nodes.get('n1')?.nodeEl.getBoundingClientRect();
          if (!rect || rect.width === 0) {
            return false;
          }
          const viewportKey = `${String(canvas.x)},${String(canvas.y)},${String(canvas.zoom)}`;
          const isStill = viewportKey === lastViewportKey;
          lastViewportKey = viewportKey;
          return isStill;
        },
        timeoutInMilliseconds: 10_000
      });
      // Longer than the announcer's rest, so a wrongly announced opening has landed before the test reads the list.
      await sleep(500);
      if (viewports.length > 0) {
        throw new Error(`Opening the canvas was announced: ${JSON.stringify(viewports)}`);
      }
      Object.assign(context, { openedViewport: { x: canvas.x, y: canvas.y, zoom: canvas.zoom } });
    },
    contextId,
    input: {
      CANVAS_VIEWPORT_CHANGED_EVENT_NAME,
      name
    },
    vaultPath: getTemporaryVault().path
  });
}

/**
 * Reads what the listener saw, and where the canvas is looking now.
 *
 * @param contextId - The context the canvas lives in.
 * @returns The record.
 */
async function readRecord(contextId: ContextId<CanvasViewportEventsContext>): Promise<CanvasViewportEventsRecord> {
  return await evalInObsidian({
    callback({ context }): CanvasViewportEventsRecord {
      const { canvas } = context.leaf.view as CanvasView;
      return {
        currentViewport: { x: canvas.x, y: canvas.y, zoom: canvas.zoom },
        leafMatches: [...context.leafMatches],
        openedViewport: context.openedViewport,
        viewports: [...context.viewports]
      };
    },
    contextId,
    vaultPath: getTemporaryVault().path
  });
}

/**
 * Waits until the listener has seen an event, and then a little longer than the announcer's rest, so an extra event
 * shows in the list rather than after the test has read it.
 *
 * @param contextId - The context the canvas lives in.
 * @returns A {@link Promise} that resolves once it has come.
 */
async function waitForViewport(contextId: ContextId<CanvasViewportEventsContext>): Promise<void> {
  await evalInObsidian({
    async callback({ context, lib }): Promise<void> {
      const { waitUntil } = lib;
      await waitUntil({
        message: `a viewport event, having seen ${JSON.stringify(context.viewports)}`,
        predicate: () => context.viewports.length > 0,
        timeoutInMilliseconds: 10_000
      });
      await sleep(500);
    },
    contextId,
    vaultPath: getTemporaryVault().path
  });
}
