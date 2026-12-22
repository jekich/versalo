import { expect, test, type Page } from '@playwright/test';

const SITE = 'https://jekich.github.io/versalo/';
const leads = (page: Page) =>
  page.evaluate(() => window.dataLayer.filter((e) => e.event === 'generate_lead'));
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('headline, three benefits and pricing', async ({ page }) => {
  await expect(page.locator('h1')).toHaveText('Sell in 30 languages by Friday');
  await expect(page.locator('.benefit')).toHaveCount(3);
  await expect(page.locator('.price-card h3')).toHaveText('Starter');
  await expect(page.locator('.price')).toHaveText('$19/month');
});

test('head metadata', async ({ page, request }) => {
  await expect(page).toHaveTitle(/Versalo/);
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /30 languages/);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', SITE);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Versalo/);
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /30 languages/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE}og.png`);
  const image = await request.get('og.png');
  expect(image.status()).toBe(200);
  expect(image.headers()['content-type']).toContain('image/png');
});

for (const name of ['', '   ']) {
  test(`empty name ${JSON.stringify(name)} is rejected`, async ({ page }) => {
    await page.getByLabel('Name').fill(name);
    await page.getByLabel('Email').fill('ana@store.com');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await expect(page.locator('#name-error')).toHaveText('Enter your name.');
    await expect(page.locator('#email-error')).toBeEmpty();
    await expect(page.locator('#signup-success')).toBeHidden();
    expect(await leads(page)).toEqual([]);
  });
}

for (const email of ['', 'ana', 'ana@', '@store.com', 'ana@store', 'ana@store..com', 'a b@store.com', 'a@b@store.com']) {
  test(`email ${JSON.stringify(email)} is rejected`, async ({ page }) => {
    await page.getByLabel('Name').fill('Ana');
    await page.getByLabel('Email').fill(email);
    await page.getByRole('button', { name: 'Sign up' }).click();
    await expect(page.locator('#email-error')).toHaveText(/Enter/);
    await expect(page.locator('#name-error')).toBeEmpty();
    await expect(page.locator('#signup-success')).toBeHidden();
    expect(await leads(page)).toEqual([]);
  });
}

test('valid signup shows success, no reload, one exact event', async ({ page }) => {
  await page.evaluate(() => ((window as any).marker = true));
  // An invalid attempt first: it must not count as a lead.
  await page.getByRole('button', { name: 'Sign up' }).click();
  await page.getByLabel('Name').fill('Ana');
  await page.getByLabel('Email').fill('ana+shop@my-store.co.uk');
  await expect(page.locator('#email-error')).toBeEmpty();
  await page.getByLabel('Email').press('Enter');
  await expect(page.locator('#signup-success')).toBeVisible();
  expect(await page.evaluate(() => (window as any).marker)).toBe(true);
  expect(await leads(page)).toEqual([{ event: 'generate_lead', plan: 'starter' }]);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

const repeats: Record<string, (page: Page) => Promise<unknown>> = {
  'double click': (page) => page.getByRole('button', { name: 'Sign up' }).dblclick(),
  'ten clicks at once': (page) =>
    page.getByRole('button', { name: 'Sign up' }).evaluate((button: HTMLButtonElement) => {
      for (let i = 0; i < 10; i++) button.click();
    }),
  'five submits at once': (page) =>
    page.locator('#signup-form').evaluate((form: HTMLFormElement) => {
      for (let i = 0; i < 5; i++) form.requestSubmit();
    }),
};

for (const [label, submit] of Object.entries(repeats)) {
  test(`${label} sends one event`, async ({ page }) => {
    await page.getByLabel('Name').fill('Ana');
    await page.getByLabel('Email').fill('ana@store.com');
    await submit(page);
    await expect(page.locator('#signup-success')).toBeVisible();
    expect(await leads(page)).toEqual([{ event: 'generate_lead', plan: 'starter' }]);
  });
}

for (const width of [320, 390, 768, 1280]) {
  test(`no sideways scroll at ${width}px, in any demo language`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.getByRole('button', { name: 'Sign up' }).click();
    for (const button of await page.locator('[data-lang]').all()) {
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    }
  });
}
