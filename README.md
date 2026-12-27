# More Events

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-more-events)](https://github.com/mnaoumov/obsidian-more-events/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27more-events%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/more-events) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-more-events?label=Obsidian)](https://github.com/mnaoumov/obsidian-more-events/blob/main/manifest.json) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-more-events)

Publishes the events the app does not, named and typed on `app.workspace`, so any plugin can subscribe with no extra dependency.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-more-events/blob/HEAD/images/films/toggle-core-plugin.mp4"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/mnaoumov/obsidian-more-events/HEAD/images/films/toggle-core-plugin.png"><img src="images/films/toggle-core-plugin.gif" alt="In Settings -> Core plugins, Canvas is turned off and back on, and a listening plugin shows a notice each time: Disabled by the user, then Enabled by the user" width="600"></picture></a>

<!-- markdownlint-enable MD033 -->

- Plugin lifecycle events: a core or community plugin enabled, disabled or uninstalled, and whether a person did it.
- Context menu events for the menus Obsidian raises none for, so another plugin can add its items.
- File, canvas, task, command, workspace, Sync and mobile keyboard events.
- One patch per vault, installed by this plugin, instead of one per plugin that needs the event.
- A typed contract, `api.d.ts`, that a plugin copies, with no package to install.

## Quick start

1. Install the plugin from [the official Community Plugins repository](https://community.obsidian.md/plugins/more-events) and enable it.
2. In your own plugin, subscribe to an event, for example `this.registerEvent(this.app.workspace.on('more-events:core-plugin-enabled', ...))`.
3. Copy [`api.d.ts`](https://github.com/mnaoumov/obsidian-more-events/blob/HEAD/api.d.ts) into your project for the event names and payload types.

The documentation is an interactive demo vault, with buttons that subscribe to the events live. You can open it by:

1. [Browsing it online](https://mnaoumov.dev/obsidian-more-events/), with nothing installed.
2. Running the `More Events: Open demo vault` command, on desktop.
3. Downloading `more-events-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-more-events/releases).

## Feature tour

### Plugin lifecycle

A listener is told when a core or community plugin is enabled, disabled or uninstalled, with its id, its name and whether a person toggled it in Settings. Plugins loaded while Obsidian starts are the baseline, so the events do not depend on load order.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-more-events/blob/HEAD/images/screenshots/screenshot-desktop-2.png"><img src="images/screenshots/screenshot-desktop-2.png" alt="Any community plugin too, named the moment it loads" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Core plugin events](https://mnaoumov.dev/obsidian-more-events/guides/core-plugin-events/), [Community plugin events](https://mnaoumov.dev/obsidian-more-events/guides/community-plugin-events/)

### Context menus

Most of Obsidian's context menus raise no event, so a plugin cannot add an item to them. `More Events` announces them, from the Bookmarks view and the ribbon to PDF pages, table cells and Bases columns, before the menu opens, and relays the ones Obsidian raises but does not document.

More: [Context menu events](https://mnaoumov.dev/obsidian-more-events/guides/context-menu-events/)

### Files and commands

A new file is announced once it holds its content, even when `obsidian://new` writes it after creating it. Saves, property changes and every command Obsidian dispatches are announced too, and a listener can cancel a command before it runs.

More: [File events](https://mnaoumov.dev/obsidian-more-events/guides/file-events/), [Command events](https://mnaoumov.dev/obsidian-more-events/guides/command-events/)

### Canvas

Selection, content, read-only and card editing changes, the viewport, a card rendered, and a hook to add a button to the toolbar above a selection.

More: [Canvas events](https://mnaoumov.dev/obsidian-more-events/guides/canvas-events/)

### Workspace, tasks and more

A tab closed, a view shown or hidden, a note switched between reading and editing, a Reading view finished rendering, the metadata index ready, a task checkbox clicked, a vault setting changed, a link about to open, the Sync state and the mobile keyboard. A listener can cancel a link before it opens.

More: [Workspace events](https://mnaoumov.dev/obsidian-more-events/guides/workspace-events/), [Task events](https://mnaoumov.dev/obsidian-more-events/guides/task-events/), [Sync events](https://mnaoumov.dev/obsidian-more-events/guides/sync-events/), [Mobile keyboard events](https://mnaoumov.dev/obsidian-more-events/guides/mobile-keyboard-events/)

## Documentation

- [Documentation](https://mnaoumov.dev/obsidian-more-events/): the demo vault as a website, one guide per set of events.
- [For plugin developers](https://mnaoumov.dev/obsidian-more-events/guides/for-plugin-developers/): subscribing, the registry API and its version range.
- [Why it patches](https://mnaoumov.dev/obsidian-more-events/guides/why-it-patches/): why one shared patch beats one per plugin, and how menus are told apart.
- [Index readiness](https://mnaoumov.dev/obsidian-more-events/guides/index-readiness/) and [Configuration events](https://mnaoumov.dev/obsidian-more-events/guides/configuration-events/): the remaining sets.
- [API reference](https://github.com/mnaoumov/obsidian-more-events/blob/HEAD/docs/api.md): the events and the API declared in `api.d.ts`, and the copyable contract in `api-contract.ts`.
- [Debugging](https://mnaoumov.dev/obsidian-lib/guides/debugging/): debug messages for this plugin (id: `more-events`) are hidden by default.
- [Changelog](https://github.com/mnaoumov/obsidian-more-events/blob/HEAD/CHANGELOG.md)
- [Contributing](https://github.com/mnaoumov/obsidian-more-events/blob/HEAD/CONTRIBUTING.md)
- [Beta versions](https://github.com/mnaoumov/obsidian-more-events/releases): install the latest beta with [BRAT](https://community.obsidian.md/plugins/obsidian42-brat), by clicking [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-more-events).

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

| Plugin | Features | How `More Events` differs |
| --- | --- | --- |
| [`Advanced Canvas`](https://community.obsidian.md/plugins/advanced-canvas) | Canvas styling, presentations and flowcharts; publishes canvas events other plugins subscribe to, including viewport, node render, drag, undo and redo; request events a listener can answer to change the canvas | Covers part of `Advanced Canvas`: only its canvas events; adds: events for plugins, menus, files, commands, tasks, the workspace, Sync and the mobile keyboard; omits: canvas features for users, and events that let a listener change the canvas |
| [`Vault Automation`](https://github.com/EugeneChan00/obsidian-vault-automation) | Property-change and path events filtered by folder, key or value; note, property, canvas and window actions for adapter plugins | Overlaps `Vault Automation`'s property-change events; adds: every other event set, and a typed contract a plugin can copy; omits: actions, filters and adapters |

Last searched for similar plugins on 2026-11-23.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-more-events/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the `More Events: Report a bug` command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in. `More Events: Request a feature` opens the feature request form with the plugin version filled in, and `More Events: Start a discussion` opens a new question in the repository's Discussions.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-more-events/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
