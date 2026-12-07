import { test as base } from '@playwright/test';
import type { ExtendedPage } from 'e2e/utils/page';
import { pageWithUtils } from 'e2e/utils/page';

const test = base.extend<ExtendedPage>({
  page: pageWithUtils,
});

export * from '@playwright/test';

export { test };
