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
  await expect(page.locator('.detail-disclaimer')).toContainText('fictional demonstration');
  await page.keyboard.press('Escape');
  await page.locator('#hero-saved').click();
  await expect(page).toHaveURL(/properties\.html\?saved=1/);
  await expect(page.locator('#empty-state')).toBeVisible();
});

test('first-visit wordmark unfolds in the centre and releases the page',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const intro=page.locator('#brand-intro');
  await expect(intro).toBeVisible();
  await expect(intro).toHaveAttribute('aria-hidden','false');
  await expect(page.locator('main')).toHaveAttribute('inert','');
  await expect(intro.locator('.intro-portal, .intro-door')).toHaveCount(0);
  await expect(intro).toHaveClass(/intro-running/);
  const stages = await intro.evaluate(element => {
    const animations = element.getAnimations({subtree:true});
    const rest = element.querySelector('.intro-name-rest');
    const centerOffset = selector => {
      const box = element.querySelector(selector).getBoundingClientRect();
      return Math.abs(box.left + box.width / 2 - element.clientWidth / 2);
    };
    animations.forEach(animation => { animation.pause(); animation.currentTime = 330; });
    const initialOffset = centerOffset('.intro-initial');
    const restAtStart = getComputedStyle(rest).opacity;
    animations.forEach(animation => { animation.currentTime = 1300; });
    const settledOffset = centerOffset('.intro-logo');
    const restAtHold = getComputedStyle(rest).opacity;
    animations.forEach(animation => animation.play());
    return {initialOffset, restAtStart, settledOffset, restAtHold};
  });
  expect(stages.initialOffset).toBeLessThan(2);
  expect(stages.restAtStart).toBe('0');
  expect(stages.settledOffset).toBeLessThan(2);
  expect(stages.restAtHold).toBe('1');
  await expect(intro).toBeHidden({timeout:2200});
  await expect(page.locator('.hero-signature')).toHaveClass(/hero-has-motion/);
  await expect(page.locator('main')).not.toHaveAttribute('inert','');
  await expect(page.locator('html')).not.toHaveClass(/intro-active/);
  await page.reload();
  await expect(intro).toBeHidden();
  await page.evaluate(()=>sessionStorage.removeItem('realnet-door-intro-v2'));
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(intro).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('#skip-intro')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(intro).toBeHidden();
  await expect(page.locator('main')).not.toHaveAttribute('inert','');
  await page.evaluate(()=>sessionStorage.removeItem('realnet-door-intro-v2'));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.reload();
  await expect(intro).toBeHidden();
  await expect(page.locator('#hero-title')).toBeVisible();
});

test('navigation opens on hover, keeps the panel reachable and switches between menus', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Fine-pointer desktop navigation');
  await page.goto('/');
  const properties = page.locator('.nav-dropdown').nth(0);
  const locations = page.locator('.nav-dropdown').nth(1);
  await properties.locator('summary').hover();
  await expect(properties).toHaveAttribute('open', '');
  await properties.getByRole('button', { name: 'Modern retreats', exact: true }).hover();
  await page.waitForTimeout(230);
  await expect(properties).toHaveAttribute('open', '');
  await locations.locator('summary').hover();
  await expect(locations).toHaveAttribute('open', '');
  await expect(properties).not.toHaveAttribute('open', '');
  await page.mouse.move(20, 180);
  await expect(locations).not.toHaveAttribute('open', '');
  await locations.locator('summary').hover();
  await locations.getByRole('button', { name: 'Overseas Block', exact: true }).click();
  await expect(page.locator('#hero-location')).toHaveValue('Overseas Block');
  await expect(locations).not.toHaveAttribute('open', '');
});

test('dropdowns retain keyboard and click access with Escape focus restoration', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Desktop disclosure controls');
  await page.goto('/');
  await expect(page.locator('#brand-intro')).toBeHidden();
  const dropdown = page.locator('.nav-dropdown').first();
  const summary = dropdown.locator('summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(summary).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(dropdown.getByRole('button').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dropdown).not.toHaveAttribute('open', '');
  await expect(summary).toBeFocused();
  // Touch-style clicks without hover still use the native disclosure behavior.
  await page.evaluate(() => document.querySelector('.nav-dropdown summary').click());
  await expect(dropdown).toHaveAttribute('open', '');
  await page.locator('#hero-title').click();
  await expect(dropdown).not.toHaveAttribute('open', '');
});

test('scroll gently moves the scene, aligns the refractive card and keeps a blurred floating navbar visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('#brand-intro')).toBeHidden();
  await page.evaluate(async () => {
    await document.querySelector('#hero-image').decode();
    await Promise.all(document.querySelector('#hero-image').getAnimations().map(animation => animation.finished));
  });
  const sceneTop = () => page.evaluate(() => document.querySelector('#hero-image').getBoundingClientRect().top - document.querySelector('.hero-signature').getBoundingClientRect().top);
  const initial = await sceneTop();
  const navHeight = await page.locator('.signature-navbar').evaluate(nav => nav.getBoundingClientRect().height);
  await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
  await expect(page.locator('.signature-navbar')).toHaveClass(/is-scrolled/);
  await expect.poll(async () => (await sceneTop()) - initial).toBeGreaterThan(4);
  expect((await sceneTop()) - initial).toBeLessThan(48);
  await expect.poll(() => page.locator('.signature-navbar').evaluate(nav => nav.getBoundingClientRect().height)).toBeLessThan(navHeight);
  await expect.poll(() => page.locator('.signature-navbar').evaluate(nav => nav.getBoundingClientRect().top)).toBeLessThan(17);
  const glass = await page.locator('.signature-navbar').evaluate(nav => ({position:getComputedStyle(nav).position,blur:getComputedStyle(nav).backdropFilter,top:nav.getBoundingClientRect().top}));
  expect(glass.position).toBe('fixed');expect(glass.blur).toContain('blur(16px)');expect(glass.top).toBeLessThan(17);
  await expect.poll(() => page.evaluate(() => {
    const source = document.querySelector('#hero-image'), rect = source.getBoundingClientRect();
    const scale = Math.max(rect.width / source.naturalWidth, rect.height / source.naturalHeight);
    const [px,py] = getComputedStyle(source).objectPosition.split(' ').map(value => parseFloat(value) / 100);
    const duplicate = document.querySelector('.optical-image').getBoundingClientRect();
    return Math.abs(duplicate.y - (rect.y + (rect.height - source.naturalHeight * scale) * py)) + Math.abs(duplicate.x - (rect.x + (rect.width - source.naturalWidth * scale) * px));
  })).toBeLessThan(2);
  await page.evaluate(() => scrollTo({ top: document.querySelector('.hero-signature').offsetHeight + 400, behavior: 'instant' }));
  await expect.poll(() => page.locator('.signature-navbar').evaluate(nav => {
    const rect = nav.getBoundingClientRect();
    return Boolean(document.elementFromPoint(rect.x + 40, rect.y + rect.height / 2)?.closest('.signature-navbar'));
  })).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(() => page.locator('.hero-scene').evaluate(scene => getComputedStyle(scene).transform)).toBe('none');
  const still = await sceneTop();
  await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
  expect(Math.abs((await sceneTop()) - still)).toBeLessThan(1);
});

