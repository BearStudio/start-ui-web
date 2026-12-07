import { defineConfig } from 'oxfmt';
import ultracite from 'ultracite/oxfmt';

export default defineConfig({
  ...ultracite,
  singleQuote: true,
  sortImports: {
    ...ultracite.sortImports,
    customGroups: [
      { groupName: 'styles', selector: 'side_effect_style' },
      { groupName: 'side-effects', selector: 'side_effect' },
      { groupName: 'lib', elementNamePattern: ['@/lib/**'] },
      { groupName: 'hooks', elementNamePattern: ['@/hooks/**'] },
      { groupName: 'data', elementNamePattern: ['@/data/**'] },
      {
        groupName: 'components',
        elementNamePattern: ['@/components/**', '@/container/**'],
      },
      { groupName: 'store', elementNamePattern: ['@/store/**'] },
      { groupName: 'types', elementNamePattern: ['@/types/**'] },
      { groupName: 'aliases', elementNamePattern: ['@/**'] },
    ],
    groups: [
      ['builtin', 'external', 'side-effects'],
      'styles',
      'lib',
      { newlinesBetween: false },
      'hooks',
      'data',
      'components',
      'store',
      'aliases',
      ['index', 'sibling', 'parent'],
      'types',
      'unknown',
    ],
  },
  sortTailwindcss: {
    ...ultracite.sortTailwindcss,
    stylesheet: './src/styles/app.css',
  },
  ignorePatterns: [
    ...ultracite.ignorePatterns,
    'public',
    '**/*.md',
    '**/*.mdx',
    '.env*',
  ],
});
