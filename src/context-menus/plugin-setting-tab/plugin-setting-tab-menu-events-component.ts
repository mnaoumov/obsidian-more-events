import type {
  App,
  Menu
} from 'obsidian';

import { ComponentEx } from '@mnaoumov/obsidian-lib/components/component-ex';

import type { DeferredMenuAnnouncer } from '../menu-patch-component.ts';

import {
  COMMUNITY_PLUGIN_SETTING_TAB_MENU_EVENT_NAME,
  CORE_PLUGIN_SETTING_TAB_MENU_EVENT_NAME
} from '../../api/more-events-api.ts';

/**
 * Parameters for the {@link PluginSettingTabMenuEventsComponent} constructor.
 */
export interface PluginSettingTabMenuEventsComponentConstructorParams {
  /**
   * The Obsidian application instance.
   */
  readonly app: App;
}

/**
 * Publishes the context-menu events of a core or community plugin's tab in the Settings sidebar.
 *
 * **That menu fires nothing, so it is announced through {@link DeferredMenuAnnouncer}.** The Settings modal
 * binds one `contextmenu` listener on a plugin tab's `navEl` when the tab is added (`app.js:227004`), which
 * fills `Menu.forEvent(evt)` with **Reveal in plugin list**. `Menu.forEvent` shows the menu on a later task, so
 * it is recognized by a plugin tab's `navEl` being on the event's recorded path.
 *
 * A core plugin's tab holds that plugin's entry of `app.internalPlugins.plugins` (`:171527`), and a community
 * plugin's tab holds the plugin instance (`:171494`), which is how the two events are told apart; Obsidian
 * itself asks the tab's class (`:227006`), which is not exported.
 */
export class PluginSettingTabMenuEventsComponent extends ComponentEx implements DeferredMenuAnnouncer {
  private readonly app: App;

  /**
   * Creates the component.
   *
   * @param params - The parameters.
   */
  public constructor(params: PluginSettingTabMenuEventsComponentConstructorParams) {
    super();
    this.app = params.app;
  }

  /**
   * Announces the menu of a plugin settings tab.
   *
   * @param menu - The menu about to be shown.
   * @param _mouseEvent - The mouse event it is being shown for.
   * @param eventPath - The event's recorded path.
   * @returns `true` when the right-click landed on a plugin's tab in the Settings sidebar.
   */
  public announceDeferredMenu(menu: Menu, _mouseEvent: MouseEvent, eventPath: readonly EventTarget[]): boolean {
    const pluginTab = this.app.setting.pluginTabs.find((tab) => eventPath.includes(tab.navEl));
    if (!pluginTab) {
      return false;
    }

    const corePlugins: unknown[] = Object.values(this.app.internalPlugins.plugins);
    const isCorePluginTab = corePlugins.includes(pluginTab.plugin);
    this.app.workspace.trigger(
      isCorePluginTab ? CORE_PLUGIN_SETTING_TAB_MENU_EVENT_NAME : COMMUNITY_PLUGIN_SETTING_TAB_MENU_EVENT_NAME,
      menu,
      pluginTab.id
    );
    return true;
  }
}
