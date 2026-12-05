import {test,expect} from '@playwright/test';
import {demoProfile} from '../data.js';

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>sessionStorage.setItem('realnet-door-intro-v2','played'));
});

test('shareable demo replaces real identities and every external contact destination',async({page,context})=>{
  const popups=[],requests=[],errors=[];
  context.on('page',tab=>{if(tab!==page)popups.push(tab.url());});
  page.on('request',request=>{if(request.method()!=='GET')requests.push(request.url());});
  page.on('pageerror',error=>errors.push(error.message));
  for(const path of ['/','/properties.html']){
    await page.goto(path);
    await expect(page.locator('.wordmark').first()).toContainText('DEMO NET.');
    await expect(page.locator('#contact')).toContainText(demoProfile.phone);
    await expect(page.locator('#contact')).toContainText(demoProfile.email);
    await expect(page.locator('#contact')).toContainText(demoProfile.office);
    const text=await page.locator('body').innerText();
    expect(text).not.toMatch(/Abdul Basit|Real Net|Muhammad Hamid|331 4115172|Rahim Heights/i);
    expect(await page.locator('a[href]').evaluateAll(links=>links.filter(link=>new URL(link.href).origin!==location.origin).map(link=>link.href))).toEqual([]);
    const placeholders=page.locator('#contact [data-demo-link]');
    expect(await placeholders.count()).toBeGreaterThanOrEqual(6);
    for(const placeholder of await placeholders.all()){
      await expect(placeholder).toHaveAttribute('aria-disabled','true');
      await expect(placeholder).not.toHaveAttribute('href');
      const before=page.url();await placeholder.click({force:true});expect(page.url()).toBe(before);
    }
    await page.locator('#credits-open').click();
    await expect(page.locator('#info-content a[href]')).toHaveCount(0);await page.keyboard.press('Escape');
  }
  expect(popups).toEqual([]);expect(requests).toEqual([]);expect(errors).toEqual([]);
});

test('enquiry preview and clipboard remain local while the contact action is disabled',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  const externalNavigations=[];
  page.on('request',request=>{if(request.isNavigationRequest()&&!request.url().startsWith('http://127.0.0.1:4173'))externalNavigations.push(request.url());});
  await page.goto('/');await page.locator('#about [data-enquire]').click();
  await page.getByRole('textbox',{name:'Your name',exact:true}).fill('Maya Example');
  await page.locator('#enquiry-form input[name=phone]').fill(demoProfile.phone);
  await page.locator('#enquiry-form input[name=consent]').check();
  await page.getByRole('button',{name:'Prepare my enquiry',exact:true}).click();
  await expect(page.locator('#enquiry-preview')).toContainText('Maya Example');
  await expect(page.locator('#demo-contact-action')).toBeDisabled();
  await page.locator('#demo-contact-action').evaluate(button=>button.click());
  const message=await page.locator('#enquiry-preview').textContent();
  await page.locator('#copy-enquiry').click();
  expect((await page.evaluate(()=>navigator.clipboard.readText())).replace(/\r\n/g,'\n')).toBe(message);
  await page.locator('#edit-enquiry').click();await expect(page.locator('#enquiry-form input[name=name]')).toHaveValue('Maya Example');
  expect(externalNavigations).toEqual([]);
});

test('demo contact placeholders are inert with JavaScript disabled',async({browser,baseURL})=>{
  const context=await browser.newContext({javaScriptEnabled:false,baseURL});
  const page=await context.newPage();await page.goto('/');
  const before=page.url();
  for(const label of ['WhatsApp','Get directions','Demo Studio']){
    const placeholder=page.locator('#contact [data-demo-link]').filter({hasText:label}).first();
    await expect(placeholder).not.toHaveAttribute('href');await placeholder.click({force:true});expect(page.url()).toBe(before);
  }
  await expect(page.locator('#contact')).toContainText('hello@example.com');await context.close();
});
