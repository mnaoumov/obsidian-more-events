import type {
  App as AppOriginal,
  Menu as MenuOriginal,
  WorkspaceLeaf
} from 'obsidian';

import { noop } from '@mnaoumov/typescript-lib/function';
import { castTo } from '@mnaoumov/typescript-lib/object-utils';
import { Menu } from 'obsidian-test-mocks/obsidian';
import {
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { TAB_SWITCHER_MENU_EVENT_NAME } from '../../api/more-events-api.ts';
import { TabSwitcherMenuEventsComponent } from './tab-switcher-menu-events-component.ts';

const LONG_PRESS_EVENT = new MouseEvent('contextmenu');

describe('TabSwitcherMenuEventsComponent', () => {
  it('should announce the menu shown by the tab switcher, with the most recent leaf', () => {
    const leaf = castTo<WorkspaceLeaf>({});
    const { app, component, menu, switcher } = createTestContext(leaf);
    component.load();
    switcher.onShow = vi.fn(() => {
      expect(component.announceUnanchoredMenu(menu)).toBe(true);
    });

    switcher.showTabManagementMenu(LONG_PRESS_EVENT);

    expect(switcher.onShow).toHaveBeenCalledOnce();
    expect(app.workspace.trigger).toHaveBeenCalledExactlyOnceWith(TAB_SWITCHER_MENU_EVENT_NAME, menu, leaf);
    component.unload();
  });

  it('should announce the menu shown during a long-press, and pass null when there is no recent leaf', () => {
    const { app, component, menu, switcher } = createTestContext(null);
    component.load();
    switcher.onShow = vi.fn(() => {
      expect(component.announceMenu(menu)).toBe(true);
    });

    switcher.showTabManagementMenu(LONG_PRESS_EVENT);

    expect(switcher.onShow).toHaveBeenCalledOnce();
    expect(app.workspace.trigger).toHaveBeenCalledExactlyOnceWith(TAB_SWITCHER_MENU_EVENT_NAME, menu, null);
    component.unload();
  });

  it('should leave every other menu alone, also after a show that threw', () => {
    const { app, component, menu, switcher } = createTestContext(null);
    component.load();
    expect(component.announceMenu(menu)).toBe(false);

    switcher.onShow = (): void => {
      throw new Error('No menu');
    };
    expect(() => {
      switcher.showTabManagementMenu(LONG_PRESS_EVENT);
    }).toThrow('No menu');

    expect(component.announceUnanchoredMenu(menu)).toBe(false);
    expect(app.workspace.trigger).not.toHaveBeenCalled();
    component.unload();
  });

  it('should claim nothing once unloaded', () => {
    const { component, menu, switcher } = createTestContext(null);
    component.load();
    component.unload();
    switcher.onShow = vi.fn(() => {
      expect(component.announceUnanchoredMenu(menu)).toBe(false);
    });

    switcher.showTabManagementMenu(LONG_PRESS_EVENT);

    expect(switcher.onShow).toHaveBeenCalledOnce();
  });

  it('should claim nothing on desktop, where there is no tab switcher', () => {
    const component = new TabSwitcherMenuEventsComponent({ app: castTo<AppOriginal>({ mobileTabSwitcher: null }) });
    component.load();
    expect(component.announceUnanchoredMenu(Menu.create2__().asOriginalType2__())).toBe(false);
    component.unload();
  });
});

interface TestContext {
  readonly app: AppOriginal;
  readonly component: TabSwitcherMenuEventsComponent;
  readonly menu: MenuOriginal;
  readonly switcher: TabSwitcherStub;
}

/**
 * The tab switcher, with the moment it shows its menu left to each test.
 */
class TabSwitcherStub {
  public onShow: () => void = noop;

  public showTabManagementMenu(_event: MouseEvent): void {
    this.onShow();
  }
}

function createTestContext(leaf: null | WorkspaceLeaf): TestContext {
  const switcher = new TabSwitcherStub();
  const app = castTo<AppOriginal>({
    mobileTabSwitcher: switcher,
    workspace: {
      getMostRecentLeaf: vi.fn(() => leaf),
      trigger: vi.fn()
    }
  });
  return { app, component: new TabSwitcherMenuEventsComponent({ app }), menu: Menu.create2__().asOriginalType2__(), switcher };
}
