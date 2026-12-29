# The Sync state seam, measured too

Measured in the catalyst 1.15.0 `app.js` (`obsidian-versions/obsidian.asar`) on 2026-11-05.

- **The instance's own `status-change` is fired for every progress line**: `setStatus` (`app.js:171062`, `Uploading ...`, `Merging ...`, `Fully synced`), `requestSync` when `syncing` turns on, on a caught error and when its loop ends (`:171089`-`:171121`), and `setDirty` (`:171727`). So the event by itself says nothing.
- **`getStatus()` (`:171065`) is the state**: `uninitialized` until the data is loaded, `disconnected` with no remote vault, then `error` (an error, or a file waiting to be retried) before `paused` before `syncing` before `synced`. `SyncStatusEventsComponent` keeps the last value and announces only a different one. `setPause` (`:170853`) and the disconnect (`:170824`) both go through `setStatus`, so pause and disconnect are seen.
- **A pause hides the sync loop**: `requestSync` after `setPause(true)` sets `syncing` and fires, but `paused` outranks `syncing`, so nothing is announced until the resume.
- **Disable fires nothing, and the loop can fire after it.** `InternalPlugin.disable` (`:138974`) clears `enabled` before `onDisable` (`:170611`), which stops the server and the timer; the running `requestSync` loop checks `plugin.enabled` and still fires its last `status-change`. So nothing is announced while the wrapper is disabled. `enable` (`:138944`) sets `enabled` before `onEnable`, and the manager's `change` resets the baseline, so the re-enable is announced from its first real transition. The wrapper and the instance are the same objects across a reload.
- **Not a patch**: the event and the method are the plugin's own; the component only reads them.
