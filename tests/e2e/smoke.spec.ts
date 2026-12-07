import { test, expect } from 'playwright/test';

test('public booking page loads', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/RAnS|Booking|Rumah Anak Surga/i);
  await expect(page.locator('body')).toContainText(/RAnS|Booking|Kunjungan/i);
});

test('admin login page loads', async ({ page }) => {
  await page.goto('/buna/');
  await expect(page).toHaveTitle(/RAnS|Booking|Rumah Anak Surga/i);
  await expect(page.locator('body')).toContainText(/Google|Masuk|Admin|Buna/i);
});
