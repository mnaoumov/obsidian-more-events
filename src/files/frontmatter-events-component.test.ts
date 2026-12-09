import type {
  App,
  CachedMetadata,
  TFile
} from 'obsidian';

import { sleep } from '@mnaoumov/typescript-lib/async';
import { castTo } from '@mnaoumov/typescript-lib/object-utils';
import { Events } from 'obsidian-test-mocks/obsidian';
import {
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { FrontmatterEventsComponent } from './frontmatter-events-component.ts';

interface FakeMetadataCache extends Events {
  readonly finishFirstIndex: () => void;
  readonly finishIndexing: () => void;
  readonly getFileCache: (file: TFile) => CachedMetadata | null;
  readonly initialized: boolean;
  readonly isCacheClean: () => boolean;
  readonly onCleanCache: (callback: () => void) => void;
}
interface FakeMetadataCacheOptions {
  readonly getFileCache?: (file: TFile) => CachedMetadata | null;
  readonly isIndexing?: boolean;
  readonly isInitialized?: boolean;
}
interface MutableChange {
  readonly newValues: NestedValues;
}
interface NestedValue {
  // eslint-disable-next-line typescript-dev-toolkit/readonly-interface-members -- Tests mutate the copied payload.
  value: string;
}
interface NestedValues {
  readonly nested: NestedValue;
}

describe('FrontmatterEventsComponent', () => {
  it('should diff properties, ignore body edits, preserve snapshots across rename and detach on unload', async () => {
    const file = castTo<TFile>({ path: 'alpha.md' });
    const pendingFile = castTo<TFile>({ path: 'bravo.md' });
    const cache: CachedMetadata = { frontmatter: { nested: { value: 1 }, position: {}, status: 'alpha' } };
    const metadataCache = createMetadataCache({ getFileCache: (candidate) => candidate === file ? cache : null });
    const vault = Object.assign(new Events(), { getMarkdownFiles: () => [file, pendingFile] });
    const trigger = vi.fn();
    const component = new FrontmatterEventsComponent({ app: castTo<App>({ metadataCache, vault, workspace: { trigger } }) });
    component.load();
    await flush();
    try {
      changed(file, { frontmatter: { nested: { value: 1 }, position: { start: 9 }, status: 'alpha' } });
      expect(trigger).not.toHaveBeenCalled();
      changed(pendingFile, {});
      expect(trigger).not.toHaveBeenCalled();
      changed(pendingFile, { frontmatter: { added: null } });
      expect(trigger.mock.calls[0]).toEqual(['more-events:frontmatter-changed', pendingFile, { changedKeys: ['added'], newValues: { added: null }, oldValues: {} }]);
      file.path = 'renamed.md';
      changed(file, { frontmatter: { added: ['bravo'], nested: { value: 2 } } });
      expect(trigger.mock.calls[1]).toEqual(['more-events:frontmatter-changed', file, {
        changedKeys: ['added', 'nested', 'status'],
        newValues: { added: ['bravo'], nested: { value: 2 } },
        oldValues: { nested: { value: 1 }, status: 'alpha' }
      }]);
      changed(file, {});
      expect(trigger.mock.calls[2]?.[2]).toEqual({ changedKeys: ['added', 'nested'], newValues: {}, oldValues: { added: ['bravo'], nested: { value: 2 } } });
      vault.trigger('delete', file);
      changed(file, { frontmatter: { recreated: true } });
      expect(trigger).toHaveBeenCalledTimes(3);
    } finally {
      component.unload();
    }
    changed(file, {});
    expect(trigger).toHaveBeenCalledTimes(3);

    function changed(candidate: TFile, next: CachedMetadata): void {
      metadataCache.trigger('changed', candidate, '', next);
    }
  });

  it('should keep cache mutation and listener mutation out of future old values', async () => {
    const file = castTo<TFile>({});
    const nested = { value: 'alpha' };
    const metadataCache = createMetadataCache({ getFileCache: () => ({ frontmatter: { nested } }) });
    const vault = Object.assign(new Events(), { getMarkdownFiles: () => [file] });
    const trigger = vi.fn();
    const component = new FrontmatterEventsComponent({ app: castTo<App>({ metadataCache, vault, workspace: { trigger } }) });
    component.load();
    await flush();
    try {
      nested.value = 'bravo';
      metadataCache.trigger('changed', file, '', { frontmatter: { nested } });
      expect(trigger.mock.calls[0]?.[2]).toEqual({ changedKeys: ['nested'], newValues: { nested: { value: 'bravo' } }, oldValues: { nested: { value: 'alpha' } } });
      const change = castTo<MutableChange>(trigger.mock.calls[0]?.[2]);
      change.newValues.nested.value = 'listener mutation';
      metadataCache.trigger('changed', file, '', {});
      expect(trigger.mock.calls[1]?.[2]).toEqual({ changedKeys: ['nested'], newValues: {}, oldValues: { nested: { value: 'bravo' } } });
    } finally {
      component.unload();
    }
  });

  it('should keep a snapshot taken while indexing over the baseline read once the cache is clean', async () => {
    const file = castTo<TFile>({ path: 'alpha.md' });
    const otherFile = castTo<TFile>({ path: 'bravo.md' });
    const metadataCache = createMetadataCache({
      getFileCache: (candidate) => ({ frontmatter: ({ status: candidate === file ? 'stale' : 'other' }) }),
      isIndexing: true
    });
    const vault = Object.assign(new Events(), { getMarkdownFiles: () => [file, otherFile] });
    const trigger = vi.fn();
    const component = new FrontmatterEventsComponent({ app: castTo<App>({ metadataCache, vault, workspace: { trigger } }) });
    component.load();
    try {
      metadataCache.trigger('changed', file, '', { frontmatter: { status: 'indexed' } });
      expect(trigger).not.toHaveBeenCalled();
      metadataCache.finishIndexing();
      await flush();
      metadataCache.trigger('changed', file, '', { frontmatter: { status: 'indexed' } });
      expect(trigger).not.toHaveBeenCalled();
      metadataCache.trigger('changed', otherFile, '', { frontmatter: { status: 'edited' } });
      expect(trigger.mock.calls[0]).toEqual(['more-events:frontmatter-changed', otherFile, { changedKeys: ['status'], newValues: { status: 'edited' }, oldValues: { status: 'other' } }]);
    } finally {
      component.unload();
    }
  });

  it('should not take the baseline before the first index finishes, though the empty cache reads as clean', async () => {
    const getMarkdownFiles = vi.fn(() => []);
    const metadataCache = createMetadataCache({ isInitialized: false });
    const component = new FrontmatterEventsComponent({ app: castTo<App>({ metadataCache, vault: Object.assign(new Events(), { getMarkdownFiles }), workspace: { trigger: vi.fn() } }) });
    component.load();
    try {
      // A short sleep, not a flush: the baseline is parked on the `finished` event on purpose.
      await sleep({ milliseconds: 50 });
      expect(getMarkdownFiles).not.toHaveBeenCalled();
      metadataCache.finishFirstIndex();
      await flush();
      expect(getMarkdownFiles).toHaveBeenCalledOnce();
    } finally {
      component.unload();
    }
  });

  it('should not take a baseline when unloaded before the cache is clean', async () => {
    const getMarkdownFiles = vi.fn(() => []);
    const metadataCache = createMetadataCache({ isIndexing: true });
    const component = new FrontmatterEventsComponent({ app: castTo<App>({ metadataCache, vault: Object.assign(new Events(), { getMarkdownFiles }), workspace: { trigger: vi.fn() } }) });
    component.load();
    component.unload();
    metadataCache.finishIndexing();
    await flush();
    expect(getMarkdownFiles).not.toHaveBeenCalled();
  });
});

function createMetadataCache(options: FakeMetadataCacheOptions): FakeMetadataCache {
  let isClean = !options.isIndexing;
  let isInitialized = options.isInitialized ?? true;
  const callbacks: (() => void)[] = [];
  const metadataCache = Object.assign(new Events(), {
    finishFirstIndex(): void {
      isInitialized = true;
      metadataCache.trigger('finished');
    },
    finishIndexing(): void {
      isClean = true;
      for (const callback of callbacks.splice(0)) {
        callback();
      }
    },
    getFileCache: options.getFileCache ?? ((): null => null),
    isCacheClean(): boolean {
      return isClean;
    },
    onCleanCache(callback: () => void): void {
      if (isClean) {
        callback();
        return;
      }
      callbacks.push(callback);
    }
  });
  // A getter, not a value: `Object.assign` would copy a getter as a snapshot of its first value.
  Object.defineProperty(metadataCache, 'initialized', { get: (): boolean => isInitialized });
  return castTo<FakeMetadataCache>(metadataCache);
}

// The baseline waits on an already-resolved promise, so one zero-delay timer lets it finish.
async function flush(): Promise<void> {
  await sleep({ milliseconds: 0 });
}
