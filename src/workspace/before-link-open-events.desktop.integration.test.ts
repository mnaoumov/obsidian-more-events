import { evalInObsidian } from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  describe,
  expect,
  it
} from 'vitest';

interface LinkOpenObservation {
  readonly current: null | string;
  readonly exists: boolean;
  readonly leafMatches: boolean;
  readonly linktext: string;
  readonly sourcePath: string;
}

describe('Before link open events', () => {
  it('should announce a trusted internal-link click before navigation and a missing target before creation', async () => {
    const result = await evalInObsidian({
      async callback({ app, lib: { clickElement, waitUntil } }) {
        const source = await app.vault.create('before-link-source.md', '[[before-link-target#Heading]]');
        const target = await app.vault.create('before-link-target.md', '# Heading');
        const leaf = app.workspace.getLeaf(true);
        await leaf.openFile(source, { state: { mode: 'preview' } });
        await app.workspace.revealLeaf(leaf);
        const calls: LinkOpenObservation[] = [];
        const ref = app.workspace.on('more-events:before-link-open', (subject, request) => {
          calls.push({ ...request, current: app.workspace.getActiveFile()?.path ?? null, exists: app.vault.getAbstractFileByPath('before-link-missing.md') !== null, leafMatches: subject === leaf });
        });
        try {
          await waitUntil({ message: 'rendered internal link', predicate: () => leaf.view.containerEl.querySelector('a.internal-link') !== null });
          const link = leaf.view.containerEl.querySelector('a.internal-link');
          if (!(link instanceof HTMLElement)) {
            throw new TypeError('Missing internal link');
          }
          await clickElement({ element: link });
          await waitUntil({ message: 'native link navigation', predicate: () => app.workspace.getActiveFile() === target });
          await leaf.openLinkText('before-link-missing', source.path);
          return { calls, created: app.vault.getAbstractFileByPath('before-link-missing.md') !== null };
        } finally {
          app.workspace.offref(ref);
          leaf.detach();
        }
      },
      vaultPath: getTemporaryVault().path
    });
    expect(result).toEqual({
      calls: [
        { current: 'before-link-source.md', exists: false, leafMatches: true, linktext: 'before-link-target#Heading', sourcePath: 'before-link-source.md' },
        { current: 'before-link-target.md', exists: false, leafMatches: true, linktext: 'before-link-missing', sourcePath: 'before-link-source.md' }
      ],
      created: true
    });
  });

  it('should let a listener cancel a trusted click, a missing target and a new tab', async () => {
    const result = await evalInObsidian({
      async callback({ app, lib: { clickElement, waitUntil } }) {
        const source = await app.vault.create('cancel-link-source.md', '[[cancel-link-target]]');
        await app.vault.create('cancel-link-target.md', 'Target');
        const leaf = app.workspace.getLeaf(true);
        await leaf.openFile(source, { state: { mode: 'preview' } });
        await app.workspace.revealLeaf(leaf);
        const calls: string[] = [];
        const newLeafTypes: string[] = [];
        let shouldCancel = true;
        const ref = app.workspace.on('more-events:before-link-open', (subject, request, cancellation) => {
          calls.push(request.linktext);
          if (!shouldCancel) {
            return;
          }
          cancellation.cancel();
          if (subject === leaf) {
            return;
          }
          newLeafTypes.push(subject.view.getViewType());
          subject.detach();
        });
        try {
          await waitUntil({ message: 'rendered internal link', predicate: () => leaf.view.containerEl.querySelector('a.internal-link') !== null });
          const link = leaf.view.containerEl.querySelector('a.internal-link');
          if (!(link instanceof HTMLElement)) {
            throw new TypeError('Missing internal link');
          }
          await clickElement({ element: link });
          await waitUntil({ message: 'cancelled link request', predicate: () => calls.length === 1 });
          await leaf.openLinkText('cancel-link-missing', source.path);
          await app.workspace.openLinkText('cancel-link-missing', source.path, 'tab');
          const pathAfterCancel = leaf.getViewState().state?.['file'];
          const isCreated = app.vault.getAbstractFileByPath('cancel-link-missing.md') !== null;
          await app.workspace.revealLeaf(leaf);
          shouldCancel = false;
          await clickElement({ element: link });
          await waitUntil({ message: 'allowed link navigation', predicate: () => leaf.getViewState().state?.['file'] === 'cancel-link-target.md' });
          return { calls, created: isCreated, newLeafTypes, pathAfterCancel };
        } finally {
          app.workspace.offref(ref);
          leaf.detach();
        }
      },
      vaultPath: getTemporaryVault().path
    });
    expect(result).toEqual({
      calls: ['cancel-link-target', 'cancel-link-missing', 'cancel-link-missing', 'cancel-link-target'],
      created: false,
      newLeafTypes: ['empty'],
      pathAfterCancel: 'cancel-link-source.md'
    });
  });
});
