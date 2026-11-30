import type {
  CanvasView,
  CanvasViewCanvasNode
} from '@obsidian-typings/obsidian-public-latest';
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

import { CANVAS_NODE_RENDERED_EVENT_NAME } from '../api/more-events-api.ts';

const TEST_TIMEOUT_IN_MS = 120_000;
const BADGE_CLASS = 'more-events-test-badge';

/**
 * What the added-card test reads back once the card has been rendered.
 */
interface AddedCardResult {
  readonly hasBadge: boolean;
  readonly nodeId: string;
  readonly records: RenderRecord[];
}

/**
 * A card kind that keeps its content in `child`, as a text card does once its own render has made it.
 */
interface CardWithContent {
  readonly child?: unknown;
}

/**
 * What one event handed the listener, read while it ran.
 */
interface RenderRecord {
  readonly color: string | null;
  readonly hasContent: boolean;
  readonly isFirstRender: boolean;
  readonly isLeafMatch: boolean;
  readonly isNodeElMatch: boolean;
  readonly nodeId: string;
  readonly text: string | null;
}

/**
 * What the suite keeps in Obsidian between its short closures.
 */
interface CanvasNodeRenderedEventsContext {
  /**
   * The listener to remove when the canvas is closed.
   */
  readonly eventRef: EventRef;

  /**
   * The leaf the canvas is open in.
   */
  readonly leaf: WorkspaceLeaf;

  /**
   * What each event was handed, one entry per call.
   */
  readonly records: RenderRecord[];

  /**
   * Whether the Canvas core plugin was enabled before the suite turned it on.
   */
  readonly wasCanvasEnabled: boolean;
}

/*
 * The tests that can fail for the right reason: each makes a real canvas render a card, so an event whose seam Obsidian
 * stopped calling fails here on an empty list, and one raised before the card kind's own render work fails on a card
 * with no content yet.
 *
 * Desktop only: the canvas renders the same on mobile, and the harness's Android leg would buy an emulator run and no
 * coverage.
 */
describe('Canvas node rendered events', () => {
  let contextId: ContextId<CanvasNodeRenderedEventsContext>;

  beforeEach(() => {
    contextId = new ContextId<CanvasNodeRenderedEventsContext>();
  });

  afterEach(async () => {
    await closeCanvas(contextId);
    await contextId.dispose(getTemporaryVault().path);
  });

  it('should announce a card added to the canvas as built, after its content, on an element that keeps a decoration', { timeout: TEST_TIMEOUT_IN_MS }, async () => {
    await openCanvas(contextId, 'add');
    const result = await evalInObsidian({
      async callback({ BADGE_CLASS: badgeClass, context, lib }): Promise<AddedCardResult> {
        const { waitUntil } = lib;
        const { canvas } = context.leaf.view as CanvasView;
        const node = canvas.createTextNode({ focus: false, pos: { x: 0, y: 300 }, text: 'Added card' }) as CanvasViewCanvasNode;
        await waitUntil({
          message: `a render event for the added card, having seen ${JSON.stringify(context.records)}`,
          predicate: () => context.records.some((record) => record.nodeId === node.id),
          timeoutInMilliseconds: 10_000
        });
        await sleep(300);
        return {
          hasBadge: !!node.nodeEl.querySelector(`:scope > .${badgeClass}`),
          nodeId: node.id,
          records: context.records.filter((record) => record.nodeId === node.id)
        };
      },
      contextId,
      input: { BADGE_CLASS },
      vaultPath: getTemporaryVault().path
    });

    expect(result.records[0]).toEqual({
      color: null,
      hasContent: true,
      isFirstRender: true,
      isLeafMatch: true,
      isNodeElMatch: true,
      nodeId: result.nodeId,
      text: 'Added card'
    });
    expect(result.records.slice(1).every((record) => !record.isFirstRender && record.isNodeElMatch)).toBe(true);
    expect(result.hasBadge).toBe(true);
  });

  it('should announce a card already on the canvas again when its color is changed', { timeout: TEST_TIMEOUT_IN_MS }, async () => {
    await openCanvas(contextId, 'edit');
    const records = await evalInObsidian({
      async callback({ context, lib }): Promise<RenderRecord[]> {
        const { waitUntil } = lib;
        const { canvas } = context.leaf.view as CanvasView;
        const node = canvas.nodes.get('n1');
        if (!node) {
          throw new Error('The card n1 is not on the canvas.');
        }
        context.records.length = 0;
        // What the toolbar's color picker calls: it marks the card dirty, and the canvas frame renders it.
        node.setColor('4', false);
        await waitUntil({
          message: `a render event for the recolored card, having seen ${JSON.stringify(context.records)}`,
          predicate: () => context.records.some((record) => record.nodeId === 'n1'),
          timeoutInMilliseconds: 10_000
        });
        await sleep(300);
        return context.records.filter((record) => record.nodeId === 'n1');
      },
      contextId,
      vaultPath: getTemporaryVault().path
    });

    expect(records).toEqual([{
      color: '4',
      hasContent: true,
      isFirstRender: false,
      isLeafMatch: true,
      isNodeElMatch: true,
      nodeId: 'n1',
      text: 'First card'
    }]);
  });
});

/**
 * Removes the listener, closes the canvas and restores the Canvas core plugin.
 *
 * @param contextId - The context the canvas lives in.
 * @returns A {@link Promise} that resolves once everything is back.
 */
async function closeCanvas(contextId: ContextId<CanvasNodeRenderedEventsContext>): Promise<void> {
  await evalInObsidian({
    callback({ app, context }): void {
      // `openCanvas` may have failed before it filled the context, so every member may be missing.
      const partialContext = context as Partial<CanvasNodeRenderedEventsContext>;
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
 * Writes a canvas holding two cards, listens to the render event, opens the canvas, and waits until it has rendered
 * its cards. The listener adds a badge to each card on its first render.
 *
 * @param contextId - The context to keep the canvas in.
 * @param name - The test's name, which names its canvas file.
 * @returns A {@link Promise} that resolves once the canvas is ready.
 */
async function openCanvas(contextId: ContextId<CanvasNodeRenderedEventsContext>, name: string): Promise<void> {
  await evalInObsidian({
    async callback({
      app,
      BADGE_CLASS: badgeClass,
      CANVAS_NODE_RENDERED_EVENT_NAME: canvasNodeRenderedEventName,
      context,
      lib,
      name: testName
    }): Promise<void> {
      const { waitUntil } = lib;
      const canvasPath = `Canvas node rendered events test ${testName}.canvas`;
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

      const records: RenderRecord[] = [];
      const leaf = app.workspace.getLeaf('tab');
      Object.assign(context, { leaf, records });

      const eventRef = app.workspace.on(canvasNodeRenderedEventName, (canvasLeaf, node, nodeEl, isFirstRender) => {
        const liveNode = canvasLeaf.view.getViewType() === 'canvas' ? (canvasLeaf.view as CanvasView).canvas.nodes.get(node.id) : undefined;
        records.push({
          color: node.color ?? null,
          // A text card's editor-backed content is made by the text card's own render, after the base class's.
          hasContent: !!(liveNode as CardWithContent | undefined)?.child,
          isFirstRender,
          isLeafMatch: canvasLeaf === leaf,
          isNodeElMatch: liveNode?.nodeEl === nodeEl,
          nodeId: node.id,
          text: node.type === 'text' ? node.text : null
        });
        if (isFirstRender) {
          nodeEl.createDiv(badgeClass);
        }
      });
      Object.assign(context, { eventRef });

      await leaf.openFile(file);
      await app.workspace.revealLeaf(leaf);
      if (leaf.view.getViewType() !== 'canvas') {
        throw new Error(`Expected a canvas view, got ${leaf.view.getViewType()}`);
      }
      // A cast, because `getViewType()` does not narrow `leaf.view`.
      const { canvas } = leaf.view as CanvasView;
      await waitUntil({
        message: 'the canvas to render its cards',
        predicate: () => (canvas.nodes.get('n1')?.nodeEl.getBoundingClientRect().width ?? 0) > 0,
        timeoutInMilliseconds: 10_000
      });
      await sleep(500);
    },
    contextId,
    input: {
      BADGE_CLASS,
      CANVAS_NODE_RENDERED_EVENT_NAME,
      name
    },
    vaultPath: getTemporaryVault().path
  });
}
