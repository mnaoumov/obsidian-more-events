import type {
  App,
  CachedMetadata,
  TAbstractFile
} from 'obsidian';

import { ComponentEx } from '@mnaoumov/obsidian-lib/components/component-ex';
import { ensureMetadataCacheReady } from '@mnaoumov/obsidian-lib/metadata-cache';
import { invokeAsyncSafely } from '@mnaoumov/typescript-lib/async';
import { isDeepEqual } from '@mnaoumov/typescript-lib/object-utils';

import { FRONTMATTER_CHANGED_EVENT_NAME } from '../api/more-events-api.ts';

/**
Parameters for the frontmatter announcer.
*/
export interface FrontmatterEventsComponentConstructorParams {
  /**
  The application whose metadata is observed.
  */
  readonly app: App;
}

/**
Diffs independent snapshots of indexed frontmatter without patching Obsidian.
*/
export class FrontmatterEventsComponent extends ComponentEx {
  private readonly app: App;
  private readonly snapshots = new Map<TAbstractFile, Record<string, unknown>>();

  /** Creates the announcer.
   * @param params - The application.
   */
  public constructor(params: FrontmatterEventsComponentConstructorParams) {
    super();
    this.app = params.app;
  }

  /**
  Subscribes to metadata indexing, and takes the baseline once the metadata cache is ready.
  */
  public override onload(): void {
    super.onload();
    invokeAsyncSafely(() => this.takeBaseline());
    this.registerEvent(this.app.metadataCache.on('changed', (file, _data, cache) => {
      const previous = this.snapshots.get(file);
      const current = snapshot(cache);
      this.snapshots.set(file, current);
      // An initial index supplies the baseline, not a change with invented old values.
      if (!previous) {
        return;
      }
      const keys = [...new Set([...Object.keys(previous), ...Object.keys(current)])]
        .filter((key) => Object.hasOwn(previous, key) !== Object.hasOwn(current, key) || !isDeepEqual(previous[key], current[key]))
        .sort();
      if (keys.length > 0) {
        this.app.workspace.trigger(FRONTMATTER_CHANGED_EVENT_NAME, file, {
          changedKeys: keys,
          // eslint-disable-next-line n/no-unsupported-features/node-builtins -- Runs in Obsidian's renderer, whose supported Chromium versions provide structuredClone.
          newValues: structuredClone(current),
          oldValues: previous
        });
      }
    }));
    this.registerEvent(this.app.vault.on('delete', (file) => {
      this.snapshots.delete(file);
    }));
    this.register(() => {
      this.snapshots.clear();
    });
  }

  /**
  Snapshots every note's properties once the metadata cache has finished its initial index.

  The baseline waits for that index, so it neither reads incomplete caches nor slows startup. A bare `onCleanCache`
  is not enough: before the first index starts, it reports the empty cache as clean.
  */
  private async takeBaseline(): Promise<void> {
    await ensureMetadataCacheReady(this.app);
    if (!this._loaded) {
      return;
    }
    for (const file of this.app.vault.getMarkdownFiles()) {
      const cache = this.app.metadataCache.getFileCache(file);
      // A snapshot taken by the `changed` listener while indexing is newer than this read.
      if (cache && !this.snapshots.has(file)) {
        this.snapshots.set(file, snapshot(cache));
      }
    }
  }
}

function snapshot(cache: CachedMetadata): Record<string, unknown> {
  // `position` is Obsidian's deprecated cache bookkeeping, not a YAML property.
  // eslint-disable-next-line n/no-unsupported-features/node-builtins -- Runs in Obsidian's renderer, whose supported Chromium versions provide structuredClone.
  return structuredClone(Object.fromEntries(Object.entries(cache.frontmatter ?? {}).filter(([key]) => key !== 'position')));
}
