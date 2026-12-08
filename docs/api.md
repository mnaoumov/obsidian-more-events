# For plugin developers

The events and the API are declared in [`api.d.ts`](https://github.com/mnaoumov/obsidian-more-events/blob/HEAD/api.d.ts), which imports nothing but `obsidian`. The events need no API handle: copy the declarations into your project, or hardcode the names, and subscribe:

```ts
this.registerEvent(
  this.app.workspace.on('more-events:core-plugin-enabled', ({ corePluginId, corePluginName, isUserInitiated }) => {
    if (isUserInitiated) {
      console.log(`${corePluginName} (${corePluginId}) is back, because someone turned it back on`);
    }
  })
);

this.registerEvent(
  this.app.workspace.on('more-events:bookmarks-menu', (menu, bookmarks) => {
    menu.addItem((item) => {
      item.setTitle(`Log ${bookmarks.length} bookmark(s)`).onClick(() => {
        console.log(bookmarks.map((bookmark) => bookmark.path ?? bookmark.title));
      });
    });
  })
);
```

For the current state, and to know whether `More Events` is installed at all, take the API through the registry. The contract is **`1.17.0`** and moves independently of the plugin's own version, so ask for a range.

Beside `api.d.ts`, [`api-contract.ts`](https://github.com/mnaoumov/obsidian-more-events/blob/HEAD/api-contract.ts) holds the API's contract, `MORE_EVENTS_API_CONTRACT`: for every method, a schema over its arguments and a schema over what it returns. Copy it next to `api.d.ts` and pass it as the `contract`, so both sides check the same definition. It imports from one package besides `./api.d.ts`, [`@mnaoumov/typescript-lib`](https://www.npmjs.com/package/@mnaoumov/typescript-lib) (`1.3.0` or later). More in [For plugin developers](https://mnaoumov.dev/obsidian-more-events/guides/for-plugin-developers/).

```ts
import { watchPluginApi } from '@mnaoumov/obsidian-lib/plugin/plugin-api';

import type { MoreEventsApi } from './api.d.ts';

import { MORE_EVENTS_API_CONTRACT } from './api-contract.ts';

const moreEventsApiRef = watchPluginApi<MoreEventsApi>({
  apiVersionRange: '^1',
  app: this.app,
  component: this,
  contract: MORE_EVENTS_API_CONTRACT,
  pluginId: 'more-events'
});

// `value` is always current and never stale: it is `null` while `More Events` is not loaded, and becomes
// non-`null` on its own when it is.
const moreEventsApi = moreEventsApiRef.value;
if (moreEventsApi) {
  console.log(moreEventsApi.getEnabledCorePluginIds());
  console.log(moreEventsApi.isCorePluginEnabled('backlink'));
  console.log(moreEventsApi.getEnabledCommunityPluginIds());
  console.log(moreEventsApi.isCommunityPluginEnabled('dataview'));
}
```

If you would rather not depend on [`@mnaoumov/obsidian-lib`](https://www.npmjs.com/package/@mnaoumov/obsidian-lib) for that, the registry is a documented wire protocol you can read directly — see [Cross-plugin APIs](https://mnaoumov.dev/obsidian-lib/guides/cross-plugin-apis/).
