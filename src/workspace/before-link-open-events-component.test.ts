import type { App } from 'obsidian';

import { noopAsync } from '@mnaoumov/typescript-lib/function';
import { castTo } from '@mnaoumov/typescript-lib/object-utils';
import { WorkspaceLeaf } from 'obsidian';
import {
  describe,
  expect,
  it,
  vi
} from 'vitest';

import type { Cancellation } from '../../api.d.ts';

import { BeforeLinkOpenEventsComponent } from './before-link-open-events-component.ts';

describe('BeforeLinkOpenEventsComponent', () => {
  it('should announce before navigation, preserve arguments and promise, exclude foreign leaves and restore on unload', async () => {
    const order: string[] = [];
    const result = noopAsync();
    const fallback = vi.fn(() => {
      order.push('open');
      return result;
    });
    const original = Object.getOwnPropertyDescriptor(WorkspaceLeaf.prototype, 'openLinkText');
    Object.defineProperty(WorkspaceLeaf.prototype, 'openLinkText', { configurable: true, value: fallback, writable: true });
    const leaf = castTo<WorkspaceLeaf>(Object.create(WorkspaceLeaf.prototype));
    const foreignLeaf = castTo<WorkspaceLeaf>(Object.create(WorkspaceLeaf.prototype));
    const trigger = vi.fn(() => {
      order.push('event');
    });
    const component = new BeforeLinkOpenEventsComponent({
      app: castTo<App>({
        workspace: {
          iterateAllLeaves: (callback: (value: WorkspaceLeaf) => void) => {
            callback(leaf);
          },
          trigger
        }
      })
    });
    try {
      component.load();
      const options = { active: false };
      expect(leaf.openLinkText('Target#Heading', 'Source.md', options)).toBe(result);
      expect(order).toEqual(['event', 'open']);
      expect(trigger).toHaveBeenCalledExactlyOnceWith('more-events:before-link-open', leaf, {
        linktext: 'Target#Heading',
        sourcePath: 'Source.md'
      }, expect.objectContaining({ isCancelled: false }));
      expect(fallback).toHaveBeenCalledExactlyOnceWith('Target#Heading', 'Source.md', options);
      await foreignLeaf.openLinkText('Other', '');
      expect(trigger).toHaveBeenCalledTimes(1);
      component.unload();
      expect(WorkspaceLeaf.prototype.openLinkText).toBe(fallback);
      await leaf.openLinkText('After', '');
      expect(trigger).toHaveBeenCalledTimes(1);
    } finally {
      component.unload();
      if (original) {
        Object.defineProperty(WorkspaceLeaf.prototype, 'openLinkText', original);
      } else {
        Reflect.deleteProperty(WorkspaceLeaf.prototype, 'openLinkText');
      }
    }
  });

  it('should not call Obsidian and should still fulfill after a cancel', async () => {
    const fallback = vi.fn(noopAsync);
    const original = Object.getOwnPropertyDescriptor(WorkspaceLeaf.prototype, 'openLinkText');
    Object.defineProperty(WorkspaceLeaf.prototype, 'openLinkText', { configurable: true, value: fallback, writable: true });
    const leaf = castTo<WorkspaceLeaf>(Object.create(WorkspaceLeaf.prototype));
    const trigger = vi.fn((_name: string, _leaf: WorkspaceLeaf, _request: unknown, cancellation: Cancellation) => {
      cancellation.cancel();
    });
    const component = new BeforeLinkOpenEventsComponent({
      app: castTo<App>({
        workspace: {
          iterateAllLeaves: (callback: (value: WorkspaceLeaf) => void) => {
            callback(leaf);
          },
          trigger
        }
      })
    });
    try {
      component.load();
      await expect(leaf.openLinkText('Target', 'Source.md')).resolves.toBeUndefined();
      expect(trigger).toHaveBeenCalledOnce();
      expect(fallback).not.toHaveBeenCalled();
    } finally {
      component.unload();
      if (original) {
        Object.defineProperty(WorkspaceLeaf.prototype, 'openLinkText', original);
      } else {
        Reflect.deleteProperty(WorkspaceLeaf.prototype, 'openLinkText');
      }
    }
  });
});
