import { test, expect } from '@playwright/test';

test('page loads without JavaScript errors, has no overflow, and produces previews', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Find a home');
  await expect(page.locator('.thumbnail')).toHaveCount(3);
  await expect.poll(() => page.locator('#hero-image').evaluate(image => image.complete && image.naturalWidth > 0), { timeout: 30000 }).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.screenshot({ path: 'test-results/' + testInfo.project.name + '-hero.png' });
  await page.locator('#collection').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('#featured-image').evaluate(image => image.complete && image.naturalWidth > 0), { timeout: 30000 }).toBe(true);
  await page.evaluate(async () => {
    const pageHeight = document.documentElement.scrollHeight;
    for (let y = 0; y < pageHeight; y += innerHeight * 0.8) {
      window.scrollTo(0, y);
      await new Promise(resolve => setTimeout(resolve, 80));
    }
    await document.fonts.ready;
  });
  await page.locator('.closing').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'test-results/' + testInfo.project.name + '-full.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('filtering, carousel wrap, saving, persistence, and empty saved state work', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Family spaces', exact: true }).click();
  await expect(page.locator('#featured-title')).toHaveText('Room to grow.');
  await expect(page.locator('.thumbnail')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Next inspiration', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Save Room to grow', exact: true }).click();
  await expect(page.locator('#saved-count')).toHaveText('1');
  await page.reload();
  await page.locator('[data-filter=saved]').click();
  await expect(page.locator('#featured-title')).toHaveText('Room to grow.');
  await page.getByRole('button', { name: 'Unsave Room to grow', exact: true }).click();
  await expect(page.locator('#empty-state')).toBeVisible();
  await page.getByRole('button', { name: 'Explore all inspiration' }).click();
  await expect(page.locator('.thumbnail')).toHaveCount(3);
  await page.getByRole('button', { name: 'Show A quieter pace', exact: true }).click();
  await page.getByRole('button', { name: 'Next inspiration', exact: true }).click();
  await expect(page.locator('#featured-title')).toHaveText('The modern retreat.');
});

test('concierge prepares the selected intent and a real WhatsApp message after consent', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Search location', { exact: true }).selectOption('Safari Valley');
  await page.locator('#search-properties').click();
  await page.locator('#search-enquire').click();
  const dialog = page.locator('#enquiry-dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#enquiry-intent')).toHaveValue('buy');
  await page.getByRole('textbox', { name: 'Your name', exact: true }).fill('Hamid & Zoë');
  await page.getByLabel('Preferred area', { exact: true }).selectOption({ label: 'Safari Valley' });
  await page.getByLabel('Anything else on your mind?').fill('A quiet street & a garden.');
  await page.getByRole('button', { name: 'Prepare my enquiry' }).click();
  await expect(page.locator('#enquiry-result')).toBeHidden();
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Prepare my enquiry' }).click();
  await expect(page.locator('#enquiry-result')).toBeVisible();
  await expect(page.locator('#enquiry-preview')).toContainText('Hamid & Zoë');
  await expect(page.locator('#enquiry-preview')).toContainText('Budget:');
  const href = await page.locator('#whatsapp-send').getAttribute('href');
  const url = new URL(href);
  expect(url.hostname).toBe('wa.me');
  expect(url.pathname).toBe('/923314115172');
  expect(url.searchParams.get('text')).toContain('A quiet street & a garden.');
  await page.getByRole('button', { name: 'Edit my details', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Your name', exact: true })).toHaveValue('Hamid & Zoë');
  await page.getByRole('button', { name: 'Close enquiry', exact: true }).click();
  await expect(dialog).toBeHidden();
});

test('detail view is clearly illustrative and transfers a style into the enquiry', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Take a closer look', exact: true }).click();
  await expect(page.locator('#detail-dialog')).toBeVisible();
  await expect(page.locator('.detail-disclaimer')).toContainText('not an active Real Net property listing');
  await page.locator('#detail-enquire').click();
  await expect(page.locator('#detail-dialog')).toBeHidden();
  await expect(page.locator('#enquiry-dialog')).toBeVisible();
  await expect(page.locator('#enquiry-notes')).toHaveValue(/The modern retreat/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#enquiry-dialog')).toBeHidden();
});

test('journey tabs support the keyboard and the selected enquiry', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('tab', { name: /I'm buying/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /I'm selling/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#plan-title')).toHaveText('Tell us about your property.');
  await page.keyboard.press('End');
  await expect(page.getByRole('tab', { name: /I'm overseas/ })).toHaveAttribute('aria-selected', 'true');
  await page.locator('#plan-enquire').click();
  await expect(page.locator('#enquiry-intent')).toHaveValue('overseas');
});

test('FAQ disclosure and privacy dialog work', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('.faq-list details').nth(0);
  const second = page.locator('.faq-list details').nth(1);
  await first.locator('summary').click();
  await expect(first).toHaveAttribute('open', '');
  await second.locator('summary').click();
  await expect(second).toHaveAttribute('open', '');
  await expect(first).not.toHaveAttribute('open', '');
  await page.getByRole('button', { name: 'Privacy', exact: true }).click();
  await expect(page.locator('#info-dialog')).toBeVisible();
  await expect(page.locator('#info-content')).toContainText('does not send enquiry forms to a server');
});

test('navigation works at narrow widths and closes after selection', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Narrow-screen navigation');
  await page.goto('/');
  await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
  await expect(page.locator('#mobile-nav')).toBeVisible();
  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: /Properties/ }).click();
  await expect(page.locator('#mobile-nav')).toBeHidden();
  await expect(page).toHaveURL(/#collection$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('server blocks private project files, malformed paths, and unsupported methods', async ({ request }) => {
  expect((await request.get('/package.json')).status()).toBe(404);
  expect((await request.get('/.git/config')).status()).toBe(404);
  expect((await request.get('/%E0%A4%A')).status()).toBe(400);
  expect((await request.post('/')).status()).toBe(405);
  const response = await request.get('/');
  expect(response.headers()['content-security-policy']).toContain("object-src 'none'");
});

test('small phones and tablets keep content and enquiry fields inside the viewport', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Additional responsive boundaries');
  await page.goto('/');
  for (const width of [320, 375, 768, 1024]) {
    await page.setViewportSize({ width, height: 850 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 320, height: 750 });
  await page.locator('#search-properties').click();
  await page.locator('#search-enquire').click();
  await expect(page.locator('#enquiry-dialog')).toBeVisible();
  expect(await page.locator('#enquiry-dialog').evaluate(dialog => dialog.scrollWidth <= dialog.clientWidth)).toBe(true);
  await page.getByLabel('Preferred area', { exact: true }).selectOption({ label: 'Overseas Block' });
  await expect(page.locator('#enquiry-area')).toHaveValue('Overseas Block');
  await page.keyboard.press('Escape');
});


