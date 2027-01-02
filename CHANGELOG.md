# CHANGELOG

## 1.8.1

This release has 1 fix and 2 documentation changes. 4 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Fixed

- **context-menus:** announce the mobile tab button menu on Obsidian 1.16

### Documentation

- split AGENTS.md into topic files read on demand
- record the 1.8.0 release in AGENTS.md

## 1.8.0

This release has 3 new features, 4 fixes and 3 documentation changes. 8 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **commands:** add `Request a feature` and `Start a discussion`
- **workspace:** make more-events:before-link-open cancellable
- **commands:** add cancellable more-events:command-executing

### Fixed

- **settings:** never save the defaults over settings that could not be read
- **plugins:** announce an uninstall the vault was too busy to confirm
- **manifest:** give manifest.json and the README one description
- **context-menus:** announce the Bases view More options menu on Obsidian 1.16

### Documentation

- add .env.example with every key of .env
- **demo-vault:** leave the start-note welcome out of the docs site
- record the 1.7.1 release in AGENTS.md

## 1.7.1

This release has 2 fixes and 6 documentation changes. 10 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Fixed

- take the frontmatter baseline only once the metadata cache is ready
- **plugin-lifecycle:** take startup as the baseline, not as plugin load order

### Documentation

- rewrite the README to the four-audience skeleton
- record the demo film and move the developer guide
- build the documentation site from the demo vault
- **agents:** name the `Backlink Cache` successor in the patch notes
- keep tab menu items out of the command-name rule
- record the 1.7.0 release in AGENTS.md

## 1.7.0

This release has 2 new features, 3 fixes and 10 documentation changes. 9 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **canvas:** announce a canvas card rendered
- **canvas:** announce canvas viewport changes after a pan or zoom settles

### Fixed

- **deps:** float @mnaoumov/typescript-dev-toolkit to ^11.1.2
- **demo-vault:** render the command name and id as code in the command notice
- load again after an update or Hot Reload instead of failing on an already published API

### Documentation

- write command names as one code span, never bold
- **readme:** add the missing comma to the Debugging section
- write the remaining command names as code
- write command names as one code span
- write bare command names as code
- say the Open demo vault command is desktop-only
- refresh the See also section with Advanced Canvas and Vault Automation
- switch the README badge line to the plugin set
- confirm the mobile menus suite on the harness's closed-window retry
- record the 1.6.0 release in AGENTS.md

## 1.6.0

This release has 2 new features and 2 documentation changes. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

### New

- **mobile-keyboard:** publish the mobile keyboard events
- **context-menus:** publish the mobile tab button and share-sheet menus

### Documentation

- **changelog:** regroup the published release notes for readers
- record the 1.5.0 release in AGENTS.md

## 1.5.0

This release has 8 new features, 1 fix and 2 documentation changes. 2 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **sync:** publish the Sync state event
- **context-menus:** publish the Sync status, Sync history and Publish file menus
- publish configuration and before-link events
- publish workspace, index and uninstall events
- publish save, command and frontmatter events
- add the more-events:task-checkbox-clicked event
- add the canvas selection, content, read-only, card editing and toolbar events
- add the more-events:new-file-ready event

### Fixed

- **deps:** clear the glob cancellation advisory with a glob 14 override

### Documentation

- make issue attachments optional and strongly encouraged
- link to the Obsidian resources page

## 1.4.0

This release has 2 new features and 3 documentation changes. 5 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- add a Report a bug command
- publish canvas selection toolbar menu events

### Documentation

- **readme:** point bug reports at the Report a bug command
- add issue-filing instructions for AI agents
- record the 1.3.0 release of the context-menu events

## 1.3.0

This release has 17 new features, 2 fixes and 5 documentation changes. 5 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- publish PDF toolbar menu events
- publish File Explorer root menu events
- announce the Bases view settings More options menu
- relay the canvas connection drop menu
- context-menu events for the history buttons and the plugin row's More options button
- relays of the canvas node, connection and selection menus
- relays of the Search results, note margin and Properties heading menus
- context-menu events for the vault name, and relays of leaf-menu and tab-group-menu
- context-menu events for external images and Bases board columns
- context-menu events for PDF outline items and pages
- context-menu events for a property's icon and CSS snippet rows
- context-menu events for property values and Bases column headers
- context-menu events for Live Preview table cells and drag handles
- context-menu events for callouts and plugin settings tabs
- context-menu events for the sidebar toggle buttons and community plugin rows
- context-menu event for PDF page thumbnails
- context-menu events for All properties and Web viewer history items

### Fixed

- **deps:** resolve KaTeX and Moment audit findings
- **demo-vault:** turn Canvas on before opening the demo canvas

### Documentation

- move event reference tables into demo notes
- **readme:** combine related resources and plugin comparisons
- cut the README to one table row per event
- add Similar plugins section to README
- record the 1.2.0 release in AGENTS.md

## 1.2.0

This release has 2 new features and 1 documentation change.

### New

- publish the canvas view and ribbon context-menu events
- publish the bookmarks context-menu events

### Documentation

- record the 1.1.1 release and the `CodeScript Toolkit` floor in AGENTS.md

## 1.1.1

This release has 1 fix and 4 documentation changes. 8 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Fixed

- **demo-vault:** load the demo setup helpers from @mnaoumov/obsidian-lib

### Documentation

- shorten the debugging section
- **readme:** lead the Debugging section with `Advanced Debug Mode`
- mark plugin names as code
- record the 1.1.0 release in AGENTS.md

## 1.1.0

This release has 1 new feature and 2 documentation changes. 3 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **api:** merge the copyable api-contract.ts with full schemas

### Documentation

- merge marking plugin names as code
- merge the community directory listing links

## 1.0.1

This release has 1 fix and 1 documentation change. 6 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### Fixed

- **screenshots:** merge blurring the Settings search box before desktop frames

### Documentation

- **agents:** merge the 1.0.0 release record

## 1.0.0

This release has 4 new features, 5 fixes and 1 documentation change. 2 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **events:** say whether the user did it, as isUserInitiated on both payloads
- **screenshots:** decide what a screenshot can show for a plugin with no UI, then capture the set
- publish per-plugin community-plugin enabled and disabled events
- scaffold `More Events`

### Fixed

- **test:** merge the headless demo-vault toolkit install
- **deps:** restore the lockfile's missing resolved and integrity fields
- **deps:** override the `obsidian-integration-testing` peer so `npm` can resolve the tree
- **deps:** float devalue to 5.9.4, clearing GHSA-9rgm-9g3h-6x36
- **screenshots:** make the desktop capture reproducible

### Documentation

- **metadata:** describe the whole plugin, not its first set of events
