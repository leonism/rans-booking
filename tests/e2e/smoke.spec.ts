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

test('public visitor can complete a booking through the wizard', async ({ page }) => {
  const stamp = Date.now();
  const visitorName = `E2E Visitor ${stamp}`;
  const email = `e2e-${stamp}@example.com`;

  await page.goto('/');
  await expect(page.getByPlaceholder('Contoh: Budi Santoso')).toBeVisible();

  // Step 1: identity
  await page.getByPlaceholder('Contoh: Budi Santoso').fill(visitorName);
  await page.getByPlaceholder('nama@email.com').fill(email);
  await page.getByPlaceholder('081234567890').fill('081234567890');
  await page.getByPlaceholder('Contoh: Keluarga Alumni SMAN 1 / Komunitas Berbagi').fill('Komunitas E2E');
  await page.getByRole('button', { name: 'Lanjutkan' }).click();

  // Step 2: schedule. Pick a non-event date at least two days out and a free slot.
  const enabledDates = page.locator('[data-testid="wizard-date"]:not([disabled])').filter({ hasNotText: 'Acara' });
  await expect(enabledDates.nth(2)).toBeVisible();
  await enabledDates.nth(2).click();

  const enabledSlots = page.locator('[data-testid="wizard-slot"]:not([disabled])');
  await expect(enabledSlots.first()).toBeVisible();
  await enabledSlots.first().click();
  await page.getByRole('button', { name: 'Lanjutkan' }).click();

  // Step 3: details and consent
  await expect(page.getByRole('heading', { name: 'Tujuan & Rincian Kunjungan' })).toBeVisible();
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Lanjutkan' }).click();

  // Step 4: review and submit. The server rejects submissions under 2.5s old.
  await expect(page.getByRole('heading', { name: 'Konfirmasi Rangkuman Reservasi' })).toBeVisible();
  await expect(page.locator('body')).toContainText(visitorName);
  await page.waitForTimeout(2700);

  const createResponsePromise = page.waitForResponse(
    (response) => response.url().endsWith('/api/bookings') && response.request().method() === 'POST'
  );
  await page.getByRole('button', { name: 'Kirim Reservasi' }).click();
  const createResponse = await createResponsePromise;
  expect(createResponse.status()).toBe(201);
  const payload = (await createResponse.json()) as {
    success: boolean;
    booking?: { id: string; confirmationCode?: string; email?: string; status?: string };
  };
  expect(payload.success).toBe(true);
  expect(payload.booking?.id).toMatch(/^[A-Z]+-/);
  expect(payload.booking?.confirmationCode).toMatch(/^[A-Z]+-/);
  expect(payload.booking?.email).toBe(email.toLowerCase());

  await expect(page.getByRole('heading', { name: `Terima Kasih, ${visitorName}` })).toBeVisible();
  await expect(page.locator('body')).toContainText(payload.booking!.id);
  await expect(page.locator('body')).toContainText(payload.booking!.confirmationCode!);
});

test('mobile docs appearance menu closes the expanded navigation pane', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/');

  const hamburger = page.locator('.VPNavBarHamburger');
  const navScreen = page.locator('.VPNavScreen');
  const appearanceButton = page.locator('.rans-mode-toggle__btn');
  const appearanceMenu = page.getByRole('menu', { name: 'Theme' });

  await expect(hamburger).toBeVisible();
  await hamburger.click();
  await expect(hamburger).toHaveAttribute('aria-expanded', 'true');
  await expect(navScreen).toBeVisible();

  await appearanceButton.click();

  await expect(hamburger).toHaveAttribute('aria-expanded', 'false');
  await expect(navScreen).toBeHidden();
  await expect(appearanceMenu).toBeVisible();
  await expect(appearanceMenu.getByRole('menuitemradio', { name: 'Light' })).toBeVisible();
  await expect(appearanceMenu.getByRole('menuitemradio', { name: 'Dark' })).toBeVisible();
  await expect(appearanceMenu.getByRole('menuitemradio', { name: 'System' })).toBeVisible();
});


test('mobile docs appearance menu closes the expanded navigation pane', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/');

  const hamburger = page.locator('.VPNavBarHamburger');
  const navScreen = page.locator('.VPNavScreen');
  const appearanceButton = page.locator('.rans-mode-toggle__btn');
  const appearanceMenu = page.getByRole('menu', { name: 'Theme' });

  await expect(hamburger).toBeVisible();
  await hamburger.click();
  await expect(hamburger).toHaveAttribute('aria-expanded', 'true');
  await expect(navScreen).toBeVisible();

  await appearanceButton.click();

  await expect(hamburger).toHaveAttribute('aria-expanded', 'false');
  await expect(navScreen).toBeHidden();
  await expect(appearanceMenu).toBeVisible();
  await expect(appearanceMenu.getByRole('menuitemradio', { name: 'Light' })).toBeVisible();
  await expect(appearanceMenu.getByRole('menuitemradio', { name: 'Dark' })).toBeVisible();
  await expect(appearanceMenu.getByRole('menuitemradio', { name: 'System' })).toBeVisible();
});

test('docs home links, hero accent, and mobile pressed-link styling stay on brand', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/');

  const administratorButton = page.locator('.VPHomeHero .action a').filter({ hasText: 'Administrator guide' });
  await expect(administratorButton).toHaveAttribute('href', /\\/docs\\/administrator\\/$/);

  const brandButton = page.locator('.VPHomeHero .action a').filter({ hasText: 'What is RAnS Booking?' });
  const buttonBackground = await brandButton.evaluate((el) => getComputedStyle(el).backgroundColor);
  const heroHighlight = page.locator('.rans-hero-highlight').first();
  await expect(heroHighlight).toBeVisible();
  const highlightColor = await heroHighlight.evaluate((el) => getComputedStyle(el).color);
  expect(highlightColor).toBe(buttonBackground);

  const mobileTapHighlight = await administratorButton.evaluate((el) => getComputedStyle(el).getPropertyValue('-webkit-tap-highlight-color'));
  expect(mobileTapHighlight).toBe('rgba(0, 0, 0, 0)');
});

test('Indonesian docs home points to the localized administrator guide', async ({ page }) => {
  await page.goto('/docs/id/');

  const administratorButton = page.locator('.VPHomeHero .action a').filter({ hasText: 'Panduan administrator' });
  await expect(administratorButton).toHaveAttribute('href', /\\/docs\\/id\\/administrator\\/$/);
});
