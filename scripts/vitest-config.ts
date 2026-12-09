import type { ObsidianPluginVitestConfigContext } from '@mnaoumov/obsidian-dev-toolkit/test-runners/vitest-config';
import type { TestProjectConfiguration } from 'vitest/config';

import { defineObsidianPluginVitestConfig } from '@mnaoumov/obsidian-dev-toolkit/test-runners/vitest-config';

/**
 * The screenshot-capture suites that write `images/screenshots/screenshot-*.png`.
 *
 * Named `*.desktop-capture.` / `*.android-capture.` rather than `*.desktop.` / `*.android.` so they match
 * NONE of the standard project globs. That keeps them out of `npm run test:integration` entirely —
 * capturing is an explicit operation (`npm run capture:screenshots`), not something every test run does.
 * Folding them into the standard projects would rewrite the PNGs on every run and dirty the tree
 * mid-release. The desktop glob names its FILE, because the README film shares the suffix.
 */
const DESKTOP_CAPTURE_TEST_FILES = 'src/**/screenshots.desktop-capture.integration.test.ts';
const ANDROID_CAPTURE_TEST_FILES = 'src/**/*.android-capture.integration.test.ts';

/**
 * The README's demo film, which writes PNG frames into `demo-films/` for `encode-demo-films`
 * (`npm run capture:films`). It shares the `*.desktop-capture.` suffix with the desktop listing shots, so each of
 * the two desktop capture projects names its FILE: refreshing the screenshots must not re-record the film, and the
 * other way round.
 */
const FILMS_CAPTURE_DESKTOP_TEST_FILES = 'src/**/toggle-core-plugin.desktop-capture.integration.test.ts';

/**
 * The AVD the mobile shots are taken on: 900x1600 at density 320, exactly the size the community store
 * asks for, so the capture needs no crop, no rescale and no letterbox. The shared `obsidian_test` AVD is a
 * Pixel 10 Pro XL and cannot produce it; resizing that one at runtime destroys the Appium session, because
 * the display change recreates the activity and with it the WebView the session is attached to.
 */
const SCREENSHOT_AVD_NAME = 'obsidian_screenshots';

const APPIUM_URL = 'http://localhost:4723';

/**
 * This AVD is cold-booted and rarely used, so Obsidian's first layout on it is far slower than on the
 * well-warmed shared one; the 90s default expires while it is still starting up.
 */
const LAYOUT_READY_TIMEOUT_IN_MILLISECONDS = 240_000;

/**
 * The demo-vault button suite. It drives a real desktop Obsidian like the desktop project, but opens
 * a copy of the in-repo `demo-vault/` rather than an empty vault — hence its own `globalSetup` — and
 * needs its own suffix so the desktop project does not also collect it and open it against a vault
 * with no notes in it.
 */
const DEMO_VAULT_TEST_FILES = 'src/**/*.demo-vault.integration.test.ts';

/**
 * One `it` per note runs every button in that note, and each button re-opens the note, walks the
 * preview to find itself and then waits up to 15s for a result. A note with a dozen buttons therefore
 * blows well past the desktop project's 30s default — which fails the whole note with a bare vitest
 * timeout instead of naming the button that actually misbehaved.
 */
const DEMO_VAULT_TIMEOUT_IN_MILLISECONDS = 600_000;

/**
 * The suites that need an Obsidian account: the core **Sync** and **Publish** menus exist only in a vault connected to
 * a remote vault and a site. They open a person's signed-in profile and test vault themselves (named by the
 * `MORE_EVENTS_ACCOUNT_PROFILE` and `MORE_EVENTS_ACCOUNT_VAULT` environment variables), so this project has no
 * temporary-vault setup, runs one file at a time because two instances on one profile corrupt it, and matches none of
 * the standard globs: `npm run test:integration` never collects it, and only `npm run test:integration:desktop-account`
 * runs it.
 */
const DESKTOP_ACCOUNT_TEST_FILES = 'src/**/*.desktop-account.integration.test.ts';

const DESKTOP_ACCOUNT_TIMEOUT_IN_MILLISECONDS = 180_000;

const DEFAULT_GLOBAL_SETUP = 'obsidian-integration-testing/vitest-global-setup-plugin';
const DEFAULT_SETUP = 'obsidian-integration-testing/vitest-setup';
const INTEGRATION_TEST_GLOBAL_SETUP = '@mnaoumov/obsidian-dev-toolkit/integration-test-vitest-global-setup';
const INTEGRATION_TEST_SETUP = '@mnaoumov/obsidian-dev-toolkit/integration-test-setup';

export const config = defineObsidianPluginVitestConfig({
  customProjects(context: ObsidianPluginVitestConfigContext): TestProjectConfiguration[] {
    return [
      {
        test: {
          environment: 'node',
          fileParallelism: false,
          hookTimeout: DESKTOP_ACCOUNT_TIMEOUT_IN_MILLISECONDS,
          include: [DESKTOP_ACCOUNT_TEST_FILES],
          name: 'integration-tests:desktop-account',
          testTimeout: DESKTOP_ACCOUNT_TIMEOUT_IN_MILLISECONDS
        }
      },
      {
        test: {
          ...context.desktop,
          include: [DESKTOP_CAPTURE_TEST_FILES],
          name: 'capture-screenshots:desktop'
        }
      },
      {
        test: {
          ...context.desktop,
          include: [FILMS_CAPTURE_DESKTOP_TEST_FILES],
          name: 'capture-films:desktop'
        }
      },
      {
        test: {
          ...context.android,
          environmentOptions: {
            obsidianTransport: {
              appiumUrl: APPIUM_URL,
              avdName: SCREENSHOT_AVD_NAME,
              layoutReadyTimeoutInMilliseconds: LAYOUT_READY_TIMEOUT_IN_MILLISECONDS,
              type: 'obsidian-android-appium'
            }
          },
          include: [ANDROID_CAPTURE_TEST_FILES],
          name: 'capture-screenshots:android'
        }
      },
      {
        test: {
          ...context.desktop,
          globalSetup: ['./scripts/demo-vault-global-setup.ts'],
          include: [DEMO_VAULT_TEST_FILES],
          name: 'integration-tests:demo-vault',
          // Its own `globalSetup` does not seed the harness plugin, so it keeps the plain setup file `editContext` replaced.
          setupFiles: [DEFAULT_SETUP],
          testTimeout: DEMO_VAULT_TIMEOUT_IN_MILLISECONDS
        }
      }
    ];
  },
  /*
   * Seeds `@mnaoumov/obsidian-dev-toolkit`'s integration-test harness plugin alongside the plugin under test, so an
   * `evalInObsidian` closure reaches the whole `@mnaoumov/obsidian-lib` surface as `lib.<helper>` - `lib.loadLeafOfType`
   * among them. Without it `lib` carries only the harness's own helpers.
   *
   * `integration-test-vitest-global-setup` replaces `obsidian-integration-testing/vitest-global-setup-plugin`, since it
   * does everything that one does plus the seeding, so listing both would create the vault twice. Edited here rather
   * than per project because `customProjects` runs after this and spreads `context.desktop` / `context.android`, so
   * the capture projects inherit the same wiring.
   */
  editContext(context: ObsidianPluginVitestConfigContext): void {
    for (const project of [context.android, context.desktop]) {
      project.globalSetup = [...toArray(project.globalSetup).filter((setup) => setup !== DEFAULT_GLOBAL_SETUP), INTEGRATION_TEST_GLOBAL_SETUP];
      project.setupFiles = [...toArray(project.setupFiles), INTEGRATION_TEST_SETUP];
    }
  }
});

function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}
