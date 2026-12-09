import { expect, test } from 'e2e/utils';
import { randomUUID } from 'node:crypto';

const email = process.env.MOCKATOO_TEST_EMAIL;
const password = process.env.MOCKATOO_TEST_PASSWORD;

test.describe('Login with GitHub', () => {
  test('Redirects to the mock GitHub login', async ({ page }) => {
    await page.to('/login');
    await page.getByRole('button', { name: /GitHub/ }).click();
    // The mock's GitHub authorize endpoint bounces anonymous visitors to its
    // own login, with the authorize request as the `next` parameter.
    await expect(page).toHaveURL(
      /^https:\/\/app\.mockatoo\.globalunderdog\.com\/login\?next=%2Fgithub%2F/
    );
    await expect(page.locator('#email')).toBeVisible();
  });

  test('Login as a new user', async ({ page }) => {
    test.skip(
      !email || !password,
      'Set MOCKATOO_TEST_EMAIL and MOCKATOO_TEST_PASSWORD to run the full GitHub login (free test account: https://app.mockatoo.globalunderdog.com)'
    );
    if (!email || !password) return;
    // A fresh address so each run creates a new user
    const mockedEmail = email.replace('@', `+start-ui-${randomUUID()}@`);

    await page.to('/login');
    await page.getByRole('button', { name: /GitHub/ }).click();
    await page.locator('#email').fill(mockedEmail);
    await page.locator('#password').fill(password);
    await page.getByRole('button', { name: 'Log in with password' }).click();
    await page.getByRole('button', { name: 'Authorize' }).click();
    await page.waitForURL('/app');
    // A new user lands on the onboarding page: complete it to reach the app
    await expect(
      page.getByRole('textbox', { name: 'What is your name?' })
    ).toBeVisible();
    // The app is server-rendered: wait for React to attach before clicking,
    // or the form submits natively (same invariant as `page.to`)
    await page.waitForFunction(() =>
      Object.keys(document.documentElement).some((key) =>
        key.startsWith('__reactFiber$')
      )
    );
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByTestId('layout-app')).toBeVisible();
  });
});
