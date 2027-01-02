# Releasing

## Release traps

- **Try both integration suites with a CI probe before the preview scan.** The toolkit runs every desktop suite twice, the second time in the `integration-tests:desktop:after-layout-ready` project, and a red suite stops the CI release after the scan was already spent on that commit. A probe is a temporary branch whose `release.yml` sets `dry-run: true`, `probe: true` and the suite commands; its `probe-result` artifact holds the outcomes.
- **`@mnaoumov/typescript-dev-toolkit` is held at `~18.1.0`** (2027-01-01), because `@mnaoumov/obsidian-dev-toolkit` 19.6.1 does not accept 19 and the dependency sweep ends `resolve UNRESOLVABLE` without the hold. Its `pinned-versions.json` check fails the sweep once the peer range moves: go back to a caret range then.
- **The plugin id `more-events` is permanent.** The community directory has listed it since 2026-09-30, and a listed id can never be renamed.
- **The demo-vault asset is `more-events-demo-vault.zip`, unversioned**, and it unzips into one `more-events-demo-vault-<version>` folder. Do not reintroduce the versioned asset name — no release produces it.
- **The demo-vault suite floors `CodeScript Toolkit` at `minVersion: '15.0.0'`** in `scripts/demo-vault-global-setup.ts`. `demoSetup.ts` reaches this plugin's API through the `@mnaoumov/obsidian-lib` copy that `CodeScript Toolkit` serves, and only 15.0.0 serves `obsidian-lib` 6, the registry this plugin publishes on. Without the floor, the harness reuses whatever gitignored copy a warm checkout already has. The `1.1.1` preflight failed that way on a 13.7.1 copy, with `Failed to load module: .../demoSetup.ts` on every button. Raise the floor when the plugin moves to a lib major that a newer `CodeScript Toolkit` is the first to serve.
- **`scripts/version.ts` carries no template-release guard, and must stay that way.** The sample-plugin-extended template disables its own release with such a guard; a scaffold that copies it re-arms it against the new plugin and makes every release throw.

## The directory's automated review

**The directory's automated review of `1.0.1` raised three non-passing findings, and all three are expected.** The first is a *Recommendation* against the `more-events-demo-vault.zip` release asset, which is deliberate. The other two are *Warnings* for direct `fs` access and Electron IPC. This plugin's own code causes neither: both come from the demo-vault opener that every plugin in this collection bundles from `@mnaoumov/obsidian-lib`. None of the three calls for a code change here.
