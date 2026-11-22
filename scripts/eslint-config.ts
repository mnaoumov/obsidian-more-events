import type { Linter } from 'eslint';

import { defineEslintConfigs } from '@mnaoumov/obsidian-dev-toolkit/linters/eslint-config';
import { defineConfig } from 'eslint/config';

export const configs: Linter.Config[] = defineEslintConfigs({
  customConfigs(context) {
    return defineConfig({
      files: context.allFiles(),
      rules: {
        'typescript-dev-toolkit/no-undefined-return-type': 'error'
      }
    }, {
      rules: {
        'obsidianmd/ui/sentence-case': [
          'error',
          {
            // The demo vault's notices name Obsidian's own views, plugins and settings pages as Obsidian spells them.
            brands: [
              'All properties',
              'Appearance',
              'Bases',
              'Bookmarks core plugin',
              'CSS snippets',
              'Community plugins',
              'Core plugins',
              'File Explorer',
              'History view',
              'Live Preview',
              'More options',
              'Properties heading',
              'Properties view',
              'React',
              'Reading',
              'Settings ->',
              'Settings sidebar',
              'Svelte',
              'Sync',
              'Web viewer'
            ]
          }
        ]
      }
    });
  }
});
