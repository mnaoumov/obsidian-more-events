/**
 * @file
 *
 * Records the README's hero film: **Settings -> Core plugins**, the Canvas toggle clicked off and back on, and a
 * listening plugin's notice naming Canvas each time.
 *
 * It writes PNG frames and a manifest into `demo-films/toggle-core-plugin/` through `startFilm()`, and
 * `npm run capture:films` then encodes them into `images/films/` with `encode-demo-films`. The frames are ignored by
 * git; the GIF, the MP4 and the poster are committed.
 *
 * **This plugin renders nothing**, so the film shows what the listing screenshots show, in motion: the screen where
 * the change happens, and the notice a listener this suite registers raises from the event. The listener is the
 * README's own snippet in spirit, so the notice reads `isUserInitiated` too.
 *
 * **Every click is a trusted `clickElement`** on the toggle, because the event's `isUserInitiated` member is only
 * `true` for the path the toggle takes, and a programmatic `enable` would film a different payload.
 *
 * **The film ends on the frame it began with**, so the GIF does not jump when it repeats: Canvas is on again, the
 * notices are gone and the pointer is parked where it was. `encode-demo-films --loop=fail` refuses the film otherwise.
 *
 * Excluded from `npm run test:integration` by its file name, and routed by file to the `capture-films:desktop`
 * project in `scripts/vitest-config.ts`.
 */

import type { FilmPointer } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-manifest';
import type { InternalPluginNameType } from '@obsidian-typings/obsidian-public-latest';

import { startFilm } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-recorder';
import { join } from 'node:path';
import process from 'node:process';
import {
  applyObsidianTheme,
  captureObsidianScreenshot,
  evalInObsidian,
  readPngDimensions
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  beforeAll,
  describe,
  expect,
  it
} from 'vitest';

import type { CorePluginEventPayload } from '../../api.d.ts';

import {
  CORE_PLUGIN_DISABLED_EVENT_NAME,
  CORE_PLUGIN_ENABLED_EVENT_NAME
} from '../api/more-events-api.ts';

/**
 * The README film shape: 1200x720 CSS pixels, shown at width 600.
 */
const WIDTH_IN_PIXELS = 1200;
const HEIGHT_IN_PIXELS = 720;

const FILMS_DIRECTORY = join(process.cwd(), 'demo-films');
const FILM_NAME = 'toggle-core-plugin';

/*
 * A cast rather than `InternalPluginName.Canvas`: that enum is a VALUE, and importing it pulls
 * `@obsidian-typings/.../implementations` into the Node-side process, where `obsidian` does not resolve.
 */
const DEMO_CORE_PLUGIN_ID = 'canvas' as InternalPluginNameType;
const DEMO_CORE_PLUGIN_NAME = 'Canvas';
const CORE_PLUGINS_SETTING_TAB_ID = 'plugins';

/**
 * Where the pointer rests while nothing is clicked: on the modal's empty side, so no row is hovered and the first and
 * last frames match.
 */
const REST_POINTER = { x: 40, y: 680 };

const TEST_TIMEOUT_IN_MILLISECONDS = 300_000;

/**
 * A point in the window, in CSS pixels.
 */
interface WindowPoint {
  readonly x: number;
  readonly y: number;
}

beforeAll(async () => {
  await applyObsidianTheme({ theme: 'dark', vaultPath: vaultPath() });
});

describe('desktop demo film', () => {
  it('toggle-core-plugin - a listener is told when Canvas is turned off and on', { timeout: TEST_TIMEOUT_IN_MILLISECONDS }, async () => {
    await openCorePluginsTab();

    const film = await startFilm({ filmsFolder: FILMS_DIRECTORY, name: FILM_NAME, theme: 'dark' });

    await film.shot(await shoot(), { caption: 'Another plugin listens to More Events', hold: 1.5 });

    const offPointer = await clickToggle();
    expect(await waitForNotice()).toStrictEqual([`Disabled by the user: ${DEMO_CORE_PLUGIN_NAME} (${DEMO_CORE_PLUGIN_ID})`]);
    await film.shot(await shoot(), { caption: 'Turn Canvas off: the listener is told', hold: 2, pointer: offPointer });

    await clearNotices();
    const onPointer = await clickToggle();
    expect(await waitForNotice()).toStrictEqual([`Enabled by the user: ${DEMO_CORE_PLUGIN_NAME} (${DEMO_CORE_PLUGIN_ID})`]);
    await film.shot(await shoot(), { caption: 'Turn it back on: told again', hold: 2, pointer: onPointer });

    await clearNotices();
    await restPointer();
    await film.shot(await shoot(), { caption: 'Another plugin listens to More Events', hold: 0.5 });

    const manifest = await film.finish();
    expect(manifest.frames).toHaveLength(4);
  });
});

/**
 * Removes every notice, so a frame shows only the one its own step raised.
 */
async function clearNotices(): Promise<void> {
  await evalInObsidian({
    async callback(): Promise<void> {
      const SETTLE_DELAY_IN_MILLISECONDS = 900;
      for (const noticeEl of document.querySelectorAll('.notice')) {
        noticeEl.detach();
      }
      await sleep(SETTLE_DELAY_IN_MILLISECONDS);
    },
    vaultPath: vaultPath()
  });
}

/**
 * Clicks the Canvas row's toggle with trusted input, while a listener turns each event into a sticky notice.
 *
 * @returns Where the click landed, for the frame's pointer.
 */
async function clickToggle(): Promise<FilmPointer> {
  const point = await evalInObsidian({
    async callback({
      app,
      CORE_PLUGIN_DISABLED_EVENT_NAME: disabledEventName,
      CORE_PLUGIN_ENABLED_EVENT_NAME: enabledEventName,
      corePluginName,
      lib: { clickElement, waitUntil }
    }): Promise<WindowPoint> {
      const WAIT_TIMEOUT_IN_MILLISECONDS = 20_000;
      const STICKY_NOTICE_DURATION_IN_MILLISECONDS = 0;

      const rowEl = [...document.querySelectorAll('.setting-item')].find((el) => el.querySelector('.setting-item-name')?.textContent === corePluginName);
      const toggleEl = rowEl?.querySelector<HTMLElement>('.checkbox-container');
      if (!toggleEl) {
        throw new Error(`The ${corePluginName} toggle is not on screen.`);
      }
      const wasEnabled = toggleEl.classList.contains('is-enabled');

      function notify(verb: string, { corePluginId, corePluginName: name, isUserInitiated }: CorePluginEventPayload): void {
        const by = isUserInitiated ? ' by the user' : '';
        new Notice(`${verb}${by}: ${name} (${corePluginId})`, STICKY_NOTICE_DURATION_IN_MILLISECONDS);
      }
      const refs = [
        app.workspace.on(disabledEventName, (payload) => {
          notify('Disabled', payload);
        }),
        app.workspace.on(enabledEventName, (payload) => {
          notify('Enabled', payload);
        })
      ];

      try {
        await clickElement({ element: toggleEl });
        await waitUntil({
          message: 'the toggle to flip and the event to be announced',
          predicate: () => toggleEl.classList.contains('is-enabled') !== wasEnabled && document.querySelectorAll('.notice').length > 0,
          timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS
        });
      } finally {
        for (const ref of refs) {
          app.workspace.offref(ref);
        }
      }

      const rect = toggleEl.getBoundingClientRect();
      return { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 2) };
    },
    input: {
      CORE_PLUGIN_DISABLED_EVENT_NAME,
      CORE_PLUGIN_ENABLED_EVENT_NAME,
      corePluginName: DEMO_CORE_PLUGIN_NAME
    },
    vaultPath: vaultPath()
  });

  return { kind: 'cursor', ...point };
}

/**
 * Turns Canvas on if a previous run left it off, collapses the sidebars and opens **Settings -> Core plugins**, with
 * the pointer at rest.
 */
async function openCorePluginsTab(): Promise<void> {
  await evalInObsidian({
    async callback({ app, corePluginId, lib: { waitUntil }, settingTabId }): Promise<void> {
      const WAIT_TIMEOUT_IN_MILLISECONDS = 20_000;

      const corePlugin = app.internalPlugins.getPluginById(corePluginId);
      if (!corePlugin) {
        throw new Error(`Core plugin ${corePluginId} not found`);
      }
      if (!corePlugin.enabled) {
        await corePlugin.enable(true);
      }

      app.workspace.leftSplit.collapse();
      app.workspace.rightSplit.collapse();

      app.setting.open();
      app.setting.openTabById(settingTabId);

      await waitUntil({
        message: 'the Core plugins tab to render its toggles',
        predicate: () => document.querySelectorAll('.setting-item .checkbox-container').length > 0,
        timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS
      });
    },
    input: {
      corePluginId: DEMO_CORE_PLUGIN_ID,
      settingTabId: CORE_PLUGINS_SETTING_TAB_ID
    },
    vaultPath: vaultPath()
  });
  await clearNotices();
  await restPointer();
}

/**
 * Parks the pointer where it hovers nothing, drops the focus, and lets the hover and focus styles fade. The Settings
 * modal focuses its search box when it opens and the toggle click takes that focus away, so without the blur the first
 * and last frames differ by the box's focus ring.
 */
async function restPointer(): Promise<void> {
  await evalInObsidian({
    async callback({ lib: { moveMouse }, restPointer: point }): Promise<void> {
      const SETTLE_DELAY_IN_MILLISECONDS = 900;
      await moveMouse(point);
      const activeEl = activeDocument.activeElement;
      if (activeEl instanceof HTMLElement) {
        activeEl.blur();
      }
      await sleep(SETTLE_DELAY_IN_MILLISECONDS);
    },
    input: { restPointer: REST_POINTER },
    vaultPath: vaultPath()
  });
}

async function shoot(): Promise<Uint8Array> {
  const bytes = await captureObsidianScreenshot({
    heightInPixels: HEIGHT_IN_PIXELS,
    vaultPath: vaultPath(),
    widthInPixels: WIDTH_IN_PIXELS
  });

  expect(readPngDimensions(bytes)).toStrictEqual({
    heightInPixels: HEIGHT_IN_PIXELS,
    widthInPixels: WIDTH_IN_PIXELS
  });

  return bytes;
}

function vaultPath(): string {
  return getTemporaryVault().path;
}

/**
 * Waits until exactly one notice is on screen and has settled.
 *
 * @returns The texts of the notices on screen.
 */
async function waitForNotice(): Promise<string[]> {
  return await evalInObsidian({
    async callback({ lib: { waitUntil } }): Promise<string[]> {
      const WAIT_TIMEOUT_IN_MILLISECONDS = 20_000;
      const SETTLE_DELAY_IN_MILLISECONDS = 1200;
      await waitUntil({
        message: 'one notice',
        predicate: () => document.querySelectorAll('.notice').length === 1,
        timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS
      });
      await sleep(SETTLE_DELAY_IN_MILLISECONDS);
      return [...document.querySelectorAll('.notice')].map((noticeEl) => noticeEl.textContent);
    },
    vaultPath: vaultPath()
  });
}
