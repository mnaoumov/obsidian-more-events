import type {
  PublishFileListSection,
  PublishReviewChangesSection
} from '@obsidian-typings/obsidian-public-latest';
import type {
  App,
  Menu
} from 'obsidian';

import { ComponentEx } from '@mnaoumov/obsidian-lib/components/component-ex';
import { castTo } from '@mnaoumov/typescript-lib/object-utils';

import type { DeferredMenuAnnouncer } from '../menu-patch-component.ts';

import { PUBLISH_FILE_MENU_EVENT_NAME } from '../../api/more-events-api.ts';

/**
 * The id of the core **Publish** plugin.
 */
const PUBLISH_PLUGIN_ID = 'publish';

/**
 * Parameters for the {@link PublishFileMenuEventsComponent} constructor.
 */
export interface PublishFileMenuEventsComponentConstructorParams {
  /**
   * The Obsidian application instance.
   */
  readonly app: App;
}

/**
 * The **Publish changes** dialog as it may be before its review step is built: the step, and each of its file lists,
 * can still be missing.
 */
interface PartialPublishModal {
  readonly reviewChangesSection?: null | Partial<Record<PublishSectionKey, null | PublishFileListSection>>;
}

/**
 * The dialog's three file lists (`app.js:165641`-`:165655` in 1.15.0).
 */
type PublishSectionKey = keyof Pick<PublishReviewChangesSection, 'sectionChanged' | 'sectionNew' | 'sectionUnchanged'>;

const PUBLISH_SECTION_KEYS: readonly PublishSectionKey[] = ['sectionChanged', 'sectionNew', 'sectionUnchanged'];

/**
 * Publishes the menu of a file row in the **Publish changes** dialog.
 *
 * **That menu fires nothing, so it is announced through {@link DeferredMenuAnnouncer}.** Each row binds one
 * `contextmenu` listener on its `selfEl` (`app.js:165295` in 1.15.0), whose `onContextMenu` (`:165317`) awaits the
 * site's address from the Publish server before it fills a `new Menu()` and shows it with `showAtMouseEvent`, so the
 * menu is shown after the event's dispatch, and is recognized by the row's `selfEl` being on the recorded path. The
 * rows are kept by the dialog's three file lists, and the dialog by the plugin, so the row's own change is handed over
 * rather than anything read off the page.
 */
export class PublishFileMenuEventsComponent extends ComponentEx implements DeferredMenuAnnouncer {
  private readonly app: App;

  /**
   * Creates the component.
   *
   * @param params - The parameters.
   */
  public constructor(params: PublishFileMenuEventsComponentConstructorParams) {
    super();
    this.app = params.app;
  }

  /**
   * Announces the menu of a file row in the **Publish changes** dialog.
   *
   * @param menu - The menu about to be shown.
   * @param _mouseEvent - The mouse event it is being shown for.
   * @param eventPath - The event's recorded path.
   * @returns `true` when the right-click landed on a file row of the dialog.
   */
  public announceDeferredMenu(menu: Menu, _mouseEvent: MouseEvent, eventPath: readonly EventTarget[]): boolean {
    const publish = this.app.internalPlugins.getEnabledPluginById(PUBLISH_PLUGIN_ID);
    const reviewChangesSection = castTo<null | PartialPublishModal | undefined>(publish?.modal)?.reviewChangesSection;
    if (!reviewChangesSection) {
      return false;
    }

    for (const sectionKey of PUBLISH_SECTION_KEYS) {
      const row = Object.values(reviewChangesSection[sectionKey]?.files ?? {}).find((fileRow) => eventPath.includes(fileRow.selfEl));
      if (row) {
        this.app.workspace.trigger(PUBLISH_FILE_MENU_EVENT_NAME, menu, { path: row.diff.path, type: row.diff.type });
        return true;
      }
    }

    return false;
  }
}
