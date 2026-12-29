# Integration tests

## What the desktop suites prove

**The `*.desktop.integration.test.ts` suites are the tests that can fail for the right reason.** Everything else here runs against mocks, while this plugin's whole premise is a claim about the real app. `core-plugin-events` disables and re-enables the Canvas core plugin; `community-plugin-events` writes a two-line throwaway plugin into the temporary vault, calls `loadManifests()`, then enables and disables it. Both assert exactly one event of each kind, naming that plugin, and both drive the transition twice — once the way the Settings toggle does and once programmatically — because the payload now claims to tell those apart and only a real Obsidian can prove it does.

The community suite brings its own plugin rather than toggling one that is already there, and that is not fussiness: toggling `More Events` itself would unload the component under test, and toggling whatever else the run installed would make the suite depend on the harness's contents. Both suites are desktop-only deliberately: the components touch nothing platform-specific, and `plugin.android.integration.test.ts` already proves the plugin loads on Android, so an Android leg would buy an emulator run and no coverage. `screenshots.android-capture.integration.test.ts` is not a counter-example: it takes pictures for the listing and asserts nothing about the events that the desktop pair does not already assert.

**A suite that opens a Bases toolbar popover waits for it to close.** The popover is a `.menu` too and outlives its leaf by up to 1.5 s, so the next suite's wait for `.menu` finds it, returns before its own menu opens, and fails on an empty subject list. `bases-view-menu-events` did that to `bookmarks-menu-events` and `bases-column-menu-events` on CI (2026-12-29).

## The account suite

The **Sync** and **Publish** menus and the Sync state event exist only in a vault connected to a remote vault and a site, so their suite, `src/context-menus/account-menu-events.desktop-account.integration.test.ts`, needs an Obsidian account. Its `*.desktop-account.` infix matches none of the standard globs, so `npm run test:integration` and a release preflight never run it; `npm run test:integration:desktop-account` does, after `npm run build`. It reads three environment variables:

1. `MORE_EVENTS_ACCOUNT_PROFILE`: a persistent profile (`obsidian-integration-testing`'s `persistentUserDataDirectory`, 17.9.0 or later) that a person signed in once, with the vault connected to Sync and to a Publish site. A script or an agent never types, stores or logs the account or encryption password.
2. `MORE_EVENTS_ACCOUNT_VAULT`: that vault, opened in place. It must be a throwaway test vault: the suite copies the built plugin into its `.obsidian/plugins`, loads it without saving it to `community-plugins.json`, writes three notes, lets Sync upload them, deletes them and waits for the deletions to sync, and then removes the plugin folder and any `community-plugins.json` it caused (disabling a plugin writes an empty one).
3. `MORE_EVENTS_ACCOUNT_OBSIDIAN_VERSION` (optional): the Obsidian version to run, such as the latest public one.

**An updated app inside the profile wins over the version option (measured 2026-11-05).** Obsidian's updater keeps its download as `obsidian-<version>.asar` in the profile folder, and the installer shell loads the newest one it finds there, so with one present every run is that version whatever `MORE_EVENTS_ACCOUNT_OBSIDIAN_VERSION` says (the log shows `Loaded updated app`). The public 1.14.5 run had that file moved aside for the run and put back afterwards, and the updater dropped a new one in during the run, which was then deleted. Nothing in this repo can change that: it is the harness's to handle.
