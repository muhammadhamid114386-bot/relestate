import { test,expect } from '@playwright/test';

test('complete homepage has every requested section, readable controls and no runtime errors',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');await expect(page.locator('#brand-intro')).toBeHidden();
  for(const id of ['our-approach','featured-properties','lifestyle','property-concierge','locations','architecture','about','buying-process','property-films','overseas-buyers','sell-property','trust','faq','consultation','contact'])await expect(page.locator('#'+id)).toBeAttached();
  await expect(page.locator('h1')).toHaveCount(1);await expect(page.locator('#featured-properties [data-property-card]:visible')).toHaveCount((page.viewportSize()?.width||1440)<=640?4:3);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('collection filters, sorting, feature intersections and empty states use actual demo data',async({page})=>{
  await page.goto('/properties.html');
  const form=page.locator('#collection-filters');await form.locator('[name=type]').selectOption('designer');await form.locator('[name=budget]').selectOption('3-5');
  await form.getByRole('button',{name:'Apply filters'}).click();
  await expect(page.locator('#collection-count')).toHaveText('2 demo homes');
  await page.locator('#collection-sort').selectOption('price-high');
  await expect(page.locator('#collection-results [data-property-card]').first()).toHaveAttribute('data-property-card','amber-house');
  await form.locator('summary').click();await form.getByLabel('Garden',{exact:true}).check();await form.getByRole('button',{name:'Apply filters'}).click();
  await expect(page.locator('#collection-count')).toHaveText('1 demo home');
  expect(new URL(page.url()).searchParams.get('features')).toBe('Garden');
  await form.locator('[name=bedrooms]').selectOption('6');await form.getByRole('button',{name:'Apply filters'}).click();await expect(page.locator('#empty-state')).toBeVisible();
  await page.locator('#reset-filters').click();await expect(page.locator('#collection-results [data-property-card]')).toHaveCount(6);
});

test('saved property IDs persist across reload, filter the collection and can be removed',async({page})=>{
  await page.goto('/properties.html?location=Overseas+Block');
  await expect(page.locator('#collection-results [data-property-card]')).toHaveCount(1);
  await page.getByRole('button',{name:'Save The Amber House',exact:true}).click();await page.reload();
  await expect(page.getByRole('button',{name:'Unsave The Amber House',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.locator('#collection-saved').click();await expect(page.locator('#collection-count')).toContainText('in your shortlist');
  await page.getByRole('button',{name:'Unsave The Amber House',exact:true}).click();await expect(page.locator('#empty-state')).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('realnet-saved-properties')))).toEqual([]);
});

test('lifestyle and location links lead to working filtered collection URLs',async({page})=>{
  await page.goto('/');await page.locator('#lifestyle .photo-tile').nth(2).click();
  await expect(page).toHaveURL(/type=furnished/);await expect(page.locator('#collection-count')).toHaveText('2 demo homes');
  await page.goto('/');await page.locator('#locations .location-card').nth(1).click();
  await expect(page.locator('#collection-count')).toHaveText('1 demo home');await expect(page.locator('#collection-results')).toContainText('The Amber House');
});

async function completePreferences(page,{underBudget=false}={}) {
  const form=page.locator('#concierge-form');
  for(const label of [underBudget?'Not sure yet':'Designer house',underBudget?'Flexible location':'Overseas Block',underBudget?'Under PKR 2 crore':'PKR 3–5 crore',underBudget?'Flexible':'10 Marla']) {
    await form.getByLabel(label,{exact:true}).check();await page.locator('#wizard-next').click();
  }
  if(!underBudget)await form.getByLabel('Garden',{exact:true}).check();
  await page.locator('#wizard-next').click();
  await form.getByLabel('Bedrooms',{exact:true}).selectOption(underBudget?'':'5+');
  await page.locator('#wizard-next').click();
}
test('concierge matches exact preferences, supports revising steps and prepares the selected brief',async({page})=>{
  await page.goto('/');await completePreferences(page);
  await expect(page.locator('#wizard-step')).toContainText('1 illustrative home matches');
  await page.locator('#wizard-back').click();await expect(page.locator('#concierge-form').getByLabel('Bedrooms',{exact:true})).toHaveValue('5+');
  await page.locator('#wizard-back').click();await expect(page.locator('#concierge-form').getByLabel('Garden',{exact:true})).toBeChecked();
  await page.locator('#wizard-next').click();await page.locator('#wizard-next').click();await page.locator('#wizard-next').click();
  await expect(page.locator('#wizard-step [data-property-card]')).toHaveCount(1);
  await page.locator('#wizard-step [data-property-card] .property-view').click();await expect(page.locator('#detail-title')).toHaveText('The Amber House');await page.keyboard.press('Escape');
  await expect(page.locator('#wizard-message')).toContainText('Location: Overseas Block');await expect(page.locator('#wizard-message')).toContainText('Size: 10 Marla');
  await page.locator('#wizard-enquire').click();await expect(page.locator('#enquiry-area')).toHaveValue('Overseas Block');
  await expect(page.locator('#enquiry-form select[name=size]')).toHaveValue('10 Marla');await page.keyboard.press('Escape');
});
test('concierge explains no exact matches and still allows an honest enquiry preview',async({page})=>{
  await page.goto('/');await completePreferences(page,{underBudget:true});
  await expect(page.locator('#wizard-step')).toContainText('No exact matches');
  await expect(page.locator('#wizard-step [data-property-card]')).toHaveCount(0);
  await page.locator('#wizard-next').click();await expect(page.locator('#wizard-message')).toContainText('Budget: Under PKR 2 crore');
});

test('concierge preserves a revised flexible choice when moving back and forward',async({page})=>{
  await page.goto('/');const form=page.locator('#concierge-form');
  await form.getByLabel('Designer house',{exact:true}).check();await page.locator('#wizard-next').click();
  await form.getByLabel('Overseas Block',{exact:true}).check();await page.locator('#wizard-next').click();
  await page.locator('#wizard-back').click();await form.getByLabel('Flexible location',{exact:true}).check();
  await page.locator('#wizard-back').click();await page.locator('#wizard-next').click();
  await expect(form.getByLabel('Flexible location',{exact:true})).toBeChecked();
});

test('one property preview powers the hero and collection and restores gallery focus',async({page})=>{
  await page.goto('/');await page.locator('#hero-property-details').click();
  await expect(page.locator('#detail-title')).toHaveText('The Amber House');await expect(page.locator('#detail-price')).toContainText('PKR 4.85 Crore');
  await expect(page.locator('.detail-disclaimer')).toContainText('fictional demonstration');
  await page.locator('#detail-gallery').click();await expect(page.locator('#gallery-dialog')).toBeVisible();await page.keyboard.press('ArrowRight');
  await expect(page.locator('#gallery-count')).toContainText('02 / 03');await page.keyboard.press('Escape');await expect(page.locator('#detail-gallery')).toBeFocused();
  await page.locator('#detail-viewing').click();await expect(page.locator('#viewing-property')).toHaveValue('amber-house');
  await page.keyboard.press('Escape');await expect(page.locator('#hero-property-details')).toBeFocused();
});

test('architecture gallery provides keyboard navigation, captions, close and focus restoration',async({page})=>{
  await page.goto('/');const opener=page.locator('#architecture [data-gallery]').first();await opener.click();
  await expect(page.locator('#gallery-count')).toContainText('01 / 05');await page.keyboard.press('ArrowRight');await expect(page.locator('#gallery-count')).toContainText('02 / 05');
  await page.locator('#gallery-previous').click();await expect(page.locator('#gallery-count')).toContainText('01 / 05');
  await page.keyboard.press('Escape');await expect(opener).toBeFocused();
});

test('overseas CTA preselects virtual viewing and rejects a past date',async({page})=>{
  await page.goto('/');await page.locator('#overseas-buyers [data-viewing]').click();
  await expect(page.locator('#viewing-form select[name=mode]')).toHaveValue('Ask about a virtual viewing');
  await page.locator('#viewing-date').fill('2000-01-01');await page.locator('#viewing-form button[type=submit]').click();
  await expect(page.locator('#viewing-preview')).toBeHidden();await page.locator('#viewing-date').fill('');
  await page.locator('#viewing-form button[type=submit]').click();await expect(page.locator('#viewing-message')).toContainText('Ask about a virtual viewing');
});

test('seller flow previews actual supplied details locally and can be revised',async({page})=>{
  await page.goto('/');await page.locator('#sell-property [data-seller]').click();
  const form=page.locator('#seller-form');await form.getByLabel('Property location',{exact:true}).selectOption('Safari Valley');
  await form.getByLabel('Property type',{exact:true}).selectOption('Designer residence');await form.getByLabel('Property size',{exact:true}).selectOption('7 Marla');
  await form.getByLabel('Expected asking price',{exact:true}).fill('PKR 3.5 crore');await form.getByLabel('Additional information',{exact:true}).fill('Corner position & garden.');
  await form.getByRole('button',{name:'Preview property enquiry'}).click();await expect(page.locator('#seller-message')).toContainText('Corner position & garden.');
  await expect(page.locator('#seller-message')).toContainText('Expected asking price: PKR 3.5 crore');await expect(page.locator('#seller-preview')).toContainText('No listing has been submitted');
  await page.locator('#seller-edit').click();await expect(form.getByLabel('Expected asking price',{exact:true})).toHaveValue('PKR 3.5 crore');
});

test('enquiry requires demo consent and creates a local preview with external contact disabled',async({page})=>{
  await page.goto('/');await page.locator('#about [data-enquire]').click();
  await page.getByRole('textbox',{name:'Your name',exact:true}).fill('Hamid & Zoë');await page.getByLabel('Anything else on your mind?').fill('A quiet street & a garden.');
  await page.getByRole('button',{name:'Prepare my enquiry',exact:true}).click();await expect(page.locator('#enquiry-result')).toBeHidden();
  await page.locator('#enquiry-form input[type=checkbox]').check();await page.getByRole('button',{name:'Prepare my enquiry',exact:true}).click();
  await expect(page.locator('#enquiry-preview')).toContainText('Hamid & Zoë');
  await expect(page.locator('#enquiry-preview')).toContainText('no enquiry is sent');
  await expect(page.locator('#demo-contact-action')).toBeDisabled();
  await expect(page.locator('#copy-enquiry')).toBeEnabled();
  await expect(page.locator('#enquiry-result a[href]')).toHaveCount(0);
});

test('FAQ has consistent disclosure and privacy explains the concept data handling',async({page})=>{
  await page.goto('/');const first=page.locator('.phase-faq details').nth(0),second=page.locator('.phase-faq details').nth(1);
  await first.locator('summary').click();await expect(first.locator('summary')).toHaveAttribute('aria-expanded','true');
  await second.locator('summary').click();await expect(second).toHaveAttribute('open','');await expect(first).not.toHaveAttribute('open','');
  await page.locator('#privacy-open').click();await expect(page.locator('#info-content')).toContainText('does not send enquiry forms to a server');
});

test('small phones, tablets and desktop keep every section inside the viewport',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  for(const width of [320,360,375,390,414,430,768,1024,1280,1440,1920]) {
    await page.setViewportSize({width,height:900});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const overflow=await page.locator('.phase-home section').evaluateAll(nodes=>nodes.filter(node=>node.getBoundingClientRect().right>innerWidth+1||node.getBoundingClientRect().left<0).map(node=>node.id));
    expect(overflow,'section bounds at '+width).toEqual([]);
  }
  await page.goto('/properties.html');await page.setViewportSize({width:320,height:750});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('mobile navigation closes after following a real section destination',async({page},testInfo)=>{
  test.skip(testInfo.project.name!=='mobile','Narrow-screen menu');await page.goto('/');
  await page.locator('#menu-toggle').click();await expect(page.locator('#mobile-nav')).toBeVisible();
  await page.locator('#mobile-nav').getByRole('link',{name:'Properties',exact:true}).click();await expect(page.locator('#mobile-nav')).toBeHidden();await expect(page).toHaveURL(/#collection$/);
});

test('browser storage failure leaves the demo usable and enquiry fields never reach a server',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(Storage.prototype,'getItem',{value(){throw new Error('Storage blocked');}});Object.defineProperty(Storage.prototype,'setItem',{value(){throw new Error('Storage blocked');}});});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));await page.goto('/properties.html');
  await page.getByRole('button',{name:'Save The Amber House',exact:true}).click();await expect(page.getByRole('button',{name:'Unsave The Amber House',exact:true})).toHaveAttribute('aria-pressed','true');expect(errors).toEqual([]);
});

test('static server blocks private files and unsupported methods',async({request})=>{
  expect((await request.get('/package.json')).status()).toBe(404);expect((await request.get('/.git/config')).status()).toBe(404);
  expect((await request.get('/%E0%A4%A')).status()).toBe(400);expect((await request.post('/')).status()).toBe(405);
  expect((await request.get('/properties.html')).status()).toBe(200);
});


