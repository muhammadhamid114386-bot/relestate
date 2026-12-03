import { test, expect } from '@playwright/test';

test('hero composition fits desktop, short laptops, tablets and small phones', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const [width,height] of [[320,750],[360,800],[375,812],[390,844],[414,896],[430,932],[768,1024],[1024,768],[1280,720],[1440,900],[1536,864],[1920,1080],[1280,600]]) {
    await page.setViewportSize({width,height});
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const geometry = await page.evaluate(() => {
      const rect = selector => { const b=document.querySelector(selector).getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}; };
      return {available:document.documentElement.clientWidth,nav:rect('.signature-navbar'),logo:rect('.signature-navbar .wordmark'),hero:rect('.hero-signature'),heading:rect('#hero-title'),card:rect('#featured-residence'),search:rect('#property-search')};
    });
    expect(geometry.hero.w, 'full-bleed hero at ' + width).toBe(geometry.available);
    if(width>=901) expect(Math.abs(geometry.hero.h-height)).toBeLessThan(2);
    const separated=geometry.heading.right<=geometry.card.x || geometry.heading.bottom<=geometry.card.y || geometry.card.right<=geometry.heading.x;
    expect(separated,'heading/card collision at '+width+'x'+height).toBe(true);
    expect(geometry.search.bottom<=geometry.hero.bottom+1).toBe(true);
    expect(geometry.logo.y>=geometry.nav.y && geometry.logo.bottom<=geometry.nav.bottom,'wordmark inside navbar at '+width).toBe(true);
  }
});

test('supplied image and local display fonts load, with actual refraction and crisp foreground', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(async () => { await document.fonts.ready; await document.fonts.load('800 64px "Plus Jakarta Sans"'); await document.fonts.load('italic 64px "Instrument Serif"'); });
  await expect.poll(() => page.locator('#hero-image').evaluate(img => img.naturalWidth>0)).toBe(true);
  await expect.poll(() => page.locator('#featured-residence').getAttribute('data-glass-mode')).toBe('displacement');
  const rendering=await page.evaluate(() => ({
    sans:document.fonts.check('800 64px "Plus Jakarta Sans"'),
    serif:document.fonts.check('italic 64px "Instrument Serif"'),
    filter:getComputedStyle(document.querySelector('.optical-backdrop')).filter,
    content:getComputedStyle(document.querySelector('.residence-content')).filter,
    image:getComputedStyle(document.querySelector('.residence-photo img')).filter,
    map:document.querySelector('feDisplacementMap')?.getAttribute('scale'),
    noise:document.querySelectorAll('feTurbulence,feGaussianBlur').length
  }));
  expect(rendering.sans).toBe(true);expect(rendering.serif).toBe(true);
  expect(rendering.filter).toContain('realnet-lens-');
  expect(rendering.content).toBe('none');expect(rendering.image).toBe('none');
  expect(Number(rendering.map)).toBeGreaterThan(0);expect(rendering.noise).toBe(0);
});

test('property search transfers every selected preference into an editable enquiry', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Search location',{exact:true}).selectOption('Overseas Block');
  await page.getByLabel('Search property size',{exact:true}).selectOption('10 Marla');
  await page.getByLabel('Search budget',{exact:true}).selectOption('PKR 5–8 crore');
  await page.locator('#search-properties').click();
  await expect(page.locator('#search-summary')).toContainText('Overseas Block');
  await expect(page.locator('#search-summary')).toContainText('10 Marla');
  await page.locator('#search-enquire').click();
  await expect(page.locator('#enquiry-area')).toHaveValue('Overseas Block');
  await expect(page.locator('#enquiry-form select[name=size]')).toHaveValue('10 Marla');
  await expect(page.locator('#enquiry-form select[name=budget]')).toHaveValue('PKR 5–8 crore');
  await page.keyboard.press('Escape');
  await expect(page.locator('#search-properties')).toBeFocused();
});

test('viewing requests have a preview and never claim a confirmed booking', async ({ page }) => {
  await page.goto('/');
  await page.locator('.hero-ctas [data-viewing]').click();
  await page.getByLabel('Viewing location',{exact:true}).selectOption('Safari Valley');
  await page.getByLabel('Viewing type',{exact:true}).selectOption('Ask about a virtual viewing');
  await page.getByRole('button',{name:'Preview viewing enquiry',exact:true}).click();
  await expect(page.locator('#viewing-message')).toContainText('Ask about a virtual viewing');
  await expect(page.locator('#viewing-message')).toContainText('Please confirm current availability');
  await page.locator('#viewing-enquire').click();
  await expect(page.locator('#enquiry-notes')).toHaveValue(/Safari Valley/);
  await page.keyboard.press('Escape');
  await expect(page.locator('.hero-ctas [data-viewing]')).toBeFocused();
});

test('featured concept details, saved shortcut and sticky navigation work', async ({page}) => {
  await page.goto('/');
  await page.locator('#hero-property-details').click();
  await expect(page.locator('#detail-title')).toHaveText('The Amber House');
  await expect(page.locator('#detail-description')).toContainText('fictional demonstration');
  await page.keyboard.press('Escape');
  await page.locator('#hero-saved').click();
  await expect(page.locator('#empty-state')).toBeVisible();
  await expect(page.locator('.signature-navbar')).toHaveClass(/is-scrolled/);
});

test('intro leaves no blocking overlay and respects reduced motion',async({page})=>{
  await page.goto('/');
  await expect(page.locator('#brand-intro')).toBeHidden({timeout:3000});
  await page.reload();
  await expect(page.locator('#brand-intro')).toBeHidden();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.reload();
  await expect(page.locator('#brand-intro')).toBeHidden();
  await expect(page.locator('#hero-title')).toBeVisible();
});

