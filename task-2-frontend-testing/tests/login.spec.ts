import { test, expect } from '@playwright/test';

const VALID_USERNAME = process.env.VALID_USERNAME;
const VALID_PASSWORD = process.env.VALID_PASSWORD;

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('logs in successfully with valid credentials', async ({ page }) => {
    await page.getByLabel('Username').fill(VALID_USERNAME);
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(
      page.getByRole('heading', { name: `Welcome, ${VALID_USERNAME}!` }),
    ).toBeVisible();
    await expect(page.getByRole('alert')).toBeHidden();
  });

  test('shows an error when the password is invalid', async ({ page }) => {
    await page.getByLabel('Username').fill(VALID_USERNAME);
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByRole('alert')).toHaveText(
      'Invalid username or password.',
    );
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: `Welcome, ${VALID_USERNAME}!` }),
    ).toBeHidden();
  });
});
