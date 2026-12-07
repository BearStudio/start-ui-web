import { defineConfig } from 'oxlint';
import antiSlop from 'ultracite/oxlint/anti-slop';
import core from 'ultracite/oxlint/core';
import landmines from 'ultracite/oxlint/landmines';
import playwright from 'ultracite/oxlint/playwright';
import react from 'ultracite/oxlint/react';
import shadcn from 'ultracite/oxlint/shadcn';
import storybook from 'ultracite/oxlint/storybook';
import tanstack from 'ultracite/oxlint/tanstack';
import vitest from 'ultracite/oxlint/vitest';

// Preset rules the codebase breaks today. Fixed in a separate PR.
const failingRules = {
  'anti-slop/no-array-filter-map': 'off',
  'anti-slop/no-chained-type-assertions': 'off',
  'anti-slop/no-conditional-empty-object-spread': 'off',
  'anti-slop/no-known-value-widening': 'off',
  'anti-slop/no-module-mocking': 'off',
  'anti-slop/no-runtime-typeof': 'off',
  'anti-slop/no-unknown-parameters': 'off',
  'anti-slop/no-unknown-returns': 'off',
  'anti-slop/no-unsafe-dictionary-type': 'off',
  'anti-slop/require-readable-spacing': 'off',
  'anti-slop/require-safety-comment-for-type-assertion': 'off',
  'func-style': 'off',
  'import/no-cycle': 'off',
  'landmines-testing/no-test-doubles': 'off',
  'landmines-testing/no-unsignaled-poll': 'off',
  'no-use-before-define': 'off',
  'vitest/no-conditional-expect': 'off',
  'vitest/prefer-describe-function-title': 'off',
  'vitest/prefer-expect-resolves': 'off',
  'vitest/prefer-import-in-mock': 'off',
  'vitest/require-mock-type-parameters': 'off',
  'vitest/require-top-level-describe': 'off',
} as const;

export default defineConfig({
  env: core.env,
  extends: [
    core,
    react,
    tanstack,
    vitest,
    storybook,
    playwright,
    shadcn,
    landmines,
    antiSlop,
  ],
  ignorePatterns: core.ignorePatterns,
  jsPlugins: [
    ...shadcn.jsPlugins,
    ...landmines.jsPlugins,
    '@tanstack/eslint-plugin-query',
    '@tanstack/eslint-plugin-router',
    'eslint-plugin-storybook',
  ],
  rules: {
    curly: 'off',
    // Base UI `render` props carry the label from the component children
    'jsx-a11y/control-has-associated-label': 'off',
    // Tests are named `*.spec.ts` (Playwright e2e, Vitest projects)
    'landmines-structure/test-file-names': 'off',
    // The codebase relies on explanatory comments
    'landmines-style/no-comments': 'off',
    'landmines-types/no-explicit-return-types': 'off',
    // oRPC middlewares call `next()` and work on its result
    'node/callback-return': 'off',
    '@tanstack/query/exhaustive-deps': 'error',
    '@tanstack/query/no-rest-destructuring': 'warn',
    '@tanstack/query/stable-query-client': 'error',
    '@tanstack/query/no-unstable-deps': 'error',
    '@tanstack/query/infinite-query-property-order': 'error',
    '@tanstack/query/no-void-query-fn': 'error',
    '@tanstack/query/mutation-property-order': 'error',
    '@tanstack/query/prefer-query-options': 'error',
    '@tanstack/router/create-route-property-order': 'warn',
    '@tanstack/router/route-param-names': 'error',
    'shadcn/no-restyle': [
      'error',
      {
        allow: ['layout'],
        contracts: [
          {
            pattern: '^CardTitle$',
            allow: ['layout', 'typography'],
            deny: ['font-*'],
          },
          {
            pattern: '^(CardContent|ResponsiveDrawerBody)$',
            allow: ['layout', 'spacing'],
          },
        ],
      },
    ],
    'shadcn/no-unknown-classes': ['error', { allow: ['toaster'] }],
  },
  overrides: [
    {
      files: ['src/**/*'],
      rules: {
        'node/no-process-env': 'error',
      },
    },
    {
      files: ['**/*.stories.*'],
      rules: {
        'storybook/await-interactions': 'error',
        'storybook/context-in-play-function': 'error',
        'storybook/default-exports': 'error',
        'storybook/hierarchy-separator': 'warn',
        'storybook/no-redundant-story-name': 'warn',
        'storybook/no-renderer-packages': 'error',
        'storybook/prefer-pascal-case': 'warn',
        'storybook/story-exports': 'error',
        'storybook/use-storybook-expect': 'error',
        'storybook/use-storybook-testing-library': 'error',
        'storybook/no-uninstalled-addons': 'error',
      },
    },
    {
      files: ['src/emails/**'],
      rules: {
        'shadcn/no-inline-styles': 'off',
        'shadcn/no-raw-colors': 'off',
        'shadcn/no-arbitrary-values': 'off',
        'shadcn/no-unknown-classes': 'off',
      },
    },
    {
      // Tests are named `*.spec.ts` (Playwright e2e, Vitest projects)
      files: ['**/*.spec.*'],
      plugins: ['vitest'],
      rules: { 'vitest/consistent-test-filename': 'off' },
    },
    {
      // shadcn/ui primitives keep their upstream markup
      files: ['src/components/ui/**', 'src/components/upload/**'],
      rules: {
        'jsx-a11y/label-has-associated-control': 'off',
        'jsx-a11y/no-noninteractive-element-interactions': 'off',
        'jsx-a11y/prefer-tag-over-role': 'off',
        'unicorn/no-document-cookie': 'off',
      },
    },
    {
      // Native confirm dialog before leaving a page with unsaved changes
      files: ['src/components/prevent-navigation.tsx'],
      rules: { 'no-alert': 'off' },
    },
    {
      // MailDev UI needs scripts and its own origin to run in the iframe
      files: ['src/devtools/maildev.tsx'],
      rules: { 'react/iframe-missing-sandbox': 'off' },
    },
    {
      files: ['**/*'],
      plugins: ['vitest'],
      rules: failingRules,
    },
  ],
});
