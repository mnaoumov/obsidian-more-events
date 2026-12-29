import type {
  App,
  Menu
} from 'obsidian';

import { MonkeyAroundComponent } from '@mnaoumov/obsidian-lib/components/monkey-around-component';

import type {
  MenuAnnouncer,
  UnanchoredMenuAnnouncer
} from '../menu-patch-component.ts';

import { TAB_SWITCHER_MENU_EVENT_NAME } from '../../api/more-events-api.ts';

/**
 * Parameters for the {@link TabSwitcherMenuEventsComponent} constructor.
 */
export interface TabSwitcherMenuEventsComponentConstructorParams {
  /**
   * The Obsidian application instance.
   */
  readonly app: App;
}

/**
 * Publishes the event of the mobile tab management menu, which the navigation bar's tab button opens on a long-press
 * and the chevron button inside the tab switcher on a tap.
 *
 * **That menu fires nothing and carries nothing to tell it apart by, so the method that shows it is patched.** Since
 * Obsidian 1.16 both buttons call `app.mobileTabSwitcher.showTabManagementMenu({ x, y })`, which fills a `new Menu()`
 * and shows it with `showAtPosition`, with no event and no anchor. With the native interface, which is on by default,
 * a long-press on the native tab button raises no DOM event either. So this component only marks that the method is
 * running, and claims the one menu the `Menu` patch sees shown meanwhile.
 *
 * It is a {@link MenuAnnouncer} as well as an {@link UnanchoredMenuAnnouncer} because, with the native interface off,
 * a long-press shows the menu while its `contextmenu` event is still being dispatched.
 *
 * The method that fills the menu, `addTabManagementItems`, is not the seam: Obsidian also calls it in the background,
 * for the menu it prepares for a foldable phone's native side bar.
 */
export class TabSwitcherMenuEventsComponent extends MonkeyAroundComponent implements MenuAnnouncer, UnanchoredMenuAnnouncer {
  private readonly app: App;
  private isShowing = false;

  /**
   * Creates the component.
   *
   * @param params - The parameters.
   */
  public constructor(params: TabSwitcherMenuEventsComponentConstructorParams) {
    super();
    this.app = params.app;
  }

  /**
   * Announces the tab management menu when it is shown during a `contextmenu` dispatch.
   *
   * @param menu - The menu about to be shown.
   * @returns `true` when the tab switcher is showing its menu.
   */
  public announceMenu(menu: Menu): boolean {
    return this.announceUnanchoredMenu(menu);
  }

  /**
   * Announces the tab management menu.
   *
   * @param menu - The menu about to be shown.
   * @returns `true` when the tab switcher is showing its menu.
   */
  public announceUnanchoredMenu(menu: Menu): boolean {
    if (!this.isShowing) {
      return false;
    }
    this.app.workspace.trigger(TAB_SWITCHER_MENU_EVENT_NAME, menu, this.app.workspace.getMostRecentLeaf());
    return true;
  }

  /**
   * Installs the patch, on mobile only, as the desktop app has no tab switcher.
   */
  public override onload(): void {
    super.onload();

    const { mobileTabSwitcher } = this.app;
    if (!mobileTabSwitcher) {
      return;
    }

    this.registerMethodPatch({
      $object: mobileTabSwitcher,
      methodName: 'showTabManagementMenu',
      patchHandler: ({ fallback }) => {
        this.isShowing = true;
        try {
          fallback();
        } finally {
          this.isShowing = false;
        }
      }
    });
  }
}
