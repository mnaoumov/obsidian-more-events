import type { App } from 'obsidian';

import { ComponentEx } from '@mnaoumov/obsidian-lib/components/component-ex';
import {
  isFileSystemTimeoutError,
  retryOnFileSystemTimeout
} from '@mnaoumov/obsidian-lib/file-system-timeout';
import { invokeAsyncSafely } from '@mnaoumov/typescript-lib/async';

import { COMMUNITY_PLUGIN_UNINSTALLED_EVENT_NAME } from '../api/more-events-api.ts';

/**
How long after the vault was too busy to tell whether a plugin's folder is gone, the folder is looked up again.
*/
export const TIMED_OUT_CHECK_DELAY_IN_MILLISECONDS = 60_000;

/**
Parameters for installed-plugin observation.
*/
export interface CommunityPluginUninstalledEventsComponentConstructorParams {
  /**
  The application to observe.
  */
  readonly app: App;
}

interface InstalledPluginSnapshot {
  readonly directory: string | undefined;
  readonly name: string;
}

/**
Diffs installed manifests, independently of whether each plugin is enabled.
*/
export class CommunityPluginUninstalledEventsComponent extends ComponentEx {
  private readonly app: App;
  private readonly installed = new Map<string, InstalledPluginSnapshot>();
  private isActive = false;
  private laterCheckTimer: null | number = null;

  /** Creates the observer.
   * @param params - The application.
   */
  public constructor(params: CommunityPluginUninstalledEventsComponentConstructorParams) {
    super();
    this.app = params.app;
  }

  /**
  Establishes the installed baseline before subscribing to the manager's debounced change.
  */
  public override onload(): void {
    super.onload();
    this.isActive = true;
    this.refreshInstalled();
    this.register(() => {
      this.isActive = false;
      this.installed.clear();
      if (this.laterCheckTimer === null) {
        return;
      }
      window.clearTimeout(this.laterCheckTimer);
      this.laterCheckTimer = null;
    });
    this.registerEvent(this.app.plugins.on('changed', () => {
      invokeAsyncSafely(() => this.checkRemoved());
    }));
  }

  private async checkRemoved(): Promise<void> {
    this.refreshInstalled();
    // Fix this pass's candidates before awaiting, so another refresh cannot extend it indefinitely.
    const candidates = [...this.installed];
    for (const [communityPluginId, snapshot] of candidates) {
      const { directory } = snapshot;
      if (Object.hasOwn(this.app.plugins.manifests, communityPluginId) || !directory) {
        continue;
      }
      let isFolderPresent: boolean;
      try {
        isFolderPresent = await retryOnFileSystemTimeout({
          operationFunction: () => this.app.vault.adapter.exists(directory),
          operationName: `Look for ${directory}`
        });
      } catch (error) {
        if (!isFileSystemTimeoutError(error)) {
          throw error;
        }
        // Unknown is not removed. The other candidates go on, and this one is looked up again later.
        this.checkRemovedLater();
        continue;
      }
      if (
        // loadManifests clears its map BEFORE asynchronous reads. A concurrent change is not removal.
        isFolderPresent
        // Another signal may have reinstalled it, announced it, or unloaded us during the filesystem read.
        || !this.isActive
        || this.installed.get(communityPluginId) !== snapshot
        || Object.hasOwn(this.app.plugins.manifests, communityPluginId)
      ) {
        continue;
      }
      this.installed.delete(communityPluginId);
      this.app.workspace.trigger(COMMUNITY_PLUGIN_UNINSTALLED_EVENT_NAME, { communityPluginId, communityPluginName: snapshot.name });
    }
  }

  private checkRemovedLater(): void {
    if (!this.isActive) {
      return;
    }
    this.laterCheckTimer ??= window.setTimeout(() => {
      this.laterCheckTimer = null;
      invokeAsyncSafely(() => this.checkRemoved());
    }, TIMED_OUT_CHECK_DELAY_IN_MILLISECONDS);
  }

  private refreshInstalled(): void {
    for (const [id, manifest] of Object.entries(this.app.plugins.manifests)) {
      this.installed.set(id, { directory: manifest.dir, name: manifest.name });
    }
  }
}
